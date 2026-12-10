(() => {
  'use strict';
  if (document.documentElement.dataset.zdCards) return;
  document.documentElement.dataset.zdCards = 'true';
  const DATA=globalThis.__ZD_DATA__;
  const QUESTION_CARD=':is(.Search-container,.SearchMain,.SearchMain-mainColumn,.SearchResults,.SearchResult-list,[data-za-detail-view-path-module="SearchResultList"]) :is(.QuestionItem,.SearchResult-Card[data-za-detail-view-path-module="QuestionItem"])';
  const CARD='.AnswerItem, .ArticleItem, .PinItem, .Post-Main, .ZvideoItem, '+QUESTION_CARD;
  const COMMENTS='.Comments-container, .CommentsV2, .CommentListV2, .CommentItem, .CommentV2, .zd-comments-scope';
  const OVERLAY='.zd-annotation-shell,.zd-annotation-toolbar,.HighlightPopover,.AnnotationPopover,.SelectionToolbar,.AnnotationToolbar,.Popover-content,[role="dialog"],[role="tooltip"]';
  const CONTROL=`a,button,input,textarea,select,label,u,mark,[data-annotation-id],[data-highlight-id],.highlight-wrap,.has-comments,.RichText-Annotation,.ztext-annotation,[contenteditable="true"],[role="button"],[role="menu"],[role="dialog"],.zd-image-placeholder,.zd-video-placeholder,.zd-annotation-shell,.Popover-content,${COMMENTS}`;
  const NATIVE_ANNOTATION='.highlight-wrap,.has-comments,[data-highlight-id],[data-annotation-id],.RichText-Annotation,.ztext-annotation';
  const ANNOTATION_IDENTITY=NATIVE_ANNOTATION+',.zd-summary-annotation';
  const ANNOTATION_CONTROL=`a[href],button,input,textarea,select,label,[contenteditable="true"],[role="button"],[role="menu"],[role="dialog"],.zd-image-placeholder,.zd-video-placeholder,math,.katex,.MathJax,mjx-container,.ztext-math,${OVERLAY},${COMMENTS}`;
  const states=new Map();
  const paidOuterOwners=new WeakMap();
  const titleSourceOwners=new WeakMap();
  let voteLayer;
  let questionFill=null;
  let confirmedViewAllRoute='';
  function articleDetail(card) {return card.matches('.Post-Main') && /^\/p\/\d+\/?$/.test(location.pathname);}
  const answerTokens=new WeakMap();let answerSerial=0;
  let frame=0,voteFrame=0;
  const clean=value=>(value || '').replace(/[\u200b-\u200d\ufeff]/g,'').replace(/\s+/g,' ').trim();
  function textOf(node) {return clean(node?.textContent);}
  function cardIdentity(card) {
    if(!card.matches(QUESTION_CARD))return DATA.identity(card);
    // A question is a distinct search-result schema, not an answer id. Its
    // original description/loader supplies reading DOM; never request answers.
    for(const link of card.querySelectorAll('.ContentItem-title a[href],.QuestionItem-title a[href],a[href]')) {
      if(link.closest('.RichText,.ztext,'+COMMENTS))continue;
      try {
        const url=new URL(link.getAttribute('href'),location.href);
        const id=url.pathname.match(/^\/question\/(\d+)\/?$/)?.[1];
        if(id && /^(?:www\.)?zhihu\.com$|^(?:localhost|127\.0\.0\.1)$/.test(url.hostname))return {id,kind:'question',question:id,detail:url.href,key:'question:'+id};
      }catch{}
    }
    return {id:'',kind:'question',question:'',detail:'',key:''};
  }
  function actionRows(state) {
    const selector='.ContentItem-actions,.RichContent-actions,.SearchItem-actions,.SearchResult-actions,.Post-SideActions';
    return [...state.card.querySelectorAll(selector)].filter(node=>node.closest(CARD)===state.card && !node.closest(COMMENTS) && !node.querySelector(selector));
  }
  function nativeBody(card) {
    const accepted=states.get(card)?.acceptedNativeBody;
    if(accepted?.isConnected && accepted.closest(CARD)===card && !accepted.closest(`${COMMENTS},${OVERLAY},.RichContent.is-collapsed,.RichContent-inner.is-collapsed`))return accepted;
    for(const selector of ['.RichContent-inner .RichText','.Post-RichText','.PinItem-remainContentRichText','.RichContent-inner','.RichText','.PinItem-content']) {
      const node=[...card.querySelectorAll(selector)].find(node=>node.closest(CARD)===card && !node.closest(`${COMMENTS},${OVERLAY},.zd-owned-content,[contenteditable="true"],.Editable`));
      if(node)return node;
    }
  }
  function discussionSurface(card) {
    const group=card.closest('.HotLanding-contentListWithoutRelated,.HotLanding-contentList');
    if(!group || !(/^\/search(?:\/|$)/.test(location.pathname) || group.closest('.Search-container,.SearchMain,.SearchMain-mainColumn')))return null;
    const title=[...group.querySelectorAll('.HotLanding-ListTitle')].find(node=>textOf(node)==='最新讨论' && !node.closest(CARD));
    const wrapper=group.querySelector(':scope > .HotLanding-contentWrapper');
    const item=card.closest('.HotLanding-contentItem');
    if(!title || !wrapper || item?.parentElement!==wrapper)return null;
    const items=[...wrapper.children].filter(node=>node.matches('.HotLanding-contentItem') && node.querySelector(CARD));
    if(!items.includes(item))return null;
    const add=(node,...names)=>{for(const name of names)if(!node.classList.contains(name))node.classList.add(name);};
    const remove=(node,...names)=>{for(const name of names)if(node.classList.contains(name))node.classList.remove(name);};
    add(title,'zd-layout-hidden');
    add(group,'zd-search-discussion-shell');add(wrapper,'zd-search-discussion-shell');
    // The outer result's white surface originally encloses every discussion.
    // Peel only ancestors dedicated to this group; unrelated search results
    // and the search column remain intact.
    for(let node=group;node && !node.matches('main,.Search-container,.SearchMain,.SearchMain-mainColumn');node=node.parentElement) {
      if([...node.querySelectorAll(CARD)].some(other=>!group.contains(other)))break;
      add(node,'zd-search-discussion-shell');
      remove(node,'zd-search-card-surface','zd-search-content-path');
      if(node!==group && node.matches('.Card,.SearchResult-Card'))break;
    }
    for(const surface of items) {
      add(surface,'zd-search-discussion-item','zd-search-card-surface');
      remove(surface,'zd-search-content-path','zd-search-discussion-shell');
      for(const stats of surface.querySelectorAll('.HotLanding-contentItemCount'))if(!stats.closest(CARD))add(stats,'zd-layout-hidden');
      for(const source of surface.querySelectorAll(CARD+',.ContentItem-title')) {
        for(let node=source;node && node!==surface;node=node.parentElement) {
          add(node,'zd-search-content-path');
          remove(node,'zd-search-card-surface');
        }
      }
    }
    return item;
  }
  function outerCard(card) {return discussionSurface(card) || card.closest('.TopstoryItem') || card.closest('.SearchResult-Card') || card.closest('.List-item') || card.closest('.AnswerCard') || card.closest('.Card') || card;}
  function railBoundary(state) {
    const discussion=discussionSurface(state.card);if(discussion)return discussion;
    const search=state.card.closest('.Search-container') || state.card.closest('.SearchMain') || state.card.closest('.SearchMain-mainColumn') ||
      (/^\/search(?:\/|$)/.test(location.pathname)?state.card.closest('main,.App-main'):null);
    if(search) {
      let boundary=state.outer;
      for(let node=state.card;node && search.contains(node);node=node.parentElement) {
        const style=getComputedStyle(node);
        const painted=/^rgba?\(255,\s*255,\s*255(?:,\s*1)?\)$/.test(style.backgroundColor) &&
          (parseFloat(style.borderLeftWidth)>0 || parseFloat(style.borderRightWidth)>0 || parseFloat(style.borderTopLeftRadius)>0);
        if(node.matches('.Card,.SearchResult-Card,.SearchResult-CardWrapper,.SearchResult-item') || painted)boundary=node;
        if(node===search)break;
      }
      boundary.classList.add('zd-search-card-surface');
      for(let node=state.card;node && node!==boundary;node=node.parentElement)node.classList.add('zd-search-content-path');
      return boundary;
    }
    const profile=state.card.closest('.Profile-mainColumn,.zd-profile-main');
    if(!profile)return state.outer;
    let boundary=state.outer;
    // Profile rows share one white feed surface. Position the rail outside that
    // surface, while retaining each individual row for its vertical position.
    for(let node=state.outer;node && profile.contains(node);node=node.parentElement) {
      if(node.matches('.Card,.zd-profile-feed-surface'))boundary=node;
      if(node===profile)break;
    }
    return boundary;
  }
  function moreButton(card) {
    return [...card.querySelectorAll('.ContentItem-more,.ContentItem-expandButton,.RichContent-more,.RichContent-expandButton,button')]
      .find(node=>node.closest(CARD)===card && !node.closest(`${COMMENTS},${OVERLAY}`) && /^(?:阅读全文|展开全文|查看全文|展开全部)(?:\s*[⌄∨v])?$/.test(textOf(node)));
  }
  function hideNativeControls(card) {
    for(const node of card.querySelectorAll('.ContentItem-more,.ContentItem-expandButton,.RichContent-more,.RichContent-expandButton,.RichContent-collapsedText,button')) {
      if(node.closest(`${COMMENTS},${OVERLAY}`)) continue;
      if(node.matches('.ContentItem-more,.ContentItem-expandButton,.RichContent-more,.RichContent-expandButton') || /^(?:阅读全文|展开全文|查看全文|展开全部|收起|收起全文|收起回答)(?:\s*[⌄∨∧v])?$/.test(textOf(node))) node.classList.add('zd-card-native-more');
    }
  }
  function excerptName(card) {
    const raw=card.getAttribute('data-zop') || card.querySelector('[data-zop]')?.getAttribute('data-zop');
    if(raw) try {const value=JSON.parse(raw).authorName;if(value)return value;} catch{}
    const prefix=card.querySelector('.RichContent-collapsedText .UserLink,.RichContent-collapsedText .UserLink-link');
    return textOf(prefix);
  }
  function originalSignature(author) {
    const source=author?.querySelector('.AuthorInfo-signature') || author?.querySelector('.AuthorInfo-headline') || author?.querySelector('.AuthorInfo-detail');
    if(!source) return '';
    const clone=source.cloneNode(true);
    for(const node of clone.querySelectorAll('svg,img,.UserBadge,.Badge,.AuthorInfo-badge,.zd-layout-hidden,.zd-hidden')) node.remove();
    for(const node of clone.querySelectorAll('.AuthorInfo-badgeText')) if(/^(?:作者|答主|提问者|盐选会员|优秀答主)$/.test(textOf(node))) node.remove();
    return textOf(clone);
  }
  function restoreAuthorHover(state,link) {
    if(link.dataset.zdAuthorHover)return;
    link.dataset.zdAuthorHover='true';
    const close=()=>{clearTimeout(state.hoverTimer);state.hoverTimer=setTimeout(()=>{if(state.hoverCard)state.hoverCard.hidden=true;},140);};
    link.addEventListener('pointerenter',()=>{
      clearTimeout(state.hoverTimer);
      const author={...state.nativeAuthor,...state.data?.author};
      if(!author?.name)return;
      if(!state.hoverCard?.isConnected) {
        const popup=document.createElement('div');popup.className='zd-user-popover zd-owned-user-popover';
        const avatar=author.avatar_url || author.avatarUrl;
        if(avatar)try{
          const url=new URL(avatar,location.href);
          if(['https:','http:'].includes(url.protocol)) {
            const img=document.createElement('img');img.className='zd-keep-avatar';img.src=url.href;img.alt=author.name;popup.append(img);
          }
        }catch{}
        const content=document.createElement('div');
        const name=document.createElement('a');name.href=link.href;name.textContent=author.name;
        const headline=document.createElement('div');headline.className='zd-owned-user-headline';headline.textContent=DATA.text(author.headline || '');
        content.append(name,headline);popup.append(content);document.body.append(popup);state.hoverCard=popup;
        popup.addEventListener('pointerenter',()=>clearTimeout(state.hoverTimer));popup.addEventListener('pointerleave',close);
      }
      const popup=state.hoverCard;popup.hidden=false;
      const box=popup.getBoundingClientRect(),rect=link.getBoundingClientRect();
      popup.style.left=`${Math.max(8,Math.min(rect.left,innerWidth-box.width-8))}px`;
      popup.style.top=`${Math.max(8,Math.min(rect.bottom+8,innerHeight-box.height-8))}px`;
    });
    link.addEventListener('pointerleave',close);
  }
  function updateIntro(state) {
    const {card}=state;
    if(state.ref.kind==='question')return;
    // React replaces its author subtree when the native reader loads. Keep a
    // single presentation owned by this reader instead of moving those nodes
    // or switching between incompatible collapsed and expanded author trees.
    state.nativeAuthor ||= {};
    for(const original of card.querySelectorAll('.AuthorInfo,.Post-Author')) {
      if(original.closest(CARD)!==card || original.closest(COMMENTS))continue;
      const source=original.querySelector('.AuthorInfo-name a') || original.querySelector('.AuthorInfo-name') ||
        [...original.querySelectorAll('.UserLink-link,a[href*="/people/"]')].find(node=>textOf(node));
      const sourceLink=source?.closest('a[href]') || source?.querySelector('a[href]');
      if(textOf(source))state.nativeAuthor.name=textOf(source);
      if(sourceLink?.href)state.nativeAuthor.href=sourceLink.href;
      const avatar=original.querySelector('img');
      if(avatar?.src)state.nativeAuthor.avatar_url=avatar.src;
      const headline=originalSignature(original);
      if(headline)state.nativeAuthor.headline=headline;
      original.classList.add('zd-native-meta');
    }
    const nativeTimes=new Set(card.querySelectorAll('.ContentItem-time,.PinItem-time,.Post-Time,.SearchItem-time,.SearchResult-time,.SearchResult-CardTime,.ContentItem-actions time,.ContentItem-actions a[data-tooltip*="发布"],.ContentItem-actions a[data-tooltip*="编辑"]'));
    for(const node of actionRows(state).flatMap(row=>[...row.querySelectorAll('a,span,time')])) {
      if(node.querySelector('button,svg') || node.closest(COMMENTS))continue;
      if(/^(?:(?:发布于|编辑于|更新于)\s*)?(?:\d{4}[-/.年]\d{1,2}(?:[-/.月]\d{1,2}日?)?(?:\s+\d{1,2}:\d{2})?|\d{1,2}[-/.]\d{1,2}|\d+\s*(?:秒|分钟|小时|天|周|个月|年)前|刚刚|昨天|前天)(?:\s*[·•]\s*[^\d]{1,8})?$/.test(textOf(node)))nativeTimes.add(node);
    }
    for(const original of nativeTimes) {
      if(original.closest(CARD)!==card || original.closest(`${COMMENTS},.zd-owned-content,.zd-owned-intro`))continue;
      if(textOf(original))state.nativeTime=textOf(original);
      original.classList.add('zd-native-meta');
    }
    const intro=state.intro || document.createElement('div');
    if(!state.intro) {
      intro.className='zd-intro zd-owned-intro';intro.dataset.zdOwned='true';
      const name=document.createElement('a');name.className='zd-author-name zd-intro-name';
      const signature=document.createElement('span');signature.className='zd-author-signature zd-intro-signature';
      const time=document.createElement('time');time.className='zd-content-time zd-intro-time';
      intro.append(name,signature,time);state.intro=intro;
      restoreAuthorHover(state,name);
    }
    if(!intro.isConnected) {
      const title=card.querySelector('.ContentItem-title,.Post-Header');
      if(title)title.after(intro);else card.prepend(intro);
    }
    const name=intro.querySelector('.zd-intro-name');
    const signature=intro.querySelector('.zd-intro-signature');
    const time=intro.querySelector('.zd-intro-time');
    const author={...state.nativeAuthor,...state.data?.author};
    const authorName=author.name || state.nativeAuthor.name || excerptName(card);
    if(name.textContent!==authorName)name.textContent=authorName;
    if(name.hidden!==!authorName)name.hidden=!authorName;
    const href=author.url_token?`https://www.zhihu.com/people/${encodeURIComponent(author.url_token)}`:state.nativeAuthor.href;
    if(href && name.getAttribute('href')!==href)name.href=href;
    const value=DATA.text(author.headline || state.nativeAuthor.headline || '');
    if(signature.textContent!==value)signature.textContent=value;
    if(signature.hidden!==!value)signature.hidden=!value;
    let timeValue=state.nativeTime || '';
    if(state.data?.updated || state.data?.created) {
      const updated=Number(state.data.updated || state.data.created);
      const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(updated<1e12?updated*1000:updated));
      timeValue=`${state.data.updated && state.data.updated!==state.data.created?'编辑于':'发布于'} ${date}`;
    }
    if(time.textContent!==timeValue)time.textContent=timeValue;
    if(time.hidden!==!timeValue)time.hidden=!timeValue;
  }
  function rawVoteCount(button,state) {
    if(!button) return state.data?.votes;
    const walker=document.createTreeWalker(button,NodeFilter.SHOW_TEXT);let value='';
    for(let node;(node=walker.nextNode());) if(!node.parentElement.closest('svg,.zd-vote-count,.zd-vote-value')) value+=node.textContent;
    const number=/\d[\d.,]*(?:\s*[万亿kKwW])?\s*\+?/;
    const match=clean(value).match(number) || button.getAttribute('aria-label')?.match(number);
    return match?match[0].replace(/\s+/g,''):state.data?.votes;
  }
  function icon(up) {
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 16 16');svg.setAttribute('aria-hidden','true');
    const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',up?'M3 10l5-5 5 5':'M3 6l5 5 5-5');path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','1.8');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');svg.append(path);return svg;
  }
  function ensureVoteLayer() {
    if(!voteLayer?.isConnected) {
      voteLayer=document.createElement('div');voteLayer.className='zd-vote-layer';voteLayer.dataset.zdOwned='true';
      document.body.append(voteLayer);
    }
    return voteLayer;
  }
  function updateVotes(state) {
    const candidates=[...state.card.querySelectorAll('.VoteButton')].filter(node=>node.closest(CARD)===state.card&&!node.closest(COMMENTS));
    const up=candidates.find(node=>node.matches('.VoteButton--up') || /赞同|赞/.test(node.getAttribute('aria-label') || '')) || candidates[0];
    const down=candidates.find(node=>node.matches('.VoteButton--down') || /反对/.test(node.getAttribute('aria-label') || '')) || candidates.find(node=>node!==up);
    state.nativeVotes={up,down};
    if(!up){state.widget?.remove();state.widget=null;return;}
    for(const button of candidates) button.classList.add('zd-native-votes');
    for(const group of state.card.querySelectorAll('.VoteButtons,.VoteButton-group,.VoteButtonGroup')) group.classList.add('zd-native-votes');
    if(!state.widget?.isConnected) {
      const widget=document.createElement('div');widget.className='zd-vote-widget';widget.dataset.zdFor=state.ref.key || '';
      const top=document.createElement('button');top.className='zd-vote-up';top.type='button';top.setAttribute('aria-label','赞同');top.append(icon(true));
      const count=document.createElement('span');count.className='zd-vote-value zd-vote-count';
      const bottom=document.createElement('button');bottom.className='zd-vote-down';bottom.type='button';bottom.setAttribute('aria-label','反对');bottom.append(icon(false));
      widget.append(top,count,bottom);ensureVoteLayer().append(widget);state.widget=widget;state.count=count;
      top.addEventListener('click',()=>{state.nativeVotes.up?.click();schedule();});
      bottom.addEventListener('click',()=>{state.nativeVotes.down?.click();schedule();});
    }
    const value=String(rawVoteCount(up,state) ?? '');
    if(state.count.textContent!==value) state.count.textContent=value;
    state.widget.querySelector('.zd-vote-down').hidden=!down;
    for(const [selector,native] of [['.zd-vote-up',up],['.zd-vote-down',down]]) {
      const pressed=!!native && (native.classList.contains('is-active') || native.getAttribute('aria-pressed')==='true');
      const button=state.widget.querySelector(selector);
      button.classList.toggle('is-active',pressed);
      if(button.getAttribute('aria-pressed')!==String(pressed))button.setAttribute('aria-pressed',String(pressed));
    }
  }
  function formatCount(value) {
    const num=Number(value);
    if(!Number.isFinite(num) || num<0) return '';
    if(num>=10000) return `${(num/10000).toFixed(1).replace(/\.0$/,'')} 万`;
    return String(Math.floor(num));
  }
  function reactionIcon(kind) {
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','14');svg.setAttribute('height','14');
    svg.setAttribute('fill','currentColor');svg.setAttribute('aria-hidden','true');
    const path=document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',kind==='favorite'
      ?'M12 2.9c.45 0 .87.25 1.07.66l2.36 4.78 5.28.77c.98.14 1.37 1.35.66 2.04l-3.82 3.72.9 5.26c.17.98-.86 1.72-1.74 1.26L12 18.9l-4.71 2.49c-.88.46-1.91-.28-1.74-1.26l.9-5.26-3.82-3.72c-.71-.69-.32-1.9.66-2.04l5.28-.77 2.36-4.78c.2-.41.62-.66 1.07-.66Z'
      :'M12 20.6c-.3 0-.6-.1-.85-.3C6.1 16.2 3 13.15 3 9.25 3 6.22 5.38 4 8.35 4c1.66 0 3.16.78 3.65 1.98C12.49 4.78 13.99 4 15.65 4 18.62 4 21 6.22 21 9.25c0 3.9-3.1 6.95-8.15 11.05-.25.2-.55.3-.85.3Z');
    svg.append(path);
    return svg;
  }
  function fillNativeReactionCount(control,count,stateKey) {
    if(!Number.isFinite(count) || count<=0 || !stateKey || control.dataset.zdCountSynced===stateKey) return;
    const walker=document.createTreeWalker(control,NodeFilter.SHOW_TEXT);
    const nodes=[];
    while(walker.nextNode()) if(!walker.currentNode.parentElement?.closest('svg,script,style,.zd-zero-action-count,.zd-api-action-count')) nodes.push(walker.currentNode);
    const visible=clean(nodes.map(n=>n.nodeValue).join(' '));
    if(/[1-9１-９万亿]/.test(visible)) { control.dataset.zdCountSynced=stateKey; return; }
    if(visible && !/^(?:0|(?:取消|已)?(?:收藏|喜欢|点赞|赞同)|赞)$/.test(visible)) return;
    const formatted=formatCount(count);
    for(const zero of control.querySelectorAll('.zd-zero-action-count')) zero.remove();
    const target=nodes.find(n=>/^(?:0|(?:取消|已)?(?:收藏|喜欢|点赞|赞同)|赞)$/.test(clean(n.nodeValue)));
    if(target) {
      for(const apiSpan of control.querySelectorAll('.zd-api-action-count')) apiSpan.remove();
      target.nodeValue=formatted;
    } else {
      let span=control.querySelector('.zd-api-action-count');
      if(!span){span=document.createElement('span');span.className='zd-api-action-count';span.dataset.zdOwned='true';control.append(span);}
      span.textContent=formatted;
    }
    control.dataset.zdCountSynced=stateKey;
  }
  function syncActionReactions(state,rows,nativeByRow) {
    if(state.ref.kind==='question') return;
    const specs=[
      ['favorite',state.data?.favorites,state.data?.isFavorited,'收藏'],
      ['like',state.data?.likes,state.data?.isLiked,'喜欢'],
    ];
    for(const actions of rows) {
      const nativeMap=nativeByRow.get(actions) || new Map();
      if(state.pendingNativeAction) {
        const pendingNative=nativeMap.get(state.pendingNativeAction);
        if(pendingNative?.isConnected) {
          clearTimeout(state.pendingActionTimer);
          state.pendingNativeAction='';
          requestAnimationFrame(()=>{if(pendingNative.isConnected)pendingNative.click();});
        }
      }
      for(const [kind,count,active,title]of specs) {
        const nativeBtn=nativeMap.get(kind);
        const existingOwned=actions.querySelector(`:scope > .zd-owned-${kind}`);
        if(nativeBtn) {
          existingOwned?.remove();
          fillNativeReactionCount(nativeBtn,count,state.ref.key);
          continue;
        }
        if(!Number.isFinite(count)) {
          existingOwned?.remove();
          continue;
        }
        const formatted=formatCount(count);
        let btn=existingOwned;
        if(!btn) {
          btn=document.createElement('button');
          btn.type='button';
          btn.className=`Button Button--plain zd-owned-action zd-owned-${kind} zd-action-${kind}`;
          btn.dataset.zdOwned='true';
          const textNode=document.createElement('span');
          textNode.className='zd-owned-action-count';
          btn.append(reactionIcon(kind),textNode);
          btn.addEventListener('click',event=>{
            event.preventDefault();event.stopPropagation();
            clearTimeout(state.pendingActionTimer);
            state.pendingNativeAction=kind;
            state.pendingActionTimer=setTimeout(()=>{if(state.pendingNativeAction===kind)state.pendingNativeAction='';},3000);
            hydrateNative(state);
          });
          actions.append(btn);
        }
        const countEl=btn.querySelector('.zd-owned-action-count');
        if(countEl && countEl.textContent!==formatted) countEl.textContent=formatted;
        const aria=`${title} ${formatted}`;
        if(btn.getAttribute('aria-label')!==aria) btn.setAttribute('aria-label',aria);
        btn.classList.toggle('is-active',Boolean(active));
        if(btn.getAttribute('aria-pressed')!==String(Boolean(active))) btn.setAttribute('aria-pressed',String(Boolean(active)));
      }
    }
  }
  function alignActions(state) {
    const paths=new Set(),spacers=new Set(),ordered=new Map(),nativeByRow=new Map();
    const orderClasses=['zd-action-comment','zd-action-favorite','zd-action-like','zd-action-more'];
    const rows=actionRows(state);
    for(const previous of state.card.querySelectorAll('.zd-card-actions-row'))if(!rows.includes(previous))previous.classList.remove('zd-card-actions-row');
    for(const actions of rows) {
      actions.classList.add('zd-card-actions-row');
      const nativeKinds=new Map();
      nativeByRow.set(actions,nativeKinds);
      const controls=[...actions.querySelectorAll('button,a[role="button"],[role="button"]')].filter(node=>!node.querySelector('button') && !node.closest('.zd-native-votes,.VoteButton,.zd-card-toggle,.zd-card-native-more,.zd-owned-action,.Popover-content,[role="menu"]'));
      for(const control of controls) {
        const value=clean([control.getAttribute('aria-label'),control.getAttribute('title'),control.dataset.zdActionHint,textOf(control)].filter(Boolean).join(' '));
        const icon=[...control.querySelectorAll('svg')].map(node=>node.getAttribute('class')||'').join(' ');
        const kind=/评论|ChatBubble|Zi--Comment/i.test(value+' '+icon)?'comment':/收藏|Star|Bookmark|Favorite/i.test(value+' '+icon)?'favorite':/喜欢|Heart/i.test(value+' '+icon)?'like':/举报|更多|Flag|Dots|Ellipsis|Zi--More/i.test(value+' '+icon)?'more':'';
        if(!kind)continue;
        if(!nativeKinds.has(kind))nativeKinds.set(kind,control);
        let slot=control;
        // Order the complete native trigger group, including Popover, while
        // retaining its original children and delegated click handlers.
        while(slot.parentElement && slot.parentElement!==actions) {
          const parent=slot.parentElement;
          if(controls.some(other=>other!==control && parent.contains(other)))break;
          slot=parent;
        }
        ordered.set(slot,'zd-action-'+kind);
      }
      for(let node=actions.parentElement;node && node!==state.card;node=node.parentElement) {
        // Stop at the shared reading container. Only normalize wrappers whose
        // role is positioning this action row, preserving the card's padding.
        if(node.querySelector('.ContentItem-title,.zd-intro,.zd-card-summary,.zd-card-body,.zd-owned-content'))break;
        paths.add(node);
        for(const holder of node.querySelectorAll(':scope > .Sticky--holder,:scope > .StickyHolder')) {
          if(!textOf(holder) && !holder.querySelector('button,a,input,img,video,iframe,.RichText,.zd-card-body'))spacers.add(holder);
        }
      }
    }
    for(const node of state.card.querySelectorAll('.zd-actions-path'))if(!paths.has(node))node.classList.remove('zd-actions-path');
    for(const node of paths)node.classList.add('zd-actions-path');
    for(const node of state.card.querySelectorAll('.zd-action-spacer'))if(!spacers.has(node))node.classList.remove('zd-action-spacer');
    for(const node of spacers)node.classList.add('zd-action-spacer');
    for(const node of state.card.querySelectorAll(orderClasses.map(name=>'.'+name).join(','))) {
      if(node.classList.contains('zd-owned-action')) continue;
      for(const name of orderClasses)if(ordered.get(node)!==name)node.classList.remove(name);
    }
    for(const [node,name]of ordered)if(!node.classList.contains(name))node.classList.add(name);
    syncActionReactions(state,rows,nativeByRow);
  }
  function alignReadingEdges(root) {
    const ignored=OVERLAY+',script,style,noscript,button,input,textarea,select,figcaption,.zd-title-media-duplicate,.zd-title-leading-source,.zd-title-native-source,.zd-title-media-line,.zd-caption-source,.zd-native-meta,.zd-hidden,.zd-layout-hidden,.zd-image-source,.zd-media-source,.zd-image-block,.zd-image-spacer,.zd-card-probe-caption,.zd-card-probe-empty-media,[hidden]';
    const edge=(node,reverse)=>{
      if(node.nodeType===Node.TEXT_NODE)return node.nodeValue.trim()?node:null;
      if(!(node instanceof Element) || node!==root && node.matches(ignored))return null;
      if(node!==root && node.matches('img,math,.katex,.MathJax,mjx-container'))return node;
      const children=[...node.childNodes];if(reverse)children.reverse();
      for(const child of children){const found=edge(child,reverse);if(found)return found;}
      return null;
    };
    for(const [kind,reverse]of [['zd-reading-edge-start',false],['zd-reading-edge-end',true]]) {
      const wanted=new Set(),leaf=edge(root,reverse);
      for(let node=leaf instanceof Element?leaf:leaf?.parentElement;node && node!==root;node=node.parentElement)wanted.add(node);
      for(const old of root.querySelectorAll('.'+kind))if(!wanted.has(old))old.classList.remove(kind);
      for(const node of wanted)node.classList.add(kind);
    }
  }
  function alignReadingPaths(state) {
    const shell=state.body.closest('.zd-card-reading-shell') || state.body.closest('.RichContent') || state.card;
    const paths=new Set(),metadata=new Set();
    for(const source of [state.body,state.summary,state.fallback]) {
      for(let node=source?.parentElement;node && node!==shell && state.card.contains(node);node=node.parentElement)paths.add(node);
    }
    for(const anchor of state.card.querySelectorAll('.zd-native-meta')) {
      if(anchor.closest(CARD)!==state.card || anchor.closest(COMMENTS+','+OVERLAY+',.zd-intro,.zd-card-body,.zd-card-summary,.zd-reading-fallback'))continue;
      for(let node=anchor.parentElement;node && node!==shell && node!==state.card;node=node.parentElement) {
        if(paths.has(node) || node.querySelector('.zd-card-body,.zd-card-summary,.zd-reading-fallback,.ContentItem-actions,.zd-intro'))break;
        const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);let content=false;
        while(walker.nextNode())if(walker.currentNode.nodeValue.trim()&&!walker.currentNode.parentElement.closest('.zd-native-meta,script,style,svg')){content=true;break;}
        if(content || [...node.querySelectorAll('button,input,video,iframe,img,svg,a[href],math,.katex')].some(child=>!child.closest('.zd-native-meta,.zd-layout-hidden,.zd-hidden')))break;
        metadata.add(node);
      }
    }
    for(const node of state.card.querySelectorAll('.zd-card-reading-path'))if(!paths.has(node))node.classList.remove('zd-card-reading-path');
    for(const node of paths)node.classList.add('zd-card-reading-path');
    for(const node of state.card.querySelectorAll('.zd-reading-meta-empty'))if(!metadata.has(node))node.classList.remove('zd-reading-meta-empty');
    for(const node of metadata)node.classList.add('zd-reading-meta-empty');
    for(const root of [state.body,state.summary,state.fallback])if(root)alignReadingEdges(root);
  }
  function titleImageURL(image) {
    for(const name of imageWarning(image)?['data-original','data-thumbnail']:['data-original','data-actualsrc','data-src','src']) {
      const value=image.getAttribute(name);if(!value)continue;
      try {const url=new URL(value,location.href);if(/^https?:$/.test(url.protocol))return url.href;}catch{}
    }
    return '';
  }
  function imageWarning(image) {
    return image.hasAttribute('data-uncomfortable') || image.matches('.zd-card-media-source,.zd-title-media-source') && image.getAttribute('data-zd-image-warning')==='uncomfortable';
  }
  function imageEntryLabel(entry) {
    return (entry.warning?'[可能令人不适] ':'')+(entry.label || '查看图片');
  }
  function titleImageKey(value) {
    try {
      const url=new URL(value,location.href);
      const asset=/(^|\.)zhimg\.com$/.test(url.hostname)&&url.pathname.match(/\/(v2-[a-f\d]{16,})(?=[_.\/]|$)/i)?.[1];
      return asset?asset.toLowerCase():url.href;
    }catch{return '';}
  }
  function pureTitleImageShell(image,boundary) {
    let source=image;
    for(let parent=source.parentElement;parent&&parent!==boundary&&parent.matches('figure,p,div,span,a,picture,section');parent=source.parentElement) {
      if(parent.matches('.RichText,.ztext,.zd-card-body,.zd-reading-fallback') || [...parent.querySelectorAll('video,iframe,button,input,math,.katex')].some(node=>!node.closest('.zd-image-warning-mask')))break;
      const photos=[...parent.querySelectorAll('img')].filter(node=>!node.closest('noscript,.zd-image-warning-mask'));
      if(photos.length!==1)break;
      const walker=document.createTreeWalker(parent,NodeFilter.SHOW_TEXT);let prose=false;
      while(walker.nextNode())if(walker.currentNode.nodeValue.trim()&&!walker.currentNode.parentElement.closest('noscript,script,style,figcaption,.zd-image-warning-mask,.zd-caption-source,.zd-image-placeholder,.zd-image-run-end')){prose=true;break;}
      if(prose)break;
      source=parent;
    }
    return source;
  }
  function anonymousPostTitleImage(card) {
    if(!card?.matches('.Post-Main'))return null;
    const scope=card.closest('.Post-content')||card.parentElement;
    if(!scope || scope.querySelectorAll('.Post-Main').length!==1)return null;
    const metadata=card.querySelector(':scope > meta[itemprop="image"][content]');
    const key=metadata&&titleImageKey(metadata.getAttribute('content'));
    if(!key)return null;
    let source=card.previousElementSibling;
    while(source?.matches('script,style,template,noscript') || source?.matches('.zd-media-line') && [...source.children].every(node=>node.matches('.zd-image-placeholder,.zd-image-run-end')) && ![...source.childNodes].some(node=>node.nodeType===Node.TEXT_NODE&&node.nodeValue.trim()))source=source.previousElementSibling;
    if(!source || source.matches('.Post-Main,.Post-Header,.RichText,.ztext,.AuthorInfo,.Post-Author,.UserLink,.Avatar,.LinkCard,.zd-link-embed') || [...source.querySelectorAll('.Post-Main,.Post-Header,.RichText,.ztext,.AuthorInfo,.Post-Author,.UserLink,.Avatar,.LinkCard,.zd-link-embed,button,input,textarea,select,video,iframe,math,.katex')].some(node=>!node.closest('.zd-image-warning-mask')))return null;
    const photos=[...(source.matches('img')?[source]:[]),...source.querySelectorAll('img')].filter(image=>!image.closest('noscript,template,.zd-image-warning-mask')&&titleImageURL(image));
    if(photos.length!==1)return null;
    const image=photos[0];
    if(image.matches('[class*="avatar" i],.emoji,.Emoji,.ee_img,[eeimg],[data-tex],[data-formula]') || titleImageKey(titleImageURL(image))!==key)return null;
    const walker=document.createTreeWalker(source,NodeFilter.SHOW_TEXT);
    while(walker.nextNode())if(walker.currentNode.nodeValue.trim()&&!walker.currentNode.parentElement.closest('noscript,script,style,template,.zd-image-warning-mask,.zd-image-placeholder,.zd-image-run-end'))return null;
    return {image,source};
  }
  function anonymousTitleOwner(image) {
    if(!image?.matches('img') || image.closest('.Post-Main,.zd-title-media-line'))return null;
    const scope=image.closest('.Post-content'),card=scope?.querySelector('.Post-Main');
    return card&&anonymousPostTitleImage(card)?.image===image?card:null;
  }
  function nativeTitleImage(state,all=false) {
    if(!state.card.matches('.ArticleItem,.Post-Main'))return all?[]:null;
    const selector='.RichContent-cover img,.TitleImage img,img.TitleImage,.Post-TitleImage img,img.Post-TitleImage';
    let candidates=[...state.card.querySelectorAll(selector)];
    if(state.card.matches('.ArticleItem')&&state.body) {
      const titleKeys=new Set([state.data?.titleImage?.url,...[...state.card.querySelectorAll(':scope > meta[itemprop="image"][content]')].map(node=>node.getAttribute('content'))].filter(Boolean).map(titleImageKey));
      for(const image of state.card.querySelectorAll('img')) {
        // Current article lists use an otherwise anonymous image wrapper before
        // articleBody. Its own image metadata confirms the title-image role.
        if(candidates.includes(image)||image.closest('.RichText,.ztext,.zd-owned-content,.zd-image-warning-mask,.zd-title-media-line,.AuthorInfo,.UserLink,.Avatar,.LinkCard,.zd-link-embed,.VideoCard,'+COMMENTS)||state.body.contains(image)||!(image.compareDocumentPosition(state.body)&Node.DOCUMENT_POSITION_FOLLOWING)||!titleKeys.has(titleImageKey(titleImageURL(image))))continue;
        candidates.push(image);
      }
    }
    const anonymous=new Map();
    if(state.card.matches('.Post-Main') && !candidates.length) {
      const scope=state.card.closest('.Post-content')||state.card.parentElement;
      if(scope?.querySelectorAll('.Post-Main').length===1)candidates=[...scope.querySelectorAll('.TitleImage img,img.TitleImage,.Post-TitleImage img,img.Post-TitleImage')];
    }
    if(!candidates.length) {
      const found=anonymousPostTitleImage(state.card);
      if(found){candidates.push(found.image);anonymous.set(found.image,found.source);}
    }
    const priority=image=>(image.closest('.zd-owned-content')?2:0)+(image.closest('.TitleImage,.Post-TitleImage')?0:1);
    candidates.sort((a,b)=>priority(a)-priority(b));
    const found=[];
    for(const image of candidates) {
      if(image.closest('.zd-image-warning-mask,.zd-title-media-line,.zd-card-summary,.zd-card-measure-root,.LinkCard,.zd-link-embed,noscript') || image.closest(CARD)&&image.closest(CARD)!==state.card)continue;
      const url=titleImageURL(image);if(!url)continue;
      let source=anonymous.get(image)||image;
      if(!anonymous.has(image))for(let node=image;node && node!==state.card;node=node.parentElement) {
        if(node.matches('.RichContent-cover,.TitleImage,.Post-TitleImage'))source=node;
        if(node.matches('body,main,.Post-content'))break;
      }
      if(source===image)source=pureTitleImageShell(image,state.card);
      const previous=titleSourceOwners.get(source);
      const heading=state.card.querySelector('.ContentItem-title,.Post-Header h1');
      const nativeURL=[...state.card.querySelectorAll('.ContentItem-title a[href],[itemprop="url"][content]')].find(node=>!node.closest('.RichText,.ztext,.zd-card-body'));
      let confirmed=false;
      try {confirmed=new URL(nativeURL?.getAttribute('href')||nativeURL?.getAttribute('content'),location.href).pathname.match(/^\/p\/(\d+)\/?$/)?.[1]===state.ref.id;}catch{}
      if(state.card.matches('.Post-Main') && textOf(heading) && previous?.title!==textOf(heading))confirmed=true;
      if(previous&&previous.key!==state.ref.key&&previous.url===url&&!confirmed) {
        state.titleNativeSources ||= new Set();state.titleNativeSources.add(source);
        if(!source.classList.contains('zd-title-native-source'))source.classList.add('zd-title-native-source');
        globalThis.__ZD_TITLE_MEDIA__?.sync(source);
        continue;
      }
      titleSourceOwners.set(source,{key:state.ref.key,url,title:textOf(heading)});
      const caption=source.querySelector('figcaption'),alt=clean(image.getAttribute('alt'));
      const nativeLabel=textOf(caption)||(alt&&!/^(?:cover|image|图片|封面)$/i.test(alt)?alt:'');
      const media={source,image,url,key:titleImageKey(url),label:nativeLabel||'查看图片',warning:imageWarning(image),explicitLabel:!!nativeLabel,role:image.closest('.RichContent-cover')?'cover':'title'};
      if(!all)return media;
      found.push(media);
    }
    return all?found:null;
  }
  function leadingTitleDuplicate(root,image) {
    const explicit=image.closest('.TitleImage,.Post-TitleImage,.RichContent-cover');if(explicit&&root.contains(explicit))return true;
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
    while(walker.nextNode()) {
      const node=walker.currentNode;if(node===image)return true;
      const element=node instanceof Element?node:node.parentElement;
      if(element.closest('noscript,script,style,figcaption,.zd-image-warning-mask,.zd-caption-source,.zd-image-placeholder,.zd-image-run-end,.zd-native-meta'))continue;
      if(node.nodeType===Node.TEXT_NODE&&node.nodeValue.trim())return false;
      if(node instanceof Element&&node.matches('img,video,iframe,math,.katex'))return false;
    }
    return false;
  }
  function markTitleDuplicates(state,roots,probe=false) {
    const keys=new Set((state.titleRowMedia||[state.titleMedia]).filter(Boolean).map(media=>media.key)),nodes=new Set();
    if(keys.size)for(const root of roots.filter(Boolean))for(const image of root.querySelectorAll('img')) {
      const key=titleImageKey(titleImageURL(image));
      if(image.closest('.zd-image-warning-mask,.zd-title-media-line,noscript,.LinkCard,.zd-link-embed,.VideoCard,.GifPlayer,math,.katex') || !keys.has(key) || !leadingTitleDuplicate(root,image))continue;
      const caption=textOf(image.closest('figure')?.querySelector('figcaption'));
      if(caption) {
        state.titleCaptions ||= new Map();state.titleCaptions.set(key,caption);
        if(state.titleMedia?.key===key && !state.titleMedia.explicitLabel && state.titleMedia.label!==caption) {
          state.titleMedia.label=caption;
          if(state.titleMediaImage)state.titleMediaImage.alt=caption;
          if(state.titleMediaLine)globalThis.__ZD_TITLE_MEDIA__?.sync(state.titleMediaLine);
        }
      }
      nodes.add(pureTitleImageShell(image,root));
    }
    if(!probe) {
      const restored=[];
      for(const node of state.titleDuplicates||[])if(!nodes.has(node)){node.classList.remove('zd-title-media-duplicate');restored.push(node);}
      globalThis.__ZD_TITLE_MEDIA__?.sync(restored);
      state.titleDuplicates=nodes;
    }
    for(const node of nodes)if(!node.classList.contains('zd-title-media-duplicate'))node.classList.add('zd-title-media-duplicate');
    if(!probe)globalThis.__ZD_TITLE_MEDIA__?.sync([...nodes]);
    return nodes;
  }
  function leadingTitleMedia(root) {
    const media=summaryMedia(root,true,true),entries=new Map(media.map(entry=>[entry.node,entry])),captions=new Set(media.map(entry=>entry.captionNode).filter(Boolean)),result=[];
    let done=false;
    const visit=node=>{
      if(done)return;
      if(node.nodeType===Node.TEXT_NODE){if(node.nodeValue.trim())done=true;return;}
      if(!(node instanceof Element)||captions.has(node)||node.matches('script,style,noscript,template,figcaption,.zd-image-warning-mask,.zd-title-media-line,.zd-title-native-source,.zd-image-placeholder,.zd-image-run-end,.zd-image-spacer,.zd-caption-source,.zd-native-meta'))return;
      const entry=entries.get(node);
      if(entry){if(entry.kind==='image')result.push({...entry,key:titleImageKey(entry.url)});else done=true;return;}
      if(node.matches('img,video,iframe,math,.katex,.MathJax,mjx-container,svg,.LinkCard,.zd-link-embed')){done=true;return;}
      for(const child of node.childNodes)visit(child);
    };
    for(const child of root.childNodes)visit(child);
    return result;
  }
  function markTitleLeading(state,roots,probe=false) {
    const keys=new Set((state.titleRowMedia||[]).map(media=>media.key)),nodes=new Set();
    if(!articleDetail(state.card))for(const root of roots.filter(Boolean))for(const media of leadingTitleMedia(root))if(keys.has(media.key)) {
      nodes.add(pureTitleImageShell(media.node,root));
      if(media.captionNode)nodes.add(media.captionNode);
    }
    if(!probe) {
      const restored=[];
      for(const node of state.titleLeadingSources||[])if(!nodes.has(node)){node.classList.remove('zd-title-leading-source');restored.push(node);}
      state.titleLeadingSources=nodes;
      globalThis.__ZD_TITLE_MEDIA__?.sync(restored);
    }
    for(const node of nodes)if(!node.classList.contains('zd-title-leading-source'))node.classList.add('zd-title-leading-source');
    if(!probe)globalThis.__ZD_TITLE_MEDIA__?.sync([...nodes]);
  }
  function syncTitleMedia(state) {
    for(const source of state.titleNativeSources||[])if(!source.isConnected){source.classList.remove('zd-title-native-source');state.titleNativeSources.delete(source);}
    state.titleMediaSlots ||= new Map();
    const foundList=nativeTitleImage(state,true);
    for(const found of foundList) {
      if(!found.explicitLabel)found.label=state.titleCaptions?.get(found.key)||found.label;
      state.titleMediaSlots.set(found.role,{...found});
      state.titleNativeSources ||= new Set();state.titleNativeSources.add(found.source);
      if(!found.source.classList.contains('zd-title-native-source'))found.source.classList.add('zd-title-native-source');
    }
    const apiTitle=state.data?.titleImage;
    if(!articleDetail(state.card)&&apiTitle?.url)state.titleMediaSlots.set('api-title',{url:apiTitle.url,key:titleImageKey(apiTitle.url),label:apiTitle.label||'查看图片',explicitLabel:!!apiTitle.label,role:'title'});
    else state.titleMediaSlots.delete('api-title');
    // Metadata anticipates the title slot; native hydration replaces it. Sized
    // cover/title variants of the same asset share one entry, while distinct
    // images remain adjacent in this same folded reading row.
    const nativeTitle=state.titleMediaSlots.get('title'),metadataTitle=state.titleMediaSlots.get('api-title');
    const titleMedia=nativeTitle?{...nativeTitle,label:nativeTitle.explicitLabel?nativeTitle.label:metadataTitle?.key===nativeTitle.key?metadataTitle.label:nativeTitle.label}:metadataTitle;
    const base=[state.titleMediaSlots.get('cover'),titleMedia].filter(Boolean);
    const media=base[0];if(!media)return;
    state.titleMedia=media;state.titleRowMedia=base;
    let leading=[];
    if(!articleDetail(state.card)) {
      if(state.nativeFull)leading=leadingTitleMedia(state.body);
      else if(state.data?.html) {
        const cacheKey=state.data.html+'|'+base.map(item=>item.key).join('|');
        if(state.titlePrefixKey!==cacheKey){const root=document.createElement('div');root.append(DATA.fragment(state.data.html));markTitleDuplicates(state,[root],true);state.titlePrefixAPI=leadingTitleMedia(root).map(({node,captionNode,...entry})=>entry);state.titlePrefixKey=cacheKey;}
        leading=state.titlePrefixAPI||[];
      }else leading=leadingTitleMedia(state.body);
    }
    const merged=new Map();
    for(const item of [...base,...leading]) {
      const existing=merged.get(item.key);
      if(!existing)merged.set(item.key,{...item,entryKey:item.key});
      else {
        const caption=!existing.explicitLabel && item.label && item.label!=='查看图片'?{label:item.label,explicitLabel:true}:{};
        // The title source is the full image; the list cover may be a 200px
        // thumbnail of that same asset. One entry should preview the full one.
        merged.set(item.key,{...existing,...(item.role==='title'?{url:item.url}:{}),...caption,warning:!!(existing.warning || item.warning)});
      }
    }
    state.titleRowMedia=[...merged.values()];
    const title=state.card.querySelector('.ContentItem-title,.Post-Header');if(!title)return;
    if(!state.titleMediaLine) {
      const line=document.createElement('div');line.className='zd-title-media-line';line.dataset.zdOwned='true';
      state.titleMediaLine=line;state.titleMediaImages=new Map();
    }
    const intro=state.intro;
    const visibleIntro=intro?.isConnected && state.card.contains(intro) && !intro.hidden && intro.getClientRects().length && getComputedStyle(intro).visibility!=='hidden' && !title.contains(intro) && !!(title.compareDocumentPosition(intro)&Node.DOCUMENT_POSITION_FOLLOWING);
    const line=state.titleMediaLine,anchor=visibleIntro?intro:title;
    if(anchor.nextElementSibling!==line)anchor.after(line);
    const live=new Set(state.titleRowMedia.map(item=>item.entryKey));
    for(const [key,image]of state.titleMediaImages)if(!live.has(key)){if(image.previousElementSibling?.matches('.zd-image-placeholder'))image.previousElementSibling.remove();image.remove();state.titleMediaImages.delete(key);}
    for(const item of state.titleRowMedia) {
      let image=state.titleMediaImages.get(item.entryKey);
      if(!image){image=document.createElement('img');image.className='zd-title-media-source';image.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%221%22 height=%221%22/%3E';state.titleMediaImages.set(item.entryKey,image);line.append(image);}
      if(image.getAttribute('data-original')!==item.url)image.setAttribute('data-original',item.url);
      if(image.alt!==item.label)image.alt=item.label;
      if(item.warning) {if(image.getAttribute('data-zd-image-warning')!=='uncomfortable')image.setAttribute('data-zd-image-warning','uncomfortable');}
      else if(image.hasAttribute('data-zd-image-warning'))image.removeAttribute('data-zd-image-warning');
    }
    const ordered=state.titleRowMedia.map(item=>state.titleMediaImages.get(item.entryKey)),current=[...line.children].filter(node=>node.matches('img.zd-title-media-source'));
    if(current.some((image,index)=>image!==ordered[index]))for(const image of ordered)line.append(image);
    state.titleMediaImage=state.titleMediaImages.get(media.key);
    state.card.classList.add('zd-card-has-title-media');
    globalThis.__ZD_TITLE_MEDIA__?.sync([line,...(state.titleNativeSources||[])]);
    markTitleDuplicates(state,[state.body,state.fallback]);
    markTitleLeading(state,[state.body,state.fallback]);
  }
  function disposeTitleMedia(state) {
    state.titleMediaLine?.remove();
    const sources=[...(state.titleNativeSources||[]),...(state.titleDuplicates||[]),...(state.titleLeadingSources||[])];
    for(const node of sources)node.classList.remove('zd-title-native-source','zd-title-media-duplicate','zd-title-leading-source');
    globalThis.__ZD_TITLE_MEDIA__?.sync(sources);
    state.titleNativeSources?.clear();state.titleDuplicates?.clear();state.titleLeadingSources?.clear();state.titleMediaSlots?.clear();state.titleMedia=null;
    state.card.classList.remove('zd-card-has-title-media','zd-title-media-multiline');
  }
  function summaryMedia(root,withNodes=false,includeTitleLeading=false) {
    const videos='.VideoCard,.ZVideo,.ZVideoPlayer,.zd-video-source,.RichText-Video,.RichText-video,.VideoAnswerPlayer,a.video-box,div.video-box,[data-za-detail-view-element_name="Video"]';
    const gifs='.GifPlayer,.GifPlayerV2,.RichText-GifPlayer,.RichText-Gif';
    const excluded='noscript,.Avatar,.UserLink,.AuthorInfo,.zd-badge-source,.zd-image-warning-mask,.zd-title-media-line,.zd-title-native-source,'+(includeTitleLeading?'':'.zd-title-media-duplicate,.zd-title-leading-source,')+'.zd-legacy-video-cover,.LinkCard,.LinkCardV2,.RichText-LinkCard,.RichText-MCNLinkCard,.MCNLinkCard,.RichText-ADLinkCard,.RichText-ADLinkCardContainer,.RichText-EduCardContainer,.zd-link-embed,a.link-card,[data-link-card],[data-draft-type="link-card"],[data-draft-type="linkCard"],[data-za-detail-view-element_name="LinkCard"]';
    const url=value=>{
      if(!value)return '';
      try {const result=new URL(value,location.href);return ['http:','https:','blob:'].includes(result.protocol)||/^data:image\//i.test(value)?result.href:'';}catch{return '';}
    };
    const source=image=>{
      for(const name of imageWarning(image)?['data-original','data-thumbnail']:['data-original','data-actualsrc','data-src','src']) {const value=url(image.getAttribute(name));if(value)return value;}
      return '';
    };
    const decorative=image=>image.matches('[eeimg],.ee_img,[data-tex],[data-formula],.emoji,.Emoji,.emoticon,[data-emoji],[class*="avatar" i]') || image.closest('math,.katex,.MathJax,mjx-container') || /^\[[^\]]+\]$/.test(image.getAttribute('alt')||'') || /emoji|emoticon|expression|\/equation(?:\?|\/)|[?&]tex=/i.test(['class','src','data-original','data-src'].map(name=>image.getAttribute(name)||'').join(' '));
    const caption=image=>{
      const figure=image.closest('figure'),direct=figure?.querySelector('figcaption');
      if(textOf(direct))return {text:textOf(direct),node:direct};
      let slot=figure||image;
      while(slot.parentElement && slot.parentElement!==root && !slot.nextElementSibling)slot=slot.parentElement;
      let next=slot.nextElementSibling;
      while(next?.matches('br,p') && !textOf(next) && !next.querySelector('img,video,iframe'))next=next.nextElementSibling;
      let node=null;
      if(next?.matches('p,figcaption,div,span') && textOf(next) && textOf(next).length<=240 && !next.querySelector('img,video,iframe,button,input,svg,math,.katex')) {
        const style=next.ownerDocument.defaultView?getComputedStyle(next):next.style;
        const channels=(style.color?.match(/[\d.]+/g)||[]).slice(0,3).map(Number);
        const muted=channels.length===3 && Math.min(...channels)>=105 && Math.max(...channels)-Math.min(...channels)<=40;
        if(next.matches('figcaption,.zd-caption-source,[class*="caption" i],[class*="imageDescription" i],[data-caption]') || style.textAlign==='center' && muted && !next.querySelector('a[href]'))node=next;
      }
      const raw=image.getAttribute('data-caption');
      const label=raw?clean(new DOMParser().parseFromString(raw,'text/html').body.textContent):'';
      return {text:label||(node?textOf(node):clean(image.getAttribute('alt')))||'查看图片',node};
    };
    const result=[],videoShells=new Set(),order=new Map([...root.querySelectorAll(videos+','+gifs+',img,video,iframe')].map((node,index)=>[node,index]));
    for(const nativeOwner of root.querySelectorAll(videos+',video,iframe')) {
      if(nativeOwner.closest(excluded) || nativeOwner.parentElement?.closest(videos))continue;
      let owner=nativeOwner,explicitCaption=owner.hasAttribute('data-zd-video-caption'),description=explicitCaption?{text:'',node:null}:caption(owner);
      // API/probe HTML has not passed content.js yet. Find the nearest single
      // player shell whose next gray caption is unambiguous, without crossing
      // prose or another video, and use that shell as the one summary entry.
      while(!explicitCaption && !description.node) {
        const parent=owner.parentElement;
        if(!parent || parent===root || parent.matches('.RichText,.ztext,.zd-card-body,.zd-reading-fallback') || parent.querySelectorAll('video,iframe').length!==1 || parent.querySelector('p,h1,h2,h3,h4,h5,h6,blockquote,pre,li,math'))break;
        owner=parent;explicitCaption=owner.hasAttribute('data-zd-video-caption');description=explicitCaption?{text:'',node:null}:caption(owner);
      }
      videoShells.add(owner);
      const player=nativeOwner.matches('video,iframe')?nativeOwner:owner.querySelector('video,iframe'),poster=owner.querySelector('img');
      const mediaURLs=[player?.getAttribute('src'),player?.currentSrc,...[...(player?.querySelectorAll('source[src]')||[])].map(node=>node.getAttribute('src')),player?.getAttribute('data-src'),owner.getAttribute('data-video-src'),owner.getAttribute('data-video-url'),owner.getAttribute('data-src')].map(url).filter(Boolean);
      const href=mediaURLs.find(value=>/\.(?:mp4|webm|mov|m4v|m3u8|mpd)(?:[?#]|$)/i.test(value)) || mediaURLs[0] || url(owner.matches('a[href]')?owner.getAttribute('href'):owner.querySelector('a[href*="/zvideo/"],a[href*="/video/"]')?.getAttribute('href') || owner.querySelector('a[href]')?.getAttribute('href'));
      const cover=url(player?.getAttribute('poster') || owner.getAttribute('data-poster') || owner.getAttribute('data-thumbnail') || (poster && !decorative(poster)?source(poster):''));
      const videoCaption=explicitCaption?(owner.getAttribute('data-zd-video-caption')||''):(description.node?description.text:'');
      result.push({kind:'video',href,url:cover,caption:videoCaption,label:videoCaption?'查看视频：'+videoCaption:'查看视频',order:order.get(nativeOwner),node:owner,captionNode:description.node});
    }
    for(const owner of root.querySelectorAll(gifs)) {
      if(owner.closest(excluded) || owner.parentElement?.closest(gifs))continue;
      const image=owner.querySelector('img');if(!image||decorative(image))continue;
      const original=url(owner.getAttribute('data-gif')||owner.getAttribute('data-gif-url'))||source(image);
      if(original)result.push({kind:'gif',url:original,label:'查看动图',warning:imageWarning(image),order:order.get(owner),node:owner,captionNode:caption(image).node});
    }
    for(const image of root.querySelectorAll('img')) {
      if(image.closest(excluded+','+videos+','+gifs) || decorative(image))continue;
      let inVideo=false;
      for(let parent=image.parentElement;parent && parent!==root;parent=parent.parentElement)if(videoShells.has(parent)){inVideo=true;break;}
      if(inVideo)continue;
      const original=source(image);if(!original)continue;
      const kind=/\.gif(?:[?#]|$)|^data:image\/gif[;,]/i.test(original)?'gif':'image';
      const description=caption(image);
      result.push({kind,url:original,label:kind==='gif'?'查看动图':description.text,warning:imageWarning(image),order:order.get(image),node:image,captionNode:description.node});
    }
    return result.sort((a,b)=>a.order-b.order).map(({order,node,captionNode,...entry})=>withNodes?{...entry,node,captionNode}:entry);
  }
  function updateMediaSummary(state) {
    // One clipped reading flow includes media at its source position. There is
    // no second media rail below the two-line excerpt.
    state.mediaSummary?.remove();state.mediaSummary=null;
    if(state.nativeFull) {
      if(state.summary.hasChildNodes())state.summary.replaceChildren();
      state.lineProbe?.remove();state.lineProbe=null;
      state.summarySource=null;state.summaryKey='';
      return;
    }
    const source=state.lineSource || state.body;
    const key=state.lineSource===source?state.lineSignature:readingSignature(source);
    if(state.summarySource===source && state.summaryKey===key)return;
    state.summary.classList.add('RichText','ztext','zd-owned-content');
    state.summary.replaceChildren(source===state.lineProbe?DATA.fragment(state.apiSummaryHTML):summaryContents(source,summaryMedia(source,true)));
    state.summarySource=source;state.summaryKey=key;
  }
  function summaryMediaNode(entry) {
    if(entry.kind==='video') {
      const owner=document.createElement('span');owner.className='VideoCard zd-card-media-source';
      if(entry.url)owner.dataset.poster=entry.url;
      owner.dataset.zdVideoCaption=entry.caption || '';
      if(entry.href){const link=document.createElement('a');link.href=entry.href;owner.append(link);}return owner;
    }
    const image=document.createElement('img');image.className='zd-card-media-source';image.alt=entry.label;image.dataset.original=entry.url;
    if(entry.warning)image.setAttribute('data-zd-image-warning','uncomfortable');
    image.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%221%22 height=%221%22/%3E';
    if(entry.kind!=='gif')return image;
    const owner=document.createElement('span');owner.className='GifPlayer zd-card-media-source';owner.dataset.gif=entry.url;owner.append(image);return owner;
  }
  function summaryContents(root,media) {
    let fragment=document.createDocumentFragment();
    const output=fragment,entries=new Map(media.map(entry=>[entry.node,entry])),captions=new Set(media.map(entry=>entry.captionNode).filter(Boolean));
    const lineBreak=()=>{const node=document.createElement('br');node.className='zd-card-summary-break';fragment.append(node);};
    const trimWhitespace=parent=>{
      while(parent.firstChild?.nodeType===Node.TEXT_NODE&&!parent.firstChild.textContent.trim())parent.firstChild.remove();
      while(parent.lastChild?.nodeType===Node.TEXT_NODE&&!parent.lastChild.textContent.trim())parent.lastChild.remove();
    };
    const format=(source,copy)=>{
      // Keep only an owned styling identity. A summary must not duplicate the
      // site's annotation IDs or imply ownership of its React click handlers.
      if(source.matches(NATIVE_ANNOTATION))copy.classList.add('zd-summary-annotation');
      const style=source.ownerDocument.defaultView?getComputedStyle(source):source.style;
      for(const property of ['font-family','font-size','font-style','font-weight','font-stretch','font-variant','font-feature-settings','font-kerning','letter-spacing','word-spacing','line-height','text-transform','text-indent','white-space','vertical-align','text-align']) {
        const value=style.getPropertyValue(property);if(value)copy.style.setProperty(property,value,'important');
      }
      for(const property of ['display','margin-top','margin-right','margin-bottom','margin-left','padding-top','padding-right','padding-bottom','padding-left','border-top','border-right','border-bottom','border-left','box-sizing']) {
        const value=style.getPropertyValue(property);if(value)copy.style.setProperty(property,value);
      }
      for(const name of ['colspan','rowspan','start','reversed','type','dir','lang'])if(source.hasAttribute(name))copy.setAttribute(name,source.getAttribute(name));
      if(source.tagName==='A') {
        const href=source.getAttribute('href');
        if(href && !/^\s*(?:javascript|vbscript|data):/i.test(href))copy.setAttribute('href',href);
        for(const name of ['target','rel'])if(source.hasAttribute(name))copy.setAttribute(name,source.getAttribute(name));
      }
    };
    const visit=node=>{
      if(node.nodeType===Node.TEXT_NODE){fragment.append(document.createTextNode(node.parentElement.closest('pre,[style*="pre-wrap"],[style*="pre-line"]')?node.nodeValue:node.nodeValue.replace(/\s+/g,' ')));return;}
      if(node instanceof Element && node.matches('.zd-native-video-entry')) {
        const caption=node.getAttribute('data-zd-video-caption')||'';
        fragment.append(summaryMediaNode({kind:'video',href:node.getAttribute('href')||'',url:node.getAttribute('data-zd-video-poster')||'',caption,label:caption?'查看视频：'+caption:'查看视频'}));return;
      }
      if(!(node instanceof Element)||captions.has(node)||node.matches(OVERLAY+',script,style,noscript,figcaption,button,input,textarea,select,.zd-image-warning-mask,.zd-title-media-line,.zd-title-media-duplicate,.zd-title-leading-source,.zd-title-native-source,.zd-caption-source,.zd-image-placeholder,.zd-video-placeholder,.zd-media-line,.zd-image-run-end,.zd-image-spacer'))return;
      const entry=entries.get(node);if(entry){
        while(fragment.lastChild?.nodeType===Node.TEXT_NODE&&!fragment.lastChild.textContent.trim())fragment.lastChild.remove();
        if(fragment.lastChild?.matches?.('.zd-card-paragraph-break'))fragment.lastChild.remove();
        fragment.append(summaryMediaNode(entry));return;
      }
      if(node.matches('img,math,.katex,.MathJax,mjx-container,svg')) {
        if(node.tagName==='IMG' && !node.matches('[eeimg],.ee_img,[data-tex],[data-formula],.emoji,.Emoji,.emoticon,[data-emoji]') && !node.closest('math,.katex,.MathJax,mjx-container') && !/^\[[^\]]+\]$/.test(node.getAttribute('alt')||'') && !/emoji|emoticon|expression|\/equation(?:\?|\/)|[?&]tex=/i.test(['class','src','data-original','data-src'].map(name=>node.getAttribute(name)||'').join(' ')))return;
        const copy=DATA.fragment(node.outerHTML);for(const item of copy.querySelectorAll('[id]'))item.removeAttribute('id');fragment.append(copy);return;
      }
      if(node.tagName==='BR'){lineBreak();return;}
      const safe=/^(?:P|DIV|SECTION|LI|UL|OL|H[1-6]|BLOCKQUOTE|PRE|CODE|FIGURE|TABLE|THEAD|TBODY|TFOOT|TR|TD|TH|SPAN|A|STRONG|B|EM|I|U|S|DEL|MARK|SUB|SUP|SMALL|KBD|SAMP)$/.test(node.tagName);
      if(safe) {
        const parent=fragment,copy=document.createElement(node.tagName.toLowerCase());format(node,copy);
        if(node.tagName==='P')copy.classList.add('zd-summary-paragraph');
        parent.append(copy);fragment=copy;
        for(const child of node.childNodes)visit(child);
        if(/^(?:P|DIV|SECTION|LI|UL|OL|H[1-6]|BLOCKQUOTE|PRE|FIGURE|TABLE|THEAD|TBODY|TFOOT|TR|TD|TH)$/.test(node.tagName))trimWhitespace(copy);
        fragment=parent;if(!copy.hasChildNodes())copy.remove();
        return;
      }
      for(const child of node.childNodes)visit(child);
    };
    for(const child of root.childNodes)visit(child);
    trimWhitespace(output);return output;
  }
  function readingSignature(root) {
    const visit=node=>{
      if(node.nodeType===Node.TEXT_NODE)return node.nodeValue;
      if(!(node instanceof Element) || node.matches(OVERLAY+',script,style,noscript,.zd-image-warning-mask,.zd-title-media-line,.zd-title-media-duplicate,.zd-title-leading-source,.zd-title-native-source'))return '';
      if(node.matches('.zd-video-placeholder'))return 'VIDEOENTRY:'+node.getAttribute('href')+'|'+node.getAttribute('data-zd-video-poster')+'|'+node.getAttribute('data-zd-video-caption');
      if(node.matches('img'))return 'IMG:'+['src','data-original','data-thumbnail','alt','width','height'].map(name=>node.getAttribute(name)||'').join('|')+'|warning:'+imageWarning(node)+':'+node.naturalWidth+'x'+node.naturalHeight;
      const block=/^(?:P|DIV|BR|LI|H[1-6]|BLOCKQUOTE|PRE|FIGURE|TABLE|TR)$/.test(node.tagName)?node.tagName:'';
      return block+'['+[...node.childNodes].map(visit).join('')+']';
    };
    return [...root.childNodes].map(visit).join('');
  }
  function readingWidth(state) {
    const summary=state.summary.getBoundingClientRect().width;
    if(summary)return summary;
    const body=state.body.getBoundingClientRect().width;if(body)return body;
    for(let parent=state.body.parentElement;parent && state.card.contains(parent);parent=parent.parentElement) {
      const width=parent.getBoundingClientRect().width;
      if(width)return width-parseFloat(getComputedStyle(parent).paddingLeft||0)-parseFloat(getComputedStyle(parent).paddingRight||0);
    }
    const style=getComputedStyle(state.card);
    return state.card.clientWidth-parseFloat(style.paddingLeft||0)-parseFloat(style.paddingRight||0);
  }
  function normalizeProbeMedia(probe,labels) {
    const ignored='.zd-image-placeholder,.zd-card-probe-caption,.zd-card-probe-empty-media,.zd-image-warning-mask';
    const hasProse=node=>{
      if([...node.querySelectorAll('img,math,.katex,.MathJax,mjx-container')].some(child=>!child.closest(ignored)))return true;
      const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
      while(walker.nextNode())if(walker.currentNode.nodeValue.trim()&&!walker.currentNode.parentElement.closest(ignored))return true;
      return false;
    };
    for(const label of labels) {
      let block=label;while(block.parentElement && block.parentElement!==probe)block=block.parentElement;
      if(hasProse(block))continue;
      let previous=block.previousElementSibling;
      while(previous && (previous.matches('.zd-card-probe-caption,.zd-card-probe-empty-media,br') || previous.matches('p')&&!hasProse(previous)&&!previous.querySelector('.zd-image-placeholder')))previous=previous.previousElementSibling;
      let host=previous?.matches('p')?previous:null;
      if(!host&&previous){let tail=previous;while(tail.lastElementChild&&!tail.matches('p'))tail=tail.lastElementChild;if(tail.matches('p'))host=tail;}
      if(host){host.append(label);block.classList.add('zd-card-probe-empty-media');}
    }
    for(const paragraph of probe.querySelectorAll('p')) {
      if(paragraph.closest('.zd-card-probe-empty-media,.zd-card-probe-caption'))continue;
      const tokens=[];
      const visit=node=>{
        if(node.nodeType===Node.TEXT_NODE){if(node.nodeValue.trim())tokens.push({kind:'text',node});return;}
        if(!(node instanceof Element)||node.matches('.zd-card-probe-caption,.zd-card-probe-empty-media'))return;
        if(node.matches('.zd-image-placeholder')){tokens.push({kind:'media',node});return;}
        if(node.tagName==='BR'){tokens.push({kind:'break',node});return;}
        if(node.matches('img,math,.katex,.MathJax,mjx-container')){tokens.push({kind:'text',node});return;}
        for(const child of node.childNodes)visit(child);
      };
      for(const child of paragraph.childNodes)visit(child);
      for(let index=0;index<tokens.length-1;index++)if(tokens[index].kind==='media'&&tokens[index+1].kind==='text')tokens[index].node.after(document.createElement('br'));
    }
  }
  function readingMeasureHost() {
    let host=document.querySelector('.zd-card-measure-root');
    if(!host){host=document.createElement('div');host.className='zd-card-measure-root zd-reader-card';host.setAttribute('aria-hidden','true');host.inert=true;document.body.append(host);}
    return host;
  }
  function titleReadingLines(state,width) {
    if(!state.titleMediaLine?.isConnected)return 0;
    const style=getComputedStyle(state.titleMediaLine),labels=(state.titleRowMedia||[]).map(imageEntryLabel);
    const key=Math.round(width*10)/10+'|'+style.font+'|'+style.letterSpacing+'|'+style.wordSpacing+'|'+JSON.stringify(labels);
    if(state.titleReadingKey===key)return state.titleReadingCount;
    const probe=document.createElement('div');probe.className='zd-title-media-line';
    for(const [name,value]of Object.entries({width:width+'px',height:'auto','white-space':'normal',overflow:'visible','overflow-wrap':'anywhere',font:style.font,'letter-spacing':style.letterSpacing,'word-spacing':style.wordSpacing}))probe.style.setProperty(name,value,'important');
    for(const label of labels){const span=document.createElement('span');span.className='zd-image-placeholder';span.textContent=label;span.style.setProperty('white-space','normal','important');span.style.setProperty('overflow-wrap','anywhere','important');probe.append(span);}
    // Only text labels are measured offscreen: no cloned image, resource load,
    // native event node or live folded/expanded style is changed.
    readingMeasureHost().append(probe);
    const rows=Math.max(1,Math.min(3,Math.ceil((probe.getBoundingClientRect().height-.1)/(parseFloat(style.lineHeight)||24.75))));probe.remove();
    state.titleReadingKey=key;state.titleReadingCount=rows;return rows;
  }
  function createLineProbeNode(state,width,font) {
    const titleKey=(state.titleRowMedia||[state.titleMedia]).filter(Boolean).map(item=>item.key+'|'+imageEntryLabel(item)).join(';');
    if(state.lineProbe?.isConnected && state.probeHTML===state.data.html && state.probeTitleKey===titleKey)return {probe:state.lineProbe,fresh:false};
    state.lineProbe?.remove();
    const host=readingMeasureHost();
    const probe=document.createElement('div');
    probe.className='RichText ztext zd-card-body zd-owned-content zd-card-line-probe zd-card-line-measure';
    probe.style.setProperty('--zd-card-measure-width',width+'px');
    probe.style.setProperty('font',font || getComputedStyle(state.body).font,'important');
    probe.append(DATA.fragment(state.data.html));
    for(const node of probe.querySelectorAll('[id],script,style,noscript')) {
      if(node.matches('script,style,noscript'))node.remove();else node.removeAttribute('id');
    }
    host.append(probe);
    state.lineProbe=probe;state.probeHTML=state.data.html;state.probeTitleKey=titleKey;
    return {probe,fresh:true};
  }
  function finalizeLineProbeNode(state,probe) {
    markTitleDuplicates(state,[probe],true);
    markTitleLeading(state,[probe],true);
    const media=summaryMedia(probe,true);
    const summary=document.createElement('div');summary.append(summaryContents(probe,media));state.apiSummaryHTML=summary.innerHTML;
    state.apiMedia=media.map(({node,captionNode,...entry})=>entry);state.mediaHTML=state.data.html;
    const labels=[];
    for(const entry of media) {
      if(entry.captionNode)entry.captionNode.classList.add('zd-card-probe-caption');
      const label=document.createElement('span');label.className='zd-image-placeholder';label.textContent=imageEntryLabel(entry);
      entry.node.replaceWith(label);labels.push(label);
    }
    for(const image of probe.querySelectorAll('.LinkCard img,.LinkCardV2 img,.zd-link-embed img'))image.remove();
    normalizeProbeMedia(probe,labels);
    probe.classList.remove('zd-card-line-measure');probe.hidden=true;
    const invalidate=()=>{if(state.card.isConnected){state.lineKey='';schedule(state.card);}};
    probe.addEventListener('load',invalidate,true);probe.addEventListener('error',invalidate,true);
  }
  function ensureLineProbe(state,width,font) {
    const {probe,fresh}=createLineProbeNode(state,width,font);
    if(fresh)finalizeLineProbeNode(state,probe);
    return probe;
  }
  function measureRenderedLinesOnly(body) {
    const lineHeight=parseFloat(getComputedStyle(body).lineHeight)||24.75,centers=[];
    const add=rect=>{
      if(!rect.height)return;
      const center=(rect.top+rect.bottom)/2;
      if(!centers.some(previous=>Math.abs(previous-center)<=lineHeight*.55))centers.push(center);
    };
    const ignored=OVERLAY+',script,style,noscript,.zd-image-source,.zd-media-source,.zd-title-media-duplicate,.zd-title-leading-source,.zd-title-native-source,.zd-title-media-line,.zd-card-probe-caption';
    const math='math,.katex,.MathJax,mjx-container';
    const walker=document.createTreeWalker(body,NodeFilter.SHOW_TEXT);
    while(walker.nextNode() && centers.length<3) {
      const node=walker.currentNode;if(!node.nodeValue.trim() || node.parentElement.closest(ignored+','+math))continue;
      const range=document.createRange();range.selectNodeContents(node);
      for(const rect of range.getClientRects()) {if(rect.width)add(rect);if(centers.length>=3)break;}
    }
    for(const node of body.querySelectorAll('br,img,'+math)) {
      if(centers.length>=3)break;
      if(node.closest(ignored) || node.parentElement?.closest(math))continue;
      if(node.tagName==='BR'){const range=document.createRange();range.selectNode(node);for(const rect of range.getClientRects())add(rect);}
      else {const rect=node.getBoundingClientRect();if(rect.width)add(rect);}
    }
    return Math.min(3,centers.length);
  }
  function renderedLines(body,width) {
    const wasHidden=body.hidden,wasNativeHidden=body.classList.contains('zd-native-body-hidden'),wasNativeClipped=body.classList.contains('zd-native-collapsed');
    const oldWidth=body.style.getPropertyValue('--zd-card-measure-width'),oldPriority=body.style.getPropertyPriority('--zd-card-measure-width');
    body.hidden=false;body.classList.remove('zd-native-body-hidden','zd-native-collapsed');body.classList.add('zd-card-line-measure');
    body.style.setProperty('--zd-card-measure-width',width+'px');
    let count=0;
    try {
      count=measureRenderedLinesOnly(body);
    } finally {
      body.classList.remove('zd-card-line-measure');body.hidden=wasHidden;
      if(wasNativeHidden)body.classList.add('zd-native-body-hidden');
      if(wasNativeClipped)body.classList.add('zd-native-collapsed');
      if(oldWidth)body.style.setProperty('--zd-card-measure-width',oldWidth,oldPriority);else body.style.removeProperty('--zd-card-measure-width');
    }
    return count;
  }
  function updateReadingPolicy(state) {
    updateReadingPoliciesBatch([state]);
  }
  function updateReadingPoliciesBatch(batchStates) {
    const candidates=[];
    for(const state of batchStates) {
      state.fixedOpenDetail=articleDetail(state.card);
      state.card.classList.toggle('zd-article-detail',state.fixedOpenDetail);
      if(state.fixedOpenDetail) {
        state.card.classList.remove('zd-title-media-multiline');
        state.expanded=true;state.linesKnown=true;state.fixedShort=false;
        if(!state.card.classList.contains('zd-fixed-open'))state.card.classList.add('zd-fixed-open');
        state.card.dataset.zdLinePolicy='article';
        delete state.card.dataset.zdBodyLines;
        state.lineSource=state.body;state.lineSignature=readingSignature(state.body);
        continue;
      }
      if(!state.nativeFull && !state.data?.html)continue;
      candidates.push({state,width:0,font:'',titleRows:0,titleStyle:null,titleProbe:null,source:null,signature:'',key:''});
    }
    if(!candidates.length)return;
    // Phase 1 (Read): batch readingWidth + body font + titleMediaLine computed style.
    for(const item of candidates) {
      item.width=readingWidth(item.state);
      if(!item.width)continue;
      item.font=getComputedStyle(item.state.body).font;
      if(item.state.titleMediaLine?.isConnected) {
        const s=getComputedStyle(item.state.titleMediaLine);
        item.titleStyle={font:s.font,letterSpacing:s.letterSpacing,wordSpacing:s.wordSpacing,lineHeight:parseFloat(s.lineHeight)||24.75};
      }
    }
    // Phase 2 (Write): create any needed title media probes & fresh API line probes.
    const titleProbes=[];
    const freshProbes=[];
    for(const item of candidates) {
      if(!item.width)continue;
      const {state,width}=item;
      if(item.titleStyle) {
        const labels=(state.titleRowMedia||[]).map(imageEntryLabel);
        const tkey=Math.round(width*10)/10+'|'+item.titleStyle.font+'|'+item.titleStyle.letterSpacing+'|'+item.titleStyle.wordSpacing+'|'+JSON.stringify(labels);
        if(state.titleReadingKey===tkey) {
          item.titleRows=state.titleReadingCount;
        } else {
          const probe=document.createElement('div');probe.className='zd-title-media-line';
          for(const [name,value]of Object.entries({width:width+'px',height:'auto','white-space':'normal',overflow:'visible','overflow-wrap':'anywhere',font:item.titleStyle.font,'letter-spacing':item.titleStyle.letterSpacing,'word-spacing':item.titleStyle.wordSpacing}))probe.style.setProperty(name,value,'important');
          for(const label of labels){const span=document.createElement('span');span.className='zd-image-placeholder';span.textContent=label;span.style.setProperty('white-space','normal','important');span.style.setProperty('overflow-wrap','anywhere','important');probe.append(span);}
          readingMeasureHost().append(probe);
          item.titleProbe={probe,tkey};
          titleProbes.push(item);
        }
      }
      if(!state.nativeFull && state.data?.html) {
        const created=createLineProbeNode(state,width,item.font);
        item.source=created.probe;
        if(created.fresh)freshProbes.push(item);
      } else if(state.nativeFull) {
        item.source=state.body;
      }
    }
    // Phase 2b (Read): measure any title probes and finalize fresh API probes (sharing one style recalc).
    if(titleProbes.length) {
      for(const item of titleProbes) {
        const rows=Math.max(1,Math.min(3,Math.ceil((item.titleProbe.probe.getBoundingClientRect().height-.1)/item.titleStyle.lineHeight)));
        item.state.titleReadingKey=item.titleProbe.tkey;item.state.titleReadingCount=rows;item.titleRows=rows;
      }
      for(const item of titleProbes)item.titleProbe.probe.remove();
    }
    for(const item of freshProbes)finalizeLineProbeNode(item.state,item.source);
    // Phase 3 (Write): reveal all sources needing rendered-line measurement in one batch.
    const toMeasure=[];
    for(const item of candidates) {
      if(!item.width || !item.source)continue;
      const {state,width,font,titleRows,source}=item;
      item.signature=readingSignature(source);
      item.key=Math.round(width*10)/10+'|'+font+'|'+titleRows+'|'+item.signature;
      state.card.classList.toggle('zd-title-media-multiline',titleRows>=2);
      if(state.lineSource!==source || state.lineKey!==item.key) {
        const wasHidden=source.hidden,wasNativeHidden=source.classList.contains('zd-native-body-hidden'),wasNativeClipped=source.classList.contains('zd-native-collapsed');
        const oldWidth=source.style.getPropertyValue('--zd-card-measure-width'),oldPriority=source.style.getPropertyPriority('--zd-card-measure-width');
        source.hidden=false;source.classList.remove('zd-native-body-hidden','zd-native-collapsed');source.classList.add('zd-card-line-measure');
        source.style.setProperty('--zd-card-measure-width',width+'px');
        toMeasure.push({item,source,wasHidden,wasNativeHidden,wasNativeClipped,oldWidth,oldPriority,lines:0});
      }
    }
    // Phase 4 (Read): measure rendered lines for all revealed sources in one single layout.
    if(toMeasure.length) {
      try {
        for(const entry of toMeasure)entry.lines=measureRenderedLinesOnly(entry.source);
      } finally {
        // Phase 5 (Write): restore all measured sources.
        for(const entry of toMeasure) {
          const {source}=entry;
          source.classList.remove('zd-card-line-measure');source.hidden=entry.wasHidden;
          if(entry.wasNativeHidden)source.classList.add('zd-native-body-hidden');
          if(entry.wasNativeClipped)source.classList.add('zd-native-collapsed');
          if(entry.oldWidth)source.style.setProperty('--zd-card-measure-width',entry.oldWidth,entry.oldPriority);else source.style.removeProperty('--zd-card-measure-width');
        }
      }
      for(const entry of toMeasure) {
        const {item}=entry;
        item.state.readableLines=Math.min(3,entry.lines+item.titleRows);
        item.state.lineSource=item.source;item.state.lineKey=item.key;item.state.lineSignature=item.signature;
      }
    }
    // Phase 6 (Write): update card policy flags & attributes.
    for(const item of candidates) {
      if(!item.width || !item.source)continue;
      const {state}=item;
      const previous=state.fixedShort,known=state.linesKnown;
      state.linesKnown=true;state.fixedShort=state.readableLines<=2;
      if(state.fixedShort)state.expanded=true;
      else if(previous || !known&&!state.userToggled){state.expanded=false;state.userToggled=false;}
      state.card.classList.toggle('zd-fixed-open',state.fixedShort);
      state.card.dataset.zdBodyLines=String(state.readableLines);
      state.card.dataset.zdLinePolicy=state.fixedShort?'fixed':'toggle';
    }
  }
  function syncCardToggle(state) {
    const rows=actionRows(state);state.cardToggles ||= new Map();
    for(const [row,button]of state.cardToggles)if(!rows.includes(row)||state.fixedShort||state.fixedOpenDetail||!state.linesKnown) {
      button.remove();row.classList.remove('zd-card-toggle-row');state.cardToggles.delete(row);
    }
    if(state.fixedShort||state.fixedOpenDetail||!state.linesKnown)return;
    for(const row of rows) {
      let button=state.cardToggles.get(row);
      if(!button) {
        button=document.createElement('button');button.type='button';button.className='zd-card-toggle';button.dataset.zdOwned='true';
        button.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        button.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();toggle(state);});
        state.cardToggles.set(row,button);row.prepend(button);
      }
      row.classList.add('zd-card-toggle-row');
      const label=state.expanded?'收起全文':'展开全文';
      if(button.getAttribute('aria-label')!==label)button.setAttribute('aria-label',label);
      if(button.getAttribute('aria-expanded')!==String(state.expanded))button.setAttribute('aria-expanded',String(state.expanded));
      button.querySelector('path').setAttribute('d',state.expanded?'M3 10l5-5 5 5':'M3 6l5 5 5-5');
    }
  }
  function disposeReadingPolicy(state) {
    state.body?.classList.remove('zd-native-collapsed');
    disposeTitleMedia(state);
    state.lineProbe?.remove();
    for(const [row,button]of state.cardToggles||[]){button.remove();row.classList.remove('zd-card-toggle-row');}
    state.cardToggles?.clear();
  }
  function releasePaidOuter(state) {
    const outer=state.paidOuter;if(!outer)return;
    const owners=paidOuterOwners.get(outer);
    owners?.delete(state);
    if(!owners?.size){outer.classList.remove('zd-card-paid-filtered');paidOuterOwners.delete(outer);}
    state.paidOuter=null;
  }
  function filterPaidOuter(state) {
    if(state.paidOuter!==state.outer)releasePaidOuter(state);
    let owners=paidOuterOwners.get(state.outer);
    if(!owners){owners=new Set();paidOuterOwners.set(state.outer,owners);}
    owners.add(state);state.paidOuter=state.outer;
    state.outer.classList.add('zd-card-paid-filtered');
  }
  function settleDataPaint(state) {
    if(!state.dataLoadSettled)return;
    state.dataLoadSettled=false;
    const release=state.initialDataPaintRelease;
    if(release) {
      const more=currentState(state) && state.fixedShort && !state.nativeFull && !state.loadingNative ? moreButton(state.card) : null;
      if(!more || more.matches('a[href]')) {
        state.initialDataPaintRelease=null;
        release();
      }
    }
    globalThis.__ZD_INITIAL_PAINT__?.ready?.();
  }
  function setFullData(state,data,fromNative=false) {
    if(!currentState(state) || (data.ref?.key && data.ref.key!==state.ref.key)) return;
    if(data.isPaid || (data.isPromo && !articleDetail(state.card))) {filterPaidOuter(state);state.widget?.remove();releaseInitialDataPaint(state);globalThis.__ZD_INITIAL_PAINT__?.ready?.();return;}
    releasePaidOuter(state);
    state.data=data;state.full=true;state.contentUnavailable=false;
    state.card.dataset.zdFullSource=data.source;
    state.card.dataset.zdFullLength=String((data.plain||DATA.text(data.html)).length);
    if(!fromNative) {
      updateIntro(state);
      schedule(state.card);
    }
  }
  function releaseInitialPaint(state) {
    const release=state.initialPaintRelease;state.initialPaintRelease=null;release?.();
  }
  function releaseInitialDataPaint(state) {
    const release=state.initialDataPaintRelease;state.initialDataPaintRelease=null;release?.();
  }
  function acceptNativeFull(state) {
    const body=state.body;
    if(body && articleDetail(state.card)) {
      state.nativeFull=true;state.acceptedNativeBody=body;return true;
    }
    if(!body || body.closest('.RichContent.is-collapsed,.RichContent-inner.is-collapsed')) {state.nativeFull=false;state.acceptedNativeBody=null;return false;}
    // Once an original body is accepted, preserve that exact DOM (and its
    // underline/comment handlers) during annotation popups and metadata updates.
    // Only a real native body replacement/collapse needs another full-text test.
    if(state.acceptedNativeBody===body){state.nativeFull=true;releaseInitialPaint(state);return true;}
    const more=moreButton(state.card);
    if(more) {state.nativeFull=false;return false;}
    if(state.data?.plain && clean(state.data.plain).length>textOf(body).length+20) {state.nativeFull=false;return false;}
    if(!state.nativeFull && state.loadingNative && textOf(body).length<=state.nativeExcerpt.length) return false;
    state.nativeFull=true;
    state.acceptedNativeBody=body;
    releaseInitialPaint(state);
    if(!state.full && state.nativeFallbackAllowed) setFullData(state,{html:body.innerHTML,plain:body.textContent,author:{},source:'native-full',ref:state.ref},true);
    return true;
  }
  function hydrateNative(state) {
    if(!currentState(state) || state.loadingNative) return;
    if(articleDetail(state.card)){acceptNativeFull(state);return;}
    const more=moreButton(state.card);
    if(!more) {acceptNativeFull(state);return;}
    // A detail-page link is navigation, not an in-card full-text loader. Never
    // activate it while prefetching a summary.
    if(more.matches('a[href]'))return;
    const releasePaint=globalThis.__ZD_INITIAL_PAINT__?.hold?.();
    releaseInitialDataPaint(state);
    state.initialPaintRelease=releasePaint;
    state.loadingNative=true;more.click();
    setTimeout(()=>{releasePaint?.();if(state.initialPaintRelease===releasePaint)state.initialPaintRelease=null;if(!currentState(state))return;state.loadingNative=false;acceptNativeFull(state);schedule(state.card);},1800);
  }
  function loadFull(state) {
    if(state.requested || state.outer.matches('.zd-paid-hidden,.zd-paid-filtered')) return;
    state.requested=true;
    // Video search results have a distinct native schema and loader. Reuse
    // that loader instead of sending the video id to the answers endpoint.
    if(state.ref.kind==='zvideo') {
      state.nativeFallbackAllowed=true;state.contentUnavailable=true;
      hydrateNative(state);schedule(state.card);return;
    }
    const releaseDataPaint=globalThis.__ZD_INITIAL_PAINT__?.hold?.();
    state.initialDataPaintRelease=releaseDataPaint;
    DATA.load(state.ref).then(data=>{
      state.dataLoadSettled=true;
      setFullData(state,data);
      if(!currentState(state)){releaseInitialDataPaint(state);globalThis.__ZD_INITIAL_PAINT__?.ready?.();}
    }).catch(()=>{
      if(!currentState(state)){releaseInitialDataPaint(state);globalThis.__ZD_INITIAL_PAINT__?.ready?.();return;}
      state.card.dataset.zdFullSource='unavailable';
      state.nativeFallbackAllowed=true;
      state.contentUnavailable=true;
      state.dataLoadSettled=true;
      // If an endpoint refuses a request, ask the page's existing full-content
      // loader. Never substitute its abbreviated excerpt for full text.
      hydrateNative(state);schedule(state.card);
    });
  }
  function applyAfterPolicy(state) {
    const {card}=state;
    const unavailable=state.contentUnavailable && !state.full && !state.nativeFull;
    updateMediaSummary(state);
    card.classList.toggle('zd-expanded',state.expanded);card.classList.toggle('zd-collapsed',!state.expanded);
    const expandedValue=String(state.expanded);
    if(card.getAttribute('aria-expanded')!==expandedValue)card.setAttribute('aria-expanded',expandedValue);
    const summaryHidden=Boolean(state.expanded || unavailable || state.nativeFull);
    if(state.summary.hidden!==summaryHidden)state.summary.hidden=summaryHidden;
    if(state.mediaSummary) {
      const mediaHidden=Boolean(state.expanded || unavailable);
      if(state.mediaSummary.hidden!==mediaHidden)state.mediaSummary.hidden=mediaHidden;
    }
    if(state.body) {
      state.body.classList.toggle('zd-native-body-hidden',!unavailable && !state.nativeFull);
      state.body.classList.toggle('zd-native-collapsed',state.nativeFull && !state.expanded);
    }
    // Retire the owned copy when native hydration succeeds. Keeping two copies
    // (even with one hidden) duplicates original ids/annotation anchors and can
    // redirect the site's underline lookup to the wrong tree.
    if(state.nativeFull && state.fallback){state.fallback.remove();state.fallback=null;}
    if(state.expanded && !state.nativeFull && state.data?.html) {
      if(!state.fallback?.isConnected) {
        const node=document.createElement('div');node.className='RichText ztext zd-owned-content zd-reading-fallback';node.append(DATA.fragment(state.data.html));
        state.summary.after(node);state.fallback=node;
      }
    }
    if(state.fallback) {
      const fallbackHidden=Boolean(!state.expanded || state.nativeFull);
      if(state.fallback.hidden!==fallbackHidden)state.fallback.hidden=fallbackHidden;
    }
    markTitleDuplicates(state,[state.body,state.fallback]);
    markTitleLeading(state,[state.body,state.fallback]);
    alignReadingPaths(state);
    hideNativeControls(card);
    syncCardToggle(state);
    if(state.fixedShort && !state.nativeFull && !state.shortHydrated) {
      state.shortHydrated=true;
      requestAnimationFrame(()=>{if(state.card.isConnected)hydrateNative(state);});
    }
    if(state.dataLoadSettled)settleDataPaint(state);
  }
  function applyBatch(batchStates) {
    if(!batchStates.length)return;
    for(const state of batchStates)syncTitleMedia(state);
    updateReadingPoliciesBatch(batchStates);
    for(const state of batchStates)applyAfterPolicy(state);
  }
  function apply(state) {
    applyBatch([state]);
  }
  function prepareSetup(card) {
    if(card.parentElement?.closest(CARD) || card.closest(COMMENTS+',.zd-card-measure-root')) return null;
    const body=nativeBody(card);if(!body)return null;
    const ref=cardIdentity(card);
    let state=states.get(card);
    if(state && state.ref.key!==ref.key){clearTimeout(state.pendingActionTimer);releasePaidOuter(state);disposeReadingPolicy(state);resize.unobserve(state.outer);visible.unobserve(card);state.widget?.remove();state.hoverCard?.remove();state.intro?.remove();state.summary.remove();state.mediaSummary?.remove();state.fallback?.remove();for(const owned of card.querySelectorAll('.zd-owned-action,.zd-api-action-count'))owned.remove();for(const synced of card.querySelectorAll('[data-zd-count-synced]'))delete synced.dataset.zdCountSynced;states.delete(card);state=null;}
    if(!state) {
      const summary=document.createElement('div');summary.className='zd-card-summary';summary.dataset.zdOwned='true';
      const anchor=body.closest('.RichContent-inner') || body;anchor.before(summary);
      state={card,outer:outerCard(card),body,ref,summary,expanded:card.matches('.Post-Main'),full:false,requested:false,nativeFull:false,nativeExcerpt:textOf(body),loadingNative:false,nativeFallbackAllowed:ref.kind==='question'};
      states.set(card,state);card.classList.add('zd-reader-card');card.dataset.zdContentKey=ref.key;
      if(!card.hasAttribute('tabindex'))card.tabIndex=0;
      resize.observe(state.outer);visible.observe(card);
    }
    if(!state.summary.isConnected)(body.closest('.RichContent-inner') || body).before(state.summary);
    const outer=outerCard(card);
    if(outer!==state.outer){const paid=!!state.paidOuter;releasePaidOuter(state);resize.unobserve(state.outer);state.outer=outer;resize.observe(outer);if(paid)filterPaidOuter(state);}
    railBoundary(state);
    state.body=body;body.classList.add('zd-card-body');
    const shell=body.closest('.RichContent');
    for(const old of card.querySelectorAll('.zd-card-reading-shell'))if(old!==shell)old.classList.remove('zd-card-reading-shell');
    if(shell && shell.closest(CARD)===card)shell.classList.add('zd-card-reading-shell');
    const titles=card.querySelectorAll('.ContentItem-title');
    for(const title of titles.length?titles:card.querySelectorAll('.QuestionItem-title')) title.classList.add('zd-card-title');
    updateIntro(state);updateVotes(state);alignActions(state);acceptNativeFull(state);
    return state;
  }
  function prepare(card) {
    const state=prepareSetup(card);
    if(state)apply(state);
  }
  function currentState(state) {
    return states.get(state.card)===state && state.card.isConnected && !state.card.parentElement?.closest(CARD) && !state.card.closest(COMMENTS+',.zd-card-measure-root') && cardIdentity(state.card).key===state.ref.key;
  }
  function topBoundary() {
    const css=getComputedStyle(document.documentElement);
    return (parseFloat(css.getPropertyValue('--zd-header-height'))||48)+(document.querySelector('.zd-question-fixed')?parseFloat(css.getPropertyValue('--zd-question-height'))||0:0);
  }
  function positionVotes() {
    voteFrame=0;
    if(!states.size)return;
    const floating=[];
    let portal=null;
    // Phase 1: structural DOM moves & article-detail visibility (no layout reads).
    for(const state of states.values()) {
      if(!state.widget)continue;
      if(articleDetail(state.card)) {
        if(!state.widget.classList.contains('zd-article-votes'))state.widget.classList.add('zd-article-votes');
        if(state.widget.parentElement!==state.card)state.card.prepend(state.widget);
        state.widget.style.removeProperty('left');state.widget.style.removeProperty('top');
        const hidden=!state.card.isConnected || !!state.outer.closest('.zd-hidden,.zd-layout-hidden,.zd-paid-hidden,.zd-paid-filtered');
        if(state.widget.hidden!==hidden)state.widget.hidden=hidden;
        continue;
      }
      if(!portal)portal=ensureVoteLayer();
      if(state.widget.classList.contains('zd-article-votes')) {
        state.widget.classList.remove('zd-article-votes');portal.append(state.widget);
      } else if(state.widget.parentElement!==portal)portal.append(state.widget);
      floating.push({state});
    }
    if(!floating.length || !portal)return;
    // Phase 2: pure layout reads for layer, search root, and all cards.
    const css=getComputedStyle(document.documentElement),gap=parseFloat(css.getPropertyValue('--zd-rail-gap'))||10;
    const layerRect=portal.getBoundingClientRect();
    const onSearch=/^\/search(?:\/|$)/.test(location.pathname);
    const searchRoot=onSearch?[...document.querySelectorAll('.Search-container,.SearchMain,.SearchMain-mainColumn,.SearchResults,.SearchResult-list')].find(node=>{
      const rect=node.getBoundingClientRect();
      return rect.width>0 && rect.right>0 && rect.left<innerWidth && (!node.checkVisibility || node.checkVisibility({checkVisibilityCSS:true,checkOpacity:true}));
    }):null;
    for(const entry of floating) {
      const {state}=entry;
      const hiddenByClass=!state.card.isConnected||!state.outer.isConnected||!!state.outer.closest('.zd-hidden,.zd-layout-hidden,.zd-paid-hidden,.zd-paid-filtered');
      if(hiddenByClass){entry.shown=false;continue;}
      const currentPage=!onSearch || (searchRoot?searchRoot.contains(state.card):!state.card.closest('.Topstory,.Topstory-container,.Profile-main,.QuestionPage'));
      if(!currentPage){entry.shown=false;continue;}
      const rect=state.outer.getBoundingClientRect();
      const cardRect=state.card===state.outer?rect:state.card.getBoundingClientRect();
      const horizNode=railBoundary(state);
      const horizontal=horizNode===state.outer?rect:horizNode===state.card?cardRect:horizNode.getBoundingClientRect();
      const visibleCSS=!state.card.checkVisibility || state.card.checkVisibility({checkVisibilityCSS:true,checkOpacity:true});
      entry.rect=rect;entry.horizontal=horizontal;
      entry.shown=visibleCSS&&rect.width>0&&rect.height>0&&cardRect.width>0&&cardRect.right>0&&cardRect.left<innerWidth&&horizontal.right>0&&horizontal.left<innerWidth;
    }
    // Phase 3: batch visibility writes.
    for(const entry of floating) {
      if(entry.state.widget.hidden===entry.shown)entry.state.widget.hidden=!entry.shown;
    }
    // Phase 4: batch widget dimension reads (only for visible widgets).
    for(const entry of floating) {
      if(entry.shown)entry.box=entry.state.widget.getBoundingClientRect();
    }
    // Phase 5: batch style coordinate writes.
    for(const entry of floating) {
      if(!entry.shown || !entry.box)continue;
      const {state,rect,horizontal,box}=entry;
      const left=`${Math.round((Math.max(1,horizontal.left-box.width-gap)-layerRect.left)*1000)/1000}px`;
      const top=`${Math.round((rect.top+(rect.height-box.height)/2-layerRect.top)*1000)/1000}px`;
      if(state.widget.style.getPropertyValue('left')!==left)state.widget.style.setProperty('left',left);
      if(state.widget.style.getPropertyValue('top')!==top)state.widget.style.setProperty('top',top);
    }
  }
  function scheduleVotes(){if(!voteFrame)voteFrame=requestAnimationFrame(positionVotes);}
  globalThis.__ZD_CARDS_SYNC_VOTES__=scheduleVotes;
  const QUESTION_BATCH=10;
  function questionAnswers(root) {
    return [...root.querySelectorAll('.AnswerItem')].filter(node=>!node.parentElement?.closest('.AnswerItem') && !node.closest(COMMENTS));
  }
  function answerStamp(root) {return questionAnswers(root).map(node=>{if(!answerTokens.has(node))answerTokens.set(node,++answerSerial);return DATA.identity(node).key || `node-${answerTokens.get(node)}`;}).join('|');}
  function readableAnswers(root) {
    const seen=new Set();let count=0;
    for(const node of questionAnswers(root)) {
      if(!node.getClientRects().length || node.closest('.zd-hidden,.zd-layout-hidden,.zd-paid-hidden,.zd-paid-filtered'))continue;
      const key=DATA.identity(node).key;
      if(key && seen.has(key))continue;
      if(key)seen.add(key);
      count++;
    }
    return count;
  }
  function nativeAnswerSentinel(root) {
    const known=[...root.querySelectorAll('.List-loading,.List-loadMore,.InfiniteScroll-loading,.InfiniteScroll-bottom,[data-za-detail-view-element_name="LoadMore"]')]
      .find(node=>!node.closest(`${CARD},${COMMENTS},a[href]`) && node.getClientRects().length);
    if(known)return known;
    // Current native lists can expose only a loading spinner in unnamed
    // wrappers. Re-enter that existing loader, never the complete answer list.
    for(const spinner of root.querySelectorAll('svg.CircleLoadingBar,.LoadingBar')) {
      if(spinner.closest(`${CARD},${COMMENTS},${OVERLAY},a[href]`) || !spinner.getClientRects().length)continue;
      let marker=spinner.parentElement;
      if(!marker || marker===root)continue;
      for(let parent=marker.parentElement,depth=0;parent && parent!==root && depth<5;parent=parent.parentElement,depth++) {
        if(parent.querySelector(`${CARD},${COMMENTS},input,textarea,button,a[href]`) || !/^(?:加载中|正在加载|加载更多|[.。…\s])*$/u.test(textOf(parent)))break;
        marker=parent;
      }
      return marker;
    }
  }
  function nativeAnswerLoader(root) {
    const label=/^(?:加载更多(?:回答)?|更多回答|展开更多回答|查看更多(?:回答)?|显示更多回答)(?:\s*[（(]?\d+\s*(?:个|条)?[）)]?)?[。.\s…]*$/;
    const candidates=[...root.querySelectorAll('button,[role="button"]'),...root.querySelectorAll('.List-loadMore')];
    return candidates.find(node=>
      !node.closest(`${CARD},${COMMENTS},a[href]`) && !node.querySelector('a[href]') &&
      !node.disabled && node.getAttribute('aria-disabled')!=='true' && node.getClientRects().length && label.test(textOf(node)));
  }
  function confirmAllAnswers(job) {
    const route=location.pathname+location.search;
    if(job.viewAll || confirmedViewAllRoute===route)return false;
    const id=location.pathname.match(/^\/question\/(\d+)/)?.[1];
    const area=job.root.closest('.zd-question-page,.QuestionPage') || document.querySelector('main,.App-main') || job.root;
    for(const control of area.querySelectorAll('a[href],button,[role="button"]')) {
      if(control.closest(`${CARD},${COMMENTS},.RichText,.ztext,.zd-card-summary,.QuestionHeader-detail`) || !control.getClientRects().length || control.disabled)continue;
      if(!/^查看全部\s*[\d,.万亿]*\s*(?:个|条)?\s*回答(?:\s*[›〉»→>❯〉⟩])?$/.test(textOf(control)))continue;
      const anchor=control.matches('a[href]')?control:control.querySelector('a[href]');
      if(anchor) {
        let url;try{url=new URL(anchor.href,location.href);}catch{continue;}
        const allowedHost=url.hostname===location.hostname || (['www.zhihu.com','zhihu.com'].includes(url.hostname)&&['www.zhihu.com','zhihu.com'].includes(location.hostname));
        if(!allowedHost || !['http:','https:'].includes(url.protocol) || !new RegExp(`^/question/${id}/?$`).test(url.pathname))continue;
        job.viewAll=true;confirmedViewAllRoute=route;job.root.dataset.zdViewAllConfirmed='true';
        if(url.pathname.replace(/\/$/,'')!==location.pathname.replace(/\/$/,'') || url.search!==location.search) {
          // This is the explicitly requested same-question "all answers"
          // navigation. Replace the detail entry to avoid a Back-button loop.
          globalThis.__ZD_INITIAL_PAINT__?.navigating?.();
          location.replace(url.href);return true;
        }
        // Already at the full-question URL: allow its native rendering handler
        // but avoid reloading the exact same page indefinitely.
        anchor.addEventListener('click',event=>event.preventDefault(),{capture:true,once:true});
        anchor.click();
      } else {
        job.viewAll=true;confirmedViewAllRoute=route;job.root.dataset.zdViewAllConfirmed='true';control.click();
      }
      return !job.root.isConnected || job.path!==location.pathname;
    }
    return false;
  }
  function waitForAnswers(root,stamp,timeout=5000) {
    let observer,timer,done=false,finish;
    const promise=new Promise(resolve=>{
      finish=value=>{if(done)return;done=true;observer.disconnect();clearTimeout(timer);resolve(value);};
      observer=new MutationObserver(()=>{if(answerStamp(root)!==stamp)finish(true);});
      observer.observe(root,{subtree:true,childList:true});
      timer=setTimeout(()=>finish(false),timeout);
    });
    return {promise,cancel:()=>finish(false)};
  }
  const twoFrames=()=>new Promise(resolve=>{const timer=setTimeout(resolve,250);requestAnimationFrame(()=>requestAnimationFrame(()=>{clearTimeout(timer);resolve();}));});
  async function triggerAnswerLoader(job) {
    const button=nativeAnswerLoader(job.root);
    if(button){button.click();return 'button';}
    // Scroll-based native loaders can become stranded after tall answers are
    // clamped. Notify them at the current position; never jump the reader.
    window.dispatchEvent(new Event('scroll'));
    document.dispatchEvent(new Event('scroll'));
    job.root.dispatchEvent(new Event('scroll'));
    const marker=nativeAnswerSentinel(job.root);
    if(!marker) {
      // The current virtual list has empty first/last listitem spacers, not
      // an intersection loading sentinel. Clamping the answers changes its
      // visible range without moving the window; ask its original viewport
      // listener to measure that range again. No scroll position is changed.
      // React mounts the viewport listeners after committing the first batch.
      // Let that commit and our new row sizes settle before notifying them.
      await twoFrames();
      job.root.dataset.zdFillTrigger='native-viewport';
      document.dispatchEvent(new Event('scroll'));
      window.dispatchEvent(new Event('resize'));
      return 'viewport';
    }
    // Re-enter an existing loading sentinel without moving the viewport or
    // changing document flow. Its original IntersectionObserver owns fetching.
    const properties=['transform','transition'];
    const saved=properties.map(name=>[name,marker.style.getPropertyValue(name),marker.style.getPropertyPriority(name)]);
    const rect=marker.getBoundingClientRect(),transform=getComputedStyle(marker).transform;
    marker.style.setProperty('transition','none','important');
    marker.style.setProperty('transform','translateX(-200vw)','important');
    await twoFrames();
    marker.style.setProperty('transform',`translateY(${Math.max(topBoundary()+8,innerHeight-Math.max(8,Math.min(rect.height,32))-8)-rect.top}px)${transform==='none'?'':` ${transform}`}`,'important');
    await twoFrames();
    for(const [name,value,priority] of saved)if(value)marker.style.setProperty(name,value,priority);else marker.style.removeProperty(name);
    await twoFrames();
    return 'sentinel';
  }
  async function fillQuestion(job,target) {
    if(job.busy)return;
    job.busy=true;job.root.dataset.zdFillPhase='loading';job.root.dataset.zdFillTarget=String(target);
    const deadline=performance.now()+20000;
    let attempts=0,phase='complete';
    try {
      while(job.root.isConnected && job.path===location.pathname && readableAnswers(job.root)<target && attempts<10 && performance.now()<deadline) {
        const stamp=answerStamp(job.root),pending=waitForAnswers(job.root,stamp,Math.min(5000,Math.max(1,deadline-performance.now())));
        attempts++;
        let trigger;
        try {trigger=await triggerAnswerLoader(job);} catch {pending.cancel();phase='error';break;}
        if(!await pending.promise) {
          // Virtual-list listeners can become ready after the initial batch.
          // Re-measure within the existing 20s budget; button/end-of-list and
          // intersection loaders still stop after the first no-progress wait.
          if(trigger==='viewport' && attempts<4 && performance.now()<deadline)continue;
          phase='no-more';break;
        }
        await twoFrames();
      }
      if(readableAnswers(job.root)<target && phase==='complete')phase='bounded';
    } finally {
      job.busy=false;job.root.dataset.zdFillPhase=phase;job.root.dataset.zdFillAttempts=String(attempts);
      schedule();
    }
  }
  function questionLoading(fromScroll=false) {
    if(!/^\/question\/\d+(?:\/answer\/\d+)?\/?$/.test(location.pathname))return;
    const root=document.querySelector('.Question-mainColumn,.zd-question-feed');
    if(!root)return;
    if(!questionFill || questionFill.root!==root || questionFill.path!==location.pathname)questionFill={root,path:location.pathname,initial:false,busy:false};
    const job=questionFill,count=readableAnswers(root);
    if(confirmAllAnswers(job)){schedule();return;}
    if(!questionAnswers(root).length && !nativeAnswerLoader(root))return;
    if(job.busy)return;
    if(count<QUESTION_BATCH) {
      const stamp=answerStamp(root);
      const loader=nativeAnswerLoader(root) || nativeAnswerSentinel(root);
      // A native batch may arrive after our bounded wait. Resume the initial
      // target when that list actually changes; do not get stuck at five, or
      // spin forever against an unchanged exhausted/failed loader.
      if(!job.initial || job.initialStamp!==stamp || job.initialLoader!==loader) {
        job.initial=true;job.initialStamp=stamp;job.initialLoader=loader;void fillQuestion(job,QUESTION_BATCH);
      }
      return;
    }
    job.initial=true;
    const remaining=Math.max(document.documentElement.scrollHeight,document.body.scrollHeight)-innerHeight-scrollY;
    if(fromScroll && remaining<=8)void fillQuestion(job,count+QUESTION_BATCH);
  }
  const dirtyCards=new Set();
  let needsFullScan=true;
  const cardObserverOptions={subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['data-zop','data-za-extra-module','aria-label','aria-pressed','href','data-zd-video-poster','data-zd-video-caption','src','srcset','data-original','data-actualsrc','data-src','data-uncomfortable','data-thumbnail','alt','content']};
  const IGNORED_CARD_NODES='.zd-card-measure-root,.zd-vote-widget,.zd-image-placeholder,.zd-image-run-end,.zd-zero-action-count,.zd-owned-action,.zd-api-action-count,.zd-comment-owner-badge,#zd-back-to-top,#zd-image-preview';
  function refresh() {
    frame=0;
    cardObserver.disconnect();
    try {
      let membershipChanged=false;
      for(const [card,state]of states)if(!card.isConnected || !card.matches(CARD) || card.parentElement?.closest(CARD) || card.closest(COMMENTS+',.zd-card-measure-root')) {
        membershipChanged=true;
        clearTimeout(state.pendingActionTimer);releasePaidOuter(state);disposeReadingPolicy(state);state.widget?.remove();state.hoverCard?.remove();resize.unobserve(state.outer);visible.unobserve(card);states.delete(card);
        if(card.isConnected) {
          state.intro?.remove();state.summary?.remove();state.mediaSummary?.remove();state.fallback?.remove();
          for(const owned of card.querySelectorAll('.zd-owned-action,.zd-api-action-count'))owned.remove();
          state.body?.classList.remove('zd-card-body','zd-native-body-hidden');
          card.classList.remove('zd-reader-card','zd-expanded','zd-collapsed','zd-fixed-open');
          delete card.dataset.zdLinePolicy;
        }
      }
      const prevSize=states.size;
      const prepared=[];
      if(needsFullScan) {
        needsFullScan=false;dirtyCards.clear();
        for(const card of document.querySelectorAll(CARD)) {
          const state=prepareSetup(card);
          if(state)prepared.push(state);
        }
      } else {
        const batch=[...dirtyCards];dirtyCards.clear();
        for(const card of batch)if(card.isConnected) {
          const state=prepareSetup(card);
          if(state)prepared.push(state);
        }
      }
      if(prepared.length)applyBatch(prepared);
      if(states.size!==prevSize)membershipChanged=true;
      if(membershipChanged) {
        const liveWidgets=new Set([...states.values()].map(state=>state.widget).filter(Boolean));
        for(const widget of document.querySelectorAll('.zd-vote-widget'))if(!liveWidgets.has(widget))widget.remove();
        syncVoteFlows();
      }
      scheduleVotes();
      if(/^\/question\/\d+(?:\/answer\/\d+)?\/?$/.test(location.pathname))questionLoading();
      if([...states.values()].some(state=>state.full||state.nativeFull||state.contentUnavailable) || document.querySelector('.ProfileHeader-name'))globalThis.__ZD_INITIAL_PAINT__?.ready?.();
    } finally {
      cardObserver.observe(document.body,cardObserverOptions);
    }
  }
  function schedule(target){
    if(target instanceof Element){
      const card=target.matches(CARD)?target:target.closest(CARD);
      if(card)dirtyCards.add(card); else needsFullScan=true;
    } else needsFullScan=true;
    if(!frame)frame=requestAnimationFrame(refresh);
  }
  const measuredWidths=new WeakMap();
  const resize=new ResizeObserver(entries=>{
    scheduleVotes();
    for(const entry of entries) {
      const width=entry.contentRect.width,previous=measuredWidths.get(entry.target);
      measuredWidths.set(entry.target,width);
      if(previous!==undefined && Math.abs(previous-width)>.5) {
        const card=entry.target.matches(CARD)?entry.target:entry.target.querySelector(CARD);
        if(card)schedule(card); else schedule();
      }
    }
  });
  const voteFlows=new Set();
  const voteFlowResize=new ResizeObserver(scheduleVotes);
  function syncVoteFlows() {
    const next=new Set([document.body]);
    for(const state of states.values()) {
      if(!state.card.isConnected)continue;
      // Observe the natural page flow as well as individual card sizes. A
      // profile header or another preceding block can move unchanged cards.
      const flow=state.outer.closest('main,.App-main,.Topstory-mainColumn,.Question-mainColumn,.Question-main,.Search-container,.SearchMain,.SearchMain-mainColumn,.SearchResults,.SearchResult-list,.Profile-mainColumn,.Profile-main,.Post-content') || state.outer.parentElement;
      if(flow)next.add(flow);
    }
    for(const node of voteFlows)if(!next.has(node)){voteFlowResize.unobserve(node);voteFlows.delete(node);}
    for(const node of next)if(!voteFlows.has(node)){voteFlowResize.observe(node);voteFlows.add(node);}
  }
  const visible=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){const state=states.get(entry.target);if(state)loadFull(state);}}, {rootMargin:'500px'});
  const cardObserver=new MutationObserver(records=>{
    const markOwner=node=>{
      const card=node?.matches?.(CARD)?node:node?.closest?.(CARD);
      if(card){schedule(card);return;}
      const outer=node?.closest?.('.TopstoryItem,.SearchResult-Card,.List-item,.AnswerCard');
      if(outer){const inner=outer.querySelector(CARD);if(inner){schedule(inner);return;}}
      schedule();
    };
    for(const record of records) {
      const target=record.target instanceof Element?record.target:record.target.parentElement;
      if(!target || target.closest('.zd-title-media-line,.zd-card-measure-root'))continue;
      if(target.closest(`${COMMENTS},.Modal,.Modal-content,[role="dialog"],.Tooltip-content,.Popover-content,.zd-vote-widget,.zd-card-summary,.zd-card-media-summary,#zd-image-preview`))continue;
      if(record.type==='attributes') {
        const attr=record.attributeName;
        if(['data-uncomfortable','data-thumbnail'].includes(attr) && target.matches('img') &&
          (attr==='data-uncomfortable' || imageWarning(target)) &&
          (target.closest(CARD+',.RichContent-cover,.TitleImage,.Post-TitleImage,.zd-title-native-source') || anonymousTitleOwner(target))){markOwner(target);continue;}
        if(attr==='content' && target.matches('meta[itemprop="image"]') && target.parentElement?.matches('.Post-Main')){schedule(target.parentElement);continue;}
        if(attr==='href' && target.matches('.ContentItem-title a[href]') && target.closest('.ArticleItem')){markOwner(target);continue;}
        if(['src','srcset','data-original','data-actualsrc','data-src','alt'].includes(attr) && target.closest('.RichContent-cover,.TitleImage,.Post-TitleImage,.zd-title-native-source')){markOwner(target);continue;}
        if(['src','srcset','data-original','data-actualsrc','data-src'].includes(attr) && anonymousTitleOwner(target)){markOwner(target);continue;}
        if(target.matches('.zd-video-placeholder') && !target.closest('.zd-card-summary,.zd-card-measure-root') && ['href','data-zd-video-poster','data-zd-video-caption'].includes(attr)){markOwner(target);continue;}
        if(['data-zop','data-za-extra-module','aria-label','aria-pressed'].includes(attr) && target.closest(CARD+',.TopstoryItem,.SearchResult-Card,.List-item,.AnswerCard')){markOwner(target);continue;}
        continue;
      }
      if(record.type==='characterData') {
        if(target.closest(CARD))markOwner(target);
        continue;
      }
      // childList: only schedule affected cards or newly inserted card subtrees.
      const enclosing=target.closest(CARD);
      if(enclosing) {
        const changed=[...record.addedNodes,...record.removedNodes];
        if(changed.length && changed.every(n=>n instanceof Element && n.matches(IGNORED_CARD_NODES)))continue;
        schedule(enclosing);
        continue;
      }
      for(const node of record.addedNodes) {
        if(!(node instanceof Element) || node.matches(IGNORED_CARD_NODES))continue;
        if(node.matches(CARD)){schedule(node);continue;}
        const cards=node.querySelectorAll(CARD);
        if(cards.length){for(const c of cards)schedule(c);continue;}
        if(node.matches('.ProfileHeader-name,.QuestionHeader') || node.querySelector('.ProfileHeader-name,.QuestionHeader'))schedule();
      }
      for(const node of record.removedNodes) {
        if(!(node instanceof Element) || node.matches(IGNORED_CARD_NODES))continue;
        if(node.matches(CARD) || node.querySelector(CARD)){schedule();break;}
      }
    }
  });
  cardObserver.observe(document.body,cardObserverOptions);
  function toggle(state) {
    if(state.fixedShort||state.fixedOpenDetail)return;
    const oldTop=state.outer.getBoundingClientRect().top;
    state.userToggled=true;
    state.expanded=!state.expanded;loadFull(state);
    if(state.expanded)hydrateNative(state);
    apply(state);scheduleVotes();
    if(!state.expanded && oldTop<topBoundary())window.scrollBy({top:oldTop-topBoundary()-8,behavior:'instant'});
  }
  function plainFoldedAnnotation(target,state) {
    if(state.expanded || target.closest(ANNOTATION_CONTROL))return;
    const root=target.closest('.zd-card-body,.zd-card-summary');
    if(!root || root.closest(CARD)!==state.card)return;
    const source=target.closest(ANNOTATION_IDENTITY);
    if(!source || !root.contains(source))return;
    return source;
  }
  document.addEventListener('click',event=>{
    const target=event.target instanceof Element?event.target:event.target?.parentElement;
    const state=target && states.get(target.closest('.zd-reader-card'));
    // Native annotation handlers delegate from document/root. Hiding an icon
    // or disabling pointer events alone still lets that handler hit the text.
    if(state && plainFoldedAnnotation(target,state))event.stopImmediatePropagation();
  },true);
  function toggleTarget(event) {
    if(event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
    const target=event.target instanceof Element?event.target:event.target.parentElement;
    const state=states.get(target.closest('.zd-reader-card'));
    if(!state||state.fixedShort||state.fixedOpenDetail)return;
    const plainAnnotation=plainFoldedAnnotation(target,state);
    if(target.closest(CONTROL) && !plainAnnotation)return;
    // Keep hand-authored formatting protected from double-click expansion,
    // while its presence must not revive a hidden native comment click.
    if(plainAnnotation)for(let node=target;node && node!==state.body && !node.matches('.zd-card-summary');node=node.parentElement)if(node.matches('u,mark') && !node.matches(ANNOTATION_IDENTITY))return;
    for(let node=target,depth=0;node&&node!==state.body&&depth<4;node=node.parentElement,depth++){
      if(plainAnnotation && node.matches(ANNOTATION_IDENTITY))continue;
      const style=getComputedStyle(node);if(style.textDecorationLine.includes('underline')||['dotted','dashed'].includes(style.borderBottomStyle))return;
    }
    return state;
  }
  // The browser normally selects a word on the second press, before dblclick.
  // Suppress only that press on eligible card text; links, annotations and
  // ordinary drag-to-select retain their original behavior.
  document.addEventListener('mousedown',event=>{
    if(event.detail===2 && toggleTarget(event))event.preventDefault();
  },true);
  document.addEventListener('dblclick',event=>{
    const state=toggleTarget(event);if(!state)return;
    event.preventDefault();event.stopPropagation();toggle(state);
  },true);
  document.addEventListener('keydown',event=>{const state=states.get(event.target);if(state&&!state.fixedShort&&['Enter',' '].includes(event.key)){event.preventDefault();toggle(state);}});
  document.addEventListener('load',event=>{
    const node=event.target;
    if(!(node instanceof Element) || node.closest('.zd-title-media-line,.zd-card-measure-root,.zd-card-media-summary,#zd-image-preview'))return;
    if(node.matches('img,video,iframe') && (node.closest('.zd-card-body,.zd-reading-fallback,.RichContent-cover,.TitleImage,.Post-TitleImage,.zd-title-native-source')||anonymousTitleOwner(node)))schedule();
  },true);
  window.addEventListener('resize',()=>{scheduleVotes();schedule();},{passive:true});window.addEventListener('popstate',schedule);
  window.addEventListener('scroll',event=>{if(event.isTrusted && (event.target===document || event.target===window))questionLoading(true);},{passive:true,capture:true});
  window.addEventListener('scroll',()=>{for(const state of states.values())if(state.hoverCard)state.hoverCard.hidden=true;},{passive:true,capture:true});
  schedule();
})();
