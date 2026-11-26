(() => {
  'use strict';
  const SCOPE='zd-native-history-v1',PENDING='zd-history-pending-v1',OWNED='zd-history-owned-tabs-v1';
  const clients=new Map(),jobs=new Map(),ownedIds=new Set(),activatedIds=new Set(),privateWindows=new Set(),removedWindows=new Set();
  const windowEvents=!!(chrome.windows?.getAll&&chrome.windows.onCreated&&chrome.windows.onRemoved);
  let mutations=Promise.resolve(),temporary=Promise.resolve(),privateEpoch=0,privateCleanup=0;
  const validKey=key=>typeof key==='string'&&/^search::history_(?:guest|[A-Za-z0-9_-]{1,128})$/.test(key);
  const records=value=>Array.isArray(value)&&value.length<=100&&value.every(item=>item&&typeof item==='object'&&typeof item.q==='string'&&item.q.length<=4096)?value.map(item=>({q:item.q})):null;
  const api=(owner,name,...args)=>new Promise((resolve,reject)=>owner[name](...args,value=>{const error=chrome.runtime.lastError;error?reject(new Error(error.message)):resolve(value);}));
  const origin=url=>{try{return new URL(url).origin;}catch{return '';}};
  const partition=(key,privateMode)=>(privateMode?'private|':'normal|')+key;
  const validEpoch=(privateMode,epoch)=>!privateMode||epoch===privateEpoch;
  function mutate(fn) {
    const task=mutations.then(async()=>{const state=await api(chrome.storage.session,'get',[PENDING,OWNED]);state[PENDING]||={};state[OWNED]||={};const result=fn(state);if(!result?.noWrite)await api(chrome.storage.session,'set',state);return result;});
    mutations=task.catch(()=>{});return task;
  }
  async function pending(id,privateMode,epoch) {
    await mutations;if(!validEpoch(privateMode,epoch))return null;
    const state=await api(chrome.storage.session,'get',PENDING);if(!validEpoch(privateMode,epoch))return null;
    return state[PENDING]?.[id]||{intents:[],done:[]};
  }
  const apply=(list,intents)=>intents.reduce((result,intent)=>intent.clear?[]:result.filter(item=>!intent.queries.includes(item.q)),list);
  async function remember(id,intent,privateMode,epoch) {
    return mutate(state=>{if(!validEpoch(privateMode,epoch))return {noWrite:true,closed:true};const item=state[PENDING][id]||={intents:[],done:[]};if(!item.done.includes(intent.id)&&!item.intents.some(old=>old.id===intent.id))item.intents.push(intent);return {closed:false};});
  }
  async function acknowledge(id,ids,privateMode,epoch) {
    if(!ids.length)return;
    await mutate(state=>{if(!validEpoch(privateMode,epoch))return {noWrite:true};const item=state[PENDING][id]||={intents:[],done:[]};item.intents=item.intents.filter(intent=>!ids.includes(intent.id));item.done=[...new Set([...item.done,...ids])].slice(-200);});
  }
  async function forgetTab(tabId) {
    ownedIds.delete(tabId);
    await mutate(state=>{delete state[OWNED][tabId];});
  }
  async function closeOwned(tabId,token) {
    await mutations;const stored=await api(chrome.storage.session,'get',OWNED),owner=stored[OWNED]?.[tabId];
    if(!owner||token&&owner.token!==token)return;
    if(activatedIds.has(tabId)){await forgetTab(tabId);return;}
    try {const tab=await api(chrome.tabs,'get',tabId);if(tab.active){await forgetTab(tabId);return;}}
    catch {await forgetTab(tabId);return;}
    await mutations;const fresh=await api(chrome.storage.session,'get',OWNED);
    if(activatedIds.has(tabId)||!fresh[OWNED]?.[tabId]||token&&fresh[OWNED][tabId].token!==token)return;
    try {await api(chrome.tabs,'remove',tabId);}catch{}
    await forgetTab(tabId);
  }
  if(windowEvents) {
    chrome.windows.onCreated.addListener(window=>{if(window.incognito)privateWindows.add(window.id);});
    chrome.windows.onRemoved.addListener(windowId=>{removedWindows.add(windowId);if(privateWindows.delete(windowId)&&!privateWindows.size)clearPrivateSession().catch(()=>{});});
  }
  const ready=(async()=>{
    if(windowEvents){const windows=await api(chrome.windows,'getAll',{populate:false});for(const window of windows)if(window.incognito&&!removedWindows.has(window.id))privateWindows.add(window.id);if(!privateWindows.size)await clearPrivateSession();}
    const state=await api(chrome.storage.session,'get',OWNED);for(const id of Object.keys(state[OWNED]||{})){ownedIds.add(Number(id));await closeOwned(Number(id));}
  })().catch(()=>{});
  chrome.tabs.onActivated.addListener(info=>{activatedIds.add(info.tabId);if(ownedIds.has(info.tabId))forgetTab(info.tabId).catch(()=>{});});
  async function clearPrivateSession() {
    privateEpoch++;
    for(const [tabId,client] of clients)if(client.privateMode)clients.delete(tabId);
    await mutate(state=>{
      let changed=false;
      for(const key of Object.keys(state[PENDING]))if(key.startsWith('private|')){delete state[PENDING][key];changed=true;}
      for(const [tabId,owner] of Object.entries(state[OWNED]))if(owner.privateMode){delete state[OWNED][tabId];ownedIds.delete(Number(tabId));changed=true;}
      return {noWrite:!changed};
    });
  }
  function cleanupPrivate() {
    if(privateCleanup)return;
    privateCleanup=setTimeout(async()=>{
      privateCleanup=0;
      try {
        const tabs=await api(chrome.tabs,'query',{});if(tabs.some(tab=>tab.incognito)||windowEvents&&privateWindows.size)return;
        await clearPrivateSession();
      }catch{}
    },30);
  }
  chrome.tabs.onRemoved.addListener((tabId,info={})=>{const client=clients.get(tabId);clients.delete(tabId);if(ownedIds.has(tabId))forgetTab(tabId).catch(()=>{});if(client?.privateMode||info.isWindowClosing)cleanupPrivate();});
  async function talk(tabId,type,payload={}) {
    return api(chrome.tabs,'sendMessage',tabId,{scope:SCOPE,type,...payload},{frameId:0});
  }
  async function source(tabId,key,privateMode,intents,epoch) {
    try {
      if(!validEpoch(privateMode,epoch))return null;
      if(privateMode){const tab=await api(chrome.tabs,'get',tabId);if(!tab.incognito||!validEpoch(privateMode,epoch))return null;}
      const response=await talk(tabId,'read-source',{key,intents});
      if(response?.ok&&response.key===key&&records(response.records))return {records:records(response.records),acknowledged:intents.map(intent=>intent.id)};
    }catch{}
    return null;
  }
  async function existing(key,privateMode,intents,epoch) {
    const visited=new Set();
    for(const [tabId,client] of clients) {
      if(client.origin!=='https://www.zhihu.com'||client.privateMode!==privateMode||client.key!==key)continue;
      if(!validEpoch(privateMode,epoch))return null;
      visited.add(tabId);const response=await source(tabId,key,privateMode,intents,epoch);if(response)return response;
    }
    // No URL/title permission is needed: only ids and private-window grouping
    // are used. Non-Zhihu tabs have no receiver for this private extension API.
    const tabs=await api(chrome.tabs,'query',{});
    for(const tab of tabs) {
      if(!validEpoch(privateMode,epoch))return null;
      if(visited.has(tab.id)||!!tab.incognito!==privateMode)continue;
      try {const probe=await talk(tab.id,'source-probe');if(!probe?.ok||probe.key!==key)continue;}
      catch {continue;}
      if(!validEpoch(privateMode,epoch))return null;
      clients.set(tab.id,{origin:'https://www.zhihu.com',privateMode,key,windowId:tab.windowId});
      const response=await source(tab.id,key,privateMode,intents,epoch);if(response)return response;
    }
    return null;
  }
  function coldSource(key,privateMode,windowId,intents,epoch) {
    const task=temporary.then(async()=>{
      if(!validEpoch(privateMode,epoch))return null;
      const token=crypto.randomUUID(),url='https://www.zhihu.com/?zd_history_source='+encodeURIComponent(token);
      const tab=await api(chrome.tabs,'create',{url,active:false,windowId});
      ownedIds.add(tab.id);
      await mutate(state=>{if(!validEpoch(privateMode,epoch))return {noWrite:true};state[OWNED][tab.id]={token,privateMode,createdAt:Date.now()};});
      try {
        const deadline=Date.now()+10000;
        while(Date.now()<deadline) {
          if(!validEpoch(privateMode,epoch))return null;
          const response=await source(tab.id,key,privateMode,intents,epoch);if(response)return response;
          await new Promise(resolve=>setTimeout(resolve,200));
        }
        return null;
      } finally {await closeOwned(tab.id,token);}
    });
    temporary=task.catch(()=>{});return task;
  }
  async function broadcast(key,privateMode,list,done,epoch) {
    if(!validEpoch(privateMode,epoch))return;
    await Promise.allSettled([...clients].filter(([,client])=>client.origin==='https://zhuanlan.zhihu.com'&&client.privateMode===privateMode&&client.key===key).map(([tabId])=>talk(tabId,'mirror',{key,records:list,acknowledged:done})));
  }
  function synchronize(key,privateMode,windowId,epoch) {
    const id=partition(key,privateMode),jobId=id+(privateMode?'|'+epoch:'');if(jobs.has(jobId))return jobs.get(jobId);
    const task=(async()=>{
      const requested=await pending(id,privateMode,epoch);if(!requested)return {ok:false,code:'private-session-closed'};
      const snapshot=requested.intents.map(intent=>({...intent,queries:[...intent.queries]}));
      const found=await existing(key,privateMode,snapshot,epoch)||await coldSource(key,privateMode,windowId,snapshot,epoch);
      if(!found)return {ok:false,code:'source-unavailable'};
      if(privateMode&&epoch!==privateEpoch)return {ok:false,code:'private-session-closed'};
      await acknowledge(id,found.acknowledged,privateMode,epoch);
      const remaining=await pending(id,privateMode,epoch);if(!remaining)return {ok:false,code:'private-session-closed'};
      const list=apply(found.records,remaining.intents);
      await broadcast(key,privateMode,list,remaining.done,epoch);
      return {ok:true,key,records:list,acknowledged:remaining.done};
    })().finally(()=>jobs.delete(jobId));
    jobs.set(jobId,task);return task;
  }
  function context(sender,key) {
    if(sender.id!==chrome.runtime.id||sender.frameId!==0||!Number.isInteger(sender.tab?.id)||!validKey(key))return null;
    const site=origin(sender.url);
    if(!['https://www.zhihu.com','https://zhuanlan.zhihu.com'].includes(site))return null;
    return {origin:site,privateMode:!!sender.tab.incognito,windowId:sender.tab.windowId,tabId:sender.tab.id,key};
  }
  async function handle(message,sender) {
    const epoch=privateEpoch;
    await ready;
    const client=context(sender,message.key);if(!client)return {ok:false,code:'invalid-context'};
    if(client.privateMode){try{const tab=await api(chrome.tabs,'get',client.tabId);if(!tab.incognito)return {ok:false,code:'invalid-context'};}catch{return {ok:false,code:'private-session-closed'};}}
    if(!validEpoch(client.privateMode,epoch))return {ok:false,code:'private-session-closed'};
    clients.set(client.tabId,client);
    const id=partition(client.key,client.privateMode);
    if(message.type==='hello')return {ok:true};
    if(message.type==='delete'||message.type==='clear') {
      if(client.origin!=='https://zhuanlan.zhihu.com'||typeof message.intentId!=='string'||!/^[\w-]{8,80}$/.test(message.intentId))return {ok:false,code:'invalid-intent'};
      const queries=message.queries;
      if(message.type==='delete'&&(!Array.isArray(queries)||queries.length>100||queries.some(q=>typeof q!=='string'||q.length>4096)))return {ok:false,code:'invalid-intent'};
      const saved=await remember(id,{id:message.intentId,clear:message.type==='clear',queries:message.type==='clear'?[]:[...new Set(queries)]},client.privateMode,epoch);
      if(saved.closed)return {ok:false,code:'private-session-closed'};
      const result=await synchronize(client.key,client.privateMode,client.windowId,epoch);
      return {...result,pendingStored:true};
    }
    if(message.type==='publish') {
      if(client.origin!=='https://www.zhihu.com'||!records(message.records))return {ok:false,code:'invalid-source'};
      const item=await pending(id,client.privateMode,epoch);if(!item)return {ok:false,code:'private-session-closed'};
      if(item.intents.length)return synchronize(client.key,client.privateMode,client.windowId,epoch);
      await broadcast(client.key,client.privateMode,records(message.records),item.done,epoch);
      return {ok:true};
    }
    if(message.type==='read')return synchronize(client.key,client.privateMode,client.windowId,epoch);
    return {ok:false,code:'invalid-message'};
  }
  chrome.runtime.onMessage.addListener((message,sender,sendResponse)=>{
    if(message?.scope!==SCOPE||!['hello','read','delete','clear','publish'].includes(message.type))return;
    handle(message,sender).then(sendResponse,()=>sendResponse({ok:false,code:'unavailable'}));
    return true;
  });
})();
