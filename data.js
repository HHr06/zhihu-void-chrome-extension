(() => {
  'use strict';
  const cache = new Map();
  const embedded = new Map();
  const queue = [];
  let running = 0;
  let embeddedNode;
  const kindOf = value => ({answer:'answer',article:'article',post:'article',pin:'pin',zvideo:'zvideo',question:'question'}[String(value || '').toLowerCase()] || '');
  const text = html => new DOMParser().parseFromString(String(html || ''),'text/html').body.textContent.trim();
  const PAYWALL_HTML_RE = /(?:KfeCollection-(?:PurchaseBtn|PurchaseButton|PaidAnswerFooter|AnswerTopCard|VipCard|Paywall)|本内容版权为知乎及版权方所有[，,]?\s*(?:正在受版权保护中|侵权必究)|开通(?:知识|盐选|超级|知乎)?会员[，,、\s]*(?:畅阅|解锁|阅读|查看)(?:完整|全部)内容|成为(?:知识|盐选|知乎)会员后[，,]?\s*你将解锁|(?:知识|盐选)专栏名\s*[:：]\s*《)/;
  const PROMO_HTML_RE = /(?:https?:\/\/xg\.zhihu\.com\/plugin\/|https?:\/\/sugar\.zhihu\.com\/(?:plutus|glory)_adreaper|class="[^"]*\b(?:RichText-ADLinkCard|RichText-ADLinkCardContainer|RichText-MCNLinkCard|MCNLinkCard|RichText-EduCardContainer)\b|data-draft-type="(?:ad-link-card|mcn-link-card)")/i;
  const PROMO_PB_TOKENS = new Set(['ZPlus', 'PromotionExtra', 'CurrencyRanker', 'slotInsertRule', 'FeedAdvert', 'CommercialExtra']);
  const promoAttachedCache = new Map();
  function scanPbForPromo(bytes, start, end, depth) {
    let i = start;
    while (i < end) {
      let tag = 0, shift = 0;
      while (i < end) {
        const b = bytes[i++];
        tag |= (b & 0x7f) << shift;
        if (!(b & 0x80)) break;
        shift += 7;
        if (shift > 35) return false;
      }
      const wire = tag & 7;
      if (wire === 0) {
        while (i < end && (bytes[i++] & 0x80)) {}
      } else if (wire === 1) {
        i += 8;
      } else if (wire === 5) {
        i += 4;
      } else if (wire === 2) {
        let len = 0, s = 0;
        while (i < end) {
          const b = bytes[i++];
          len |= (b & 0x7f) << s;
          if (!(b & 0x80)) break;
          s += 7;
          if (s > 28) return false;
        }
        const chunkEnd = i + len;
        if (len < 0 || chunkEnd > end) return false;
        if (len >= 5 && len <= 24) {
          let ascii = true, str = '';
          for (let j = i; j < chunkEnd; j++) {
            const c = bytes[j];
            if (c < 32 || c > 126) { ascii = false; break; }
            str += String.fromCharCode(c);
          }
          if (ascii && PROMO_PB_TOKENS.has(str)) return true;
        }
        if (depth < 2 && len >= 6 && scanPbForPromo(bytes, i, chunkEnd, depth + 1)) return true;
        i = chunkEnd;
      } else {
        return false;
      }
    }
    return false;
  }
  function isPromoAttachedInfo(b64) {
    if (typeof b64 !== 'string' || b64.length < 16) return false;
    if (promoAttachedCache.has(b64)) return promoAttachedCache.get(b64);
    let result = false;
    try {
      const bin = atob(b64.replace(/-/g, '+').replace(/_/g, '/'));
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      result = scanPbForPromo(bytes, 0, bytes.length, 0);
    } catch { result = false; }
    if (promoAttachedCache.size > 500) promoAttachedCache.clear();
    promoAttachedCache.set(b64, result);
    return result;
  }
  const promo = item => {
    if (!item || typeof item !== 'object') return false;
    if (item.ad_info || item.adInfo || item.adjson) return true;
    if (item.is_advert === true || item.isAdvert === true || item.is_promotion === true || item.isPromotion === true) return true;
    if (item.commercial_report_info?.is_report === true || item.commercialReportInfo?.isReport === true) return true;
    if (/^(?:feed_advert|advert|ad)$/i.test(String(item.type || item.target_type || item.answer_type || item.answerType || ''))) return true;
    if (/^(?:ad|advert|commercial|zplus|promotion)$/i.test(String(item.business_type || item.businessType || ''))) return true;
    if (typeof item.attached_info === 'string' && isPromoAttachedInfo(item.attached_info)) return true;
    if (typeof item.attached_info_bytes === 'string' && isPromoAttachedInfo(item.attached_info_bytes)) return true;
    const html = item.content || item.content_html || item.detail || '';
    return typeof html === 'string' && html.length > 0 && PROMO_HTML_RE.test(html);
  };
  const paid = item => {
    if (!item || typeof item !== 'object') return false;
    if (item.paid_info || item.paidInfo || item.vip_info || item.vipInfo || item.km_paid_info || item.paywall) return true;
    if (item.is_paid === true || item.isPaid === true || item.is_vip === true || item.isVip === true || item.need_pay === true || item.needPay === true || item.has_paid_content === true || item.is_paid_content === true || item.content_need_truncated === true || item.contentNeedTruncated === true) return true;
    if (/^(?:paid|vip|member|salt)$/i.test(String(item.answer_type || item.answerType || ''))) return true;
    if (/^(?:paid|vip|salt|knowledge)$/i.test(String(item.label_info?.type || item.labelInfo?.type || ''))) return true;
    if ((typeof item.paid_type === 'number' && item.paid_type > 0) || (typeof item.paid_type === 'string' && item.paid_type !== '' && item.paid_type !== '0' && item.paid_type !== 'free')) return true;
    const html = item.content || item.content_html || item.detail || '';
    return typeof html === 'string' && html.length > 0 && PAYWALL_HTML_RE.test(html);
  };

  function contentOf(item) {
    if (typeof item?.content_html === 'string') return item.content_html;
    if (typeof item?.content === 'string') return item.content;
    if (typeof item?.detail === 'string') return item.detail;
    return '';
  }
  function readEmbedded() {
    const node = document.querySelector('#js-initialData');
    if (!node || embeddedNode === node.textContent) return;
    embeddedNode = node.textContent;
    try {
      const data = JSON.parse(node.textContent);
      const entities = data.initialState?.entities || data.entities || {};
      for (const [plural,kind] of [['answers','answer'],['articles','article'],['pins','pin'],['questions','question']]) {
        for (const [id,item] of Object.entries(entities[plural] || {})) if (item) embedded.set(`${kind}:${id}`,item);
      }
      const stack = [data.initialState?.topstory, data.initialState?.search];
      while (stack.length) {
        const item = stack.pop();
        if (!item || typeof item !== 'object') continue;
        const kind = kindOf(item.type);
        if (kind && item.id && (typeof item.id !== 'number' || Number.isSafeInteger(item.id))) {
          const key = `${kind}:${item.id}`;
          const previous = embedded.get(key);
          if (!previous || contentOf(item).length > contentOf(previous).length) embedded.set(key,item);
        }
        for (const child of Object.values(item)) if (child && typeof child === 'object') stack.push(child);
      }
    } catch { /* The script can be delivered incrementally. */ }
  }
  function numericID(raw, name, value) {
    if (typeof value === 'number' && !Number.isSafeInteger(value)) return raw.match(new RegExp(`"${name}"\\s*:\\s*(\\d+)`))?.[1] || '';
    return /^\d+$/.test(String(value || '')) ? String(value) : '';
  }
  function identity(card) {
    let id='',kind='',question='';
    const foreign='.Comments-container,.CommentsV2,.CommentListV2,.CommentList,.CommentsForOia,.CommentItem,.CommentV2,.CommentContent,.CommentItem-content,.CommentV2-content,.zd-comments-scope,.zd-comment-item,.zd-comment-body,[data-comment-id],.Modal,.Modal-content,[role="dialog"],[role="tooltip"],.Popover-content,.RichText,.ztext,.zd-card-body,.zd-card-summary,.zd-reading-fallback,.LinkCard,.LinkCardV2,.RichText-LinkCard,.zd-link-embed,blockquote,pre,code,[contenteditable="true"],.Editable';
    const primary='.AnswerItem,.ArticleItem,.PinItem,.Post-Main,.ZvideoItem';
    const own = node => !node.closest(foreign) && (!card.contains(node) || node === card || !node.closest(primary) || node.closest(primary) === card);
    const nodes=[];
    for (let node=card,depth=0;node && depth<4;node=node.parentElement,depth++) nodes.push(node);
    nodes.push(...card.querySelectorAll('[data-zop], [data-za-extra-module]'));
    for (const node of nodes) {
      if (!own(node)) continue;
      const raw=node.getAttribute('data-zop');
      if (raw) try {
        const item=JSON.parse(raw); const type=kindOf(item.type);
        const token=numericID(raw,'itemId',item.itemId);
        if (type && token) {id=token;kind=type;break;}
      } catch { /* Not every tracking field describes a content item. */ }
      const extra=node.getAttribute('data-za-extra-module');
      if (extra) try {
        const item=JSON.parse(extra).card?.content;
        const type=kindOf(item?.type),token=numericID(extra,'token',item?.token);
        if(type && token) {id=token;kind=type;break;}
      } catch { /* Ignore unrelated tracking data. */ }
    }
    let detail='';
    for (const anchor of card.querySelectorAll('a[href], [itemprop="url"][content]')) {
      if (!own(anchor)) continue;
      try {
        const url=new URL(anchor.href || anchor.getAttribute('content'),location.href);
        if(!['www.zhihu.com','zhihu.com','zhuanlan.zhihu.com','localhost','127.0.0.1'].includes(url.hostname))continue;
        const answer=url.pathname.match(/^\/question\/(\d+)\/answer\/(\d+)/);
        const article=url.hostname==='zhuanlan.zhihu.com' && url.pathname.match(/^\/p\/(\d+)/);
        const pin=url.pathname.match(/^\/pin\/(\d+)/);
        const video=url.pathname.match(/^\/zvideo\/(\d+)/);
        if(answer && (!id || id===answer[2])) {id=answer[2];kind='answer';question=answer[1];detail=url.href;break;}
        if(article && (!id || id===article[1])) {id=article[1];kind='article';detail=url.href;break;}
        if(pin && (!id || id===pin[1])) {id=pin[1];kind='pin';detail=url.href;break;}
        if(video && (!id || id===video[1])) {id=video[1];kind='zvideo';detail=url.href;break;}
      } catch { /* Ignore JavaScript and malformed links. */ }
    }
    if (!id && card.matches('.Post-Main')) {
      const found=location.pathname.match(/^\/p\/(\d+)/);
      if(found) {id=found[1];kind='article';detail=location.href;}
    }
    if (!question) question=[...card.querySelectorAll('.ContentItem-title a')].find(own)?.pathname.match(/^\/question\/(\d+)/)?.[1] || '';
    if(kind==='answer' && !detail && question) detail=new URL(`/question/${question}/answer/${id}`,'https://www.zhihu.com').href;
    if(kind==='article' && !detail) detail=`https://zhuanlan.zhihu.com/p/${id}`;
    return {id,kind,question,detail,key:kind && id ? `${kind}:${id}` : ''};
  }
  function countOf(item, keys) {
    if (!item || typeof item !== 'object') return undefined;
    for (const value of keys) {
      if (typeof value === 'number' && Number.isFinite(value) && value >= 0) return Math.floor(value);
      if (typeof value === 'string' && /^\d+$/.test(value.trim())) return Number(value.trim());
    }
    return undefined;
  }
  function reactionFields(item) {
    if (!item || typeof item !== 'object') return {};
    const stats = item.reaction?.statistics || {};
    const rel = item.reaction?.relation || item.relationship || {};
    const favorites = countOf(item, [
      item.favlists_count, item.favlistsCount,
      item.favorite_count, item.favoriteCount,
      stats.favorites, stats.favlists_count,
    ]);
    const likes = countOf(item, [
      item.thanks_count, item.thanksCount,
      item.liked_count, item.likedCount,
      item.like_count, item.likeCount,
      item.emoji_reaction?.like_count,
      stats.like_count, stats.thanks_count,
    ]);
    const comments = countOf(item, [item.comment_count, item.commentCount, stats.comment_count]);
    const isFavorited = Boolean(item.is_favorited ?? item.isFavorited ?? rel.is_favorited ?? rel.faved);
    const isLiked = Boolean(item.is_thanked ?? item.isThanked ?? item.is_liked ?? item.isLiked ?? rel.is_thanked ?? rel.is_liked ?? rel.liked ?? item.emoji_reaction?.like_has_set);
    return {favorites, likes, comments, isFavorited, isLiked};
  }
  function normalize(item, ref, source) {
    const html=contentOf(item);
    let titleImage=null;
    const titleSource=ref.kind==='article'?(item.title_image||item.titleImage):null;
    if(typeof titleSource==='string')try {
      const url=new URL(titleSource);
      if(/^https?:$/.test(url.protocol))titleImage={url:url.href,label:typeof item.title==='string'?item.title.trim():''};
    }catch{}
    const reactions=reactionFields(item);
    return {html,plain:text(html),author:item.author || {},created:item.created_time || item.createdTime || item.created,
      updated:item.updated_time || item.updatedTime || item.updated,votes:item.voteup_count ?? item.voteupCount,
      ...reactions,isPaid:paid(item),isPromo:promo(item),source,ref,titleImage};
  }
  function isFull(item) {
    const html=contentOf(item);
    if (!html) return false;
    if (item.is_normal === false || item.is_truncated === true || item.isTruncated === true) return false;
    const excerpt=item.excerpt || item.excerpt_new || '';
    // An excerpt stored under a list-content field is never accepted as full.
    return !excerpt || text(html)!==text(excerpt) || !/(?:\.\.\.|…|阅读全文)\s*$/.test(text(html));
  }
  const includeTier = {answer:0, article:0, pin:0, question:0};
  function includeCandidates(kind) {
    const base=`${kind==='question'?'detail,':kind==='pin'?'content_html,':''}content,excerpt,created_time,updated_time,voteup_count,paid_info,answer_type`;
    if (kind==='answer') {
      return [
        `${base},comment_count,thanks_count,favlists_count,relationship.is_thanked,is_favorited`,
        `${base},comment_count,thanks_count,favlists_count`,
        `${base},comment_count,thanks_count`,
        base,
      ];
    }
    if (kind==='article') {
      return [
        `${base},comment_count,favlists_count,liked_count`,
        base,
      ];
    }
    if (kind==='pin') {
      return [
        `${base},comment_count,favlists_count,favorite_count,like_count`,
        base,
      ];
    }
    return [base];
  }
  async function api(ref) {
    const site=ref.kind==='article' ? 'https://zhuanlan.zhihu.com' : 'https://www.zhihu.com';
    const path=ref.kind==='article' ? `/api/articles/${ref.id}` : `/api/v4/${ref.kind==='question'?'questions':ref.kind==='pin'?'pins':'answers'}/${ref.id}`;
    const candidates=includeCandidates(ref.kind);
    const start=Math.min(includeTier[ref.kind] || 0, candidates.length - 1);
    let response=null;
    for (let i=start; i<candidates.length; i++) {
      const url=new URL(path,location.hostname==='localhost'||location.hostname==='127.0.0.1' ? location.origin : site);
      url.searchParams.set('include',candidates[i]);
      response=await fetch(url,{credentials:'include',headers:{Accept:'application/json'},signal:AbortSignal.timeout(12000)});
      if (response.ok) { includeTier[ref.kind]=i; break; }
      if (response.status!==400 || i===candidates.length-1) break;
      includeTier[ref.kind]=i+1;
    }
    if(!response || !response.ok) throw new Error(`HTTP ${response?.status || 0}`);
    const item=await response.json();
    if(paid(item) || promo(item)) return normalize(item,ref,'api');
    if(!isFull(item)) throw new Error('Full content missing');
    return normalize(item,ref,'api');
  }
  async function detailPage(ref) {
    if (!ref.detail) throw new Error('No detail URL');
    const response=await fetch(ref.detail,{credentials:'include',signal:AbortSignal.timeout(12000)});
    if(!response.ok) throw new Error(`HTTP ${response.status}`);
    const doc=new DOMParser().parseFromString(await response.text(),'text/html');
    const script=doc.querySelector('#js-initialData');
    if(script) try {
      const data=JSON.parse(script.textContent),entities=data.initialState?.entities || data.entities || {};
      const item=entities[ref.kind==='question'?'questions':ref.kind==='article'?'articles':ref.kind==='pin'?'pins':'answers']?.[ref.id];
      if(item && (paid(item)||promo(item)||isFull(item))) return normalize(item,ref,'detail-data');
    } catch { /* The visible full document is also a valid full-content source. */ }
    if (doc.querySelector('.KfeCollection-PurchaseBtn,.KfeCollection-PurchaseButton,.KfeCollection-PaidAnswerFooter,.KfeCollection-Paywall,.KfeCollection-PaywallCard,.KfeCollection-VipCard,[class*="Paywall"],[class*="PaidAnswer"]') || PAYWALL_HTML_RE.test(doc.body?.innerHTML || '')) {
      return {html:'',plain:'',author:{},source:'detail-page',ref,isPaid:true,isPromo:false};
    }
    const content=doc.querySelector(ref.kind==='question'?'.QuestionHeader-detail .RichText, .QuestionRichText .RichText, .QuestionHeader-detail .ztext':'.AnswerItem .RichText, .Post-RichText, .PinItem-remainContentRichText');
    if(!content || content.closest('.RichContent.is-collapsed')) throw new Error('No public full content');
    return {html:content.innerHTML,plain:content.textContent.trim(),author:{},source:'detail-page',ref,isPaid:false,isPromo:PROMO_HTML_RE.test(content.innerHTML)};
  }
  async function resolve(ref) {
    readEmbedded();
    const item=embedded.get(ref.key);
    if(item && (paid(item) || promo(item))) return normalize(item,ref,'embedded');
    const backfill=result=>{
      if (!item || !result) return result;
      const extra=reactionFields(item);
      if (result.favorites===undefined && extra.favorites!==undefined) result.favorites=extra.favorites;
      if (result.likes===undefined && extra.likes!==undefined) result.likes=extra.likes;
      if (result.comments===undefined && extra.comments!==undefined) result.comments=extra.comments;
      if (!result.isFavorited && extra.isFavorited) result.isFavorited=true;
      if (!result.isLiked && extra.isLiked) result.isLiked=true;
      return result;
    };
    // A real detail request is made for every list card; the list excerpt is
    // never used for the new two-line summary, even if named "content".
    try {return backfill(await api(ref));} catch(error) {
      if(item && isFull(item)) return normalize(item,ref,'embedded');
      try {return backfill(await detailPage(ref));} catch {throw error;}
    }
  }
  function drain() {
    while(running<3 && queue.length) {
      const task=queue.shift();running++;
      resolve(task.ref).then(task.resolve,task.reject).finally(()=>{running--;drain();});
    }
  }
  function load(ref) {
    if(!ref.key) return Promise.reject(new Error('Content identity missing'));
    if(!cache.has(ref.key)) cache.set(ref.key,new Promise((resolve,reject)=>{queue.push({ref,resolve,reject});drain();}));
    return cache.get(ref.key);
  }
  const videoCache=new Map();
  function videoReference(value) {
    try {
      let parsed=new URL(value,location.href);
      for(let count=0;count<2 && parsed.hostname==='link.zhihu.com';count++) {
        const target=parsed.searchParams.get('target');if(!target)return null;
        parsed=new URL(target);
      }
      const id=parsed.hostname==='www.zhihu.com' && /^https?:$/.test(parsed.protocol) && parsed.pathname.match(/^\/video\/(\d{5,25})\/?$/)?.[1];
      return id?{id,url:'https://www.zhihu.com/video/'+id}:null;
    }catch{return null;}
  }
  function video(id,options={}) {
    id=String(id||'');
    if(!/^\d{5,25}$/.test(id))return Promise.reject(new Error('Invalid native video id'));
    const previous=videoCache.get(id),now=Date.now();
    if(previous && (previous.pending || previous.expiresAt>now && !(options.refresh&&previous.failed)))return previous.promise;
    const record={pending:true,expiresAt:0,failed:false};
    const url=value=>{try{const result=new URL(value);return /^https?:$/.test(result.protocol)?result.href:'';}catch{return '';}};
    record.promise=(async()=>{
      // Public player metadata: no account token, cookies or persistent store.
      const response=await fetch('https://lens.zhihu.com/api/videos/'+id,{credentials:'omit',headers:{Accept:'application/json'},signal:AbortSignal.timeout(8000)});
      if(!response.ok)throw new Error('Native video metadata HTTP '+response.status);
      const data=await response.json();
      const candidates=Object.values(data.playlist||{}).filter(item=>item&&typeof item==='object'&&url(item.play_url)&&(/mp4/i.test(item.format||'')||/\.mp4(?:[?#]|$)/i.test(item.play_url))).sort((a,b)=>(Number(b.width)||0)*(Number(b.height)||0)-(Number(a.width)||0)*(Number(a.height)||0));
      if(!candidates.length)throw new Error('Native video has no playable file');
      const href=url(candidates[0].play_url),parsed=new URL(href),clock=Date.parse(response.headers.get('date')||'')||Date.now();
      const expiry=[parsed.searchParams.get('expiration'),parsed.searchParams.get('expires'),parsed.searchParams.get('auth_key')?.match(/^(\d{10,13})(?:-|$)/)?.[1]].map(Number).filter(value=>Number.isFinite(value)&&value>1e9).map(value=>value>1e12?value:value*1000);
      const signedDeadline=expiry.length?Math.min(...expiry)-clock+Date.now()-15000:Infinity;
      if(signedDeadline<=Date.now())throw new Error('Native video file expired');
      const expiresAt=Math.min(Date.now()+120000,signedDeadline);
      record.expiresAt=expiresAt;
      return {id,href,poster:url(data.cover_info?.thumbnail||''),title:typeof data.title==='string'?data.title.trim().slice(0,240):'',duration:Number(data.duration)||0,expiresAt};
    })().catch(error=>{record.failed=true;record.expiresAt=Date.now()+15000;throw error;}).finally(()=>{record.pending=false;});
    videoCache.set(id,record);return record.promise;
  }
  function fragment(html) {
    const doc=new DOMParser().parseFromString(String(html || ''),'text/html');
    for(const node of doc.querySelectorAll('script,style,link,object,embed,base,meta')) node.remove();
    for(const node of doc.querySelectorAll('*')) {
      for(const attr of [...node.attributes]) if(/^on/i.test(attr.name) || /^(?:javascript|vbscript):/i.test(attr.value.trim())) node.removeAttribute(attr.name);
      if(node.matches('iframe')) {node.dataset.src=node.getAttribute('src') || node.getAttribute('data-src') || '';node.removeAttribute('src');node.removeAttribute('srcdoc');node.setAttribute('sandbox','');}
      if(node.matches('video,audio')) {node.removeAttribute('autoplay');node.preload='none';}
      if(node.matches('a[href]') && videoReference(node.getAttribute('href')))node.classList.add('VideoCard');
    }
    const result=document.createDocumentFragment();
    for(const child of [...doc.body.childNodes]) result.append(document.importNode(child,true));
    return result;
  }
  globalThis.__ZD_DATA__={identity,load,video,videoReference,fragment,text,paid,promo,isPromoAttachedInfo};
})();
