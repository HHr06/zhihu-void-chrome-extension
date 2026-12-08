(() => {
  'use strict';
  const site=location.origin;
  const readingRoute=()=>site==='https://www.zhihu.com'?!/^\/(?:signin|signup|account\/|settings|creator|write|consult)/.test(location.pathname):!/^\/write|^\/p\/[^/]+\/edit/.test(location.pathname);
  if(!['https://www.zhihu.com','https://zhuanlan.zhihu.com'].includes(site)||!readingRoute()||window.top!==window||!globalThis.chrome?.runtime?.id)return;
  if(globalThis.__ZD_HISTORY__)return;
  const SCOPE='zd-native-history-v1',isSource=site==='https://www.zhihu.com';
  const INPUT='.AppHeader .SearchBar input:not([type="hidden"]),.ColumnPageHeader .SearchBar input:not([type="hidden"]),header [role="search"] input:not([type="hidden"])';
  const MENU='.SearchBar-menu,.SearchBar-menuContainer,.AutoComplete-menu,.zd-search-panel';
  const localIntents=new Map();
  let identityCache,initialNode,initialDirty=true,identityBlocked=false;
  let timer=0,refreshing=false,nativeAction=false,deferredMirror=null,lastPublished='',lastRead=0,reading=null,requestVersion=0;
  const validKey=key=>typeof key==='string'&&/^search::history_(?:guest|[A-Za-z0-9_-]{1,128})$/.test(key);
  const records=value=>Array.isArray(value)&&value.length<=100&&value.every(item=>item&&typeof item==='object'&&typeof item.q==='string'&&item.q.length<=4096)?value.map(item=>({q:item.q})):null;
  const send=payload=>new Promise(resolve=>chrome.runtime.sendMessage({scope:SCOPE,...payload},response=>{const error=chrome.runtime.lastError;resolve(error?{ok:false,code:'unavailable'}:response||{ok:false});}));
  function identity() {
    if(!readingRoute())return null;
    const node=document.getElementById('js-initialData');
    if(node!==initialNode){initialNode=node;initialDirty=true;identityBlocked=false;}
    if(initialDirty) {
      initialDirty=false;identityCache=null;
      try {
        const state=JSON.parse(node?.textContent||'').initialState;
        if(!state||typeof state.currentUser!=='string')return null;
        const token=state.currentUser;
        if(!token)identityCache={key:'search::history_guest',token:'',id:'',urlToken:''};
        else {
          const users=state.entities?.users,user=users?.[token]||Object.values(users||{}).find(item=>item?.id===token);
          const id=user?.id;if((typeof id!=='string'&&typeof id!=='number')||!id)return null;
          const urlToken=typeof user?.urlToken==='string'?user.urlToken:(typeof user?.url_token==='string'?user.url_token:'');
          const key='search::history_'+String(id);if(validKey(key))identityCache={key,token,id:String(id),urlToken};
        }
      }catch{return null;}
    }
    // Only the native own-profile destination is identity evidence. Avatar
    // lazy loading, 2x sources and appearance changes do not change accounts.
    for(const link of document.querySelectorAll('.AppHeader-profileAvatar[href],.AppHeader-profileEntry[href],.AppHeaderProfileMenu a[href]')) {
      try {
        const raw=new URL(link.getAttribute('href'),location.href).pathname.match(/^\/people\/([^/]+)\/?$/)?.[1];
        const owner=raw?decodeURIComponent(raw):'';
        if(owner&&identityCache&&![identityCache.token,identityCache.id,identityCache.urlToken].filter(Boolean).includes(owner))identityBlocked=true;
      }catch{}
    }
    return identityBlocked?null:identityCache;
  }
  function readNative(key) {
    const current=identity();if(!current||current.key!==key)return null;
    try {const raw=localStorage.getItem(key);return raw===null?[]:records(JSON.parse(raw));}catch{return null;}
  }
  function input() {
    const fields=[...document.querySelectorAll(INPUT)],visible=node=>node.getBoundingClientRect().width>0&&node.getBoundingClientRect().height>0;
    return fields.find(node=>node===document.activeElement&&visible(node))||fields.find(visible);
  }
  function refreshNative() {
    const field=input();if(!field||field!==document.activeElement||field.value||refreshing)return;
    refreshing=true;
    try {field.dispatchEvent(new FocusEvent('focusin',{bubbles:true,relatedTarget:null}));}
    finally {refreshing=false;}
  }
  const overlay=(list,key)=>[...localIntents.values()].filter(intent=>intent.key===key).reduce((result,intent)=>intent.clear?[]:result.filter(item=>!intent.queries.includes(item.q)),list);
  function writeNative(key,list,recheck) {
    if(identity()?.key!==key||!records(list))return false;
    try {const raw=JSON.stringify(list);if(localStorage.getItem(key)===raw)return true;localStorage.setItem(key,raw);if(recheck)refreshNative();return true;}catch{return false;}
  }
  function mirror(message) {
    if(isSource||identity()?.key!==message.key||!records(message.records))return;
    if(nativeAction){deferredMirror=message;return;}
    for(const id of message.acknowledged||[])localIntents.delete(id);
    writeNative(message.key,overlay(message.records,message.key),true);
  }
  async function synchronize(force=false) {
    if(isSource)return publish();
    const current=identity();if(!current)return;
    if(reading?.key===current.key)return reading.promise;
    const intents=[...localIntents.values()].filter(intent=>intent.key===current.key);
    if(!force&&Date.now()-lastRead<30000&&!intents.length)return;
    const version=++requestVersion;
    const task={key:current.key};
    task.promise=(async()=>{
      for(const intent of intents) {
        const result=await send({type:intent.clear?'clear':'delete',key:current.key,intentId:intent.id,queries:intent.queries});
        if(result.ok&&version===requestVersion&&identity()?.key===current.key)mirror(result);
      }
      const result=await send({type:'read',key:current.key});
      if(result.ok&&version===requestVersion&&identity()?.key===current.key){lastRead=Date.now();mirror(result);}
    })().finally(()=>{if(reading===task)reading=null;});reading=task;return task.promise;
  }
  async function publish() {
    const current=identity();if(!current||!isSource)return;
    const list=readNative(current.key);if(!list)return;
    const raw=current.key+'|'+JSON.stringify(list);if(raw===lastPublished)return;
    lastPublished=raw;const result=await send({type:'publish',key:current.key,records:list});if(!result.ok)lastPublished='';
  }
  function schedule() {
    if(timer)return;
    timer=setTimeout(()=>{timer=0;const current=identity();if(current)send({type:'hello',key:current.key});if(isSource)publish();},80);
  }
  chrome.runtime.onMessage.addListener((message,sender,respond)=>{
    if(message?.scope!==SCOPE||sender.id!==chrome.runtime.id)return;
    if(message.type==='source-probe'){const current=identity();respond({ok:!!(isSource&&current),key:isSource?current?.key:undefined});return;}
    if(message.type==='read-source') {
      const current=identity();if(!isSource||current?.key!==message.key){respond({ok:false,code:'different-source'});return;}
      let list=readNative(current.key);if(!list){respond({ok:false,code:'invalid-native-data'});return;}
      if(!Array.isArray(message.intents)||message.intents.some(intent=>typeof intent.id!=='string'||typeof intent.clear!=='boolean'||!Array.isArray(intent.queries)||intent.queries.some(q=>typeof q!=='string'))){respond({ok:false,code:'invalid-intents'});return;}
      list=message.intents.reduce((result,intent)=>intent.clear?[]:result.filter(item=>!intent.queries.includes(item.q)),list);
      if(!writeNative(current.key,list,true)){respond({ok:false,code:'native-write-failed'});return;}
      respond({ok:true,key:current.key,records:list});return;
    }
    if(message.type==='mirror'){mirror(message);respond({ok:true});}
  });
  document.addEventListener('focusin',event=>{if(!refreshing&&event.target.matches?.(INPUT)){if(isSource)schedule();else synchronize(true);}},true);
  document.addEventListener('click',event=>{
    const account=event.target.closest?.('a,button,[role="button"]');
    if(account) {
      let accountPath='';try {accountPath=new URL(account.getAttribute('href'),location.href).pathname;}catch{}
      const accountAction=(account.getAttribute('aria-label')||account.textContent||'').replace(/\s+/g,'').trim();
      if(/^\/(?:logout|account\/switch)(?:\/|$)/.test(accountPath)||account.closest('.AppHeaderProfileMenu,.AppHeader-profileEntry,.SignFlow,.SignContainer')&&/^(?:切换账号|切换帐号|退出登录|退出帐号|退出账号|登录其他账号)$/.test(accountAction))identityBlocked=true;
    }
    if(event.target.matches?.(INPUT)){if(!refreshing&&!isSource)synchronize();return;}
    const control=event.target.closest?.('.zd-history-delete,.zd-history-delete-slot,.SearchBar-historyDelete,.SearchBar-historyIconShade,.SearchBar-historyIconWrapper,button,[role="button"]'),menu=control?.closest(MENU);
    if(!menu)return;
    const current=identity(),before=current&&readNative(current.key);if(!before)return;
    if(isSource){setTimeout(publish,0);return;}
    nativeAction=true;
    const clearControl=!control.closest('.SearchBar-historyItem,[role="option"]');
    setTimeout(()=>{
      try {
        const after=readNative(current.key);
        if(after&&after.length<before.length&&!after.some(item=>!before.some(old=>old.q===item.q))) {
          const removed=before.filter(old=>!after.some(item=>item.q===old.q)).map(item=>item.q);
          const intent={id:crypto.randomUUID(),key:current.key,clear:clearControl&&after.length===0,queries:removed};
          localIntents.set(intent.id,intent);lastRead=0;
          send({type:intent.clear?'clear':'delete',key:current.key,intentId:intent.id,queries:intent.queries}).then(result=>{if(result.ok)mirror(result);});
        }
      } finally {nativeAction=false;if(deferredMirror){const next=deferredMirror;deferredMirror=null;mirror(next);}}
    },0);
  },true);
  window.addEventListener('storage',event=>{if(identity()?.key===event.key){if(isSource)schedule();else synchronize(true);}});
  window.addEventListener('popstate',schedule);
  window.navigation?.addEventListener('currententrychange',schedule);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(isSource)schedule();else synchronize(true);}});
  const observe=()=>{
    if(!document.body)return;
    const watched=new WeakSet();
    const onInitial=()=>{initialDirty=true;identityBlocked=false;lastPublished='';lastRead=0;schedule();};
    const initialObserver=new MutationObserver(onInitial);
    const headerObserver=new MutationObserver(schedule);
    const attach=()=>{
      const dataNode=document.getElementById('js-initialData');
      if(dataNode&&!watched.has(dataNode)){watched.add(dataNode);initialObserver.observe(dataNode,{childList:true,characterData:true,subtree:true});}
      for(const header of document.querySelectorAll('.AppHeader,.ColumnPageHeader')) {
        if(!watched.has(header)){watched.add(header);headerObserver.observe(header,{childList:true,subtree:true});}
      }
    };
    attach();
    new MutationObserver(changes=>{
      let found=false;
      for(const change of changes) {
        for(const node of change.addedNodes) {
          if(!(node instanceof Element))continue;
          if(node.id==='js-initialData'||node.matches('.AppHeader,.ColumnPageHeader')){found=true;if(node.id==='js-initialData')onInitial();else schedule();}
        }
      }
      if(found)attach();
    }).observe(document.body,{childList:true});
  };
  globalThis.__ZD_HISTORY__={refresh:()=>synchronize(true)};
  observe();schedule();if(!isSource)synchronize(true);
})();
