(() => {
  'use strict';
  if (document.documentElement.dataset.zdLayoutActive) return;
  document.documentElement.dataset.zdLayoutActive = 'true';

  const READING = '.RichText, .ztext, .zd-card-body, .zd-card-summary, .zd-comment-body, .PinItem-remainContentRichText, .PinItem-content, .CommentItem-content, .CommentV2-content, .CommentContent, .QuestionHeader-detail, [contenteditable="true"], .Editable';
  const AUTH = '.SignFlow, .SignContainer, .SignModal, .LoginModal, [class*="Captcha"], [class*="captcha"], [class*="yidun"], [class*="geetest"]';
  const UI_TEXT_EXCLUDE = READING + ', ' + AUTH + ', .SearchBar, .zd-search-panel, .zd-search-history, [role="option"], [role="listbox"]';
  const COMMENT_ROOT = '.CommentsV2, .Comments-container, .CommentListV2, .CommentItem, .CommentV2, .zd-comments-scope, .Modal, .Modal-content, [role="dialog"], .Popover-content';
  const POPOVER = '.MemberPopover, .UserPopover, .UserHoverCard, .HoverCard, .Hovercard, .UserCard, .UserPopover-card';
  const AVATARS = 'img.Avatar, img[class*="avatar"], img[class*="Avatar"], .UserLink img, .ProfileHeader-avatar img';
  const CHROME = [
    '.GlobalSideBar', '.Topstory-sideBar', '.Question-sideColumn', '.SearchSideBar',
    '.CreatorEntrance', '.CreatorEntranceV2', '.WriteArea', '.GlobalWrite',
    '.SaltAuthorPlatform', '.SaltAuthorCard', '.CreatorCard', '.ConsultationCard',
    '.PaidConsultationCard', '.FollowRecommendCard', '.HotSearchCard',
    '.Footer', '.AppFooter', '.GlobalSideBar-footer', '.CornerButtons', '.CornerButtonsGroup',
    '.Reward', '.RewardPanel', '.RewardButton', '.Reward-container', '.AnswerReward',
    '.ContentItem-reward', '.GiftPanel', '.GiftButton', '.AnswerItem-reward',
    '.Voters', '.VotersV2', '.ContentItem-voters',
    '.ContentItem-collapseButton', '.RichContent-collapseButton',
    '.CommentsV2-footer', '.CommentEditor', '.CommentEditorV2', '.CommentBox',
    '.CommentsV2-editor', '.CommentsV2-writeComment', '.Comments-container > .CommentEditor'
  ].join(',');
  const PROFILE_REMOVE = [
    '.ProfileHeader-cover', '.ProfileHeader-coverWrapper', '.ProfileHeader-userCover', '.UserCover',
    '.ProfileHeader-sticker', '.ProfileHeader-stickers', '.ProfileHeader-decoration',
    '.ProfileHeader-bg', '.ProfileHeader-banner', '.ProfileHeader-pendant',
    '.ProfileHeader-identity', '.ProfileHeader-badge', '.ProfileSideConsult',
    '.ProfileCommercialCard', '.Profile-lightList', '.Profile-footer'
  ].join(',');
  const SEARCH_PANELS = '.SearchBar-menu, .SearchBar-suggest, .SearchBar-suggestMenu, .SearchBar-popover, .SearchBar-history, .AutoComplete-menu';
  const HISTORY = '.SearchBar-history, .SearchBar-historyList, .SearchBar-historyContainer, .SearchBar-historyItem, .AutoComplete-group--history, [data-za-detail-view-path-module="SearchHistory"], [data-search-history], [data-history-item], [data-testid*="search_history"], [data-testid*="search-history"], [class*="SearchHistory"]';
  const SEARCH_REMOVE = '.SearchBar-hotSearch, .SearchBar-hotList, .SearchBar-trending, .SearchBar-searchRecommend, .SearchBar-recommend, .SearchBar-suggestion, .SearchBar-suggestItem, .AutoComplete-group--hot, .AutoComplete-group--suggest';
  const TOOLBARS = '.HighlightToolbar, .HighlightMenu, .HighlightPopover, .SelectionToolbar, .AnnotationToolbar, .AnnotationPopover, .TextSelectionToolbar, .TextSelectionPopover';
  const ANNOTATION_SOURCE = 'u, mark, .highlight-wrap, .has-comments, [data-annotation-id], [data-highlight-id], .RichText-Annotation, .ztext-annotation';
  const ACTION_CONTROL = 'button, a[role="button"], [role="button"]';
  const VOTE_OPERATIONS = '.ContentItem-actions, .Post-SideActions, .Post-ActionMenu, .VoteButton, .VoteButtons, .VoteButton-group, .zd-vote-widget, .zd-vote-rail, .zd-annotation-toolbar, .zd-annotation-shell';
  const SUMMARY_OWNER = '.AnswerItem, .ArticleItem, .AnswerCard, .ContentItem, .Post-Main, .zd-reader-card';
  const CREATION_OWNED = '.zd-creation-declaration,.zd-creation-declaration-row,.zd-creation-declaration-group,.zd-creation-declaration-popup';
  const CREATION_EXCLUDE = UI_TEXT_EXCLUDE + ',.CommentsV2,.Comments-container,.CommentListV2,.CommentItem,.CommentV2,.zd-comments-scope,[data-comment-id],.Post-Editor,.DraftEditor-root,.AuthorInfo,.UserLink,a[href*="/people/"],.zd-intro,h1,h2,h3,h4,h5,h6,.ContentItem-title,.Post-Title';
  const HEADER_SEARCH_INPUT = '.AppHeader .SearchBar input:not([type="hidden"]), .ColumnPageHeader .SearchBar input:not([type="hidden"]), .AppHeader [role="search"] input:not([type="hidden"]), header[role="banner"] [role="search"] input:not([type="hidden"]), .zd-search-root input:not([type="hidden"])';
  const COMMENT_ITEM = '.CommentItem, .CommentV2, [data-comment-id], [data-za-detail-view-path-module="CommentItem"], .zd-comment-item';
  const COMMENT_BODY = '.CommentItem-content, .CommentV2-content, .CommentContent, .RichText, .ztext, .zd-comment-body, p';
  const COMMENT_AREA = '.CommentsV2, .Comments-container, .CommentListV2, .CommentList, .zd-comments-scope, .Modal, .Modal-content, [role="dialog"], .Popover-content';
  const COMMENT_NAME = 'a[href*="/people/"], a[href*="/org/"], .UserLink, .UserLink-link, .CommentItem-userName, .CommentV2-userName, .CommentItem-author, .CommentV2-author, [data-comment-author]';
  const COMMENT_TIME = /^(?:(?:发布于|编辑于)\s*)?(?:刚刚|(?:昨天|前天|今天)(?:\s*\d{1,2}:\d{2})?|\d+\s*(?:秒|分钟|小时|天|周|个月|月|年)\s*前|(?:\d{4}[-/.年])?\d{1,2}[-/.月]\d{1,2}日?(?:\s+\d{1,2}:\d{2})?)(?:\s*[·•]\s*(?:IP\s*属地[:：]?\s*)?[^·•]{1,20})?$/;
  const COMMENT_IP = /^(?:[·•]\s*)?(?:IP\s*属地[:：]?\s*[^·•]{1,20}|看山的工位|看山[^·•]{0,12}|(?:北京|天津|上海|重庆|河北|山西|辽宁|吉林|黑龙江|江苏|浙江|安徽|福建|江西|山东|河南|湖北|湖南|广东|海南|四川|贵州|云南|陕西|甘肃|青海|台湾|内蒙古|广西|西藏|宁夏|新疆|香港|澳门|中国|美国|加拿大|日本|韩国|新加坡|马来西亚|澳大利亚|英国|德国|法国|海外)(?:省|市)?)$/;

  const pending = new Set();
  let frame = 0;
  let measureFrame = 0;
  const observedHeaders = new Set();
  const questionStates = new WeakMap();
  const questionHeaders = new Set();
  const commentStates = new WeakMap();
  const searchDropdowns = new Map();
  const hide = node => node.classList.add('zd-layout-hidden');
  const text = node => (node?.textContent || '').replace(/[\u200b-\u200d\ufeff]/g, '').replace(/\s+/g, ' ').trim();
  const label = node => (node.getAttribute('aria-label') || node.getAttribute('title') || text(node)).trim();
  const find = (root, selector) => {
    const nodes = [...root.querySelectorAll(selector)];
    if (root instanceof Element && root.matches(selector)) nodes.unshift(root);
    return nodes;
  };

  function keepAvatars(root) {
    for (const img of find(root, AVATARS)) img.classList.add('zd-keep-avatar');
    if (root.matches?.('img')) root.classList.add('zd-keep-avatar');
  }

  function isFollowOrMessage(value) {
    return /^(?:[+＋]\s*)?(?:关注(?:他|她|TA|Ta|ta|用户)?|已关注|互相关注|取消关注|发私信|发送私信|私信)$/.test(value);
  }

  function pruneUserButtons(root) {
    for (const node of find(root, 'button, a[role="button"], [role="button"]')) {
      if (!node.closest(READING) && isFollowOrMessage(label(node))) hide(node);
    }
  }

  let commentHoverAnchor = null;
  const commentUserPopovers = new Map();
  const commentUserPopoverStates = new WeakMap();
  const pendingUserPopoverRoots = new Set();
  const unresolvedUserPopoverRoots = new Set();
  const peoplePath = node => {
    try { const url=new URL(node?.getAttribute('href')||'',location.href);return /^\/people\/[^/]+\/?$/.test(url.pathname)?url.pathname.replace(/\/$/,''):null; } catch { return null; }
  };
  const peopleIdentityPath = node => {
    try { const url=new URL(node?.getAttribute('href')||'',location.href),match=url.pathname.match(/^(\/people\/[^/]+)(?:\/(?:answers|posts|followers))?\/?$/);return match?.[1]||null; } catch { return null; }
  };
  function rememberUserPopoverRoot(node) {
    if(!commentHoverAnchor?.isConnected||node===document.body||node.closest('.zd-comment-user-view'))return;
    const known=node.closest('.zd-comment-user-popover');
    if(known){pendingUserPopoverRoots.add(known);return;}
    const pageRoots='main,article,.App-main,.QuestionPage,.Question-main,.Question-mainColumn,.Topstory-mainColumn,.Topstory-content,.Search-container,.SearchMain,.SearchResult-List,.Profile-main,.Profile-mainColumn,.List,.List-item,.TopstoryItem,.SearchResult-Card,.AnswerItem,.ArticleItem,.AnswerCard,.ContentItem,.Post-Main,.zd-reader-card,.zd-comment-item,.zd-comment-head,.zd-comments-scope,.Comments-container,.CommentsV2,[role="dialog"]';
    if(node.matches(pageRoots)||node.querySelector('.List,.zd-reader-card,.AnswerItem,.ArticleItem,.AnswerCard,.TopstoryItem,.SearchResult-Card,.Question-mainColumn,.Topstory-mainColumn,.Profile-mainColumn')||node.closest('.ProfileHeader,.Profile-main,.Profile-mainColumn,.QuestionHeader,.AuthorInfo,.Post-Author,.zd-intro,'+READING))return;
    const key=peoplePath(commentHoverAnchor);
    if(!find(node,'a[href*="/people/"]').some(link=>peopleIdentityPath(link)===key))return;
    // A newly hydrated stat link proves the surrounding floating card's ID.
    // Track that bounded card so later sibling button/text updates wake it too.
    node=commentUserPopoverSurface(node)||node;
    for(const root of unresolvedUserPopoverRoots)if(!root.isConnected)unresolvedUserPopoverRoots.delete(root);
    unresolvedUserPopoverRoots.add(node);pendingUserPopoverRoots.add(node);
    // Only small recently changed subtrees survive while native positioning
    // and text hydrate; never retain the document or an unbounded page feed.
    while(unresolvedUserPopoverRoots.size>16)unresolvedUserPopoverRoots.delete(unresolvedUserPopoverRoots.values().next().value);
  }
  function userPopoverMutation(record) {
    const node=record.target instanceof Element?record.target:record.target.parentElement;
    if(!node||node===document.body||!commentHoverAnchor?.isConnected||node.closest('.zd-comment-user-view'))return;
    if(record.type==='attributes'&&['class','style'].includes(record.attributeName)) {
      const native=value=>record.attributeName==='class'?String(value||'').split(/\s+/).filter(name=>name&&!name.startsWith('zd-')).sort().join(' '):String(value||'').replace(/--zd-user-(?:left|top)\s*:[^;]*(?:;|$)/g,'').replace(/\s+/g,' ').trim();
      if(native(record.oldValue)===native(node.getAttribute(record.attributeName)))return;
    }
    const known=node.closest('.zd-comment-user-popover');if(known)pendingUserPopoverRoots.add(known);
    for(const root of unresolvedUserPopoverRoots)if(!root.isConnected)unresolvedUserPopoverRoots.delete(root);else if(root===node||root.contains(node)||node.contains(root))pendingUserPopoverRoots.add(root);
    if(pendingUserPopoverRoots.size&&!frame)frame=requestAnimationFrame(flush);
  }
  function commentUserPopoverSurface(node) {
    // A matching profile URL also occurs in ordinary profile/page content.
    // Only an actual floating shell or an explicit native hover-card surface
    // may replace its presentation; page and comment layout are boundaries.
    if(node.closest('.ProfileHeader,.Profile-main,.Profile-mainColumn,.QuestionHeader,'+READING))return null;
    let semantic=null;
    for(let surface=node,depth=0;surface&&surface!==document.body&&depth<7;surface=surface.parentElement,depth++) {
      if(surface.matches('main,article,.App-main,.QuestionPage,.Question-main,.AnswerItem,.Post-Main,.zd-comment-item,.zd-comments-scope,.Comments-container,.CommentsV2,.Modal-content,[role="dialog"]'))return semantic;
      if(surface.matches('.Popover-content,.Tooltip-content,[role="tooltip"],.HoverCard,.Hovercard,.UserHoverCard,.UserPopover-card'))semantic=surface;
      if(/^(?:fixed|absolute)$/.test(getComputedStyle(surface).position))return surface;
    }
    return semantic;
  }
  function positionCommentUserPopover(popover,state) {
    if(!popover.isConnected||!state.anchor.isConnected){commentUserPopovers.delete(popover);return;}
    const style=getComputedStyle(popover);
    if(popover.hidden||popover.getAttribute('aria-hidden')==='true'||style.display==='none'||style.visibility==='hidden'){commentUserPopovers.delete(popover);return;}
    const rect=state.anchor.getBoundingClientRect(),box=popover.getBoundingClientRect();
    if(!rect.width||!rect.height||!box.width||!box.height){commentUserPopovers.delete(popover);return;}
    commentUserPopovers.set(popover,state);
    const left=Math.max(8,Math.min(rect.left,innerWidth-box.width-8));
    const top=Math.max(8,Math.min(rect.bottom+8,innerHeight-box.height-8));
    for(const [name,value] of [['left',left],['top',top]])if(popover.style.getPropertyValue('--zd-user-'+name)!==value+'px')popover.style.setProperty('--zd-user-'+name,value+'px');
  }
  function compactCommentUserPopover(popover) {
    const anchor=commentHoverAnchor;
    if(!anchor?.isConnected||popover.matches('.zd-owned-user-popover')||popover.closest('.zd-comment-user-view'))return;
    if(commentUserPopoverSurface(popover)!==popover)return;
    if(!popover.matches('.Popover-content,.Tooltip-content,[role="tooltip"],.HoverCard,.Hovercard,.UserCard,.UserPopover-card,.UserHoverCard')&&![...popover.querySelectorAll('button,[role="button"]')].some(button=>isFollowOrMessage(label(button))))return;
    const key=peoplePath(anchor),links=[...popover.querySelectorAll('a[href*="/people/"]')].filter(link=>!link.closest('.zd-comment-user-view'));
    const names=links.filter(link=>peoplePath(link)&&text(link)&&!link.closest('.NumberBoard,.MemberPopover-headline,.MemberPopover-bio,.UserHoverCard-headline,.UserPopover-headline,.AuthorInfo-detail,[class*="headline"],[class*="signature"],[class*="description"],'+READING));
    const identities=new Set(links.filter(link=>link.closest('.NumberBoard')&&!peoplePath(link)).map(peopleIdentityPath).filter(Boolean));
    // Native comments can link to a stable user ID while this card's name
    // uses that user's alias. Its own NumberBoard supplies the same ID in
    // /answers, /posts and /followers links; display names never prove identity.
    if(identities.size>1||new Set(names.map(peoplePath)).size>1)return;
    const exact=names.find(link=>peoplePath(link)===key);
    if(!exact&&!(identities.size===1&&identities.has(key)))return;
    const name=exact||names.find(link=>link.matches('.UserLink-link'))||names[0];
    if(!name)return;
    let state=commentUserPopoverStates.get(popover);
    if(!state||state.view.parentElement!==popover){
      const view=document.createElement('div');view.className='zd-owned-user-popover zd-comment-user-view';
      const photo=document.createElement('img');photo.className='zd-keep-avatar';
      const content=document.createElement('div'),title=document.createElement('a'),headline=document.createElement('div');headline.className='zd-owned-user-headline';
      content.append(title,headline);view.append(photo,content);popover.append(view);state={view,photo,title,headline,anchor};commentUserPopoverStates.set(popover,state);
    }
    const native=selector=>[...popover.querySelectorAll(selector)].filter(node=>!node.closest('.zd-comment-user-view'));
    const photo=native(AVATARS+', img').find(node=>!node.closest('button')&&!node.matches('.emoji,[data-emoji]'));
    const detailNode=node=>isLeafLabel(node)&&!node.closest('a,button,[role="button"],.NumberBoard')&&text(node)&&text(node)!==text(name)&&!(/^(?:回答|文章|关注者|关注了|粉丝|获赞|获赞同|获赞数|关注数|[\d,.万亿]+)$/.test(text(node)))&&!!(name.compareDocumentPosition(node)&Node.DOCUMENT_POSITION_FOLLOWING);
    const headline=native('.MemberPopover-headline,.MemberPopover-bio,.UserHoverCard-headline,.UserPopover-headline,.AuthorInfo-detail,[class*="headline"],[class*="signature"],[class*="description"],.ztext')[0]||native('p,div,span').find(detailNode);
    state.anchor=anchor;
    if(state.title.href!==name.href)state.title.href=name.href;if(state.title.textContent!==text(name))state.title.textContent=text(name);
    const detail=text(headline);if(state.headline.textContent!==detail)state.headline.textContent=detail;if(state.headline.hidden!==!detail)state.headline.hidden=!detail;
    const src=photo?.currentSrc||photo?.getAttribute('src');if(state.photo.hidden!==!src)state.photo.hidden=!src;
    if(src&&state.photo.getAttribute('src')!==src)state.photo.src=src;if(state.photo.alt!==text(name))state.photo.alt=text(name);
    for(const child of popover.children)if(child!==state.view&&!child.classList.contains('zd-comment-user-native'))child.classList.add('zd-comment-user-native');
    if(!popover.classList.contains('zd-comment-user-popover'))popover.classList.add('zd-comment-user-popover');positionCommentUserPopover(popover,state);
    for(const root of unresolvedUserPopoverRoots)if(!root.isConnected||popover.contains(root)||root.contains(popover))unresolvedUserPopoverRoots.delete(root);
  }
  function userPopovers(root) {
    const candidates = new Set(find(root, POPOVER+',.zd-comment-user-popover'));
    for(const popover of commentUserPopovers.keys())if(!popover.isConnected)commentUserPopovers.delete(popover);else if(popover===root||popover.contains(root))candidates.add(popover);
    for (const node of find(root, '.Popover-content, .Tooltip-content, [role="tooltip"]')) {
      if (node.querySelector('a[href*="/people/"]') && node.querySelector(AVATARS)) candidates.add(node);
    }
    // Modern user cards use generated class names. Match the currently hovered
    // comment's profile URL plus native Follow/Message controls, never prose.
    if(commentHoverAnchor?.isConnected&&root!==document.body)for(const link of find(root,'a[href*="/people/"]')) {
      if(peopleIdentityPath(link)!==peoplePath(commentHoverAnchor)||link.closest('.zd-comment-user-view,.zd-owned-user-popover,'+READING))continue;
      for(let node=link.parentElement,depth=0;node&&node!==document.body&&depth<7;node=node.parentElement,depth++) {
        if(node.matches('.zd-comment-item,.zd-comments-scope,.CommentItem,.CommentV2,.Modal-content,[role="dialog"],.QuestionHeader,.AnswerItem,.Post-Main'))break;
        if([...node.querySelectorAll('button,[role="button"]')].some(button=>isFollowOrMessage(label(button)))) {
          const surface=commentUserPopoverSurface(node);
          if(surface)candidates.add(surface);break;
        }
      }
    }
    for (const popover of candidates) {
      popover.classList.add('zd-user-popover');
      keepAvatars(popover);
      pruneUserButtons(popover);
    }
    const surfaces=new Set([...candidates].filter(node=>!node.matches('.zd-owned-user-popover')).map(commentUserPopoverSurface).filter(Boolean));
    for(const popover of surfaces)if(![...surfaces].some(parent=>parent!==popover&&parent.contains(popover)))compactCommentUserPopover(popover);
  }

  function badges(root) {
    const declarations = creationDeclarations(root);
    const pinned = node => text(node) === '作者置顶';
    for (const node of find(root, 'span, a, div')) {
      const raw = node.textContent;
      if (!raw || raw.length > 140 || !/创作声明|作者|答主|提问者|楼主/.test(raw)) continue;
      const value = text(node);
      if (/^创作声明(?:\s*[:：].*)?$/.test(value) && value.length <= 120) declarations?.inspect(node);
      if (value === '作者置顶' && isLeafLabel(node) && !node.closest(READING + ', ' + AUTH + ', a[href*="/people/"], .AuthorInfo-name, .ProfileHeader-name, .zd-intro-name') && node.closest(COMMENT_ROOT)) node.classList.add('zd-comment-pin-label');
      if (!/^(?:作者|答主|提问者|楼主)$/.test(value) || !isLeafLabel(node) || node.closest('.zd-comment-owner-badge,'+READING + ', ' + AUTH + ', a[href*="/people/"], .AuthorInfo-name, .ProfileHeader-name, .MemberPopover-name, .zd-intro-name')) continue;
      if (node.closest('.CommentItem-meta, .CommentV2-meta, .AuthorInfo-head, .zd-comment-head, .zd-comment-relation')) { hide(node); continue; }
      // The role tag can be a sibling of an entire UserLink wrapper. Only a
      // compact label on the profile-link baseline qualifies in hashed rows.
      const rect = node.getBoundingClientRect();
      if (!rect.width || rect.width > 80 || rect.height > 34) continue;
      for (let parent = node.parentElement, depth = 0; parent && depth < 3 && !parent.matches('body, main'); parent = parent.parentElement, depth++) {
        if (parent.closest(READING + ', ' + AUTH) || metadataText(parent).length > 120 || parent.querySelector('p, .RichText, .ztext, .zd-card-body, .CommentItem-content, .CommentV2-content')) break;
        const name = parent.querySelector('a[href*="/people/"]');
        if (!name) continue;
        const nameRect = name.getBoundingClientRect();
        if (nameRect.width && Math.abs(rect.top - nameRect.top) <= 12) hide(node);
        break;
      }
    }
    const badgeIdentity = node => {
      const originalClasses = [...node.classList].filter(name => !name.startsWith('zd-')).join(' ');
      const value = originalClasses + ' ' + ['data-icon', 'data-testid', 'alt', 'title', 'aria-label', 'data-tooltip', 'data-tooltip-content', 'data-tooltip-text'].map(name => node.getAttribute(name) || '').join(' ') + ' ' + [...node.querySelectorAll('title')].map(text).join(' ');
      return /badge|certif|verif|author.?star|vip|salt.?member|yanxuan|认证|盐选|会员|勋章|优秀答主|优质答主/i.test(value);
    };
    const explicitGraphicBadge = node => {
      const graphic = node.matches('img, svg, [role="img"]');
      const component = node.matches('.UserBadge, .UserLink-badge, .AuthorInfo-badge, .AuthorInfo-badgeText');
      if (!graphic && (!component || !node.querySelector('img, svg, [role="img"]'))) return false;
      const original = [...node.classList].filter(name => !name.startsWith('zd-')).join(' ') + ' ' + ['data-icon', 'data-testid'].map(name => node.getAttribute(name) || '').join(' ');
      if (/(?:UserBadge|UserLink-badge|AuthorInfo-badge|BadgeCert|BadgeCheck|Zi--Badge|MemberBadge|VipBadge|VipIcon|CrownBadge|Certif(?:ied|y|ication)?Icon|VerifyIcon|(?:^|[\s_-])(?:badge|certification|verification|verified|certified)(?:$|[\s_-]))/i.test(original)) return true;
      const labels = ['alt', 'title', 'aria-label', 'data-tooltip', 'data-tooltip-content', 'data-tooltip-text'].map(name => (node.getAttribute(name) || '').trim());
      if (node.matches('svg')) labels.push(...[...node.querySelectorAll('title')].map(text));
      if (labels.some(value => /^(?:(?:知乎(?:知识|知学|盐选|知享)?|知识|知学|盐选|知享|超级|高级)会员|会员徽章|会员标识|会员图标|认证徽章|认证标识|优秀答主|优质答主|机构认证|认证作者|蓝V认证)(?:徽章|图标|标识)?$/.test(value))) return true;
      return ['src', 'data-src', 'data-actualsrc', 'data-original'].some(name => /(?:^|[/_.-])(?:member[-_]?badge|vip[-_]?(?:badge|icon)|salt[-_]member|badge[-_]?(?:member|vip|cert)|crown[-_]?(?:badge|vip|icon))(?:[/_.?-]|$)/i.test(node.getAttribute(name) || ''));
    };
    const protectedGraphic = (node, metadataGraphic = false) => {
      // The preview is an independent reader surface, never author metadata.
      if (node.closest('#zd-image-preview')) return true;
      if (node.closest(AUTH + ', .zd-comment-pin-label, .katex, .MathJax, math, mjx-container')) return true;
      const identity = ['class', 'alt', 'title', 'aria-label'].map(name => node.getAttribute(name) || '').join(' ');
      if (/emoji|emoticon|emote/i.test(identity) || /^\[[^\]]+\]$/.test((node.getAttribute('alt') || '').trim())) return true;
      if (node.matches('img[eeimg], img.ee_img, [data-tex], [data-formula]') || ['src', 'data-src', 'data-actualsrc', 'data-original'].some(name => /\/equation(?:\?|\/)/.test(node.getAttribute(name) || ''))) return true;
      if ((node.matches('img') && [...node.classList].some(name => !name.startsWith('zd-') && /avatar/i.test(name))) || node.closest('.ProfileHeader-avatar, .UserLink-avatar, .AuthorInfo-avatar')) return true;
      // Exact graphic identity is stronger than a broad reading-container tag:
      // some comment schemas put membership icons inside a body-like wrapper.
      // Ordinary prose and photographs merely mentioning members stay protected.
      if (explicitGraphicBadge(node)) return false;
      if (!metadataGraphic && node.closest(READING)) return true;
      if (node.matches('img.zd-keep-avatar') && !badgeIdentity(node)) {
        const owner = node.closest('.UserLink') || node.parentElement;
        const walker = document.createTreeWalker(owner, NodeFilter.SHOW_TEXT);
        let firstText = null;
        while (walker.nextNode()) {
          if (walker.currentNode.textContent.trim() && !walker.currentNode.parentElement.closest('svg')) { firstText = walker.currentNode; break; }
        }
        // Real profile pictures precede the nickname (or occupy their own
        // image-only link); an inline image after the nickname can be a badge
        // even if an old avatar pass marked every UserLink image alike.
        if (!firstText || (node.compareDocumentPosition(firstText) & Node.DOCUMENT_POSITION_FOLLOWING)) return true;
      }
      if (node.matches('svg') && /Arrow|Chevron|Caret|Reply|More|Dots|Menu|Clock|Time|Location/i.test(node.getAttribute('class') || '') && !badgeIdentity(node)) return true;
      if (node.closest('.zd-comment-like, .zd-comment-menu') && !badgeIdentity(node)) return true;
      return false;
    };
    const graphics = (container, positional) => {
      for (const node of find(container, 'svg, img, [role="img"], span, i')) {
        if (node.classList.contains('zd-badge-source')) continue;
        const graphic = node.matches('svg, img, [role="img"]');
        if (!graphic && !node.className && !node.hasAttribute('style') && !node.firstElementChild) continue;
        if (protectedGraphic(node)) continue;
        let control = node.closest(ACTION_CONTROL);
        if (control?.matches('a[href*="/people/"], .UserLink, .AuthorInfo-name, .ProfileHeader-name, .zd-intro-name') || control?.querySelector('a[href*="/people/"], .AuthorInfo-name, .zd-intro-name')) control = null;
        if (control && !badgeIdentity(control) && !badgeIdentity(node)) continue;
        const descendants = graphic ? [] : [...node.querySelectorAll('svg, img, [role="img"]')];
        const wrappedGraphic = !graphic && descendants.length > 0 && !metadataText(node) && descendants.every(child => !protectedGraphic(child));
        let inlineImage = false;
        if (!graphic && !wrappedGraphic && (node.className || node.hasAttribute('style')) && !text(node)) {
          const style = getComputedStyle(node);
          inlineImage = style.backgroundImage !== 'none' || (style.maskImage && style.maskImage !== 'none') || getComputedStyle(node, '::before').backgroundImage !== 'none';
        }
        if ((positional && (graphic || wrappedGraphic || inlineImage)) || badgeIdentity(node)) {
          const target = control || node;
          target.classList.add('zd-badge-source');
          hide(target);
        }
      }
    };
    for (const badge of find(root, 'img, svg, [role="img"], .UserBadge, .UserLink-badge, .AuthorInfo-badge, .AuthorInfo-badgeText')) {
      if (badge.classList.contains('zd-badge-source')) continue;
      if (explicitGraphicBadge(badge) && !protectedGraphic(badge)) { badge.classList.add('zd-badge-source'); hide(badge); }
    }
    for (const badge of find(root, '.UserLink-badge, .UserBadge, .AuthorInfo-badge, .AuthorInfo-badgeText, .Zi--Badge, [class*="Zi--Badge"], svg[class*="BadgeCheck"], svg[class*="BadgeCert"]')) {
      if (badge.classList.contains('zd-badge-source')) continue;
      if (!protectedGraphic(badge) && !/作者置顶/.test(text(badge))) { badge.classList.add('zd-badge-source'); hide(badge); }
    }
    // Native comments can put an unlabelled crown beside a labelled member
    // icon. Identify that small, graphic-only metadata module by its position
    // before the real comment body, rather than by an unstable CSS hash.
    const nativeBodies = '.CommentContent, .CommentItem-content, .CommentV2-content';
    let owner = root.closest?.(COMMENT_ITEM);
    while (owner && !owner.querySelector(nativeBodies)) owner = owner.parentElement?.closest(COMMENT_ITEM);
    for (const body of find(owner || root, nativeBodies)) {
      let floor = body.closest(COMMENT_ITEM);
      if (floor === body) floor = body.parentElement?.closest(COMMENT_ITEM);
      floor ||= body.parentElement;
      if (!floor || body.closest(AUTH)) continue;
      const head = [...floor.querySelectorAll('.zd-comment-head, .CommentItem-meta, .CommentV2-meta, .CommentItem-header, .CommentV2-header, .zd-comment-author, .UserLink, a[href*="/people/"]')].find(node => !body.contains(node) && (node.compareDocumentPosition(body) & Node.DOCUMENT_POSITION_FOLLOWING));
      if (!head) continue;
      for (const group of floor.querySelectorAll('div, span, p, a')) {
        if (!group.firstElementChild || group.classList.contains('zd-badge-source')) continue;
        if (group === body || group.contains(body) || body.contains(group) || group.contains(head) || group.closest(AUTH)) continue;
        if (!(group.compareDocumentPosition(body) & Node.DOCUMENT_POSITION_FOLLOWING) || !(head.contains(group) || (head.compareDocumentPosition(group) & Node.DOCUMENT_POSITION_FOLLOWING))) continue;
        if (group.querySelector(nativeBodies + ', .RichText, .ztext, input, textarea, button, [contenteditable="true"], a[href*="/people/"]')) continue;
        const graphics = [...group.querySelectorAll('img, svg, [role="img"]')];
        if (!graphics.length || graphics.some(node => protectedGraphic(node, true))) continue;
        const walker = document.createTreeWalker(group, NodeFilter.SHOW_TEXT);
        let nativeText = '';
        while (walker.nextNode()) {
          if (!walker.currentNode.parentElement.closest('svg, .zd-image-placeholder, .zd-video-placeholder, .zd-media-line')) nativeText += walker.currentNode.nodeValue;
        }
        if (nativeText.replace(/[\s\u200b-\u200d\ufeff]/g, '')) continue;
        if (!graphics.every(node => {
          if (explicitGraphicBadge(node)) return true;
          const style = getComputedStyle(node), rect = node.getBoundingClientRect();
          const width = parseFloat(style.width) || parseFloat(node.getAttribute('width')) || rect.width;
          const height = parseFloat(style.height) || parseFloat(node.getAttribute('height')) || rect.height;
          return width > 0 && height > 0 && width <= 32 && height <= 32;
        })) continue;
        group.classList.add('zd-badge-source'); hide(group);
        for (const graphic of graphics) { graphic.classList.add('zd-badge-source'); hide(graphic); }
      }
    }
    const scopes = '.AuthorInfo-head, .AuthorInfo-name, .UserLink, .CommentItem-meta, .CommentV2-meta, .ProfileHeader-name, .MemberPopover-name, .zd-comment-head, .zd-comment-meta, .zd-comment-tools, .zd-comment-metadata-source';
    const metadata = new Set(find(root, scopes));
    const closestScope = root.closest?.(scopes);
    if (closestScope) metadata.add(closestScope);
    for (const scope of metadata) graphics(scope, true);
    const names = new Set(find(root, 'a[href*="/people/"], .AuthorInfo-name, .ProfileHeader-name, .MemberPopover-name'));
    const closestName = root.closest?.('a[href*="/people/"], .AuthorInfo-name, .ProfileHeader-name, .MemberPopover-name');
    if (closestName) names.add(closestName);
    // Hashed comment metadata is identified by a profile link next to the
    // graphics, not by the color or shape of a badge in a screenshot.
    for (let parent = root.parentElement, depth = 0; parent && depth < 3 && !parent.matches('body, main'); parent = parent.parentElement, depth++) {
      if (parent.closest(READING + ', ' + AUTH) || text(parent).length > 120 || parent.querySelector('p, .RichText, .ztext, .zd-card-body, .CommentItem-content, .CommentV2-content')) break;
      for (const name of parent.querySelectorAll('a[href*="/people/"]')) names.add(name);
    }
    for (const name of names) {
      if (name.closest(READING + ', ' + AUTH)) continue;
      graphics(name, true);
      for (let anchor = name, level = 0; anchor && level < 3; level++) {
        // Stop before walking siblings of a page-level hover card. A compact
        // nickname-only card can be attached directly to body; its following
        // siblings are unrelated surfaces, including the image preview.
        if (!anchor.parentElement || anchor.parentElement.matches('body,html,main,.App-main')) break;
        for (let sibling = anchor.nextElementSibling, depth = 0; sibling && depth < 5; sibling = sibling.nextElementSibling, depth++) {
          if(sibling.matches('.zd-comment-owner-badge')||sibling.querySelector('.zd-comment-owner-badge'))continue;
          const value = metadataText(sibling);
          if (sibling.matches('a[href*="/people/"]') || sibling.querySelector('a[href*="/people/"]')) break;
          if (pinned(sibling)) { sibling.classList.add('zd-comment-pin-label'); continue; }
          if (/^(?:作者|答主|提问者|楼主)$/.test(value)) { hide(sibling); continue; }
          const identity = badgeIdentity(sibling) || [...sibling.querySelectorAll('svg, img')].some(badgeIdentity);
          if (sibling.matches(ACTION_CONTROL) && !identity) break;
          if (!value || identity) graphics(sibling, true);
          else break;
        }
        const parent = anchor.parentElement;
        if (!parent || parent.matches('body, main, .CommentItem, .CommentV2, .ContentItem, .AnswerItem, .ArticleItem') || parent.closest(READING + ', ' + AUTH)) break;
        const parentValue = metadataText(parent);
        if (parentValue.length > 120 || parent.querySelectorAll('a[href*="/people/"]').length > 1) break;
        const remainder = parentValue.replace(metadataText(name), '').replace(/作者置顶|作者|答主|提问者|楼主/g, '').trim();
        if (remainder) break;
        anchor = parent;
      }
    }
    declarations?.finish();
  }

  function creationDeclarations(root) {
    let scope = root.closest(CREATION_OWNED) || root;
    if (root.closest(CREATION_EXCLUDE) && scope === root && !root.querySelector(CREATION_OWNED)) return null;
    for (let parent = scope.parentElement?.closest(CREATION_OWNED); parent; parent = scope.parentElement?.closest(CREATION_OWNED)) scope = parent;
    const previous = find(scope, CREATION_OWNED), desired = new Map();
    const classes = ['zd-creation-declaration','zd-creation-declaration-row','zd-creation-declaration-group','zd-creation-declaration-popup'];
    const keep = (node, name) => { if (!desired.has(node)) desired.set(node, new Set()); desired.get(node).add(name); };
    const content = READING + ',.AuthorInfo,.zd-intro,.ContentItem-title,.Post-Title,.ContentItem-actions,img,video,iframe,input,textarea,p,blockquote,ul,ol';
    const declText = value => /^创作声明(?:\s*[:：]\s*[^。！？!?；;]{0,90})?$/.test(value.replace(/[›〉»→>❯〉⟩⌄∨▾▼]+\s*$/, '').trim());
    const isolated = (node, value) => node.matches('div,section,aside,span,button') && !node.matches('body,main,article,' + SUMMARY_OWNER) && !node.closest(CREATION_EXCLUDE) && !node.querySelector(content) && text(node) === value;
    const inspect = heading => {
      const headingText = text(heading);
      if (!declText(headingText) || !isLeafLabel(heading) || heading.closest(CREATION_EXCLUDE)) return;
      // Check if heading is inside a native declaration popup (no arrow, followed by description).
      for (let chip = heading; chip && !chip.matches('body,main,article,' + SUMMARY_OWNER); chip = chip.parentElement) {
        if (chip.closest(CREATION_EXCLUDE) || chip.querySelector(content)) break;
        const chipText = text(chip);
        if (!declText(chipText)) break;
        const details = chip.parentElement, description = chip.nextElementSibling;
        if (details && description && text(description) && !details.querySelector(content)) {
          const value = text(details);
          if (value.length <= 2000 && text(description) !== chipText) {
            for (let popup = details.parentElement, level = 0; popup && level < 4; popup = popup.parentElement, level++) {
              if (!isolated(popup, value)) break;
              if (/^(?:absolute|fixed)$/.test(getComputedStyle(popup).position)) {
                keep(chip, 'zd-creation-declaration'); keep(popup, 'zd-creation-declaration-popup'); return;
              }
            }
          }
        }
      }
      // Inline/row declaration pill inside an answer, article, or feed card.
      if (!heading.closest(SUMMARY_OWNER + ', .PinItem')) return;
      let chip = heading;
      for (let parent = heading.parentElement, depth = 0; parent && depth < 5; parent = parent.parentElement, depth++) {
        if (parent.matches('body,main,article,' + SUMMARY_OWNER + ',.PinItem,.RichContent,.RichContent-inner') || parent.closest(CREATION_EXCLUDE) || parent.querySelector(content)) break;
        const parentText = text(parent);
        if (!declText(parentText)) break;
        chip = parent;
      }
      if (!declText(text(chip))) return;
      keep(chip, 'zd-creation-declaration');
      const chipText = text(chip);
      let row = chip;
      for (let parent = chip.parentElement, depth = 0; parent && depth < 3; parent = parent.parentElement, depth++) {
        if (!isolated(parent, chipText)) break;
        row = parent;
      }
      if (row !== chip) keep(row, 'zd-creation-declaration-row');
      const group = row.parentElement;
      if (group && !group.closest(CREATION_EXCLUDE) && !group.matches('body,main,article,' + SUMMARY_OWNER + ',.PinItem,.RichContent,.RichContent-inner') && !group.querySelector(content)) {
        const siblings = [...group.children].filter(child => child !== row && !child.matches('.zd-layout-hidden,.zd-creation-declaration,.zd-creation-declaration-row,.zd-extra-metadata-row') && text(child));
        if (!siblings.length) keep(group, 'zd-creation-declaration-group');
      }
    };
    for (const chip of previous.filter(node => node.classList.contains('zd-creation-declaration'))) {
      for (const heading of chip.querySelectorAll('span,a,div')) if (declText(text(heading))) inspect(heading);
    }
    return {inspect, finish() {
      for (const node of previous) for (const name of classes) if (node.classList.contains(name) && !desired.get(node)?.has(name)) node.classList.remove(name);
      for (const [node, names] of desired) for (const name of names) if (!node.classList.contains(name)) node.classList.add(name);
    }};
  }

  function isLeafLabel(node) {
    return node.children.length === 0 || (node.children.length <= 3 && [...node.children].every(child => child.matches('svg, use, path') || !text(child)));
  }

  function chipContainer(node) {
    const known = node.closest('.Tag, .TopicLink, .AnswerItem-label, .RoundtableEntrance, .RoundtableTag, a[href*="/roundtable/"]');
    if (known && !known.closest(READING)) return known;
    const value = text(node);
    if (!value || value.length > 90) return node;
    let candidate = node;
    for (let parent = node.parentElement, depth = 0; parent && depth < 3; parent = parent.parentElement, depth++) {
      if (parent.matches(READING + ', .RichContent-inner, .RichContent, .QuestionHeader, .QuestionHeader-main, .QuestionHeader-content, .QuestionRichText, .zd-reader-card, .Card, .ContentItem, .AnswerItem, .ArticleItem, .PinItem, .TopstoryItem, .List-item, article, main, body, html')) break;
      const parentValue=text(parent);
      const titledChip=/^(?:(?:知乎)?(?:日报|圆桌|盐选|周刊|书店|专题|合集|专栏|热榜)?收录|收录于|选自盐选专栏)/.test(value) && parentValue.startsWith(value) && parentValue.length<=90;
      if (parentValue !== value && !titledChip) break;
      const style = getComputedStyle(parent);
      const color = style.backgroundColor;
      const painted = !['transparent', 'rgba(0, 0, 0, 0)'].includes(color) || style.backgroundImage !== 'none' || parseFloat(style.borderTopWidth) > 0;
      const rounded = [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomLeftRadius, style.borderBottomRightRadius].some(radius => parseFloat(radius) > 0);
      if (painted && rounded) candidate = parent;
    }
    return candidate;
  }

  function metadataText(node) {
    const pieces = [];
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      // Hidden voter text must remain available: old versions hid that text
      // alone, leaving its padded row and arrow. Only unrelated icon/control
      // labels are omitted while locating the complete native summary row.
      if (!walker.currentNode.parentElement.closest('svg, script, style, .zd-explanation-control')) pieces.push(walker.currentNode.textContent);
    }
    return pieces.join(' ').replace(/[\u200b-\u200d\ufeff]/g, '').replace(/\s+/g, ' ').trim();
  }

  function isVoterSummary(value) {
    const clean = value.replace(/[›〉»→>❯〉⟩]+\s*$/, '').trim();
    const count = clean.match(/([\d,]+(?:\.\d+)?\s*[万亿]?)\s*人\s*赞同(?:(?:\s*了)?\s*(?:该|此)\s*(?:回答|文章))?$/);
    if (!count) return false;
    const prefix = clean.slice(0, count.index).trim();
    return !prefix || (prefix.length <= 100 && !/[。！？!?；;]/.test(prefix) && /等\s*$/.test(prefix));
  }

  const EXTRA_META_HINT = /谢邀|邀请|收录|圆桌|盐选|推荐|精选|回答|文章|好文|热榜|神回复|采纳|一看|都在看|获奖|好问|活动|入选|声明|内容包含|AI|虚构|品牌|推广|合作/;

  function voterSummaries(root) {
    if (root !== document.body && !root.closest(SUMMARY_OWNER) && !root.querySelector(SUMMARY_OWNER)) return;
    const candidates = new Set(find(root, 'div, span, a, p, button'));
    if (root.parentElement) candidates.add(root.parentElement);
    for (const node of candidates) {
      const quick = node.textContent;
      if (!quick || quick.length > 400 || !quick.includes('赞同')) continue;
      if (!node.closest(SUMMARY_OWNER) || node.closest(UI_TEXT_EXCLUDE + ', .zd-intro, ' + VOTE_OPERATIONS)) continue;
      if (node.closest('a[href*="/people/"], .AuthorInfo-name, .UserLink, .ProfileHeader-name, .MemberPopover-name, .zd-intro-name')) continue;
      const raw = text(node);
      if (raw.length > 180 || !/人\s*赞同/.test(raw)) continue;
      if (node.matches(SUMMARY_OWNER) || node.querySelector(READING + ', .AuthorInfo, .zd-intro, .ContentItem-title, .ContentItem-actions')) continue;
      if (!isVoterSummary(metadataText(node))) continue;
      let row = node;
      for (let parent = node.parentElement, depth = 0; parent && depth < 6; parent = parent.parentElement, depth++) {
        if (parent.matches(SUMMARY_OWNER + ', .RichContent, .RichContent-inner, article, main, body, html') || parent.closest(UI_TEXT_EXCLUDE + ', .zd-intro, ' + VOTE_OPERATIONS)) break;
        if (parent.querySelector(READING + ', .AuthorInfo, .zd-intro, .ContentItem-title, .ContentItem-actions')) break;
        const value = metadataText(parent);
        if (value.length > 180 || !isVoterSummary(value)) break;
        row = parent;
      }
      row.classList.add('zd-voter-summary');
      hide(row);
    }
  }

  function extraMetadataRows(root) {
    const owner = SUMMARY_OWNER + ', .PinItem, .QuestionHeader';
    if (root !== document.body && !root.closest(owner) && !root.querySelector(owner)) return;
    const baseExcluded = AUTH + ', .SearchBar, .zd-search-panel, .zd-search-history, [role="option"], [role="listbox"], ' + COMMENT_ROOT + ', .zd-intro, ' + VOTE_OPERATIONS + ', .ContentItem-title, .Post-Title, .QuestionHeader-title, .QuestionItem-title, .zd-question-title-row, .zd-question-tools, .zd-question-author, h1, h2, h3, h4, h5, h6';
    const cardReading = READING;
    const questionReading = '.RichText, .ztext, .QuestionRichText, .zd-question-detail-complete, [contenteditable="true"], .Editable';
    const isExcluded = node => Boolean(node.closest(baseExcluded)) || Boolean(node.closest(node.closest('.QuestionHeader') ? questionReading : cardReading));
    const guardedDescendants = '.RichText, .ztext, .QuestionRichText, .zd-question-detail-complete, .zd-card-body, .zd-card-summary, .AuthorInfo, .zd-intro, .ContentItem-title, .Post-Title, .QuestionHeader-title, .zd-question-title-row, .zd-question-tools, .zd-question-author, .ContentItem-actions, .QuestionHeader-actions, .QuestionHeader-footer, .ContentItem-time, time';
    const kind = value => {
      const clean = value.replace(/[›〉»→>❯〉⟩⌄∨▾▼]+\s*$/, '').trim();
      if (!clean) return null;
      if (/^(?:谢邀(?:\s*@?\s*[^。！？!?；;]{1,75})?|受邀回答|应邀回答|感谢邀请|由.{1,55}邀请回答)$/.test(clean)) return 'invitation';
      if (/^(?:(?:(?:知乎)?(?:日报|圆桌|盐选|周刊|书店|专题|合集|专栏|热榜|精选|编辑|官方|活动)?收录|收录于\s*(?:[·・•:：]\s*)?[^。！？!?；;]{1,75}|(?:已)?被.{1,40}收录|圆桌\s*[·・•:：]\s*[^。！？!?；;]{1,75}|选自盐选专栏.*)(?:\s*等\s*\d+\s*项(?:收录|推荐|荣誉|标签))?|(?:等\s*)?\d+\s*项收录)$/.test(clean)) return 'collection';
      if (/^(?:(?:知乎)?(?:编辑|官方|盐选)推荐|(?:知乎)?精选(?:回答|文章)?|每日精选|年度(?:精选|回答)|优质(?:回答|文章)|高赞回答|严选回答|深度好文|专业(?:回答|内容|认证回答)|权威回答|官方回答|热榜(?:回答|第\s*\d+)|登上热榜|神回复|题主推荐|被题主采纳|已采纳|答主推荐|知友推荐|多人推荐|专业人士推荐|高分回答|值得一看|大家都在看|获奖回答|征文获奖|活动精选|知乎好问|参加\s*[「《"].{1,40}[」》"]\s*活动|参与\s*[「《"].{1,40}[」》"]\s*活动|(?:已)?入选(?:知乎|「|《|").{1,50})(?:\s*等\s*\d+\s*项(?:收录|推荐|荣誉|标签))?$/.test(clean)) return 'editorial-badge';
      if (/^(?:创作声明(?:\s*[:：]\s*[^。！？!?；;]{0,90})?|内容声明(?:\s*[:：]\s*[^。！？!?；;]{0,90})?|版权声明(?:\s*[:：]\s*[^。！？!?；;]{0,90})?|利益相关声明(?:\s*[:：]\s*[^。！？!?；;]{0,90})?|内容包含(?:虚构创作|医疗建议|投资建议|理财建议|法律建议|剧透|AI\s*(?:生成|辅助)[^。！？!?；;]{0,30}|商业推广|推广内容|广告|演绎|改编|敏感内容)[^。！？!?；;]{0,30}|(?:本?内容|本文)?(?:由|含|包含)\s*AI\s*(?:生成|辅助创作|创作)[^。！？!?；;]{0,30}|AI\s*辅助创作|虚构创作|本内容由品牌方提供|(?:含)?商业推广|(?:含)?推广内容|品牌(?:合作|特约)|商业合作|合作内容)$/.test(clean)) return 'declaration';
      return null;
    };
    const candidates = new Set(find(root, 'div, span, a, p, button'));
    if (root.parentElement) candidates.add(root.parentElement);
    for (const node of candidates) {
      const quick = node.textContent;
      if (!quick || quick.length > 300 || !EXTRA_META_HINT.test(quick)) continue;
      if (!node.closest(owner) || isExcluded(node)) continue;
      if (node.closest('a[href*="/people/"], a[href*="/org/"], .AuthorInfo-name, .UserLink, .ProfileHeader-name, .MemberPopover-name, .zd-intro-name')) continue;
      if (node.matches(owner + ', .QuestionHeader-detail') || node.querySelector(guardedDescendants)) continue;
      const value = metadataText(node);
      if (value.length > 120) continue;
      const category = kind(value);
      if (!category) continue;
      let row = node;
      for (let parent = node.parentElement, depth = 0; parent && depth < 5; parent = parent.parentElement, depth++) {
        if (parent.matches(owner + ', .QuestionHeader-main, .QuestionHeader-content, .QuestionHeader-detail, .RichContent, .RichContent-inner, article, main, body, html') || isExcluded(parent)) break;
        if (parent.querySelector(guardedDescendants)) break;
        const parentValue = metadataText(parent);
        if (parentValue.length > 120 || kind(parentValue) !== category) break;
        row = parent;
      }
      if (!row.classList.contains('zd-extra-metadata-row')) row.dataset.zdExtraMetadataHideOwned = String(!row.classList.contains('zd-layout-hidden'));
      row.classList.add('zd-extra-metadata-row');
      hide(row);
    }
  }

  function explanationControls(root) {
    const exact = /^(?:解释这篇内容|解释此内容|解释这段文字|AI\s*解释|AI\s*解读|AI\s*搜索|AI\s*总结|AI\s*摘要|总结全文|知乎直答|直答|问看山|问\s*AI)$/;
    const attributes = ['aria-label', 'title', 'data-tooltip', 'data-tooltip-content', 'data-tooltip-text', 'data-title', 'data-tip'];
    const evidenceSelector = attributes.map(name => `[${name}]`).join(',') + ', [data-testid], svg, svg use';
    const controls = new Set(find(root, ACTION_CONTROL));
    const closest = root.closest?.(ACTION_CONTROL);
    if (closest) controls.add(closest);
    const tooltips = new Set(find(root, '[id][role="tooltip"], .Tooltip-content[id], .Popover-content[id]'));
    const tooltip = root.closest?.('[id][role="tooltip"], .Tooltip-content[id], .Popover-content[id]');
    if (tooltip) tooltips.add(tooltip);
    for (const tip of tooltips) {
      if (!exact.test(text(tip))) continue;
      for (const trigger of document.querySelectorAll(`[aria-describedby~="${CSS.escape(tip.id)}"]`)) {
        const button = trigger.closest(ACTION_CONTROL);
        if (button) controls.add(button);
      }
    }
    for (const control of controls) {
      if (control.closest(UI_TEXT_EXCLUDE)) continue;
      let matched = exact.test(label(control));
      const evidence = new Set([control, ...control.querySelectorAll(evidenceSelector)]);
      for (let parent = control.parentElement, depth = 0; parent && depth < 3 && !parent.matches(VOTE_OPERATIONS + ', ' + SUMMARY_OWNER + ', body, main'); parent = parent.parentElement, depth++) {
        if (parent.querySelectorAll(ACTION_CONTROL).length > 1) break;
        evidence.add(parent);
      }
      for (const node of evidence) {
        if (node.getAttribute('data-testid') === 'Button:zhida_summarize_btn') matched = true;
        if (attributes.some(name => exact.test((node.getAttribute(name) || '').trim()))) matched = true;
        const described = node.getAttribute('aria-describedby');
        if (described && described.split(/\s+/).some(id => exact.test(text(document.getElementById(id))))) matched = true;
        if (node.matches('svg, use') && control.closest('.ContentItem-actions, .Post-SideActions, .ContentItem-action, .zd-annotation-toolbar, .zd-annotation-shell')) {
          const identity = ['class', 'id', 'data-testid', 'data-icon', 'name', 'href', 'xlink:href'].map(name => node.getAttribute(name) || '').join(' ');
          // Sparkles is the explanation icon. Star is the normal collection
          // action and deliberately does not match this fallback.
          if (/(?:Sparkles?|AI[-_]?Explain|Explain[-_]?Content|MagicWand|AIStar)/i.test(identity)) matched = true;
        }
      }
      if (!matched) continue;
      let shell = control;
      for (let parent = control.parentElement, depth = 0; parent && depth < 3; parent = parent.parentElement, depth++) {
        if (parent.matches(VOTE_OPERATIONS + ', ' + SUMMARY_OWNER + ', .RichContent, .RichContent-inner, body, main') || parent.closest(UI_TEXT_EXCLUDE)) break;
        if (parent.querySelectorAll(ACTION_CONTROL).length !== 1 || parent.querySelector('img, .RichText, .ztext')) break;
        const value = metadataText(parent);
        if (value && !exact.test(value)) break;
        shell = parent;
      }
      shell.classList.add('zd-explanation-control');
      hide(shell);
    }
  }

  function emptyNativeMetadataShells(root) {
    const owner = SUMMARY_OWNER + ', .PinItem';
    const hiddenMetadata = '.zd-native-meta, .zd-voter-summary, .zd-explanation-control, .zd-extra-metadata-row, .zd-creation-declaration, .zd-creation-declaration-row, .zd-creation-declaration-group';
    const ignored = hiddenMetadata + ', .zd-layout-hidden';
    const anchors = new Set(find(root, hiddenMetadata));
    if (root.parentElement?.closest(owner)) {
      for (const node of root.parentElement.querySelectorAll(hiddenMetadata)) anchors.add(node);
    }
    for (const anchor of anchors) {
      if (!anchor.closest(owner) || anchor.closest(READING + ', .zd-intro, ' + VOTE_OPERATIONS)) continue;
      let shell = anchor;
      for (let parent = anchor.parentElement, depth = 0; parent && depth < 5; parent = parent.parentElement, depth++) {
        if (parent.matches(owner + ', .RichContent, .RichContent-inner, article, main, body, html') || parent.closest(READING + ', .zd-intro, ' + VOTE_OPERATIONS)) break;
        // Owned author/time is the visible replacement. It is never part of a
        // removable native shell, even if it contains no prose or controls.
        if (parent.querySelector('.zd-intro, .zd-card-summary, .RichText, .ztext, .zd-card-body, .ContentItem-title, .Post-Title, .ContentItem-actions, .zd-vote-widget')) break;
        const walker = document.createTreeWalker(parent, NodeFilter.SHOW_TEXT);
        let meaningful = false;
        while (walker.nextNode()) {
          const node = walker.currentNode;
          const value = node.textContent.trim();
          if (!value || /^[›〉»→>❯〉⟩]+$/.test(value) || node.parentElement.closest('svg, script, style, ' + ignored)) continue;
          meaningful = true;
          break;
        }
        if (meaningful || [...parent.querySelectorAll('img, video, canvas')].some(node => !node.closest(ignored))) break;
        const extraControl = [...parent.querySelectorAll(ACTION_CONTROL)].some(control => {
          if (control.closest(ignored)) return false;
          const value = metadataText(control);
          const icon = control.querySelector('svg');
          return !/^[›〉»→>❯〉⟩]+$/.test(value) && !(icon && /Arrow|Chevron|Next|Right/i.test(icon.getAttribute('class') || ''));
        });
        if (extraControl) break;
        shell = parent;
      }
      if (shell !== anchor) {
        if (!shell.classList.contains('zd-native-metadata-shell')) shell.dataset.zdMetadataHideOwned = String(!shell.classList.contains('zd-layout-hidden'));
        shell.classList.add('zd-native-metadata-shell');
        hide(shell);
      }
    }
  }

  function restoreNativeMetadataShells(root) {
    const shells = new Set(find(root, '.zd-native-metadata-shell, .zd-extra-metadata-row'));
    for (let node = root.parentElement; node && !node.matches('body'); node = node.parentElement) {
      if (node.matches('.zd-native-metadata-shell, .zd-extra-metadata-row')) shells.add(node);
    }
    for (const shell of shells) {
      if (shell.dataset.zdMetadataHideOwned === 'true' || shell.dataset.zdExtraMetadataHideOwned === 'true') shell.classList.remove('zd-layout-hidden');
      shell.classList.remove('zd-native-metadata-shell', 'zd-extra-metadata-row');
      delete shell.dataset.zdMetadataHideOwned;
      delete shell.dataset.zdExtraMetadataHideOwned;
    }
  }

  // These caches live for one synchronous inference/layout phase only. Moving
  // native metadata invalidates them before the next phase or next floor.
  let commentReadCache = null;
  const newCommentReadCache = () => ({bodies:new WeakMap(), names:new WeakMap(), controls:new WeakMap(), times:new WeakMap()});
  function outerCommentScopes(nodes) {
    const candidates = new Set(nodes);
    return [...candidates].filter(node => {
      for (let parent=node.parentElement; parent; parent=parent.parentElement) if (candidates.has(parent)) return false;
      return true;
    });
  }

  function commentScopes(root) {
    const candidates = new Set(find(root, COMMENT_AREA + ', ' + COMMENT_ITEM));
    const parent = root.closest?.(COMMENT_AREA + ', ' + COMMENT_ITEM);
    if (parent) candidates.add(parent);
    for(const heading of find(root,'h1,h2,h3,div,span,[role="heading"]')) {
      const quick=heading.textContent;
      if(!quick || quick.length>40 || !quick.includes('评论'))continue;
      if(!/^\d[\d,]*\s*条?评论$/.test(text(heading)) || !isLeafLabel(heading) || heading.closest(READING+', '+AUTH+', button, a, .ContentItem-actions, .zd-card-actions-row'))continue;
      for(let node=heading.parentElement,depth=0;node && depth<6 && !node.matches('body,main,.App-main,.AnswerItem,.ArticleItem');node=node.parentElement,depth++) {
        if(node.querySelector('.RichText,.ztext,.CommentItem-content,.CommentV2-content,[data-comment-id]')) {node.classList.add('zd-comments-scope');candidates.add(node);break;}
      }
    }
    return outerCommentScopes([...candidates].filter(node => {
      if (node.closest(AUTH) || node.querySelector('.SignFlow, .SignContainer')) return false;
      if (node.matches('.CommentsV2, .Comments-container, .CommentListV2, .CommentList, .zd-comments-scope, ' + COMMENT_ITEM) || node.querySelector(COMMENT_ITEM)) return true;
      // Reply dialogs use ordinary div headings. Native comment bodies and
      // their author links already identify the area without a heading tag.
      if(node.querySelector('.CommentContent,.CommentItem-content,.CommentV2-content') && node.querySelector(COMMENT_NAME))return true;
      if (/评论|回复/.test(node.getAttribute('aria-label') || '')) return true;
      return [...node.querySelectorAll('h1, h2, h3, [role="heading"], .Modal-title')].some(heading => /^\d+\s*条?(?:评论|回复)$/.test(text(heading)));
    }));
  }

  function ownCommentNode(node, item) {
    const owner = node.closest(COMMENT_ITEM);
    return !owner || owner === item || owner.contains(item);
  }

  function commentBodies(item) {
    if (commentReadCache?.bodies.has(item)) return commentReadCache.bodies.get(item);
    const nodes=find(item, COMMENT_BODY).filter(node => node !== item && ownCommentNode(node, item) && !node.closest('.CommentItem-time, .CommentV2-time, time, [datetime], [contenteditable="true"], .Editable, .CommentEditor, .CommentEditorV2, .zd-comment-composer, .zd-comment-head, .zd-comment-meta, .zd-comment-tools'));
    const native=nodes.filter(node=>node.matches('.RichText,.ztext,.CommentItem-content,.CommentV2-content,.CommentContent'));
    const candidates=native.length?native:nodes.filter(node=>!node.matches('.zd-media-line'));
    const candidateSet=new Set(candidates);
    const outer=candidates.filter(node=>{
      for(let parent=node.parentElement;parent && parent!==item;parent=parent.parentElement)if(candidateSet.has(parent))return false;
      return true;
    });
    // A nested paragraph is content, not a second reading boundary. Treating
    // image-only paragraphs as independent bodies created a fresh image line.
    const outerSet=new Set(outer);
    for(const node of nodes)if(!outerSet.has(node) && node.classList.contains('zd-comment-body'))node.classList.remove('zd-comment-body');
    commentReadCache?.bodies.set(item,outer);
    return outer;
  }

  function commentName(item) {
    if (commentReadCache?.names.has(item)) return commentReadCache.names.get(item);
    const bodies=commentBodies(item),before=bodies[0];
    const suitable=node=>ownCommentNode(node,item) && !node.closest(READING+', '+AUTH+', .zd-comment-meta,.zd-comment-tools,.zd-comment-relation,.zd-badge-source,.zd-layout-hidden') && text(node) && text(node).length<=80;
    const known=[...item.querySelectorAll(COMMENT_NAME)].find(suitable);
    const nonName=/^(?:[\d,.万亿]+|[·•⋯…▸▶►]+|喜欢|点赞|赞同|更多|更多操作|回复|热评|置顶|精选|作者|答主|楼主|提问者|作者置顶|内容由\s*AI\s*生成|AI\s*生成)$/;
    const fallback=[...item.querySelectorAll('a,span,strong,b,div')].find(node=>{
      const value=text(node);
      return suitable(node) && isLeafLabel(node) && (!before || !!(node.compareDocumentPosition(before)&Node.DOCUMENT_POSITION_FOLLOWING)) && !node.closest('button,[role="button"][aria-label],svg,time,[datetime]') && !COMMENT_TIME.test(value) && !COMMENT_IP.test(value) && !nonName.test(value) && value.length<=40;
    });
    let name=known || fallback;
    if(known && fallback && fallback!==known && !fallback.contains(known) && !known.contains(fallback) && (fallback.compareDocumentPosition(known)&Node.DOCUMENT_POSITION_FOLLOWING)) {
      const value=text(fallback);
      const explicitSender=/^(?:知乎直答|知乎小管家|匿名用户|知乎用户.*)$/.test(value) || fallback.matches('a[href*="zhida.zhihu.com"], a[href*="/org/"]');
      let separated=false;
      if(!explicitSender) {
        try {
          const range=document.createRange();
          range.setStartAfter(fallback);range.setEndBefore(known);
          const betweenText=range.toString().replace(/[\s\u200b-\u200d\ufeff]/g,'');
          if(/[▸▶►]|回复|内容由AI生成/.test(betweenText))separated=true;
          else {
            const container=range.commonAncestorContainer instanceof Element?range.commonAncestorContainer:range.commonAncestorContainer?.parentElement;
            if(container)for(const el of container.querySelectorAll('svg,span,i,div')) {
              if(!range.intersectsNode(el) || el.contains(fallback) || el.contains(known) || fallback.contains(el) || known.contains(el))continue;
              if(el.matches('svg') && !el.closest('.zd-layout-hidden,.zd-badge-source')){separated=true;break;}
              const ps=['::before','::after'].some(p=>{const s=getComputedStyle(el,p);return s.display!=='none'&&!/^(?:none|normal)$/.test(s.content);});
              if(ps){separated=true;break;}
            }
          }
        }catch{}
      }
      if(explicitSender || separated)name=fallback;
    }
    commentReadCache?.names.set(item,name);
    return name;
  }

  function commentControls(item) {
    if (commentReadCache?.controls.has(item)) return commentReadCache.controls.get(item);
    const nodes=new Set(item.querySelectorAll(ACTION_CONTROL));
    for(const icon of item.querySelectorAll('svg[class*="Heart"],svg[class*="Like"],svg[class*="Thumb"],svg[class*="More"],svg[class*="Dots"],use[href*="Heart"],use[href*="More"]')) {
      const action=icon.closest(ACTION_CONTROL);
      let node=action || icon.parentElement;
      if(!action && (node?.matches('.zd-comment-tools,.zd-comment-meta,.zd-comment-head,.zd-comment-menu') || node?.querySelector(COMMENT_NAME+', '+COMMENT_BODY) || node?.querySelectorAll('svg').length>1))node=icon;
      if(!icon.closest(ACTION_CONTROL))for(let parent=node?.parentElement,depth=0;parent && parent!==item && depth<3;parent=parent.parentElement,depth++) {
        if(parent.matches('.zd-comment-tools,.zd-comment-meta,.zd-comment-head') || parent.closest(READING) || parent.querySelectorAll('svg').length!==1 || parent.querySelector('a[href*="/people/"],.RichText,.ztext,p') || !(commentLike(parent)||moreControl(parent)))break;
        node=parent;
      }
      if(node && node!==item && !node.closest(READING) && text(node).length<=40)nodes.add(node);
    }
    const controls=[...nodes].filter(node=>ownCommentNode(node,item) && !node.closest(READING) && !(node.matches('[role="button"]') && node.querySelector('button')));
    commentReadCache?.controls.set(item,controls);
    return controls;
  }

  function commentTimes(item) {
    if (commentReadCache?.times.has(item)) return commentReadCache.times.get(item);
    const known = '.CommentItem-time, .CommentV2-time, time, [datetime]';
    const times=find(item, known + ', span, div').filter(node => {
      if (node === item || !ownCommentNode(node, item) || node.closest('.RichText, .ztext, .zd-comment-body, .CommentItem-content, .CommentV2-content, .CommentContent, a[href*="/people/"], button, [contenteditable="true"]')) return false;
      if (!node.matches(known) && (!isLeafLabel(node) || node.closest('p'))) return false;
      return COMMENT_TIME.test(text(node).replace(/\s*[·•]\s*$/,''));
    }).sort((a, b) => Number(b.matches(known)) - Number(a.matches(known)));
    commentReadCache?.times.set(item,times);
    return times;
  }

  function commentLike(node) {
    const value = label(node);
    if (/^(?:取消)?(?:喜欢|点赞|赞同|赞)(?:\s*[\d,.万]+)?$/.test(value) || node.matches('.CommentItem-likeButton, .CommentV2-likeButton, .CommentItem-voteButton, .CommentV2-voteButton')) return true;
    if (value && !/^[\d,.万]+$/.test(value)) return false;
    return [...(node.matches('svg,use')?[node]:[]),...node.querySelectorAll('svg, use')].some(icon => /Heart|Like|Thumb|CommentVote/i.test(['class', 'href', 'xlink:href', 'data-icon'].map(name => icon.getAttribute(name) || '').join(' ')));
  }

  function emptyCommentFooters(root) {
    const items = new Set(find(root, '.zd-comment-item'));
    const parent = root.closest?.('.zd-comment-item');
    if (parent) items.add(parent);
    for (const item of items) {
      const state = commentStates.get(item);
      const head = state?.head;
      if (!state || !head) continue;
      for (const footer of state.footers) {
        if (!footer.isConnected || head.contains(footer) || footer.contains(head) || commentBodies(footer).length) continue;
        const walker = document.createTreeWalker(footer, NodeFilter.SHOW_TEXT);
        let meaningful = false;
        while (walker.nextNode()) {
          const node = walker.currentNode;
          if (node.parentElement.closest('svg, .zd-layout-hidden, .zd-native-meta, .zd-badge-source') || !node.textContent.trim()) continue;
          meaningful = true; break;
        }
        if (!meaningful && ![...footer.querySelectorAll(ACTION_CONTROL)].some(control => !control.closest('.zd-layout-hidden, .zd-native-meta'))) {
          if (!footer.classList.contains('zd-comment-empty-footer')) footer.dataset.zdCommentFooterOwned = String(!footer.classList.contains('zd-layout-hidden'));
          footer.classList.add('zd-comment-empty-footer'); hide(footer);
        }
      }
    }
  }

  function commentLayouts(root) {
    const previousCache=commentReadCache;
    commentReadCache=newCommentReadCache();
    try {
    // Earlier versions mistook their image-only badge line for a second floor.
    // Retire that owned marker before inferring the native comment boundary.
    for(const old of find(root,'.zd-comment-item'))if(!commentBodies(old).length) {
      old.classList.remove('zd-comment-item','zd-comments-scope');commentStates.delete(old);
    }
    const items = new Set(), scopes=commentScopes(root);
    for (const scope of scopes) {
      scope.classList.add('zd-comments-scope');
      for (const item of find(scope, COMMENT_ITEM)) { items.add(item); item.classList.add('zd-comment-item'); }
      const seeds=new Set([...scope.querySelectorAll(COMMENT_NAME),...scope.querySelectorAll(COMMENT_BODY)]);
      for (const seed of seeds) {
        if(seed.closest(AUTH) || (seed.matches(COMMENT_NAME) && seed.closest(READING)))continue;
        const known=seed.closest(COMMENT_ITEM), knownState=known && commentStates.get(known);
        // A stable floor's existing author/body needs reconciliation below,
        // not another ancestor search. Fresh/replaced bodies and nested floors
        // remain unclassified seeds and still use the native inference path.
        if(knownState && (knownState.head?.contains(seed) || knownState.bodies?.some(body=>body.isConnected && known.contains(body) && (body===seed || body.contains(seed)))))continue;
        for (let node = seed.parentElement, depth = 0; node && node !== scope && depth < 8; node = node.parentElement, depth++) {
          if (!commentBodies(node).length) continue;
          if(!commentName(node))continue;
          const controls = commentControls(node);
          if (!commentTimes(node).length && !controls.some(control => moreControl(control) || commentLike(control))) continue;
          const owner=node.closest(COMMENT_ITEM);
          const floor=owner && owner!==node && !commentBodies(owner).some(body=>!node.contains(body)) ? owner : node;
          floor.classList.add('zd-comment-item');
          items.add(floor);
          commentReadCache=newCommentReadCache();
          break;
        }
      }
    }
    // Mark every floor first; parent rows must not capture a nested reply's
    // nickname, timestamp or reaction when their own controls are moved.
    for (const item of items) item.classList.add('zd-comment-item');
    for (const item of items) {
      commentReadCache=newCommentReadCache();
      const bodies = commentBodies(item);
      for (const body of bodies) body.classList.add('zd-comment-body');
      const name = commentName(item);
      if (!name || !bodies.length) continue;
      let state = commentStates.get(item);
      if (!state) { state = {footers:new Set()}; commentStates.set(item, state); }
      state.bodies=bodies;
      // React owns the native header/footer children. Reparenting a timestamp,
      // relation or reaction makes a later native reply-list commit remove it
      // from the wrong parent. Keep the complete native tree in place and make
      // only its bounded layout paths transparent to the floor's flex layout.
      const desired=new Map(),mark=(node,name)=>{
        if(!desired.has(name))desired.set(name,new Set());
        desired.get(name).add(node);
        if(!node.classList.contains(name))node.classList.add(name);
      };
      mark(item,'zd-comment-inplace-item');
      for(const footer of state.footers) {
        if(footer.dataset.zdCommentFooterOwned==='true')footer.classList.remove('zd-layout-hidden');
        footer.classList.remove('zd-comment-empty-footer');
        delete footer.dataset.zdCommentFooterOwned;
      }
      state.footers=new Set();
      const authorLink=name.closest('.UserLink');
      const author=authorLink && text(authorLink)===text(name) ? authorLink : name;
      let head=state.head?.isConnected && item.contains(state.head) && state.head.contains(author) ? state.head : name.closest('.CommentItem-meta,.CommentV2-meta,.CommentItem-header,.CommentV2-header');
      if(!head || !item.contains(head) || head===item || bodies.some(body=>head.contains(body))) {
        head=author.parentElement;
        for(let parent=head?.parentElement;parent && parent!==item;parent=parent.parentElement) {
          if(!ownCommentNode(parent,item) || commentBodies(parent).length || text(parent).length>240)break;
          head=parent;
        }
      }
      // A completely flat schema has no separate native header to move into.
      // Its existing author remains a header cell, rather than being wrapped.
      if(!head || head===item || bodies.some(body=>head.contains(body)))head=author;
      mark(head,'zd-comment-head');mark(author,'zd-comment-author');state.head=head;
      if(head===author) {
        mark(item,'zd-comment-flat-head');
        for(const role of item.querySelectorAll('span,div,a'))if(ownCommentNode(role,item) && !role.closest(READING+',.zd-comment-owner-badge,.zd-comment-reply-to,.UserLink,a[href*="/people/"],a[href*="/org/"],button,svg') && !author.contains(role) && isLeafLabel(role) && /^(?:作者|答主|楼主)$/.test(text(role)))mark(role,'zd-comment-flat-role');
      }
      const relations=new Set();
      const replyLinkSelector='a[href*="/people/"], a[href*="/org/"], a[href*="zhida.zhihu.com"]';
      for(const target of item.querySelectorAll(replyLinkSelector)) {
        if(!ownCommentNode(target,item) || author.contains(target) || target.closest(READING) || !text(target))continue;
        const targetLink=target.closest('.UserLink');
        const targetName=targetLink && text(targetLink)===text(target) ? targetLink : target;
        let relation=targetName;
        for(let parent=relation.parentElement,depth=0;parent && parent!==head && parent!==item && depth<3;parent=parent.parentElement,depth++) {
          if(parent.contains(author) || commentBodies(parent).length || parent.querySelector(ACTION_CONTROL+', time,[datetime],.CommentItem-time,.CommentV2-time') || text(parent).length>120 || /(?:IP\s*属地|\d+\s*(?:分钟|小时|天)\s*前|\d{1,2}[-/.月]\d{1,2})/.test(text(parent)))break;
          if(parent.querySelectorAll(replyLinkSelector).length!==1)break;
          relation=parent;
        }
        mark(targetName,'zd-comment-reply-to');mark(relation,'zd-comment-relation');relations.add(relation);
      }
      const controls=commentControls(item),likes=controls.filter(commentLike),menus=controls.filter(moreControl);
      const times=commentTimes(item),metadataSeeds=new Set(times);
      for(const time of times)for(const sibling of time.parentElement.children)if(ownCommentNode(sibling,item) && !sibling.closest(READING) && !sibling.querySelector(ACTION_CONTROL) && (COMMENT_IP.test(text(sibling)) || /^[·•]$/.test(text(sibling))))metadataSeeds.add(sibling);
      for(const like of likes) {
        let reaction=like;
        const parent=like.parentElement,value=metadataText(parent).replace(/[△▲▽▼♡♥❤👍]/gu,'').trim();
        if(parent!==item && parent!==head && !head.contains(parent) && !commentBodies(parent).length && commentControls(parent).length===1 && /^(?:(?:取消)?(?:喜欢|点赞|赞同|赞))?\s*[\d,.万]*$/.test(value))reaction=parent;
        mark(reaction,'zd-comment-like');metadataSeeds.add(reaction);
      }
      for(const menu of menus) {
        let action=menu.closest('.Popover') || menu;
        if(!ownCommentNode(action,item) || action.contains(head) || action.querySelector(COMMENT_ITEM+',.RichText,.ztext,.CommentItem-content,.CommentV2-content'))action=menu;
        mark(action,'zd-comment-menu');mark(action,'zd-comment-tools');metadataSeeds.add(action);
      }
      const metadataRoots=new Set();
      for(const seed of metadataSeeds) {
        let field=seed;
        for(let parent=seed.parentElement,depth=0;parent && parent!==item && parent!==head && depth<5;parent=parent.parentElement,depth++) {
          if(!ownCommentNode(parent,item) || parent.contains(author) || bodies.some(body=>parent.contains(body)) || parent.querySelector(COMMENT_ITEM) || [...relations].some(relation=>parent.contains(relation)))break;
          // A reply-list entry is a sibling of metadata, not part of its row.
          if([...parent.querySelectorAll('button,a,[role="button"]')].some(control=>/^(?:展开(?:其他|其余)?|查看(?:全部)?)\s*[\d,]+\s*条?\s*(?:回复|评论)$/.test(replyLabel(control))))break;
          field=parent;
        }
        metadataRoots.add(field);
      }
      const meta=outerCommentScopes(metadataRoots);
      for(const field of meta) {
        mark(field,'zd-comment-meta');mark(field,'zd-comment-metadata-source');state.footers.add(field);
        if([...metadataSeeds].filter(seed=>field.contains(seed)).length>1)mark(field,'zd-comment-meta-group');
      }
      state.meta=meta[0] || null;state.tools=menus[0] || null;
      const badges=[...item.querySelectorAll('.zd-comment-owner-badge[data-zd-owned="true"]')].filter(node=>ownCommentNode(node,item));
      const cells=new Set([author,...meta,...bodies,...relations,...badges]);
      const paths=new Set();
      for(const cell of cells) {
        for(let node=cell.parentElement;node && node!==item;node=node.parentElement) {
          if(node.matches(COMMENT_ITEM) && node!==item)break;
          paths.add(node);
        }
      }
      for(const node of paths)mark(node,node.matches('.Popover,.MemberPopover,.UserPopover,.UserLink,a,button,[role="button"],[role="link"]')?'zd-comment-inplace-flow':'zd-comment-inplace-path');
      // A native reply arrow can be a separate decorative element
      // between the two profile links. Flattening its header does
      // not make that decoration a reply/body row; retain its original place
      // among the header cells without touching React's parent relationship.
      if(head!==author)for(const parent of new Set([head,...[...paths].filter(node=>head.contains(node))]))for(const child of parent.children) {
        if(cells.has(child) || paths.has(child) || [...cells].some(cell=>child.contains(cell)) || !ownCommentNode(child,item) || commentBodies(child).length)continue;
        cells.add(child);mark(child,'zd-comment-inplace-heading');
      }
      // Unselected siblings (nested replies and reply entries) keep
      // their own trees and occupy full-width rows after the comment body.
      for(const parent of [item,...paths])for(const child of parent.children) {
        if(cells.has(child) || paths.has(child) || [...cells].some(cell=>child.contains(cell)))continue;
        mark(child,'zd-comment-inplace-tail');
      }
      for(const [name,nodes]of state.inPlaceMarkers || [])for(const node of nodes)if(!desired.get(name)?.has(node))node.classList.remove(name);
      state.inPlaceMarkers=desired;
      // Remove native distribution/spacing wrappers as well as floor padding.
      // The site's hashed list shells otherwise keep 40px gaps after the floor
      // itself has become compact. Horizontal nested-reply indentation stays.
      for(const body of bodies)for(let node=body.parentElement;node && node!==item;node=node.parentElement) {
        if(!node.matches(COMMENT_ITEM))node.classList.add('zd-comment-content-path');
      }
      // The native avatar is hidden, but its inline-block photo wrapper can
      // still reserve one complete text line outside the content column.
      const avatarHosts=new Set([item]);
      for(let parent=item.parentElement;parent && !parent.matches('.Comments-container,.CommentsV2,.CommentListV2,.CommentList,.Modal,.Modal-content,[role="dialog"]');parent=parent.parentElement) {
        const native=[...parent.querySelectorAll('.CommentContent,.CommentItem-content,.CommentV2-content,.RichText,.ztext')];
        if(native.some(candidate=>!bodies.some(body=>body===candidate || body.contains(candidate))))break;
        avatarHosts.add(parent);
      }
      const avatarNodes=new Set();
      for(const host of avatarHosts) {
        for(const old of host.querySelectorAll('.zd-comment-avatar-shell'))old.classList.remove('zd-comment-avatar-shell');
        for(const avatar of host.querySelectorAll('img.Avatar,img[class*="avatar"],img[class*="Avatar"]'))avatarNodes.add(avatar);
      }
      for(const avatar of avatarNodes) {
        if(!ownCommentNode(avatar,item) || avatar.closest(READING+',.zd-user-popover,.MemberPopover,.UserPopover,.ProfileHeader'))continue;
        let shell=avatar;
        for(let parent=avatar.parentElement;parent && parent!==item;parent=parent.parentElement) {
          if(parent.contains(head) || commentBodies(parent).length || text(parent) || [...parent.querySelectorAll('img')].some(image=>!image.matches('.Avatar,[class*="avatar"],[class*="Avatar"]')) || parent.querySelector('video,iframe,svg,button,[role="button"]'))break;
          shell=parent;
        }
        shell.classList.add('zd-comment-avatar-shell');
      }
      for(let node=item.parentElement;node && !node.matches('.Comments-container,.CommentsV2,.CommentListV2,.CommentList,.Modal,.Modal-content,[role="dialog"],.zd-comments-scope');node=node.parentElement) {
        if(node.matches(COMMENT_ITEM))break;
        node.classList.add('zd-comment-list-path');
      }
      const nativeHeaderPaint=new WeakMap();
      const hasNativeHeaderPaint=node=>{
        if(nativeHeaderPaint.has(node))return nativeHeaderPaint.get(node);
        const painted=[node,...node.querySelectorAll('span,div,i')].some(element=>{
          if(element.closest('.zd-layout-hidden,.zd-hidden,.zd-badge-source,[hidden]'))return false;
          return ['::before','::after'].some(pseudo=>{
            const style=getComputedStyle(element,pseudo);
            if(style.display==='none' || /^(?:none|normal)$/.test(style.content))return false;
            if(!/^(?:""|'')$/.test(style.content))return true;
            return ['Top','Right','Bottom','Left'].some(side=>parseFloat(style['border'+side+'Width'])>0 && !/^(?:transparent|rgba\([^)]*,\s*0\))$/.test(style['border'+side+'Color']));
          });
        });
        nativeHeaderPaint.set(node,painted);return painted;
      };
      for(const child of [...head.querySelectorAll('div,span,i')].reverse()) {
        child.classList.remove('zd-comment-empty-head');
        if(child===state.meta || child===state.tools || child===author || child.contains(author) || child.contains(state.meta) || (state.tools && child.contains(state.tools)) || child.closest('.zd-comment-meta,.zd-comment-tools,.zd-comment-author,.zd-comment-relation') || child.querySelector('.zd-comment-relation'))continue;
        const live=[...child.querySelectorAll('button,a,[role="button"],svg,img')].some(node=>!node.closest('.zd-layout-hidden,.zd-badge-source,.zd-comment-empty-head'));
        if(!metadataText(child).trim() && !live && !(relations.size && child.closest('.zd-comment-inplace-heading') && hasNativeHeaderPaint(child)))child.classList.add('zd-comment-empty-head');
      }
    }
    commentReadCache=newCommentReadCache();
    commentThreadSpacing(scopes,items);
    emptyCommentFooters(root);
    commentReplyLayouts(root,scopes);
    } finally { commentReadCache=previousCache; }
  }

  function replyLabel(node) {
    return label(node).replace(/[【】\[\]（）()]/g,'').replace(/[›〉»>❯→〉⟩]+\s*$/,'').trim();
  }
  function commentThreadSpacing(scopes,items) {
    const names=['zd-comment-child','zd-comment-child-end','zd-comment-before-child','zd-comment-has-children','zd-comment-before-child-body','zd-comment-thread-heading'];
    const desired=new Map(names.map(name=>[name,new Set()])),previous=new Map(names.map(name=>[name,new Set()]));
    const ordered=[...items].sort((a,b)=>a===b?0:(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1));
    for(const scope of scopes) {
      const rows=ordered.filter(node=>node===scope || scope.contains(node)).map(node=>({node,body:commentBodies(node)[0]})).filter(row=>row.body?.getClientRects().length);
      // A metadata refresh does not change an outside thread's membership or
      // its last-child boundary. Initial/new lists and resize own those edges.
      if(scope.matches(COMMENT_ITEM) && rows.length<=1)continue;
      for(const name of names)for(const node of find(scope,'.'+name))previous.get(name).add(node);
      for(const row of rows)row.rect=row.body.getBoundingClientRect();
      const left=Math.min(...rows.filter(row=>row.rect.width).map(row=>row.rect.left)),groups=new WeakMap();
      const nativeGroup=node=>{
        if(groups.has(node))return groups.get(node);
        let group=false;
        if(!node.matches(COMMENT_ITEM+', [data-id], [data-comment-id]')) {
          let sibling=node.previousElementSibling;
          const headings=[];
          while(sibling && headings.length<3 && /^[\d,]+\s*条?回复$/.test(text(sibling)) && !sibling.matches(COMMENT_ITEM) && !sibling.querySelector(COMMENT_ITEM+', .CommentContent,.CommentItem-content,.CommentV2-content,.RichText,.ztext,button,a,[role="button"]')) {
            headings.push(sibling);sibling=sibling.previousElementSibling;
          }
          const preceding=sibling && (sibling.matches(COMMENT_ITEM)?sibling:sibling.querySelector(COMMENT_ITEM));
          // A sibling root followed by a separate group of native threads is
          // structural evidence. A padded list of top-level roots alone is not.
          if(preceding)group=node.querySelectorAll(COMMENT_ITEM).length>1 || !!(sibling.matches('[data-id],[data-comment-id]') && [...node.children].some(child=>child.matches('[data-id],[data-comment-id]')));
          if(group)for(const heading of headings)desired.get('zd-comment-thread-heading').add(heading);
        }
        groups.set(node,group);return group;
      };
      for(const row of rows) {
        let nested=false,group=false;
        for(let parent=row.node.parentElement;parent && parent!==scope;parent=parent.parentElement) {
          if(parent.matches(COMMENT_ITEM)){nested=true;break;}
          if(nativeGroup(parent)){group=true;break;}
        }
        row.child=nested || group || row.rect.left>left+8 || (row.node===scope && row.node.classList.contains('zd-comment-child'));
        if(row.child)desired.get('zd-comment-child').add(row.node);
      }
      for(let index=0;index<rows.length;index++) {
        const row=rows[index],next=rows[index+1];
        if(row.child && (!next?.child || next.rect.left<row.rect.left-8))desired.get('zd-comment-child-end').add(row.node);
        if(next?.child) {
          desired.get('zd-comment-before-child').add(row.node);
          if(row.node.contains(next.node)) {
            desired.get('zd-comment-has-children').add(row.node);
            desired.get('zd-comment-before-child-body').add(row.body);
          }
        }
      }
    }
    for(const name of names) {
      for(const node of previous.get(name))if(!desired.get(name).has(node))node.classList.remove(name);
      for(const node of desired.get(name))if(!node.classList.contains(name))node.classList.add(name);
    }
  }
  function commentReplyLayouts(root, knownScopes) {
    const scopeSet=new Set(knownScopes || commentScopes(root));
    for(const scope of [...scopeSet])if(!knownScopes && scope.matches(COMMENT_ITEM)) {
      for(let parent=scope.parentElement,depth=0;parent && depth<5 && !parent.matches('body,main,.App-main');parent=parent.parentElement,depth++) {
        if(parent.matches('[data-id],.Comments-container,.CommentsV2,.CommentListV2,.CommentList,[role="dialog"]')) {scopeSet.add(parent);break;}
      }
    }
    const scopes=outerCommentScopes(scopeSet),beforeReplies=new Set(),beforePaths=new Set(),oldBeforeReplies=new Set(),oldBeforePaths=new Set();
    const markers=commentReplyLayouts.markers ||= new Map(),preservedReplies=new Set(),preservedPaths=new Set(),activeScopes=new Set(scopes);
    const inScope=node=>{
      for(let parent=node;parent;parent=parent.parentElement)if(activeScopes.has(parent))return true;
      return false;
    };
    // A dirty floor may end before its native reply entry. Its spacing marker
    // still belongs to that outside entry, and must survive this local pass.
    for(const [control,mark] of markers) {
      if(!control.isConnected || inScope(control)) {
        oldBeforeReplies.add(mark.floor);
        for(const path of mark.paths)oldBeforePaths.add(path);
        markers.delete(control);
      } else {
        preservedReplies.add(mark.floor);
        for(const path of mark.paths)preservedPaths.add(path);
      }
    }
    for(const scope of scopes)for(const old of find(scope,'.zd-comment-before-replies,.zd-comment-before-replies-path')) {
      if(old.classList.contains('zd-comment-before-replies'))oldBeforeReplies.add(old);
      if(old.classList.contains('zd-comment-before-replies-path'))oldBeforePaths.add(old);
    }
    const bodyCache=new WeakMap(),rectCache=new WeakMap(),floorCache=new WeakMap();
    const bodiesFor=node=>{
      if(!bodyCache.has(node))bodyCache.set(node,commentBodies(node));
      return bodyCache.get(node);
    };
    const rectFor=node=>{
      if(!rectCache.has(node))rectCache.set(node,node.getBoundingClientRect());
      return rectCache.get(node);
    };
    const floorsFor=parent=>{
      if(!floorCache.has(parent)) {
        const rows=[];
        let minimum=null;
        for(const node of parent.querySelectorAll(COMMENT_ITEM)) {
          const bodies=bodiesFor(node),body=bodies[0];
          if(!bodies.some(candidate=>rectFor(candidate).width))continue;
          const row={node,body};
          if(body && rectFor(body).width && (!minimum || rectFor(body).left<rectFor(minimum.body).left))minimum=row;
          row.minimum=minimum;rows.push(row);
        }
        floorCache.set(parent,rows);
      }
      return floorCache.get(parent);
    };
    const precedingRow=(parent,control,leastIndented=false)=>{
      const rows=floorsFor(parent);
      let low=0,high=rows.length;
      while(low<high) {
        const middle=(low+high)>>>1;
        if(rows[middle].node.compareDocumentPosition(control)&Node.DOCUMENT_POSITION_FOLLOWING)low=middle+1;
        else high=middle;
      }
      for(let index=low-1;index>=0;index--) {
        const row=rows[index];
        if(row.node.contains(control))continue;
        return leastIndented?row.minimum:row;
      }
      return null;
    };
    const replyPattern=/^(?:展开(?:其他|其余)?|查看(?:全部)?)\s*[\d,]+\s*条?\s*回复$/;
    for(const scope of scopes) {
      const candidates=[...scope.querySelectorAll('button,a,[role="button"],div,span')].filter(node=>!node.closest(READING+', '+AUTH) && replyPattern.test(replyLabel(node)));
      const interactiveParents=new Set();
      for(const node of candidates)if(node.matches('button,a,[role="button"]'))for(let parent=node.parentElement;parent && parent!==scope;parent=parent.parentElement)interactiveParents.add(parent);
      const controls=new Set();
      for(const node of candidates) {
        // Keep the actual interactive/background-bearing wrapper, including a
        // plain div with native React handlers, rather than only its text span.
        if(interactiveParents.has(node))continue;
        let control=node;
        for(let parent=node.parentElement,depth=0;parent && parent!==scope && depth<3;parent=parent.parentElement,depth++) {
          if(parent.matches(COMMENT_ITEM+', '+COMMENT_AREA) || !replyPattern.test(replyLabel(parent)) || parent.querySelectorAll('button,a,[role="button"]').length>1)break;
          control=parent;
        }
        controls.add(control);
      }
      for(const control of outerCommentScopes(controls)) {
        for(const inner of control.querySelectorAll('.zd-comment-reply-expand'))inner.classList.remove('zd-comment-reply-expand');
        control.classList.add('zd-comment-reply-expand');
        let floor=control.closest(COMMENT_ITEM);
        // A native reply summary is a sibling of its floor in the same data-id
        // thread. Another thread's less-indented body is not its alignment root.
        const thread=control.closest('[data-id],[data-comment-id]');
        if(!floor && thread) {
          const bodies=[...thread.querySelectorAll('.CommentContent,.CommentItem-content,.CommentV2-content,.RichText,.ztext,.zd-comment-body')].filter(body=>body.closest('[data-id],[data-comment-id]')===thread && !body.closest(AUTH) && !!(body.compareDocumentPosition(control)&Node.DOCUMENT_POSITION_FOLLOWING));
          const body=outerCommentScopes(bodies)[0];
          if(body)floor=body.closest(COMMENT_ITEM);
        }
        for(let cursor=control;!floor && cursor && cursor!==scope;cursor=cursor.parentElement) {
          const thread=cursor.parentElement;
          const first=thread!==scope && thread?.querySelector(COMMENT_ITEM);
          if(first && !cursor.contains(first) && (first.compareDocumentPosition(cursor)&Node.DOCUMENT_POSITION_FOLLOWING)){floor=first;break;}
          for(let sibling=cursor.previousElementSibling;sibling && !floor;sibling=sibling.previousElementSibling)floor=sibling.matches(COMMENT_ITEM)?sibling:sibling.querySelector(COMMENT_ITEM);
        }
        if(!thread && !control.closest(COMMENT_ITEM)) {
          // A generic public summary can follow both a root and its indented
          // children. Use the nearest shared list's root column, not the last
          // child, while native data-id threads retain their exact body above.
          for(let parent=control.parentElement;parent;parent=parent.parentElement) {
            const preceding=precedingRow(parent,control,true);
            if(preceding) {floor=preceding.node;break;}
            if(parent===scope)break;
          }
        }
        const body=floor && bodiesFor(floor)[0];
        // Alignment uses the root column; spacing belongs to the last actual
        // floor before the entry, which may instead be an indented child.
        let previousFloor=null;
        const previousPaths=[];
        for(let parent=control.closest(COMMENT_ITEM)?null:control.parentElement;parent;parent=parent.parentElement) {
          const previous=precedingRow(parent,control)?.node;
          if(previous) {
            previousFloor=previous;
            beforeReplies.add(previous);
            for(let path=previous.parentElement;path && path!==parent && !path.contains(control);path=path.parentElement) {beforePaths.add(path);previousPaths.push(path);}
            break;
          }
          if(parent===scope)break;
        }
        if(previousFloor)markers.set(control,{floor:previousFloor,paths:previousPaths});
        for(let parent=control.parentElement,depth=0;parent && parent!==scope && parent!==floor && depth<5;parent=parent.parentElement,depth++) {
          if(parent.querySelector(COMMENT_ITEM) || bodiesFor(parent).length)break;
          parent.classList.add('zd-comment-reply-path');
        }
        if(body && control.parentElement) {
          const parent=control.parentElement;
          const parentStyle=getComputedStyle(parent);
          const left=rectFor(body).left-rectFor(parent).left-parseFloat(parentStyle.borderLeftWidth||0)-parseFloat(parentStyle.paddingLeft||0);
          const value=`${Math.round(left*100)/100}px`;
          if(control.style.getPropertyValue('--zd-comment-reply-indent')!==value)control.style.setProperty('--zd-comment-reply-indent',value);
        }
      }
      for(const node of scope.querySelectorAll('button,a,[role="button"],div,span'))if(!node.closest(READING) && /^查看全部\s*[\d,]+\s*条?评论$/.test(replyLabel(node)))node.classList.add('zd-comment-view-all');
    }
    for(const floor of oldBeforeReplies)if(!beforeReplies.has(floor) && !preservedReplies.has(floor))floor.classList.remove('zd-comment-before-replies');
    for(const path of oldBeforePaths)if(!beforePaths.has(path) && !preservedPaths.has(path))path.classList.remove('zd-comment-before-replies-path');
    for(const floor of beforeReplies)if(!floor.classList.contains('zd-comment-before-replies'))floor.classList.add('zd-comment-before-replies');
    for(const path of beforePaths)if(!path.classList.contains('zd-comment-before-replies-path'))path.classList.add('zd-comment-before-replies-path');
  }

  function commentComposers(root) {
    function hideModule(seed, fromField) {
      let module = seed.closest('.CommentEditor, .CommentEditorV2, .CommentBox, .CommentsV2-footer, .CommentsV2-editor') || seed;
      for (let node = module.parentElement, depth = 0; node && depth < 7 && !node.matches('body, .Modal, .Modal-content, [role="dialog"], .CommentsV2, .Comments-container, .CommentListV2'); node = node.parentElement, depth++) {
        if (node.matches(COMMENT_ITEM) || node.querySelector(COMMENT_ITEM + ', .zd-comment-body, .CommentItem-content, .CommentV2-content, .AnswerItem, .ArticleItem, .zd-reader-card')) break;
        const publish = [...node.querySelectorAll(ACTION_CONTROL)].some(button => /^(?:发布评论|发表评论|发布|发表|发送)$/.test(label(button)));
        const sync = /同时发布到想法/.test(text(node));
        if (publish || sync || (fromField && node.querySelectorAll('textarea, [contenteditable="true"]').length <= 1)) module = node;
      }
      module.classList.add('zd-comment-composer');
      hide(module);
    }
    const inputs = find(root, 'textarea, input[placeholder], [contenteditable="true"], [data-placeholder], [placeholder]');
    for (const field of inputs) {
      if (field.closest(AUTH)) continue;
      const hint = field.getAttribute('placeholder') || field.getAttribute('data-placeholder') || field.getAttribute('aria-label') || '';
      const knownHint = /^(?:理性发言[，,、\s]*友善互动[。.!！]?|写下你的评论[。.\s…]*|写下评论[。.\s…]*|请输入评论[。.\s…]*|发表评论[。.\s…]*|添加评论[。.\s…]*)$/.test(hint.trim());
      if (!knownHint && !field.closest(COMMENT_ROOT)) continue;
      if (!knownHint && !field.matches('[contenteditable="true"]') && !/评论/.test(hint)) continue;
      hideModule(field, true);
    }
    // New modals mount the emoji/sync/publish footer separately from the
    // editable branch. Removing the editor alone leaves this complete module.
    for (const scope of commentScopes(root)) {
      for (const control of scope.querySelectorAll(ACTION_CONTROL)) {
        if (control.closest(READING + ', ' + AUTH) || !/^(?:发布评论|发表评论|发布|发表|发送)$/.test(label(control))) continue;
        hideModule(control, false);
      }
      for (const sync of scope.querySelectorAll('span, label, div')) {
        if (!sync.closest(READING + ', ' + AUTH) && isLeafLabel(sync) && /^同时发布到想法$/.test(text(sync))) hideModule(sync, false);
      }
    }
  }

  function semanticChrome(root) {
    // React may recycle a former metadata wrapper for new text. Reconcile only
    // the hidden state owned by this pass before checking its current contents.
    restoreNativeMetadataShells(root);
    explanationControls(root);
    voterSummaries(root);
    extraMetadataRows(root);
    for (const node of find(root, 'button, a[role="button"], [role="button"]')) {
      if (node.closest(UI_TEXT_EXCLUDE)) continue;
      const value = label(node).replace(/[›〉»→>]\s*$/, '').trim();
      if(node.closest('.ContentItem-actions,.RichContent-actions,.SearchItem-actions,.SearchResult-actions,.Post-SideActions,.Post-ActionMenu,.zd-card-actions-row')) {
        const comment=/^(?:[\d,.万亿]+\s*条?\s*评论|(?:添加|收起|展开|查看全部)?评论|评论\s*[\d,.万亿]+)$/.test(value) || !!node.querySelector('svg[class*="ChatBubble"]');
        node.classList.toggle('zd-comment-toggle',comment);
      }
      if (/^(?:回复(?:评论)?|分享|解释这篇内容|解释此内容|AI\s*解释|AI\s*解读|AI\s*搜索|AI\s*总结|AI\s*摘要|总结全文|知乎直答|问看山|问\s*AI|送礼物|赠送礼物)$/.test(value)) hide(node);
      if (isFollowOrMessage(value) && node.closest('.AuthorInfo, .Post-Author, .ProfileHeader, ' + POPOVER + ', ' + COMMENT_ROOT)) hide(node);
    }
    for (const node of find(root, 'span, div, a, p, strong, button')) {
      const quick = node.textContent;
      if (!quick || quick.length > 200 || !/赞同|谢邀|邀请|受邀|应邀|热评|圆桌|收录|盐选/.test(quick)) continue;
      if (node.closest(UI_TEXT_EXCLUDE) || !isLeafLabel(node)) continue;
      if (node.closest('a[href*="/people/"], .AuthorInfo-name, .UserLink, .ProfileHeader-name, .zd-intro-name')) continue;
      const value = text(node).replace(/[›〉»→>]\s*$/, '').trim();
      if (node.closest(SUMMARY_OWNER) && /^[\d,.万亿\s]+\s*人赞同(?:了)?该(?:回答|文章)$/.test(value)) hide(node.closest('.Voters, .VotersV2, .ContentItem-voters') || node);
      if (node.closest(SUMMARY_OWNER) && value.length <= 90 && /^(?:谢邀(?:\s+|\s*@).+|谢邀|受邀回答|应邀回答|感谢邀请|由.{1,55}邀请回答)$/.test(value)) hide(node.closest('.AnswerItem-invitation, .AnswerItem-invited, .AnswerItem-thanks') || chipContainer(node));
      if (value === '热评' && node.closest(COMMENT_ROOT)) {
        node.classList.add('zd-comment-hot-label');
        hide(chipContainer(node));
      }
      if (node.closest(SUMMARY_OWNER + ', .QuestionHeader') && !node.closest('.ContentItem-title, .Post-Title, .QuestionHeader-title, .QuestionItem-title, h1, h2, h3, h4, h5, h6') && value.length <= 80 && /^(?:(?:知乎)?(?:日报|圆桌|盐选|周刊|书店|专题|合集|专栏|热榜)?收录|收录于|圆桌[ ·：:]|选自盐选专栏)/.test(value)) hide(chipContainer(node));
    }
    for (const chip of find(root, '.QuestionHeader-topics, .Tag, .TopicLink, .AnswerItem-label, .RoundtableEntrance, .RoundtableTag, [class^="Roundtable"], [class*=" Roundtable"], a[href*="/topic/"], a[href*="/roundtable/"]')) {
      if (!chip.closest(READING + ', ' + AUTH)) hide(chip);
    }
    commentComposers(root);
    emptyNativeMetadataShells(root);
  }

  function questionModules(root) {
    const owned='.zd-question-daily-label,.zd-question-toc,.zd-question-invite-module,.zd-question-write-entry,.zd-question-campaign';
    if(!/^\/question\/\d+(?:\/|$)/.test(location.pathname)) {
      for(const node of document.querySelectorAll(owned))node.classList.remove('zd-question-daily-label','zd-question-toc','zd-question-invite-module','zd-question-write-entry','zd-question-campaign');
      return;
    }
    let scope=root.closest(owned+',.QuestionInvitation,.QuestionStatus-notification-inner')||root;
    for(let parent=scope.parentElement?.closest(owned);parent;parent=scope.parentElement?.closest(owned))scope=parent;
    const pageBoundary='body,html,main,.QuestionPage,.Question-main,.Question-mainColumn,.QuestionAnswers,.QuestionAnswers-answers,#QuestionAnswers-answers,.List';
    const actualContent='.AnswerItem,.AnswerCard,.ArticleItem,.PinItem,.zd-reader-card,[data-za-detail-view-path-module="AnswerItem"],'+READING;
    const nativeLoading='.List-loading,.List-loadMore,.InfiniteScroll,.CircleLoadingBar,[role="progressbar"]';
    const protectedModule=actualContent+','+nativeLoading+',.QuestionHeader,'+COMMENT_ROOT;
    // Invitation UI can mount its search/results after its heading. Revisit
    // that small independent branch, never the surrounding answer list.
    if(!root.closest(actualContent+',.QuestionHeader,'+COMMENT_ROOT)) {
      for(let parent=scope.parentElement,depth=0;parent&&depth<8;parent=parent.parentElement,depth++) {
        if(parent.matches(pageBoundary)||parent.querySelector(protectedModule))break;
        scope=parent;
        if(parent.matches('.Card'))break;
      }
    }
    const previous=find(scope,owned),daily=new Set(),catalogs=new Set(),invitations=new Set(),writeEntries=new Set(),campaigns=new Set();
    const exclude=UI_TEXT_EXCLUDE+', '+COMMENT_ROOT+', '+POPOVER+', .zd-card-measure-root, .zd-reading-fallback, .Post-Main, .zd-article-catalog, .AuthorInfo, .AuthorInfo-name, .UserLink, a[href*="/people/"], [data-comment-author], .zd-intro, .zd-owned-intro, .ContentItem-title, .QuestionItem-title, .QuestionHeader-title, .ContentItem-actions, .RichContent-actions, .SearchItem-actions, .SearchResult-actions, .Post-SideActions, .zd-card-actions-row, p, blockquote, pre, li, table, h1, h2, h3, h4, h5, h6';
    const moduleExclude=UI_TEXT_EXCLUDE+', '+COMMENT_ROOT+', '+POPOVER+', .AuthorInfo,.UserLink,a[href*="/people/"],.ProfileHeader,.QuestionHeader,.ContentItem-title,.QuestionItem-title,.ContentItem-actions,.RichContent-actions,.zd-card-actions-row,.zd-intro,.zd-owned-intro';
    const questionReading=/^\/question\/\d+(?:\/?|\/answer\/\d+\/?|\/answers(?:\/[^/]+)?\/?)$/.test(location.pathname);
    const invitationHeading=value=>/^(?:你可以邀请下面用户[，,]?\s*快速获得回答[。！!]?|邀请更多(?:答主|人回答|人)|邀请我的好友|邀请他人(?:作答|回答)|推荐邀请|更好更快获得解答|一键邀请)$/.test(value);
    const inviteInputMatch=input=>/搜索你想邀请的人|邀请|(?:搜索|查找).{0,12}(?:用户|回答者|答主)/.test(input.getAttribute('placeholder')||input.getAttribute('aria-label')||'');
    const safeModule=node=>!node.matches(pageBoundary+','+protectedModule)&&!node.querySelector(protectedModule);
    if(questionReading) {
      const bannerSelector='.QuestionBanner,.QuestionHeader-banner,.QuestionCampaign,.CampaignBanner,[data-za-module*="Banner" i],[data-za-detail-view-path-module*="Banner" i],[data-testid*="campaign" i]';
      const campaignExclude=UI_TEXT_EXCLUDE+','+COMMENT_ROOT+','+POPOVER+',.QuestionRichText,.AuthorInfo,.UserLink,a[href*="/people/"],.QuestionHeader-title,.zd-question-title-row,.zd-question-tools,.zd-question-author';
      for(const module of find(scope,bannerSelector)) {
        if(!module.closest(campaignExclude)&&!module.matches(actualContent)&&!module.querySelector(actualContent)&&module.querySelector('img,a[href]'))campaigns.add(module);
      }
      for(const link of find(scope,'.QuestionHeader a[href],.QuestionPage a.Card[href]')) {
        if(link.closest(campaignExclude)||link.querySelector(actualContent)||!link.querySelector('img')||link.querySelector('button,input,textarea'))continue;
        let destination;try{destination=new URL(link.getAttribute('href'),location.href);}catch{continue;}
        const campaignLink=/(?:^|\/)(?:campaign|activity|activities|event|events|special|promotion|promotions)(?:\/|$)/i.test(destination.pathname);
        // The official questionBanners renderer is an image-only a.Card in
        // the header, with campaign-specific destinations supplied by data.
        if(campaignLink||link.matches('.Card')&&link.closest('.QuestionHeader')&&!text(link))campaigns.add(link);
      }
      // Official Question invitation renderer owns the search, recommended
      // users, one-click invitation and its own loading state in this root.
      for(const module of find(scope,'.QuestionInvitation,[class*="QuestionInvitation"],[class*="InviteCard"],[class*="InvitePanel"],[data-za-module*="Invitation" i],[data-za-detail-view-path-module*="Invitation" i]')) {
        if(!module.closest(moduleExclude)&&!module.matches(actualContent)&&!module.querySelector(actualContent)&&safeModule(module))invitations.add(module);
      }
      // "Invited to answer" uses a separate native notification renderer;
      // desktop versions portal it into an anonymous FancyToast shell. Match
      // its dedicated action, preserving redirection and other status notices.
      for(const control of find(scope,'.QuestionStatus-IgnoreInviteButton')) {
        const notice=control.closest('.QuestionStatus-notification-inner');
        if(!notice||notice.closest(UI_TEXT_EXCLUDE+','+COMMENT_ROOT+','+POPOVER+','+actualContent)||notice.querySelector(protectedModule))continue;
        let module=notice;
        const value=text(notice);
        for(let parent=notice.parentElement,depth=0;parent&&depth<8;parent=parent.parentElement,depth++) {
          if(!parent.matches('div,section,aside')||!safeModule(parent)||parent.closest(UI_TEXT_EXCLUDE+','+COMMENT_ROOT+','+POPOVER+','+actualContent)||text(parent)!==value)break;
          module=parent;
        }
        invitations.add(module);
      }
      const inviteSeeds=new Set();
      for(const heading of find(scope,'div,span,strong,h2,h3,h4,a,button,[role="tab"],[role="button"]')) {
        const quick=heading.textContent;
        if(!quick||quick.length>60||(!quick.includes('邀请')&&!quick.includes('获得解答')))continue;
        if(!invitationHeading(text(heading))||!isLeafLabel(heading)||heading.closest(moduleExclude+',.QuestionInvitation'))continue;
        inviteSeeds.add(heading);
      }
      for(const input of find(scope,'input')) {
        if(!input.closest(moduleExclude+',.QuestionInvitation,.SearchBar,.zd-search-root')&&inviteInputMatch(input))inviteSeeds.add(input);
      }
      for(const seed of inviteSeeds) {
        if([...invitations].some(existing=>existing.contains(seed)))continue;
        let module=null;
        for(let parent=seed.parentElement,depth=0;parent&&depth<8;parent=parent.parentElement,depth++) {
          if(!safeModule(parent)||parent.closest(UI_TEXT_EXCLUDE+',.QuestionHeader,'+COMMENT_ROOT))break;
          const parentText=parent.textContent||'';
          if(parentText.length>12000)break;
          const search=[...parent.querySelectorAll('input')].some(inviteInputMatch);
          const invite=[...parent.querySelectorAll('button,[role="button"]')].some(control=>/^(?:一键邀请|邀请(?:回答)?|已邀请)$/.test(label(control)));
          const hasTab=/邀请更多(?:答主|人回答|人)|邀请我的好友|邀请他人(?:作答|回答)|你可以邀请下面用户|更好更快获得解答/.test(parentText);
          const hasHelper=/TA\s*已帮助\s*\d+\s*人获得解答|更好更快获得解答/.test(parentText);
          if((search&&invite)||(hasTab&&(invite||search))||(invite&&hasHelper))module=parent;
          if(parent.matches('.Card')&&module)break;
        }
        if(module)invitations.add(module);
      }
      // The native Question route renders this entry in its own BottomBar /
      // Card after the answers list; its class comes from the public renderer.
      for(const control of find(scope,'.QuestionAnswers-answerButton')) {
        if(!/^(?:写回答|写第一个回答)$/.test(label(control))||control.closest(exclude+','+actualContent+',.QuestionHeader'))continue;
        let entry=control;
        for(let parent=control.parentElement,depth=0;parent&&depth<5;parent=parent.parentElement,depth++) {
          if(!safeModule(parent)||parent.closest(UI_TEXT_EXCLUDE+',.QuestionHeader,'+COMMENT_ROOT)||text(parent)!==text(control))break;
          if([...parent.querySelectorAll('button,a,[role="button"],input,textarea,select')].some(node=>!control.contains(node)))break;
          entry=parent;
        }
        writeEntries.add(entry);
      }
    }
    for(const catalog of find(scope,'.Catalog'))if(!catalog.closest(exclude))catalogs.add(catalog);
    for(const leaf of find(scope,'div,span,a,strong,button')) {
      const quick=leaf.textContent;
      if(!quick||quick.length>24||!quick.includes('日报收录'))continue;
      if(!/^(?:知乎)?日报收录$/.test(text(leaf))||!isLeafLabel(leaf)||leaf.closest(exclude)||!leaf.closest('.AnswerItem,.AnswerCard,[data-za-detail-view-path-module="AnswerItem"]'))continue;
      let shell=chipContainer(leaf);
      const style=getComputedStyle(shell),painted=!['transparent','rgba(0, 0, 0, 0)'].includes(style.backgroundColor)||style.backgroundImage!=='none'||parseFloat(style.borderTopWidth)>0;
      if(!painted||![style.borderTopLeftRadius,style.borderTopRightRadius,style.borderBottomLeftRadius,style.borderBottomRightRadius].some(radius=>parseFloat(radius)>0))continue;
      const value=text(leaf);
      for(let parent=shell.parentElement,depth=0;parent&&depth<3;parent=parent.parentElement,depth++) {
        if(parent.matches('.AnswerItem,.AnswerCard,.ContentItem,.RichContent,.RichContent-inner,.Card,.List-item,article,main,body,html')||parent.closest(exclude)||parent.querySelector(READING+',.zd-reading-fallback,.AuthorInfo,.UserLink,.zd-intro,.ContentItem-actions,.RichContent-actions,.zd-card-actions-row')||text(parent)!==value)break;
        if([...parent.querySelectorAll('button,a,[role="button"],input,textarea,select')].some(control=>!shell.contains(control)))break;
        shell=parent;
      }
      daily.add(shell);
    }
    for(const node of previous) {
      if(node.classList.contains('zd-question-daily-label')&&!daily.has(node))node.classList.remove('zd-question-daily-label');
      if(node.classList.contains('zd-question-toc')&&!catalogs.has(node))node.classList.remove('zd-question-toc');
      if(node.classList.contains('zd-question-invite-module')&&!invitations.has(node))node.classList.remove('zd-question-invite-module');
      if(node.classList.contains('zd-question-write-entry')&&!writeEntries.has(node))node.classList.remove('zd-question-write-entry');
      if(node.classList.contains('zd-question-campaign')&&!campaigns.has(node))node.classList.remove('zd-question-campaign');
    }
    for(const node of daily)if(!node.classList.contains('zd-question-daily-label'))node.classList.add('zd-question-daily-label');
    for(const node of catalogs)if(!node.classList.contains('zd-question-toc'))node.classList.add('zd-question-toc');
    for(const node of invitations)if(!node.classList.contains('zd-question-invite-module'))node.classList.add('zd-question-invite-module');
    for(const node of writeEntries)if(!node.classList.contains('zd-question-write-entry'))node.classList.add('zd-question-write-entry');
    for(const node of campaigns)if(!node.classList.contains('zd-question-campaign'))node.classList.add('zd-question-campaign');
  }

  function aiSearchPanels(root) {
    const protectedContent = '.AnswerItem, .ArticleItem, .AnswerCard, .Post-Main, .QuestionHeader, .TopstoryItem, .SearchResult-Card, .List-item, .zd-reader-card, .Comments-container, .CommentsV2, .CommentListV2, .SearchResults, .ProfileHeader, .AppHeader, .ColumnPageHeader, .zd-annotation-shell';
    const boundary = 'body, html, main, .App-main, .QuestionPage, .Topstory-container, .Search-container, .Post-content, .Profile-main';
    const excluded = AUTH + ', .SearchBar, .zd-search-root, .zd-search-panel, .CommentEditor, .CommentEditorV2, .AnswerItem, .ArticleItem, .AnswerCard, .Post-Main, .zd-reader-card, .Comments-container, .CommentsV2, .CommentListV2';
    if (root.closest(excluded)) return;
    const markPanel = seed => {
      if (!seed || seed.closest(excluded)) return;
      let panel = null;
      for (let node = seed; node && !node.matches(boundary); node = node.parentElement) {
        if (node.matches(protectedContent) || node.querySelector(protectedContent)) break;
        const pos = getComputedStyle(node).position;
        if (/^(?:fixed|sticky|absolute)$/.test(pos) || node.matches('aside, [role="dialog"], [role="complementary"]')) {
          panel = node;
          break;
        }
      }
      if (!panel) {
        let fallback = seed;
        for (let node = seed.parentElement, depth = 0; node && depth < 6 && !node.matches(boundary); node = node.parentElement, depth++) {
          if (node.matches(protectedContent) || node.querySelector(protectedContent)) break;
          if (node.parentElement === document.body && node.children.length > 1) break;
          fallback = node;
        }
        panel = fallback;
      }
      if (panel && !panel.matches(boundary + ', ' + protectedContent) && !panel.querySelector(protectedContent)) {
        panel.classList.add('zd-ai-search-panel');
      }
    };
    for (const input of find(root, 'textarea, input')) {
      const hint = (input.getAttribute('placeholder') || input.getAttribute('aria-label') || '').trim();
      if (/畅所欲问|向看山提问|问问知乎直答|向\s*AI\s*提问|输入你想问的/.test(hint)) markPanel(input);
    }
    for (const leaf of find(root, 'div, span, p')) {
      const quick = leaf.textContent;
      if (!quick || quick.length > 60 || !quick.includes('AI')) continue;
      if (!isLeafLabel(leaf)) continue;
      if (/^内容由\s*AI\s*生成[，,]?\s*请核查重要信息[。.]?$/.test(text(leaf))) markPanel(leaf);
    }
    for (const node of find(root, '[data-testid*="zhida" i], [data-testid*="kanshan" i], [class*="Kanshan" i], [class*="ZhidaDrawer" i], [class*="ZhidaSidebar" i], [class*="ZhidaPanel" i], [class*="AiSearchDrawer" i], [class*="AISearchDrawer" i]')) {
      markPanel(node);
    }
    for (const control of find(root, ACTION_CONTROL + ', a[href*="zhida.zhihu.com"]')) {
      if (control.closest(excluded + ', ' + READING + ', header, .AppHeader, .ColumnPageHeader')) continue;
      const value = label(control);
      if (!/^(?:看山|问看山|知乎直答|AI\s*搜索)$/.test(value)) continue;
      for (let node = control, depth = 0; node && depth < 4 && !node.matches(boundary); node = node.parentElement, depth++) {
        if (node.matches(protectedContent) || node.querySelector(protectedContent)) break;
        if (/^(?:fixed|sticky)$/.test(getComputedStyle(node).position)) {
          node.classList.add('zd-ai-search-panel');
          break;
        }
      }
    }
  }

  function cleanChrome(root) {
    for (const node of find(root, CHROME)) hide(node);
    relatedSearchModules(root);
    searchResultModules(root);
    aiSearchPanels(root);
    semanticChrome(root);
    questionModules(root);
    if (!root.closest(READING + ', .zd-reader-card, .AnswerItem, .ArticleItem, .PinItem, article, ' + COMMENT_ROOT)) {
      const auxiliaryTitle = /^(?:盐言作者平台|付费咨询|知乎知学堂|推荐关注|帮助中心|举报中心|关于知乎)$/;
      for (const heading of find(root, 'h1, h2, h3, h4, h5, h6, [role="heading"], .Card-headerText, .Card-header, div, span, a, strong')) {
        const quick = heading.textContent;
        if (!quick || quick.length > 32 || !/平台|咨询|学堂|关注|中心|知乎/.test(quick)) continue;
        if (!auxiliaryTitle.test(text(heading)) || heading.closest(READING + ', .zd-reader-card, .AnswerItem, .ArticleItem, .PinItem, article')) continue;
        const module = heading.closest('.Card, aside, footer');
        if (!module || module.matches('.RichText, .ztext') || module.querySelector('.AnswerItem, .ArticleItem, .PinItem, .RichText, .ztext, .ProfileHeader, .NumberBoard')) continue;
        hide(module);
      }
    }
    for (const node of find(root, '.AnswerItem-extraInfo, .AnswerItem-extras, .AnswerItem-invitation, .AnswerItem-invited, .AnswerItem-preContent, .RichContent-meta, .ContentItem-meta')) {
      if (!node.closest(READING) && /^(?:谢邀|受邀回答|应邀回答|感谢邀请|由.+邀请回答)/.test(text(node))) hide(node);
    }
    const controlScope = '.ContentItem-actions, .Post-SideActions, .Post-ActionMenu, .CommentItem, .CommentV2, .CommentItem-footer, .CommentV2-footer, .AnswerItem, .ArticleItem, .PinItem';
    for (const node of find(root, 'button, a[role="button"], [role="button"]')) {
      if (node.closest(READING) || !node.closest(controlScope)) continue;
      const value = label(node);
      if (/^(?:回复|分享|解释这篇内容|解释此内容|AI\s*解释|AI\s*解读|送礼物|赠送礼物)$/.test(value)) hide(node);
      if (isFollowOrMessage(value)) hide(node);
    }
  }

  function relatedSearchModules(root) {
    const known = '.SearchRelatedCard, .Search-relatedSearch, .Search-relevant, .RelatedSearch, .SearchRelated';
    for (const module of find(root, known)) if (!module.closest(READING)) hide(module);
    if (!/^\/search(?:\/|$)/.test(location.pathname) && !root.closest('.Search-container, .SearchMain, .SearchResults, .SearchResult-list') && !root.querySelector('.Search-container, .SearchMain, .SearchResults, .SearchResult-list')) return;
    for (const heading of find(root, 'h2, h3, h4, div, span, strong')) {
      const quick = heading.textContent;
      if (!quick || quick.length > 24 || !quick.includes('相关搜索')) continue;
      if (text(heading) !== '相关搜索' || !isLeafLabel(heading) || heading.closest(READING + ', .zd-reader-card, .AnswerItem, .ArticleItem, .PinItem, article')) continue;
      if (!heading.closest('.Search-container, .SearchMain, .SearchResults, .SearchResult-list') && !/^\/search(?:\/|$)/.test(location.pathname)) continue;
      let module = null;
      for (let node = heading.parentElement, depth = 0; node && depth < 5 && !node.matches('body, main, .SearchMain, .Search-container, .SearchResult-list'); node = node.parentElement, depth++) {
        if (node.querySelector('.zd-reader-card, .AnswerItem, .ArticleItem, .PinItem, .ContentItem-title, .RichText, .ztext, .zd-card-summary')) break;
        if (text(node).length > 1200) break;
        if (node.matches('.Card, .SearchRelatedCard, .RelatedSearch') || node.querySelectorAll('a[href*="/search"], a[href*="?q="], [role="link"]').length >= 2) module = node;
      }
      if (module) { module.classList.add('zd-related-search'); hide(module); }
    }
  }

  function searchResultModules(root) {
    if (!/^\/search(?:\/|$)/.test(location.pathname)) return;
    root=root.closest('.zd-search-ai-module,.zd-search-toc-module') || root;
    const marked=new Map(),previous=find(root,'.zd-search-ai-module,.zd-search-toc-module');
    const results='.zd-reader-card,.AnswerItem,.ArticleItem,.PinItem,.ZvideoItem,.Post-Main,.QuestionItem,[data-za-detail-view-path-module="QuestionItem"],article';
    const resultList='[data-za-detail-view-path-module="SearchResultList"]';
    const boundary='body,main,.SearchMain,.Search-container,.SearchResults,.SearchResult-list,'+resultList;
    const excluded=AUTH+',header[role="banner"],.AppHeader,.ColumnPageHeader,.SearchBar,.zd-search-root,.zd-search-panel,.zd-annotation-shell,.zd-annotation-toolbar,.zd-card-measure-root';
    const mark=(module,kind)=>{
      module.classList.add(kind);
      if(!marked.has(module))marked.set(module,new Set());
      marked.get(module).add(kind);
    };
    // These native attributes were present in both the pinned Zhida app and
    // its compact list result. Its SVG brand has no readable Zhida label/link.
    const nativeAI='[data-testid="Block:thinking_blcok"],[data-testid="Block:zhida_answer_result_block"],[data-testid="Block:zhida_input_box"],[data-testid="Button:zhida_message_block_jump_entrance_top"]';
    for(const seed of find(root,nativeAI)) {
      if(seed.closest(READING+', '+results+', '+excluded))continue;
      const area=seed.closest(resultList+',.SearchMain,.Search-container,.SearchResults,.SearchResult-list');
      if(!area)continue;
      let module=seed;
      while(module.parentElement && module.parentElement!==area)module=module.parentElement;
      if(module===area || module.querySelector(results+',.ContentItem-title'))continue;
      mark(module,'zd-search-ai-module');
    }
    for(const catalog of find(root,'.Catalog'))if(!catalog.closest(excluded))mark(catalog,'zd-search-toc-module');
    for (const heading of find(root,'h1,h2,h3,h4,[role="heading"],a,span,strong,div,[aria-label="知乎直答"],img[alt="知乎直答"]')) {
      if ((label(heading)||heading.getAttribute('alt'))!=='知乎直答' || !isLeafLabel(heading) || heading.closest(READING+', '+results+', '+excluded)) continue;
      let module=null;
      for (let node=heading.parentElement,depth=0;node && depth<6 && !node.matches(boundary);node=node.parentElement,depth++) {
        if (node.querySelector(results+',.ContentItem-title')) break;
        const entry=node.querySelector('a[href*="zhida.zhihu.com"]');
        // The brand must belong to an independent result module with its own
        // Zhida destination; ordinary prose mentioning the name is protected.
        if (entry && node.matches('.Card,section,aside')) {module=node;break;}
        if (!module && entry && node.children.length>=2 && text(node).length>30 && node.querySelector('p,.RichText,[role="article"]'))module=node;
      }
      if(module)mark(module,'zd-search-ai-module');
    }
    for (const heading of find(root,'button,[role="button"],nav,[role="navigation"],span,strong,div')) {
      if (label(heading)!=='目录' || !isLeafLabel(heading) || heading.closest(excluded)) continue;
      for (let node=heading,depth=0;node && depth<5 && !node.matches(boundary+', '+results);node=node.parentElement,depth++) {
        if (node.matches(READING) || node.querySelector('.zd-card-body,.zd-card-summary,.zd-reading-fallback')) break;
        const floating=/^(?:absolute|fixed|sticky)$/.test(getComputedStyle(node).position);
        const controls=node.matches('button,[role="button"]') || node.querySelector('button,[role="button"],a[href^="#"]');
        if (floating && controls && text(node).length<=2000) {mark(node,'zd-search-toc-module');break;}
      }
    }
    for(const module of previous)for(const kind of ['zd-search-ai-module','zd-search-toc-module'])if(!marked.get(module)?.has(kind))module.classList.remove(kind);
  }

  function searchResultSurfaces(root) {
    if (!/^\/search(?:\/|$)/.test(location.pathname)) return;
    const area='.Search-container,.SearchMain,.SearchMain-mainColumn,.SearchResults,.SearchResult-list,[data-za-detail-view-path-module="SearchResultList"]';
    const suppressed='.zd-paid-filtered,.zd-card-paid-filtered,.zd-paid-hidden,.zd-hidden,.zd-layout-hidden,.zd-search-ai-module,.zd-search-toc-module,.zd-related-search';
    const loading='.PlaceHolder,.Placeholder,.Skeleton,.Loading,[aria-busy="true"],[data-testid*="loading"],.CircleLoadingBar';
    const readable=node=>{
      if(node.nodeType===Node.TEXT_NODE)return !!node.textContent.replace(/[\s\u200b-\u200d\ufeff]/g,'');
      if(!(node instanceof Element) || node.matches('script,style,noscript,template,'+suppressed+','+loading+',.zd-native-meta,.zd-native-votes,.zd-native-body-hidden,.zd-image-source,.zd-media-source,.zd-caption-source'))return false;
      const style=getComputedStyle(node);
      if(style.display==='none' || style.visibility==='hidden' || node.hidden || node.getAttribute('aria-hidden')==='true')return false;
      if(node.matches('img,video,iframe,input,button,a[href],.zd-image-placeholder,math,mjx-container'))return true;
      return [...node.childNodes].some(readable);
    };
    const cards=new Set(find(root,'.SearchResult-Card,.Card'));
    const owner=root.closest('.SearchResult-Card,.Card');if(owner)cards.add(owner);
    for(const card of cards) {
      if(!card.closest(area) || card.closest('.zd-card-measure-root,'+COMMENT_ROOT))continue;
      const meaningful=[...card.childNodes].some(readable);
      const pending=!!card.querySelector(loading);
      const removed=card.matches(suppressed) || !!card.querySelector(suppressed);
      card.classList.toggle('zd-search-empty-card',!meaningful && !pending && removed);
      card.classList.toggle('zd-search-loading-surface',!meaningful && pending);
    }
    const questionSelector='.QuestionItem,[data-za-detail-view-path-module="QuestionItem"]';
    const questions=new Set(find(root,questionSelector));
    const questionOwner=root.closest(questionSelector);if(questionOwner)questions.add(questionOwner);
    for(const card of questions) {
      card.classList.add('zd-search-question-card');
      for(const control of card.querySelectorAll('button,a,[role="button"]')) {
        if(control.closest('.RichText,.ztext,.zd-card-body,.zd-card-summary,'+COMMENT_ROOT))continue;
        if([control.getAttribute('aria-label'),control.getAttribute('title'),text(control)].some(value=>/^(?:[+＋]\s*)?(?:关注问题|已关注问题|写回答)$/.test((value||'').trim())))hide(control);
      }
      for(const row of card.querySelectorAll('.ContentItem-actions'))if(!row.querySelector('.ContentItem-actions'))row.classList.add('zd-search-question-stats');
    }
  }

  function profiles() {
    const summaries = [];
    const displayed = node => {
      if (!node?.getClientRects().length) return false;
      const rect = node.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0 || /^(?:hidden|collapse)$/.test(getComputedStyle(node).visibility)) return false;
      for (let parent = node; parent && !parent.matches('body'); parent = parent.parentElement) {
        if (parent.matches('.zd-hidden, .zd-layout-hidden, [hidden], [aria-hidden="true"]') || parent.style.display === 'none') return false;
      }
      return true;
    };
    const presentName = node => {
      for (let parent = node; parent && !parent.matches('body'); parent = parent.parentElement) {
        if (parent.matches('.zd-hidden, .zd-layout-hidden, [hidden], [aria-hidden="true"]') || parent.style.display === 'none' || getComputedStyle(parent).display === 'none' || /^(?:hidden|collapse)$/.test(getComputedStyle(parent).visibility)) return false;
      }
      // Native left offsets can collapse the name's width before our layout
      // runs. Zero width is the defect to repair, not proof of a hidden name.
      return true;
    };
    const profileName = owner => [...owner.querySelectorAll('.ProfileHeader-name')].find(presentName) || [...owner.querySelectorAll('.ProfileHeader-title, h1')].find(presentName);
    const profile = document.querySelector('.ProfilePage, .Profile');
    if (profile) profile.classList.add('zd-profile-root');
    const header = document.querySelector('.ProfileHeader');
    if (header) {
      header.classList.add('zd-profile-root');
      keepAvatars(header);
      pruneUserButtons(header);
      for (const node of header.querySelectorAll(PROFILE_REMOVE)) hide(node);
      const avatar = [...header.querySelectorAll('.ProfileHeader-avatar img, img.ProfileHeader-avatar')].find(displayed) || [...header.querySelectorAll('.AvatarWrapper img, img.Avatar, img.UserAvatar')].find(displayed) || [...header.querySelectorAll('img')].find(img => {
        if (!displayed(img) || img.closest(PROFILE_REMOVE)) return false;
        const rect = img.getBoundingClientRect();
        return rect.width >= 40 && rect.height >= 40 && Math.max(rect.width, rect.height) / Math.min(rect.width, rect.height) < 1.3;
      });
      if (avatar) avatar.classList.add('zd-keep-avatar');
      const name = profileName(header);
      const markers = new Map();
      const mark = (node, value) => {
        if (!node) return;
        node.classList.add(value);
        if (!markers.has(value)) markers.set(value, new Set());
        markers.get(value).add(node);
      };
      if (avatar && name) {
        const sections = [...header.querySelectorAll('.ProfileHeader-content, .ProfileHeader-contentHead, .ProfileHeader-contentBody, .ProfileHeader-contentFooter')].filter(node => !node.contains(avatar));
        const identity = [name, ...sections];
        let row = avatar.parentElement;
        while (row && row !== header && !identity.every(node => row.contains(node))) row = row.parentElement;
        if (row?.contains(name)) {
          mark(row, 'zd-profile-header-row');
          row.style.removeProperty('--zd-profile-identity-rows');
          for (let node = row; node && node !== header; node = node.parentElement) mark(node, 'zd-profile-header-path');
          let avatarBranch = avatar;
          for (let node = avatar; node && node !== row; node = node.parentElement) {
            mark(node, 'zd-profile-avatar-path');
            avatarBranch = node;
          }
          mark(avatarBranch, 'zd-profile-avatar-column');
          if (avatar.matches('img')) mark(avatar, 'zd-profile-avatar-image');
          for (const anchor of identity) {
            for (let node = anchor; node && node !== row; node = node.parentElement) mark(node, 'zd-profile-identity-path');
          }
          for (const node of row.children) {
            if (node === avatarBranch || node.matches('.zd-profile-inline-stats')) continue;
            mark(node, 'zd-profile-identity-line');
            mark(node, 'zd-profile-identity-group');
          }
          for (const section of sections) if (!section.matches('.ProfileHeader-content')) mark(section, 'zd-profile-identity-section');
          const headline = header.querySelector('.ProfileHeader-headline') || [...name.parentElement.children].find(node => node !== name && !node.matches('.zd-profile-inline-stats') && text(node));
          if (headline && text(headline) && !headline.querySelector('button, input, textarea')) {
            mark(headline, 'zd-profile-headline');
            let caption = name.parentElement;
            while (caption && caption !== row && !caption.contains(headline)) caption = caption.parentElement;
            if (caption && caption !== row && !caption.contains(avatar) && !caption.matches('.ProfileHeader-content')) mark(caption, 'zd-profile-identity-section');
          }
        }
      }
      // React may replace any of these native branches after profile edits.
      // Keep markers on the current geometry only, without moving its nodes.
      for (const value of ['zd-profile-header-row', 'zd-profile-header-path', 'zd-profile-avatar-path', 'zd-profile-avatar-column', 'zd-profile-avatar-image', 'zd-profile-identity-path', 'zd-profile-identity-line', 'zd-profile-identity-group', 'zd-profile-identity-section', 'zd-profile-headline', 'zd-profile-header-detail']) {
        for (const node of [header, ...header.querySelectorAll('.' + value)]) if (node.classList.contains(value) && !markers.get(value)?.has(node)) node.classList.remove(value);
      }
    }
    for (const grid of document.querySelectorAll('.Profile-main')) {
      grid.classList.add('zd-profile-grid');
      for (const column of grid.querySelectorAll('.Profile-mainColumn')) column.classList.add('zd-profile-main');
      for (const summary of grid.querySelectorAll('.Profile-sideColumn')) {
        summaries.push(summary);
        summary.classList.add('zd-profile-summary');
        pruneUserButtons(summary);
        for (const node of summary.querySelectorAll(PROFILE_REMOVE + ', .ConsultationCard, .PaidConsultationCard, .Footer, .GlobalSideBar-footer')) hide(node);
        for (const heading of summary.querySelectorAll('.Card-headerText, .Card-header, h1, h2, h3, h4, span, div')) {
          if (/^(?:付费咨询|向我咨询|帮助中心|举报中心|关于知乎)$/.test(text(heading))) hide(heading.closest('.Card') || heading);
          if (text(heading) === '个人成就') {
            const labels = [...heading.querySelectorAll('span, h1, h2, h3, h4')].filter(node => text(node) === '个人成就');
            const title = labels.find(node => !labels.some(other => other !== node && node.contains(other))) || heading;
            title.classList.add('zd-profile-achievement-title');
            hide(title);
            let card = heading.closest('.Card');
            if (!card) for (let parent = heading.parentElement; parent && parent !== summary; parent = parent.parentElement) {
              if (/\d/.test(text(parent)) && /赞同|喜欢|收藏|公共编辑/.test(text(parent))) { card = parent; break; }
            }
            card?.classList.add('zd-profile-achievement-card', 'zd-profile-stat-card');
          }
        }
        const cards = [...summary.querySelectorAll('.Card')].filter(card => {
          const parentCard = card.parentElement.closest('.Card');
          return !parentCard || parentCard === summary || !summary.contains(parentCard);
        });
        for (const board of summary.querySelectorAll('.NumberBoard')) if (!board.closest('.Card')) cards.push(board.closest('.FollowshipCard, .ProfileFollowshipCard') || board);
        for (const card of new Set(cards)) {
          card.classList.add('zd-profile-stat-card');
          for (let node = card.parentElement; node && node !== summary; node = node.parentElement) node.classList.add('zd-profile-summary-path');
        }
        for (const board of summary.querySelectorAll('.NumberBoard')) {
          const card = board.closest('.zd-profile-stat-card');
          if (!card) continue;
          card.classList.add('zd-profile-follow-card');
          for (let node = board.parentElement; node && node !== card; node = node.parentElement) node.classList.add('zd-profile-follow-path');
          for (const item of board.querySelectorAll('.NumberBoard-item')) {
            for (const value of item.querySelectorAll('.NumberBoard-itemName, .NumberBoard-itemValue')) {
              for (let node = value.parentElement; node && node !== item; node = node.parentElement) node.classList.add('zd-profile-follow-item-path');
            }
          }
        }
        for (const card of summary.querySelectorAll('.zd-profile-achievement-card')) {
          for (const item of card.querySelectorAll('.Profile-sideColumnItem')) {
            for (let node = item.parentElement; node && node !== card; node = node.parentElement) node.classList.add('zd-profile-achievement-path');
          }
        }
      }
      for (const column of grid.querySelectorAll('.Profile-mainColumn')) {
        for (const item of column.querySelectorAll('.List-item, .AnswerItem, .ArticleItem, .PinItem')) {
          let surface = null;
          for (let node = item.parentElement; node && column.contains(node); node = node.parentElement) {
            const style = getComputedStyle(node);
            if (node.matches('.Card') || /^(?:rgb\(255, 255, 255\)|rgba\(255, 255, 255, 1\))$/.test(style.backgroundColor)) surface = node;
            if (node === column) break;
          }
          surface?.classList.add('zd-profile-feed-surface');
        }
      }
    }
    // Keep React's original statistic tree in place. Our compact header owns
    // only text and proxy links, so native updates and page unmounts stay safe.
    const name = header && profileName(header);
    let titleLine = name?.closest('h1, h2, h3') || name?.parentElement;
    while (titleLine?.matches('a, button, [role="button"]')) titleLine = titleLine.parentElement;
    if (header && name && titleLine && header.contains(titleLine)) {
      const states = profiles.inlineStatsStates ||= new WeakMap();
      let state = states.get(header);
      if (!state) {
        const host = header.querySelector('.zd-profile-inline-stats[data-zd-owned="true"]') || document.createElement('span');
        host.className = 'zd-profile-inline-stats'; host.dataset.zdOwned = 'true';
        for (const old of header.querySelectorAll('.zd-profile-inline-stats[data-zd-owned="true"]')) if (old !== host) old.remove();
        host.replaceChildren();
        state = {host, entries:new Map()}; states.set(header, state);
      }
      if (!state.observer) state.observer = new MutationObserver(() => {
        if (header.isConnected) queue(header);
        else state.observer.disconnect();
      });
      if (state.summaries?.length !== summaries.length || summaries.some((summary, index) => state.summaries?.[index] !== summary)) {
        state.observer.disconnect();
        for (const summary of summaries) state.observer.observe(summary, {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:['href', 'target', 'rel', 'hidden', 'aria-hidden', 'style']});
        state.summaries = summaries;
      }
      for (const old of header.querySelectorAll('.zd-profile-title-line')) if (old !== titleLine) old.classList.remove('zd-profile-title-line');
      titleLine.classList.add('zd-profile-title-line');
      if (state.host.parentElement !== titleLine) titleLine.append(state.host);
      const blocked = node => {
        for (let current = node; current; current = current.parentElement) {
          if (current.matches('.zd-hidden, .zd-layout-hidden, .zd-paid-hidden, .zd-paid-filtered, [hidden], [aria-hidden="true"]') || current.style.display === 'none') return true;
          if (current.matches('.Profile-main')) break;
        }
        return false;
      };
      const hasStatistic = node => {
        const value = text(node);
        return value.length <= 200 && /\d/.test(value) && /赞同|喜欢|收藏|公共编辑/.test(value);
      };
      const candidates = summaries.flatMap(summary => [...summary.querySelectorAll('a, button, [role="button"], li, p, div, span, strong, b')]).filter(node => !node.closest('.NumberBoard') && !blocked(node) && hasStatistic(node));
      const semantic = candidates.filter(node => !candidates.some(child => child !== node && node.contains(child))).map(node => {
        const control = node.closest('a[href], button, [role="button"]');
        return control && summaries.some(summary => summary.contains(control)) && hasStatistic(control) ? control : node;
      });
      const native = summaries.flatMap(summary => [...summary.querySelectorAll('.NumberBoard-item, .Profile-sideColumnItem')]).filter(node => !blocked(node));
      const extracted = [...new Set([...native, ...semantic])];
      const sources = extracted.filter(node => !extracted.some(parent => parent !== node && parent.contains(node)));
      const used = new Set();
      function copyStat(node) {
        if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(node.nodeValue);
        if (!(node instanceof Element) || node.matches('svg, img, picture, source, script, style, .zd-hidden, .zd-layout-hidden, [hidden]')) return null;
        const link = node.matches('a[href]'), button = node.matches('button, [role="button"]');
        const own = document.createElement(link ? 'a' : button ? 'button' : 'span');
        own.className = link || button ? 'zd-profile-stat-link' : 'zd-profile-stat-inner';
        if (node.matches('.NumberBoard-itemName')) own.classList.add('zd-profile-stat-name');
        if (node.matches('.NumberBoard-itemValue')) own.classList.add('zd-profile-stat-value');
        if (link) {
          own.setAttribute('href', node.getAttribute('href'));
          for (const attribute of ['target', 'rel']) if (node.hasAttribute(attribute)) own.setAttribute(attribute, node.getAttribute(attribute));
        }
        if (button) own.type = 'button';
        if (link || button) own.addEventListener('click', event => {
          if (event.defaultPrevented || event.button > 0 || (link && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey))) return;
          event.preventDefault(); event.stopPropagation();
          if (node.isConnected) node.click();
        });
        for (const child of node.childNodes) { const value = copyStat(child); if (value) own.append(value); }
        return own;
      }
      sources.forEach((source, index) => {
        const key = String(index); used.add(key);
        const controls = [...source.querySelectorAll('a[href], button, [role="button"]')];
        const signature = source.textContent + '|' + [source, ...controls].map(node => [node.getAttribute('href'), node.getAttribute('target'), node.getAttribute('rel')].join('|')).join(';');
        let entry = state.entries.get(key);
        if (!entry) {
          const own = document.createElement('span'); own.className = 'zd-profile-inline-stat';
          entry = {own}; state.entries.set(key, entry);
        }
        if (entry.source !== source || entry.signature !== signature || controls.some((node, i) => entry.controls?.[i] !== node)) {
          const value = copyStat(source); entry.own.replaceChildren(...(value ? [value] : []));
          Object.assign(entry, {source, signature, controls});
        }
        if (state.host.children[index] !== entry.own) state.host.insertBefore(entry.own, state.host.children[index] || null);
      });
      for (const [key, entry] of state.entries) if (!used.has(key)) { entry.own.remove(); state.entries.delete(key); }
      if (state.host.hidden !== !sources.length) state.host.hidden = !sources.length;
      // Hide only data that was actually copied. Unknown sidebar content stays
      // native and visible rather than disappearing behind a partial schema.
      const covered = new Set(sources);
      function uncovered(node) {
        if (node.nodeType === Node.TEXT_NODE) return node.nodeValue;
        if (!(node instanceof Element) || covered.has(node) || node.matches('svg, img, picture, script, style, .zd-hidden, .zd-layout-hidden, [hidden], [aria-hidden="true"]') || node.style.display === 'none') return '';
        return [...node.childNodes].map(uncovered).join(' ');
      }
      for (const summary of summaries) {
        for (const card of summary.querySelectorAll('.zd-profile-stat-card, .zd-profile-achievement-card, .Card, .FollowshipCard, .ProfileFollowshipCard')) {
          if (!uncovered(card).replace(/[\s\u200b-\u200d\ufeff·•，,。:：;；|]/g, '')) covered.add(card);
        }
        if (!uncovered(summary).replace(/[\s\u200b-\u200d\ufeff·•，,。:：;；|]/g, '')) covered.add(summary);
        for (const node of [summary, ...summary.querySelectorAll('.zd-profile-inline-source')]) if (!covered.has(node)) node.classList.remove('zd-profile-inline-source');
      }
      for (const node of covered) node.classList.add('zd-profile-inline-source');
    } else {
      for (const summary of summaries) for (const node of [summary, ...summary.querySelectorAll('.zd-profile-inline-source')]) node.classList.remove('zd-profile-inline-source');
    }
    if (header) {
      let surface = header;
      for (let node = header.parentElement; node && node !== profile && !node.matches('body, main, .App-main'); node = node.parentElement) {
        if (node.querySelector('.Profile-main, .Profile-mainColumn')) break;
        const style = getComputedStyle(node);
        const white = /^rgba?\(255,\s*255,\s*255(?:,\s*1)?\)$/.test(style.backgroundColor);
        if (node.matches('.Card') || (white && (parseFloat(style.borderLeftWidth) > 0 || parseFloat(style.borderTopLeftRadius) > 0))) surface = node;
      }
      const surfacePath = new Set();
      for (let node = header; node && node !== surface; node = node.parentElement) surfacePath.add(node);
      for (const node of (profile || document).querySelectorAll('.zd-profile-header-surface')) if (node !== surface) node.classList.remove('zd-profile-header-surface');
      for (const node of (profile || document).querySelectorAll('.zd-profile-header-surface-path')) if (!surfacePath.has(node)) node.classList.remove('zd-profile-header-surface-path');
      surface.classList.add('zd-profile-header-surface');
      for (const node of surfacePath) node.classList.add('zd-profile-header-surface-path');
      const column = [...document.querySelectorAll('.Profile-mainColumn')].find(displayed);
      const cards = column ? [...column.querySelectorAll('.Card')].filter(node => displayed(node) && !column.contains(node.parentElement.closest('.Card'))) : [];
      const feed = cards[0] || column?.querySelector('.zd-profile-feed-surface') || column;
      if (feed) {
        const states = profiles.geometryStates ||= new WeakMap();
        let geometry = states.get(surface);
        if (!geometry) {
          geometry = {};
          geometry.observer = new ResizeObserver(() => geometry.measure?.());
          states.set(surface, geometry);
        }
        geometry.measure = () => {
          if (!surface.isConnected || !feed.isConnected) { geometry.observer.disconnect(); return; }
          const target = feed.getBoundingClientRect();
          if (target.width <= 0) return;
          const width = `${Math.round(target.width * 1000) / 1000}px`;
          if (surface.style.getPropertyValue('--zd-profile-feed-width') !== width) surface.style.setProperty('--zd-profile-feed-width', width);
          const previous = parseFloat(surface.style.getPropertyValue('--zd-profile-feed-offset')) || 0;
          const offset = Math.round((target.left - surface.getBoundingClientRect().left + previous) * 1000) / 1000;
          const value = `${offset}px`;
          if (surface.style.getPropertyValue('--zd-profile-feed-offset') !== value) surface.style.setProperty('--zd-profile-feed-offset', value);
        };
        if (geometry.feed !== feed) {
          geometry.observer.disconnect(); geometry.observer.observe(feed); geometry.observer.observe(document.documentElement); geometry.feed = feed;
        }
        geometry.measure();
      }
    }
    if (profile) for (const node of profile.querySelectorAll(PROFILE_REMOVE)) hide(node);
  }

  function topstoryPaths() {
    for (const container of document.querySelectorAll('.Topstory-container')) {
      const paths = new Set();
      for (const column of container.querySelectorAll('.Topstory-mainColumn')) {
        for (let node = column; node && node !== container; node = node.parentElement) paths.add(node);
      }
      // Keep only the main-column path, including inside unnamed modern
      // wrappers; do not inspect or prune anything inside the reading column.
      for (const node of paths) {
        node.classList.remove('zd-layout-hidden');
        for (const sibling of node.parentElement.children) if (!paths.has(sibling)) hide(sibling);
      }
    }
  }

  function moreControl(node) {
    const value = label(node);
    return node.matches('svg[class*="Dots"],svg[class*="More"],use[href*="Dots"],use[href*="More"]') || /^(?:更多|更多操作|···|⋯|\.\.\.)$/.test(value) ||
      (!value && !!node.querySelector('svg[class*="Dots"], svg[class*="More"], use[href*="Dots"], use[xlink\\:href*="Dots"]'));
  }

  function embeddedQuestionDetail() {
    const id=location.pathname.match(/^\/question\/(\d+)(?:\/|$)/)?.[1],script=document.getElementById('js-initialData');
    if(!id||!script)return null;
    const cache=embeddedQuestionDetail.cache;
    if(cache?.id===id&&cache.script===script&&cache.length===script.textContent.length)return cache.value;
    let value=null;
    try {
      const item=JSON.parse(script.textContent)?.initialState?.entities?.questions?.[id];
      if(typeof item?.detail==='string')value=item.detail;
    }catch{}
    embeddedQuestionDetail.cache={id,script,length:script.textContent.length,value};
    return value;
  }

  function questionDetailFragment(html,measure) {
    const template=document.createElement('template');template.innerHTML=html;
    for(const node of template.content.querySelectorAll('script,style,noscript,link,object,embed'))node.remove();
    for(const node of template.content.querySelectorAll('*')) {
      node.removeAttribute('id');node.removeAttribute('autofocus');
      for(const attr of [...node.attributes])if(/^on/i.test(attr.name))node.removeAttribute(attr.name);
      if(measure)node.style.setProperty('background-image','none','important');
    }
    for(const frame of template.content.querySelectorAll('iframe')) {
      const source=frame.getAttribute('src');let url;
      try{url=new URL(source,location.href);if(!['http:','https:'].includes(url.protocol))throw 0;}catch{frame.remove();continue;}
      const link=document.createElement('a');link.className='VideoCard';link.href=url.href;link.textContent='查看视频';frame.replaceWith(link);
    }
    if(measure)for(const media of template.content.querySelectorAll('img,video,audio')) {
      if(media.closest('.zd-image-source,.zd-media-source')){media.remove();continue;}
      const label=document.createElement('span');
      const description=media.matches('img')?globalThis.__ZD_IMAGE_LABEL__?.describe(media,{boundary:template.content}):null;
      const warning=media.hasAttribute('data-uncomfortable')||media.matches('.zd-card-media-source[data-zd-image-warning="uncomfortable"],.zd-title-media-source[data-zd-image-warning="uncomfortable"]');
      label.textContent=media.matches('video,audio')?'查看视频':description?.displayText||((warning?'[可能令人不适] ':'')+(media.getAttribute('alt')||'查看图片'));
      // A consumed caption belongs to this detached measurement copy only.
      // Count its text once in the entry, with the same warning prefix width.
      description?.captionNode?.remove();
      label.className='zd-question-probe-media';media.replaceWith(label);
    }
    else for(const image of template.content.querySelectorAll('img')) {
      const source=globalThis.__ZD_IMAGE_LABEL__?.sourceURL(image);
      if(source)image.setAttribute('data-original',source);
      else if(!image.getAttribute('data-original')&&!image.getAttribute('data-actualsrc')&&!image.getAttribute('data-src')&&!image.getAttribute('srcset')&&image.getAttribute('src'))image.setAttribute('data-original',image.getAttribute('src'));
      if(!/equation\?/.test(image.getAttribute('src')||''))image.removeAttribute('src');
      if(source||image.getAttribute('data-original')||image.getAttribute('data-actualsrc')||image.getAttribute('data-src'))image.removeAttribute('srcset');
      image.removeAttribute('loading');
    }
    if(!measure)for(const video of template.content.querySelectorAll('video,audio')) {
      video.preload='none';video.removeAttribute('autoplay');
      if(video.getAttribute('poster')){video.setAttribute('data-poster',video.getAttribute('poster'));video.removeAttribute('poster');}
    }
    return template.content;
  }

  function questionDetailMedia(root) {
    return [...root.querySelectorAll('img,video,audio,iframe,.VideoCard,.ZVideo,.GifPlayer,.GifPlayerV2,.RichText-GifPlayer,.RichText-Gif,.video-box,.RichText-Video,.zd-image-placeholder,.zd-video-placeholder')].filter(node=>{
      if(node.closest('.LinkCard,.LinkCardV2,.zd-link-embed,math,.katex,.MathJax,mjx-container'))return false;
      if(node.matches('img')&&(node.matches('[eeimg],.ee_img,[data-tex],[data-formula],[class*="avatar" i],.emoji,.Emoji')||/emoji|emoticon|\/equation(?:\?|\/)/i.test(['src','data-original','data-src'].map(name=>node.getAttribute(name)||'').join(' '))))return false;
      return true;
    });
  }

  function questionDetailLayout(header,state) {
    const root=header.querySelector('.QuestionRichText')||header.querySelector('.QuestionHeader-detail');
    const next=new Map(),mark=(node,name)=>{if(node){if(!next.has(name))next.set(name,new Set());next.get(name).add(node);}};
    const finish=()=>{
      for(const [name,nodes]of state.detailMarkers||[])for(const node of nodes)if(!next.get(name)?.has(node))node.classList.remove(name);
      for(const [name,nodes]of next)for(const node of nodes)if(!node.classList.contains(name))node.classList.add(name);
      state.detailMarkers=next;
    };
    if(!root||!/^\/question\/\d+(?:\/?|\/answer\/\d+\/?|\/answers(?:\/[^/]+)?\/?)$/.test(location.pathname)){state.detailObserver?.disconnect();if(state.detailComplete)state.detailComplete.hidden=true;if(state.detailFallback)state.detailFallback.hidden=true;finish();return;}
    const previewCovers=[...root.children].filter(node=>node.matches('.QuestionRichText--wrapImgae,.QuestionRichText--wrapImage')&&node.querySelector('img.QuestionRichText--image')&&!node.matches('[itemprop="text"],.RichText,.ztext'));
    for(const cover of previewCovers)mark(cover,'zd-question-detail-preview-cover');
    // Native video excerpts put a synthetic thumbnail before their text row.
    // It is not the question body and must not escape the one-line preview or
    // become a second image entry beside the full body's actual video.
    const outsidePreview=node=>!previewCovers.some(cover=>cover.contains(node));
    const body=root.querySelector('[itemprop="text"]')||[...root.querySelectorAll('.RichText,.ztext')].find(outsidePreview)||[...root.children].find(node=>!node.matches('button,.zd-question-detail-fallback')&&!previewCovers.includes(node));
    if(!body){mark(root,'zd-question-detail-empty');finish();return;}
    const line=body.parentElement===root?root:body.parentElement;
    const nativeMore=root.querySelector('.QuestionRichText-more:not(.zd-question-detail-fallback)')||[...root.querySelectorAll('button,[role="button"]')].find(node=>/^(?:显示全部|收起)$/.test(label(node))&&!node.matches('.zd-question-detail-fallback'));
    const nativeCollapse=[...header.querySelectorAll('.QuestionHeader-actions button,.QuestionHeader-actions [role="button"],.QuestionHeader-footer button')].find(node=>!root.contains(node)&&/^收起$/.test(label(node)));
    if(!state.detailBound) {
      state.detailBound=true;
      const readingTarget=event=>{
        if(!/^\/question\/\d+(?:\/?|\/answer\/\d+\/?|\/answers(?:\/[^/]+)?\/?)$/.test(location.pathname))return null;
        const target=event.target instanceof Element?event.target:event.target?.parentElement;
        const reading=target?.closest('.zd-question-detail,.QuestionRichText,.QuestionHeader-detail');
        return reading?.closest('.QuestionHeader')===header?{target,reading}:null;
      };
      const toggleTarget=target=>{
        const control=target?.closest('.QuestionRichText-more,.zd-question-detail-toggle,.QuestionHeader-actions button,.QuestionHeader-actions [role="button"],.QuestionHeader-footer button');
        return control&&header.contains(control)&&/^(?:显示全部|收起)$/.test(label(control))?control:null;
      };
      const nativeInteraction=target=>state.detailExpanded&&target.closest('.highlight-wrap,.has-comments,[data-annotation-id],[data-highlight-id],.RichText-Annotation,.ztext-annotation,math,.katex,.MathJax,mjx-container');
      const plainTarget=event=>{
        const context=readingTarget(event);if(!context)return false;
        const {target,reading}=context;
        const control=target.closest('a[href],button,input,textarea,select,label,[contenteditable="true"],[role="button"],.zd-image-placeholder,.zd-video-placeholder');
        const bodyRole=control?.matches('[role="button"]')&&(control.matches('.zd-question-detail-text,.zd-question-detail-complete')||control===reading.querySelector('[itemprop="text"]'));
        // A native role on the entire QuestionRichText is not an independent
        // control; neither is a role on its current text body / owned preview.
        return !(control&&control!==reading&&!bodyRole&&reading.contains(control))&&!nativeInteraction(target);
      };
      header.addEventListener('click',event=>{
        const target=event.target instanceof Element?event.target:event.target?.parentElement;
        const control=toggleTarget(target);
        if(control){if(!control.matches('.zd-question-detail-fallback')){state.detailExpanded=label(control)==='显示全部';queue(header);}return;}
        // The native parent onClick expands every target, including text and
        // image thumbnails. Stop only ordinary reading clicks; keep native
        // text selection/default behavior and document capture listeners.
        if(plainTarget(event))event.stopImmediatePropagation();
      },{capture:true,passive:true});
      header.addEventListener('click',event=>{
        const context=readingTarget(event);if(!context||toggleTarget(context.target)||nativeInteraction(context.target))return;
        if(context.target.closest('a[href],.zd-image-placeholder,.zd-video-placeholder'))event.stopPropagation();
      });
      header.addEventListener('keydown',event=>{
        if(!event.ctrlKey&&!event.metaKey&&!event.altKey&&['Enter',' '].includes(event.key)&&plainTarget(event))event.stopImmediatePropagation();
      },{capture:true,passive:true});
    }
    const route=location.pathname.match(/^\/question\/(\d+)/)?.[1];
    if(state.detailRoute!==route){state.detailRoute=route;state.detailExpanded=false;}
    mark(root,'zd-question-detail');mark(line,'zd-question-detail-line');mark(body,'zd-question-detail-text');
    for(let node=root.parentElement;node&&node!==header&&!node.contains(header.querySelector('.zd-question-title-row'));node=node.parentElement)mark(node,'zd-question-detail-path');
    const bodyText=text(body),embedded=embeddedQuestionDetail();
    let fullHTML=body.innerHTML,known=!nativeMore||!/^显示全部$/.test(label(nativeMore));
    let fullText=bodyText;
    if(!known&&embedded!==null) {
      const fragment=questionDetailFragment(embedded,true),plain=(fragment.textContent||'').replace(/\s+/g,' ').trim();
      const original=questionDetailFragment(embedded,false),nativePlain=(original.textContent||'').replace(/\s+/g,' ').trim();
      const media=questionDetailMedia(original);
      for(const node of media)node.remove();
      const prose=(original.textContent||'').replace(/\s+/g,' ').trim();
      const excerpt=bodyText.replace(/(?:\.{3}|…)\s*$/,'');
      const nativeMediaToken=/\[(?:视频|圖片|图片|動圖|动图|video|image|gif)(?:\s*[:：][^\]]*)?\]/i.test(excerpt);
      const excerptProse=excerpt.replace(/\[(?:视频|圖片|图片|動圖|动图|video|image|gif)(?:\s*[:：][^\]]*)?\]/gi,'').replace(/\s+/g,' ').trim();
      if(!bodyText||plain.startsWith(excerpt)||nativePlain.startsWith(excerpt)||media.length&&(nativeMediaToken||prose.startsWith(excerptProse))) {fullHTML=embedded;fullText=plain;known=true;}
    }
    if(state.detailMediaHTML!==fullHTML){state.detailMediaHTML=fullHTML;state.detailSourceMedia=questionDetailMedia(questionDetailFragment(fullHTML,false)).length>0;}
    const mediaPreview=known&&state.detailSourceMedia&&!questionDetailMedia(body).length&&!state.detailExpanded;
    // The native excerpt omits media and may use [视频:标题]/[图片] tokens.
    // Reuse only this question's already-embedded full markup for a read-only
    // folded flow. Its native source and More handler remain untouched.
    const measureHTML=mediaPreview&&state.detailComplete?.isConnected&&state.detailCompleteHTML===fullHTML&&state.detailComplete.querySelector('.zd-image-placeholder,.zd-video-placeholder')?state.detailComplete.innerHTML:fullHTML;
    // Only the current question's embedded detail is used to measure a native
    // 75-character excerpt. Missing full data keeps the native entry available.
    const width=Math.max(0,line.getBoundingClientRect().width);
    let lines=bodyText?2:0;
    if(width>0&&known) {
      let host=document.querySelector('.zd-card-measure-root');
      if(!host){host=document.createElement('div');host.className='zd-card-measure-root zd-reader-card';host.setAttribute('aria-hidden','true');host.inert=true;document.body.append(host);}
      if(!state.detailProbe?.isConnected){state.detailProbe=document.createElement('div');state.detailProbe.className='RichText zd-question-detail-probe';host.append(state.detailProbe);state.detailProbeHTML=null;state.detailMeasureKey=null;}
      const probe=state.detailProbe;
      if(state.detailProbeHTML!==measureHTML){probe.replaceChildren(questionDetailFragment(measureHTML,true));state.detailProbeHTML=measureHTML;}
      const style=getComputedStyle(body),key=measureHTML+'|'+width+'|'+style.font;
      if(state.detailMeasureKey===key)lines=state.detailMeasureLines;
      else {
        probe.style.setProperty('width',width+'px','important');probe.style.setProperty('font',style.font,'important');
        const centers=[],lineHeight=parseFloat(style.lineHeight)||22.4;
        const walker=document.createTreeWalker(probe,NodeFilter.SHOW_TEXT);
        while(walker.nextNode()&&centers.length<2) {
          if(!walker.currentNode.nodeValue.trim())continue;
          const range=document.createRange();range.selectNodeContents(walker.currentNode);
          for(const rect of range.getClientRects())if(rect.height&&!centers.some(y=>Math.abs(y-(rect.top+rect.bottom)/2)<lineHeight*.55))centers.push((rect.top+rect.bottom)/2);
        }
        lines=centers.length;state.detailMeasureKey=key;state.detailMeasureLines=lines;
      }
    }
    const empty=known?!fullText&&!lines:!bodyText&&!root.querySelector('img,video,audio');
    const long=!empty&&(!known||lines>1),expanded=long&&!!state.detailExpanded;
    mark(root,empty?'zd-question-detail-empty':expanded?'zd-question-detail-expanded':long?'zd-question-detail-collapsed':'zd-question-detail-short');
    const lineValue=known?String(lines):'unknown';if(root.dataset.zdQuestionLines!==lineValue)root.dataset.zdQuestionLines=lineValue;
    const shortened=known&&fullText.length>bodyText.length&&nativeMore&&/^显示全部$/.test(label(nativeMore));
    const complete=!empty&&(!long&&shortened||mediaPreview);
    if(complete) {
      if(!state.detailComplete){state.detailComplete=document.createElement('span');state.detailComplete.className='RichText zd-question-detail-complete';body.after(state.detailComplete);}
      if(state.detailComplete.parentElement!==line)body.after(state.detailComplete);
      if(state.detailCompleteHTML!==fullHTML){state.detailComplete.replaceChildren(questionDetailFragment(fullHTML,false));state.detailCompleteHTML=fullHTML;}
      if(state.detailComplete.hidden)state.detailComplete.hidden=false;
      mark(body,'zd-question-detail-original-hidden');
    }else if(state.detailComplete&&!state.detailComplete.hidden)state.detailComplete.hidden=true;
    if(nativeMore){mark(nativeMore,'zd-question-detail-toggle');if(!long||!expanded&&/^收起$/.test(label(nativeMore))||expanded&&/^显示全部$/.test(label(nativeMore)))mark(nativeMore,'zd-question-detail-control-hidden');}
    if(nativeCollapse) {
      mark(nativeCollapse,'zd-question-detail-toggle');
      if(!expanded)mark(nativeCollapse,'zd-question-detail-control-hidden');
      else {
        let branch=nativeCollapse;
        for(let parent=branch.parentElement;parent&&parent!==header&&!parent.contains(root)&&!parent.contains(header.querySelector('.zd-question-title-row'));parent=parent.parentElement) {
          mark(parent,'zd-question-detail-control-path');
          if(parent.matches('.QuestionHeader-actions'))mark(parent,'zd-question-detail-collapse-row');
          for(const sibling of parent.children)if(sibling!==branch)mark(sibling,'zd-question-detail-control-hidden');
          branch=parent;
        }
      }
    }
    const nativeUsable=expanded?(nativeMore&&/^收起$/.test(label(nativeMore))||nativeCollapse):(nativeMore&&/^显示全部$/.test(label(nativeMore)));
    if(long&&!nativeUsable) {
      if(!state.detailFallback){
        const button=document.createElement('button');button.type='button';button.className='QuestionRichText-more zd-question-detail-toggle zd-question-detail-fallback';
        button.addEventListener('click',event=>{event.stopPropagation();state.detailExpanded=!state.detailExpanded;queue(header);});line.append(button);state.detailFallback=button;
      }
      if(state.detailFallback.parentElement!==line)line.append(state.detailFallback);
      const value=expanded?'收起':'显示全部';if(state.detailFallback.textContent!==value)state.detailFallback.textContent=value;
      if(state.detailFallback.hidden)state.detailFallback.hidden=false;
      state.detailFallback.setAttribute('aria-expanded',String(expanded));
    }else if(state.detailFallback&&!state.detailFallback.hidden)state.detailFallback.hidden=true;
    // Native RichText and its anonymous min-height / paragraph wrappers share
    // one compact path; truly empty siblings cannot reserve a phantom row.
    const titleRow=header.querySelector('.zd-question-title-row');
    const visibleContent=shell=>{
      const visible=node=>{
        for(let element=node;element&&shell.contains(element);element=element.parentElement) {
          const style=getComputedStyle(element);
          if(element.hidden||style.visibility==='hidden'||style.display==='none'&&!element.classList.contains('zd-question-detail-empty-shell'))return false;
          if(element===shell)break;
        }
        return true;
      };
      const walker=document.createTreeWalker(shell,NodeFilter.SHOW_TEXT);
      while(walker.nextNode())if(walker.currentNode.nodeValue.trim()&&visible(walker.currentNode.parentElement))return true;
      return [shell,...shell.querySelectorAll('button,input,textarea,img,svg,video,math,.MathJax,.katex,[role="button"]')].some(node=>node.matches('button,input,textarea,img,svg,video,math,.MathJax,.katex,[role="button"]')&&visible(node));
    };
    for(const layer of [body,state.detailComplete].filter(node=>node&&!node.hidden)) {
      const blocks=[...layer.children].filter(visibleContent);
      mark(blocks[0],'zd-question-detail-first-block');mark(blocks.at(-1),'zd-question-detail-last-block');
    }
    for(let branch=root,parent=branch.parentElement;parent&&header.contains(parent);branch=parent,parent=parent.parentElement) {
      if(parent===header)break;
      for(const sibling of parent.children) {
        if(sibling===branch||sibling.contains(titleRow)||sibling.matches('.zd-question-detail-complete')||sibling.querySelector('.SearchBar,.QuestionHeader-title'))continue;
        if(!visibleContent(sibling))mark(sibling,'zd-question-detail-empty-shell');
      }
      if(parent.contains(titleRow))break;
    }
    if(state.detailLine!==line){
      state.detailObserver?.disconnect();
      state.detailObserver=new ResizeObserver(()=>{if(header.isConnected&&Math.abs(line.getBoundingClientRect().width-(state.detailWidth||0))>.5)queue(header);});
      state.detailObserver.observe(line);state.detailLine=line;
    }
    state.detailWidth=width;
    finish();
  }

  function questions() {
    // A viewport-wide path is not a reading column. Establish the same outer
    // capped shell even when Direct Answer pages omit .Question-main entirely.
    const questionRoots = new Set(document.querySelectorAll('.QuestionPage'));
    const onQuestionRoute = /^\/question\/\d+(?:\/|$)/.test(location.pathname);
    if (!questionRoots.size && (onQuestionRoute || document.querySelector('.QuestionHeader'))) {
      const root = document.querySelector('.QuestionHeader')?.closest('main, .App-main') || document.querySelector('main, .App-main');
      if (root) questionRoots.add(root);
    }
    for (const root of questionRoots) {
      root.classList.add('zd-question-page');
      for (let node = root; node && !node.matches('body'); node = node.parentElement) node.classList.add('zd-question-flow-path');
      const anchors = new Set(root.querySelectorAll('.Question-main, .Question-mainColumn, .AnswerCard, .AnswerItem, .ViewAll, .QuestionAnswers-more'));
      for (const node of root.querySelectorAll('a, button, div, span')) {
        if (node.closest(READING + ', ' + AUTH + ', .QuestionHeader, .Modal, [role="dialog"]')) continue;
        if (/^(?:查看全部\s*[\d,.万]*\s*(?:个|条)?\s*回答|更多回答)$/.test(text(node))) anchors.add(node.closest('.Card, .ViewAll, .QuestionAnswers-more') || node);
      }
      for (const anchor of anchors) {
        if (anchor.closest(READING + ', .QuestionHeader, .Modal, [role="dialog"]')) continue;
        let shell = anchor.closest('.Question-main');
        if (!shell || !root.contains(shell)) {
          shell = anchor;
          while (shell.parentElement && shell.parentElement !== root && root.contains(shell.parentElement) && !shell.parentElement.querySelector('.QuestionHeader')) shell = shell.parentElement;
        }
        if (shell === root || shell.querySelector('.QuestionHeader')) continue;
        shell.classList.add('zd-question-content-shell');
        for (let node = anchor; node && node !== shell; node = node.parentElement) node.classList.add('zd-wide-path');
        for (let node = shell.parentElement; node && root.contains(node); node = node.parentElement) {
          node.classList.add('zd-question-flow-path');
          if (node === root) break;
        }
        if (anchor.matches('.AnswerCard, .AnswerItem, .ViewAll, .QuestionAnswers-more, .Card')) anchor.classList.add('zd-question-width-item');
      }
    }
    for (const header of document.querySelectorAll('.QuestionHeader')) {
      header.classList.add('zd-question-header','zd-question-fixed');
      header.style.setProperty('position', 'fixed', 'important');
      header.style.setProperty('left', '0px', 'important');
      header.style.setProperty('right', '0px', 'important');
      header.style.setProperty('width', '100%', 'important');
      header.style.setProperty('max-width', 'none', 'important');
      header.style.setProperty('margin', '0px', 'important');
      const title = header.querySelector('.QuestionHeader-title');
      if (!title) continue;
      const detail = header.querySelector('.QuestionHeader-detail');
      const questionBody = detail?.querySelector('.RichText, .ztext') || detail;
      for (const link of header.querySelectorAll('a[href*="/people/"]')) {
        if (link.closest('.QuestionHeader-title, .zd-question-tools, .RichText, .ztext')) continue;
        if (questionBody && !(link.compareDocumentPosition(questionBody) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
        if (text(link)) link.classList.add('zd-question-author');
      }
      let state = questionStates.get(header);
      if (!state) {
        const spacer = document.createElement('div');
        spacer.className = 'zd-question-spacer';
        spacer.setAttribute('aria-hidden', 'true');
        header.before(spacer);
        state = {spacer};
        questionStates.set(header, state);
      }
      questionHeaders.add(header);
      if (state.spacer.parentElement !== header.parentElement || state.spacer.nextElementSibling !== header) header.before(state.spacer);
      for (let node = header.parentElement; node && !node.matches('body'); node = node.parentElement) {
        node.classList.add('zd-question-fixed-path');
        if ([...node.children].every(child => child === state.spacer || child === header || child.contains(header))) node.classList.add('zd-question-header-holder');
      }
      let row = title.closest('.zd-question-title-row');
      if (!row) {
        row = document.createElement('div');
        row.className = 'zd-question-title-row';
        title.before(row);
        row.append(title);
      }
      let tools = row.querySelector('.zd-question-tools');
      if (!tools) {
        tools = document.createElement('div');
        tools.className = 'zd-question-tools';
        row.append(tools);
      }
      const isQuestionCommentControl = node => {
        if (node.closest('.zd-question-tools, .QuestionHeader-detail, .RichText, .ztext')) return false;
        if (node.matches('[role="button"]') && node.querySelector('button, a[role="button"]')) return false;
        return /^(?:(?:添加|查看)?评论|\d+(?:\.\d+)?万?\s*(?:条)?\s*评论)(?:\s*\d+)?$/.test(label(node));
      };
      const findLiveCommentButton = () => {
        const scopes = [header];
        for (const footer of document.querySelectorAll('.QuestionHeader-footer')) {
          if (!header.contains(footer)) scopes.push(footer);
        }
        const found = [];
        for (const scope of scopes) {
          for (const node of scope.querySelectorAll('button, a[role="button"], [role="button"]')) {
            if (isQuestionCommentControl(node)) found.push(node);
          }
        }
        if (!found.length) return null;
        const inActions = found.filter(node => node.closest('.QuestionHeader-Comment, .QuestionHeader-actions, .QuestionHeader-footer'));
        const inExpanded = state.detailExpanded
          ? inActions.filter(node => node.closest('.QuestionHeader-footer, .QuestionHeader-actions')?.querySelector('.zd-question-detail-toggle'))
          : [];
        return (inExpanded.length ? inExpanded : inActions.length ? inActions : found).at(-1);
      };
      const controls = [...header.querySelectorAll('button, a[role="button"], [role="button"]')];
      const moreInTools = [];
      const moreFresh = [];
      for (const node of controls) {
        if (node.closest('.QuestionHeader-detail, .RichText, .ztext') || node.matches('.zd-question-comment-proxy')) continue;
        if (node.matches('[role="button"]') && node.querySelector('button, a[role="button"]')) continue;
        const value = label(node);
        if (/^(?:[+＋]\s*)?(?:关注问题|已关注|写回答|邀请回答|好问题|分享)(?:\s*\d+)?$/.test(value)) {
          hide(node);
          continue;
        }
        if (/^(?:(?:添加|查看)?评论|\d+(?:\.\d+)?万?\s*(?:条)?\s*评论)(?:\s*\d+)?$/.test(value)) {
          if (tools.contains(node)) node.remove();
          else hide(node);
          continue;
        }
        if (moreControl(node)) {
          let wrapper = node.closest('.Popover') || node;
          if (wrapper.contains(tools) || wrapper.closest('.QuestionHeader') !== header) wrapper = node;
          if (tools.contains(wrapper)) {
            if (!moreInTools.includes(wrapper)) moreInTools.push(wrapper);
          } else if (wrapper.dataset.zdIgnoredMore !== 'true') {
            if (!moreFresh.includes(wrapper)) moreFresh.push(wrapper);
          }
        }
      }
      if (moreFresh.length) {
        // React remounted QuestionHeader-actions (e.g. on expand/collapse):
        // drop stale moved wrappers and adopt the freshly mounted live one.
        for (const stale of moreInTools) stale.remove();
        const chosenMore = moreFresh.at(-1);
        for (const extra of moreFresh) {
          if (extra !== chosenMore) { extra.dataset.zdIgnoredMore = 'true'; hide(extra); }
        }
        chosenMore.classList.remove('zd-layout-hidden');
        for (const btn of chosenMore.querySelectorAll('button, [role="button"]')) btn.classList.remove('zd-layout-hidden');
        if (!tools.contains(chosenMore)) tools.append(chosenMore);
      } else if (moreInTools.length > 1) {
        for (const extra of moreInTools.slice(0, -1)) extra.remove();
      }
      const liveComment = findLiveCommentButton();
      if (liveComment) {
        let proxy = state.commentProxy;
        if (!proxy?.isConnected || !tools.contains(proxy)) {
          proxy = tools.querySelector('.zd-question-comment-proxy') || document.createElement('button');
          proxy.type = 'button';
          proxy.className = 'Button Button--plain zd-question-comment-proxy';
          proxy.dataset.zdOwned = 'true';
          if (!proxy.dataset.zdBound) {
            proxy.dataset.zdBound = 'true';
            proxy.addEventListener('click', event => {
              event.preventDefault();
              event.stopPropagation();
              const target = findLiveCommentButton();
              if (target?.isConnected) target.click();
            });
          }
          state.commentProxy = proxy;
        }
        const commentLabel = text(liveComment) || label(liveComment) || '添加评论';
        const nativeIcon = liveComment.querySelector('svg');
        const iconSig = nativeIcon ? nativeIcon.outerHTML : 'default';
        if (proxy.dataset.zdIconSig !== iconSig || proxy.dataset.zdCommentLabel !== commentLabel) {
          proxy.dataset.zdIconSig = iconSig;
          proxy.dataset.zdCommentLabel = commentLabel;
          let iconEl;
          if (nativeIcon) {
            iconEl = nativeIcon.cloneNode(true);
            iconEl.setAttribute('aria-hidden', 'true');
          } else {
            iconEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            iconEl.setAttribute('viewBox', '0 0 24 24');
            iconEl.setAttribute('width', '14');
            iconEl.setAttribute('height', '14');
            iconEl.setAttribute('fill', 'currentColor');
            iconEl.setAttribute('aria-hidden', 'true');
            const p = document.createElementNS(iconEl.namespaceURI, 'path');
            p.setAttribute('d', 'M12 2.75a9.25 9.25 0 1 0 4.737 17.197l2.643.817a1 1 0 0 0 1.25-1.25l-.8-2.588A9.25 9.25 0 0 0 12 2.75Z');
            iconEl.append(p);
          }
          const span = document.createElement('span');
          span.textContent = commentLabel;
          proxy.replaceChildren(iconEl, span);
          proxy.setAttribute('aria-label', commentLabel);
        }
        if (tools.firstElementChild !== proxy) tools.prepend(proxy);
      } else if (state.commentProxy?.isConnected) {
        state.commentProxy.remove();
      }
      for (const old of header.querySelectorAll('.zd-question-tools')) {
        if (old === tools) continue;
        for (const child of [...old.children]) if (!child.contains(tools)) tools.append(child);
        old.remove();
      }
      for (const old of header.querySelectorAll('.zd-question-title-row')) {
        if (old !== row && !old.querySelector('.QuestionHeader-title, button, [role="button"]')) old.remove();
      }
      questionDetailLayout(header,state);
      observeHeader(header);
    }
    for (const header of questionHeaders) {
      if (header.isConnected) continue;
      questionStates.get(header)?.detailObserver?.disconnect();
      questionStates.get(header)?.detailProbe?.remove();
      questionStates.get(header)?.spacer.remove();
      questionHeaders.delete(header);
    }
    for (const column of document.querySelectorAll('.Question-mainColumn')) {
      const boundary = column.closest('.Question-main') || column.closest('.QuestionPage, main, .App-main');
      for (let node = column; node && node !== boundary; node = node.parentElement) node.classList.add('zd-wide-path');
      for (const item of column.querySelectorAll('.AnswerItem, .ArticleItem, .AnswerCard')) {
        for (let node = item.parentElement; node && node !== column; node = node.parentElement) node.classList.add('zd-wide-path');
      }
    }
    if (questionHeaders.size) for (const footer of document.querySelectorAll('.QuestionHeader-footer')) if (!footer.closest('.QuestionHeader')) hide(footer);
  }

  function setVariable(name, value) {
    const rounded = `${Math.round(value)}px`;
    if (document.documentElement.style.getPropertyValue(name) !== rounded) document.documentElement.style.setProperty(name, rounded);
  }

  function measureHeaders() {
    const app = document.querySelector('.AppHeader, .ColumnPageHeader');
    const appRect = app?.getBoundingClientRect();
    const top = appRect ? Math.max(0, appRect.bottom) : 0;
    setVariable('--zd-header-height', appRect?.height || 48);
    let questionHeight = 0;
    for (const question of document.querySelectorAll('.zd-question-header')) {
      question.style.setProperty('top', `${Math.round(top)}px`, 'important');
      const height = Math.ceil(question.getBoundingClientRect().height);
      questionHeight = Math.max(questionHeight, height);
      const state = questionStates.get(question);
      if (state && state.spacer.style.height !== `${height}px`) state.spacer.style.height = `${height}px`;
    }
    setVariable('--zd-question-height', questionHeight);
    measureSearchDropdowns();
  }
  const sizes = new ResizeObserver(measureHeaders);
  function observeHeader(node) {
    if (!observedHeaders.has(node)) {
      observedHeaders.add(node);
      sizes.observe(node);
    }
  }

  const HOT_SEARCH_HEADING = /^(?:知乎热搜|大家都在搜|猜你想搜|猜你爱搜|搜索发现|搜索建议|推荐搜索|热门搜索|今日热搜|实时热搜|热点搜索|热搜推荐|热搜|热搜榜|知乎热榜|正在热搜)$/;
  const HISTORY_HEADING = /^(?:搜索历史|历史搜索|历史记录|最近搜索)$/;
  const HOT_HEADER_AUX = /^(?:换一换|换一批|刷新|展开|收起|更多|查看全部|查看热榜|全部热搜|[↻⟳])?$/;
  const isHeadingLeaf = node => [...node.children].every(child => child.matches('svg, img, i, .Zi'));
  function hasSearchSectionHeading(root) {
    if (!root || root.closest?.(READING + ', ' + AUTH + ', .zd-user-popover, .zd-comment-user-popover')) return false;
    for (const node of root.querySelectorAll('h2, h3, h4, span, div')) {
      if (!isHeadingLeaf(node)) continue;
      const value = text(node);
      if (value.length <= 12 && (HOT_SEARCH_HEADING.test(value) || HISTORY_HEADING.test(value))) return true;
    }
    return false;
  }
  function hasHotSearchMarker(root) {
    if (!root) return false;
    if (root.matches?.('.zd-search-hot-section, ' + SEARCH_REMOVE) || root.querySelector('.zd-search-hot-section, ' + SEARCH_REMOVE)) return true;
    for (const node of root.querySelectorAll('h2, h3, h4, span, div')) {
      if (isHeadingLeaf(node) && HOT_SEARCH_HEADING.test(text(node))) return true;
    }
    return false;
  }
  function hasHistoryMarker(root) {
    if (!root) return false;
    if (root.matches?.(HISTORY) || root.querySelector(HISTORY)) return true;
    for (const node of root.querySelectorAll('h2, h3, h4, span, div')) {
      if (isHeadingLeaf(node) && HISTORY_HEADING.test(text(node))) return true;
    }
    return false;
  }

  function markHistory(menu, input) {
    for (const node of menu.querySelectorAll('.zd-search-history')) if (!node.matches(HISTORY)) node.classList.remove('zd-search-history');
    for (const node of find(menu, '.zd-history-row')) node.classList.remove('zd-history-row');
    for (const node of menu.querySelectorAll('.zd-history-heading,.zd-history-label,.zd-history-label-self,.zd-history-delete,.zd-history-delete-slot,.zd-history-row-path')) {
      node.classList.remove('zd-history-heading','zd-history-label','zd-history-label-self','zd-history-delete','zd-history-delete-slot','zd-history-row-path');
    }
    const historyRow = row => {
      const value = text(row);
      if (!value || value.length > 120 || /^(?:搜索历史|历史搜索|历史记录|最近搜索|清空|清除|删除|清空历史|删除历史|[×✕✖])$/.test(value) || HOT_SEARCH_HEADING.test(value)) return false;
      return !/^(?:删除|移除|清空|清除)(?:此条|该条|这条|全部|历史|记录|搜索记录|历史记录|搜索历史)?$/.test(label(row));
    };
    const deletion = node => {
      if(node.matches('button,[role="button"]') && node.closest('.SearchBar-historyDelete'))return true;
      const value = label(node);
      if (/^(?:删除|移除)(?:此条|该条|这条|记录|历史记录|搜索记录)?$/.test(value) || /^[×✕✖]$/.test(value)) return true;
      return !text(node) && [...node.querySelectorAll('svg,use')].some(icon => /Close|Dismiss|Remove/i.test(['class','href','xlink:href','data-icon'].map(name => icon.getAttribute(name) || '').join(' ')));
    };
    const keyword = row => {
      const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
      const parts = [];
      while (walker.nextNode()) {
        const parent = walker.currentNode.parentElement;
        const control = parent.closest('button,[role="button"]');
        if (parent.closest('svg') || control && deletion(control)) continue;
        parts.push(walker.currentNode.textContent);
      }
      return parts.join(' ').replace(/[\u200b-\u200d\ufeff]/g,'').replace(/\s+/g,' ').trim();
    };
    function retain(group) {
      if (!group || group.closest('.zd-search-hot-section, ' + SEARCH_REMOVE)) return;
      group.classList.add('zd-search-history');
      for (const descendant of group.querySelectorAll('.zd-search-suggestion')) {
        if (!descendant.matches(SEARCH_REMOVE) && !descendant.closest('.zd-search-hot-section, ' + SEARCH_REMOVE)) descendant.classList.remove('zd-search-suggestion');
      }
      for (let node = group; node; node = node.parentElement) {
        if (!node.matches(SEARCH_REMOVE) && !node.classList.contains('zd-search-hot-section')) node.classList.remove('zd-search-suggestion', 'zd-hidden', 'zd-layout-hidden');
        if (node === menu) break;
        if (node !== group) node.classList.add('zd-search-frame');
      }
      const rows = find(group, 'li, [role="option"], .SearchBar-historyItem, [data-history-item], a, button, [role="button"]')
        .filter(row => !row.closest('.zd-search-hot-section, ' + SEARCH_REMOVE));
      const semantic = rows.filter(row => row.matches('li, [role="option"], .SearchBar-historyItem, [data-history-item]') && historyRow(row));
      for (const row of rows) {
        if (!historyRow(row) || row.parentElement.closest('.zd-history-row')) continue;
        if (semantic.some(outer => outer !== row && outer.contains(row))) continue;
        row.classList.add('zd-history-row');
      }
    }
    for (const group of menu.querySelectorAll(HISTORY)) retain(group);
    if (menu.matches(HISTORY)) retain(menu);
    for (const heading of menu.querySelectorAll('h2, h3, h4, span, div')) {
      if (!isHeadingLeaf(heading) || heading.closest('.zd-search-hot-section, ' + SEARCH_REMOVE) || !HISTORY_HEADING.test(text(heading))) continue;
      heading.classList.add('zd-history-heading');
      let group = heading.closest('.AutoComplete-group, .SearchBar-historyGroup, section');
      if (!group || group === menu || hasHotSearchMarker(group)) {
        let headerRow = heading;
        while (headerRow.parentElement && headerRow.parentElement !== menu) {
          const parent = headerRow.parentElement;
          if (hasHotSearchMarker(parent)) break;
          const rest = text(parent).replace(text(heading), '').trim();
          if (rest && !/^(?:清空|清除|删除|清空历史|全部删除|清空搜索历史|删除全部)?$/.test(rest)) break;
          headerRow = parent;
        }
        group = headerRow.parentElement;
        if (group && group !== menu && !hasHotSearchMarker(group)) {
          retain(group);
          const sibling = group.nextElementSibling;
          if (sibling?.matches('ul, ol, .SearchBar-historyList') && !hasHotSearchMarker(sibling)) retain(sibling);
        } else {
          // Flat layout where history and hot-search are siblings in the same parent.
          retain(headerRow);
          for (let sib = headerRow.nextElementSibling; sib; sib = sib.nextElementSibling) {
            if (hasHotSearchMarker(sib)) break;
            retain(sib);
          }
        }
      } else if (group && group !== menu) {
        retain(group);
        const sibling = group.nextElementSibling;
        if (sibling?.matches('ul, ol, .SearchBar-historyList') && !hasHotSearchMarker(sibling)) retain(sibling);
      }
    }
    for (const icon of menu.querySelectorAll('svg[class*="History"], svg[class*="Clock"], use[href*="History"], [data-icon*="history" i]')) {
      if (icon.closest('.zd-search-hot-section, ' + SEARCH_REMOVE)) continue;
      const row = icon.closest('li, [role="option"], a, button') || icon.parentElement;
      if (row && row !== menu && text(row).length > 0 && text(row).length <= 120) retain(row);
    }
    // Current portals use plain div/span rows with a hover-mounted delete
    // button. Identify the native row, keeping both original event targets.
    const hasHeading = !!menu.querySelector('.zd-history-heading');
    for (const control of menu.querySelectorAll('button,[role="button"]')) {
      if (!deletion(control) || control.closest('.zd-search-hot-section, ' + SEARCH_REMOVE)) continue;
      if (!hasHeading && input.value.trim() && !control.closest(HISTORY)) continue;
      for (let row = control.parentElement, depth = 0; row && row !== menu && depth < 4; row = row.parentElement, depth++) {
        const value = keyword(row);
        if (row.querySelector('input,h1,h2,h3,h4,.zd-history-heading') || !value || value.length > 180 || /^(?:搜索历史|历史搜索|历史记录|最近搜索|清空|删除)$/.test(value) || HOT_SEARCH_HEADING.test(value)) continue;
        const deletes = [...row.querySelectorAll('button,[role="button"]')].filter(deletion);
        if (deletes.length !== 1) break;
        retain(row); row.classList.add('zd-history-row'); break;
      }
    }
    if (hasHeading || menu.matches(HISTORY) || menu.querySelector(HISTORY)) {
      for (const node of menu.querySelectorAll('span,div')) {
        if (node.children.length || node.closest('.zd-history-row,.zd-history-heading,.zd-search-hot-section,' + SEARCH_REMOVE) || !historyRow(node) || node.closest('button,[role="button"],a,svg')) continue;
        if (input.value.trim() && !node.closest(HISTORY + ',.zd-search-history')) continue;
        let row = node.matches('div') ? node : node.parentElement;
        if (!row || row === menu || row.closest('.zd-search-hot-section, ' + SEARCH_REMOVE) || row.querySelector('.zd-history-heading') || keyword(row).length > 180 || keyword(row) !== text(node)) continue;
        retain(row); row.classList.add('zd-history-row');
      }
    }
    // On an empty, focused search input the site's unlabelled native keyword
    // rows are history. Typed predictions still require an explicit history
    // marker or clock icon; hot sections are excluded before this fallback.
    if (!input.value.trim()) {
      for (const row of menu.querySelectorAll('[role="option"], a[href*="/search"], button, li')) {
        if (row.closest('.zd-search-hot-section, ' + SEARCH_REMOVE)) continue;
        const value = text(row);
        if (!historyRow(row) || HOT_SEARCH_HEADING.test(value)) continue;
        retain(row);
      }
    }
    const rows = find(menu,'.zd-history-row');
    for (const row of rows) {
      if (row.parentElement.closest('.zd-history-row') || row.closest('.zd-search-hot-section, ' + SEARCH_REMOVE)) { row.classList.remove('zd-history-row'); continue; }
      row.classList.remove('zd-search-frame');
      const deletes = [...row.querySelectorAll('button,[role="button"]')].filter(deletion);
      const deleteSlots = [];
      for (const control of deletes) {
        control.classList.add('zd-history-delete');
        let slot = control;
        for (let parent = slot.parentElement; parent && parent !== row && !keyword(parent); parent = parent.parentElement) slot = parent;
        slot.classList.add('zd-history-delete-slot'); deleteSlots.push(slot);
      }
      const selectable = [...row.querySelectorAll('a,button,[role="button"],span,div')].filter(node => !node.closest('.zd-history-delete-slot') && keyword(node) && !node.querySelector('a,button,[role="button"],span,div'));
      const labelNode = row.querySelector('.SearchBar-historyItemContent') || selectable.sort((a,b) => keyword(b).length - keyword(a).length)[0];
      if (!labelNode || row.matches('a,button,[role="button"]')) row.classList.add('zd-history-label-self');
      else {
        row.classList.remove('zd-history-label-self');
        labelNode.classList.add('zd-history-label');
        for (const leaf of [labelNode,...deleteSlots]) {
          for (let parent = leaf.parentElement; parent && parent !== row; parent = parent.parentElement) parent.classList.add('zd-history-row-path');
        }
      }
    }
    for(const node of menu.querySelectorAll('.zd-history-row-path'))node.classList.remove('zd-search-frame');
  }

  function clearSearchPlaceholders(root) {
    for (const input of find(root, HEADER_SEARCH_INPUT)) {
      if (!input.closest(AUTH) && input.hasAttribute('placeholder')) input.removeAttribute('placeholder');
    }
  }

  function headerSearchLayout(input) {
    const search=input.closest('.SearchBar, [role="search"], .zd-search-root');
    const header=search?.closest('.AppHeader, .ColumnPageHeader, header[role="banner"]');
    if(!header)return;
    const mark=(node,name)=>{if(!node.classList.contains(name))node.classList.add(name);};
    mark(header,'zd-header-search-locked');
    mark(search,'zd-search-root');
    for(let node=input;node && node!==search;node=node.parentElement)mark(node,'zd-header-search-control-path');
    for(let branch=search;branch && branch!==header;branch=branch.parentElement) {
      for(const name of ['zd-hidden','zd-layout-hidden','zd-header-title-slot'])if(branch.classList.contains(name))branch.classList.remove(name);
      if(branch!==search) {
        mark(branch,'zd-header-path');
        mark(branch,'zd-header-search-path');
      }
      for(const sibling of branch.parentElement.children) {
        if(sibling===branch || sibling.contains(input) || sibling.querySelector('.SearchBar input,[role="search"] input'))continue;
        // The native question-title slot shares a carousel parent with the
        // original search slot. It is unrelated to our separate QuestionHeader.
        if(!sibling.matches('.QuestionHeader-title') && !sibling.querySelector('.QuestionHeader-title'))continue;
        mark(branch,'zd-header-search-slot');
        mark(sibling,'zd-header-title-slot');
        if(!sibling.classList.contains('zd-layout-hidden'))hide(sibling);
      }
    }
  }

  function headerSearchMutation(record) {
    if(!['class','style'].includes(record.attributeName))return false;
    const node=record.target,header=node.closest('.AppHeader,.ColumnPageHeader,header[role="banner"]');
    if(!header)return false;
    const input=header.querySelector('.SearchBar input:not([type="hidden"]),[role="search"] input:not([type="hidden"])');
    if(!input || (!node.contains(input) && !node.matches('.QuestionHeader-title') && !node.querySelector('.QuestionHeader-title')))return false;
    // React can replace the complete class string of the carousel while
    // scrolling. Reconcile only this small header tree, not every page card.
    headerSearchLayout(input);
    headerSearchEntries(input);
    return true;
  }

  function headerSearchEntries(input) {
    const search = input.closest('.SearchBar, [role="search"], .zd-search-root');
    if (!search?.closest('.AppHeader, .ColumnPageHeader, header[role="banner"]')) return;
    const home = /^\/(?:follow|hot)?\/?$/.test(location.pathname);
    let homeLink = search.querySelector(':scope > .zd-header-home');
    if (!homeLink && !home) {
      homeLink = document.createElement('a');
      homeLink.className = 'zd-header-home';
      homeLink.href = 'https://www.zhihu.com/';
      homeLink.setAttribute('aria-label','返回首页');
      homeLink.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 10.5 12 3.6l8.5 6.9M5.6 9.2v11h12.8v-11M9.5 20.2v-7h5v7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      search.prepend(homeLink);
    }
    if (homeLink && homeLink.classList.contains('zd-layout-hidden')!==home) homeLink.classList.toggle('zd-layout-hidden', home);
    if(search.classList.contains('zd-search-with-home')===home)search.classList.toggle('zd-search-with-home', !home);
    const nativeBranch = input.closest('form') || input.closest('.Input-wrapper') || input.parentElement;
    for (let node = nativeBranch; node && node !== search; node = node.parentElement) if(!node.classList.contains('zd-search-form-path'))node.classList.add('zd-search-form-path');
    const excluded = HISTORY + ', ' + SEARCH_PANELS + ', .Popover-content, .zd-search-panel, [role="listbox"], [role="option"]';
    for (const node of search.querySelectorAll('button, a, [role="button"], svg, span')) {
      if (node.closest(excluded + ', .zd-header-home') || node.contains(input)) continue;
      const identity = ['aria-label', 'title', 'data-tooltip', 'data-tooltip-content', 'data-icon', 'href', 'class'].map(name => node.getAttribute(name) || '').join(' ');
      const value = label(node);
      const zhida = /^(?:知乎\s*)?直答$/.test(value) || /(?:zhida\.zhihu\.com|SearchBar[^\s]*(?:zhida|ai)|(?:^|[\s_-])zhida(?:[\s_-]|$))/i.test(identity);
      const creator = /^(?:新建|新增|创作|提问|写回答|发布想法|发布内容|添加创作|创建内容|[+＋])$/.test(value);
      let circlePlus = /(?:PlusCircle|CirclePlus|AddCircle|CircleAdd|PlusInCircle|Zi--Plus|Icon--Plus)/i.test(identity);
      if (node.matches('svg') && node.querySelector('circle')) {
        const lines = [...node.querySelectorAll('line')];
        circlePlus ||= lines.some(line => line.getAttribute('x1') === line.getAttribute('x2') && line.getAttribute('y1') !== line.getAttribute('y2')) && lines.some(line => line.getAttribute('y1') === line.getAttribute('y2') && line.getAttribute('x1') !== line.getAttribute('x2'));
      }
      if (!zhida && !creator && !circlePlus) continue;
      let branch = node.closest('button, a, [role="button"]') || node;
      if (branch.closest(excluded) || branch.contains(input)) continue;
      for (let parent = branch.parentElement, depth = 0; parent && parent !== search && depth < 4; parent = parent.parentElement, depth++) {
        if (parent.querySelector('input, ' + HISTORY + ', [role="listbox"], [role="option"]') || parent.matches('form') || parent.querySelector('button[type="submit"], .SearchBar-searchButton')) break;
        if (parent.children.length !== 1 && text(parent) !== text(branch)) break;
        branch = parent;
      }
      branch.classList.add('zd-search-entry'); hide(branch);
    }
  }

  function measureSearchDropdowns() {
    for (const [menu, frame] of searchDropdowns) {
      if (!menu.isConnected || !frame.isConnected) { searchDropdowns.delete(menu); continue; }
      const rect = frame.getBoundingClientRect();
      if (!rect.width || !rect.height) continue;
      for (const [name, number] of [['left', rect.left], ['width', rect.width], ['top', rect.bottom + 4]]) {
        const value = `${Math.round(number * 100) / 100}px`;
        if (menu.style.getPropertyValue(`--zd-search-dropdown-${name}`) !== value) menu.style.setProperty(`--zd-search-dropdown-${name}`, value);
      }
    }
  }

  function currentSearchInput() {
    const inputs = [...document.querySelectorAll(HEADER_SEARCH_INPUT)];
    const visible = input => {
      const rect = input.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && getComputedStyle(input).visibility !== 'hidden';
    };
    return inputs.find(input => input === document.activeElement && visible(input)) || inputs.find(visible) || inputs[0];
  }

  function searchStateMutation(record) {
    if (!['class','style','aria-expanded'].includes(record.attributeName)) return;
    const node = record.target, search = node.closest('.SearchBar,.zd-search-root');
    if (!search?.closest('.AppHeader,.ColumnPageHeader,header[role="banner"]')) return;
    const input = search.querySelector('input:not([type="hidden"])');
    if (!input || !node.contains(input)) return;
    if (record.attributeName === 'class') {
      const native = value => String(value || '').split(/\s+/).filter(name => name && !name.startsWith('zd-')).sort().join(' ');
      if (native(record.oldValue) === native(node.getAttribute('class'))) return;
    }
    if (record.attributeName === 'style') {
      const native = value => String(value || '').replace(/--zd-search-dropdown-[\w-]+\s*:[^;]*(?:;|$)/g,'').replace(/\s+/g,' ').trim();
      if (native(record.oldValue) === native(node.getAttribute('style'))) return;
    }
    // Native Popover ancestors also own open/closed state. Reconcile their
    // menus without changing the independent question-header scroll lock.
    queue(search);
  }

  function searches(root) {
    clearSearchPlaceholders(root);
    const input = currentSearchInput();
    if (!input) return;
    headerSearchLayout(input);
    headerSearchEntries(input);
    input.setAttribute('autocomplete', 'off');
    const frame = input.closest('.Input-wrapper') || input.closest('.SearchBar-input:not(input), .SearchBar-inputWrapper') || input.parentElement;
    const menus = new Set(find(root, SEARCH_PANELS));
    const controlledRoots = new Set();
    for (const id of [input.getAttribute('aria-controls'), input.getAttribute('aria-owns')].filter(Boolean)) {
      for (const part of id.split(/\s+/)) {
        const controlled = document.getElementById(part);
        if (controlled) { menus.add(controlled); controlledRoots.add(controlled); }
      }
    }
    const focused = document.activeElement === input;
    for (const node of find(root, '.Popover-content, [role="listbox"], .zd-search-panel')) {
      if (node.matches('.zd-search-panel') || node.closest('.SearchBar, .zd-search-root') || node.querySelector(`${HISTORY}, ${SEARCH_REMOVE}`) || (focused && node.matches('[role="listbox"]')) || hasSearchSectionHeading(node)) menus.add(node);
    }
    const outerPanel = candidate => {
      let panel = candidate;
      for (let parent = candidate.parentElement; parent && !parent.matches('body,html,.SearchBar,.zd-search-root,[role="search"],.AppHeader,.ColumnPageHeader,header'); parent = parent.parentElement) {
        if (parent.matches('.SearchBar-menu,.AutoComplete-menu,.SearchBar-popover,.Popover-content')) panel = parent;
      }
      return panel;
    };
    const candidates = [...new Set([...menus].map(outerPanel))];
    const panels = candidates.filter(panel => !candidates.some(other => other !== panel && other.contains(panel)));
    for (const menu of panels) {
      menu.classList.add('zd-search-panel');
      menu.classList.add('zd-search-dropdown');
      menu.classList.remove('zd-search-frame');
      searchDropdowns.set(menu, frame);
      observeHeader(frame);
      for (const nested of menu.querySelectorAll('.zd-search-panel,.zd-search-dropdown')) {
        nested.classList.remove('zd-search-panel','zd-search-dropdown','zd-search-panel-open','zd-search-panel-empty');
        nested.classList.add('zd-search-frame'); searchDropdowns.delete(nested);
      }
      menu.classList.remove('zd-search-suggestion');
      for (const node of menu.querySelectorAll('.zd-search-suggestion, .zd-search-hot-section, .zd-search-frame')) node.classList.remove('zd-search-suggestion', 'zd-search-hot-section', 'zd-search-frame');
      for (const node of menu.querySelectorAll(SEARCH_REMOVE)) node.classList.add('zd-search-suggestion', 'zd-search-hot-section');
      for (const heading of menu.querySelectorAll('h2, h3, h4, span, div')) {
        if (!isHeadingLeaf(heading) || !HOT_SEARCH_HEADING.test(text(heading))) continue;
        let group = heading.closest('section, [role="group"], .AutoComplete-group');
        if (group && group !== menu && !hasHistoryMarker(group)) {
          group.classList.add('zd-search-hot-section', 'zd-search-suggestion');
          continue;
        }
        // Walk up through a header row (e.g. "知乎热搜" + icon / "换一换" button).
        let headerRow = heading;
        while (headerRow.parentElement && headerRow.parentElement !== menu) {
          const parent = headerRow.parentElement;
          if (hasHistoryMarker(parent)) break;
          const rest = text(parent).replace(text(heading), '').trim();
          if (rest && !HOT_HEADER_AUX.test(rest)) break;
          headerRow = parent;
        }
        const section = headerRow.parentElement;
        if (section && section !== menu && !hasHistoryMarker(section)) {
          section.classList.add('zd-search-hot-section', 'zd-search-suggestion');
        } else {
          // Flat layout where hot-search heading and items share a parent with history.
          headerRow.classList.add('zd-search-hot-section', 'zd-search-suggestion');
          for (let sib = headerRow.nextElementSibling; sib; sib = sib.nextElementSibling) {
            if (hasHistoryMarker(sib)) break;
            sib.classList.add('zd-search-hot-section', 'zd-search-suggestion');
          }
        }
      }
      markHistory(menu, input);
      // Search histories stay usable. All other menu branches are predictions,
      // recommendation topics or hot-search sections, including portal menus.
      function prune(node) {
        if (node.classList.contains('zd-search-hot-section')) return;
        if (node.classList.contains('zd-search-history') || node.matches(HISTORY)) return;
        if (node.querySelector('.zd-search-history')) {
          for (const child of node.children) prune(child);
        } else node.classList.add('zd-search-suggestion');
      }
      if (!menu.matches(HISTORY)) for (const child of menu.children) prune(child);
      for (const option of menu.querySelectorAll('[role="option"]')) {
        if (!option.closest('.zd-search-hot-section, ' + SEARCH_REMOVE) && option.closest('.zd-search-history, ' + HISTORY)) {
          option.classList.remove('zd-search-suggestion');
          if (!option.parentElement.closest('.zd-history-row')) option.classList.add('zd-history-row');
        } else option.classList.add('zd-search-suggestion');
      }
      const historyRows = find(menu, '.zd-history-row').filter(row => !row.closest('.zd-search-hot-section, .zd-search-suggestion') && !row.hidden && row.getAttribute('aria-hidden') !== 'true');
      for (const row of historyRows) row.classList.remove('zd-search-frame');
      for (const leaf of [...historyRows,...menu.querySelectorAll('.zd-history-heading')]) {
        for (let node = leaf.parentElement; node && node !== menu; node = node.parentElement) if (!node.classList.contains('zd-history-row')) node.classList.add('zd-search-frame');
      }
      // Read the native open/closed state without our flow classes masking it.
      // Then give the one outer surface a real box; internal rows stay in flow.
      menu.classList.remove('zd-search-panel','zd-search-panel-open','zd-search-panel-empty');
      const visibilityRoots = [...controlledRoots].filter(node => node === menu || menu.contains(node));
      const visible = input.getAttribute('aria-expanded') !== 'false' && (visibilityRoots.length ? visibilityRoots : [menu]).some(source => {
        const path = [];
        for (let node = source; node; node = node.parentElement) { path.push(node); if (node === menu) break; }
        const frames = path.filter(node => node.classList.contains('zd-search-frame'));
        for (const node of frames) node.classList.remove('zd-search-frame');
        const open = path.every(node => !node.hidden && node.getAttribute('aria-hidden') !== 'true' && node.style.display !== 'none' && getComputedStyle(node).display !== 'none' && getComputedStyle(node).visibility !== 'hidden');
        for (const node of frames) node.classList.add('zd-search-frame');
        return open;
      });
      menu.classList.add('zd-search-panel');
      menu.classList.toggle('zd-search-panel-open', visible);
      menu.classList.toggle('zd-search-panel-empty', historyRows.length === 0);
    }
    measureSearchDropdowns();
  }

  function annotationToolbars(root) {
    // Native underline/comment hosts own their text and React events. Only an
    // independent action overlay may receive toolbar classes; never its source.
    const sourceSelector = READING + ', ' + AUTH + ', ' + ANNOTATION_SOURCE;
    const containsSource = node => node.closest(sourceSelector) || node.querySelector(sourceSelector);
    const safeToolbar = node => !containsSource(node) && node.querySelector('svg') && node.querySelector('button, a, [role="button"], svg');
    const positioning = annotationToolbars.positioning ||= (() => {
      const states = new Map();
      let frame = 0;
      let selectionVersion = 0;
      let lastInteraction = null;
      let hadOpenShell = false;
      let openedVersion = 0;
      let interactionVersion = 0;
      const managedSources = new Set();
      const checkingEpochs = new WeakMap();
      let checkingEpoch = 0;
      const setClass = (node, name, enabled) => { if (node.classList.contains(name) !== enabled) node.classList.toggle(name, enabled); };
      const setVariable = (node, name, value) => {
        const next = `${Math.round(value * 1000) / 1000}px`;
        if (node.style.getPropertyValue(name) !== next) node.style.setProperty(name, next);
      };
      const reader = node => {
        const element = node instanceof Element ? node : node?.parentElement;
        return element && !element.closest(AUTH + ', .zd-annotation-shell, [contenteditable="true"], .Editable') && element.closest(READING);
      };
      const nativeSource=node=>(node instanceof Element?node:node?.parentElement)?.closest('.highlight-wrap,.has-comments,[data-highlight-id],[data-annotation-id],.RichText-Annotation,.ztext-annotation,.zd-summary-annotation');
      const foldedNativeSource = node => {
        const source=nativeSource(node);
        const card=source?.closest('.zd-reader-card.zd-collapsed');
        const body=source?.closest('.zd-card-body,.zd-card-summary,.zd-reading-fallback');
        return !!(card&&body?.closest('.zd-reader-card')===card&&!source.closest(COMMENT_ROOT+', .zd-card-measure-root'));
      };
      const nativeOpen = shell => {
        for (let node = shell; node && !node.matches('body'); node = node.parentElement) {
          const style = getComputedStyle(node);
          if (node.hidden || node.getAttribute('aria-hidden') === 'true' || style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return false;
        }
        return true;
      };
      const HIGHLIGHT_ID_ATTRS = ['data-highlight-id', 'data-annotation-id', 'data-id', 'data-segment-id'];
      const highlightId = node => {
        for (const attr of HIGHLIGHT_ID_ATTRS) {
          const val = node?.getAttribute?.(attr);
          if (val) return attr + '=' + val;
        }
        return '';
      };
      const visibleGap = (a, b) => {
        try {
          const range = document.createRange();
          if (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) {
            range.setStartAfter(a);
            range.setEndBefore(b);
          } else {
            range.setStartAfter(b);
            range.setEndBefore(a);
          }
          const root = range.commonAncestorContainer;
          if (root.nodeType === Node.TEXT_NODE) return range.toString().replace(/[\s\u200b-\u200d\ufeff]/g, '');
          const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
          let out = '';
          while (walker.nextNode()) {
            const node = walker.currentNode;
            if (!range.intersectsNode(node)) continue;
            if (node.parentElement?.closest('.zd-ai-keyword-decoration, .zd-ai-keyword-text, .zd-ai-keyword-wrapper, svg, script, style')) continue;
            const start = node === range.startContainer ? range.startOffset : 0;
            const end = node === range.endContainer ? range.endOffset : node.nodeValue.length;
            out += node.nodeValue.slice(start, end);
          }
          return out.replace(/[\s\u200b-\u200d\ufeff]/g, '');
        } catch { return 'x'; }
      };
      const highlightGroup = (current, active) => {
        const group = new Set();
        if (!current) return group;
        group.add(current);
        const scope = current.closest(READING) || current.parentElement;
        const sameScope = active.filter(node => (node.closest(READING) || node.parentElement) === scope);
        const ownId = highlightId(current);
        if (ownId) {
          for (const node of sameScope) if (highlightId(node) === ownId) group.add(node);
        }
        const ownEpoch = checkingEpochs.get(current) || 0;
        if (ownEpoch) {
          for (const node of sameScope) {
            const candidateId = highlightId(node);
            if (ownId && candidateId && ownId !== candidateId) continue;
            if (checkingEpochs.get(node) === ownEpoch) group.add(node);
          }
        }
        for (const node of sameScope) {
          if (current.contains(node) || node.contains(current)) group.add(node);
        }
        const ordered = sameScope.includes(current) ? sameScope : [...sameScope, current].sort((a, b) => a === b ? 0 : (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
        const idx = ordered.indexOf(current);
        if (idx >= 0) {
          for (const dir of [-1, 1]) {
            let prev = current;
            for (let i = idx + dir; i >= 0 && i < ordered.length; i += dir) {
              const candidate = ordered[i];
              const candidateId = highlightId(candidate);
              if (ownId && candidateId && ownId !== candidateId) break;
              if (!group.has(candidate) && visibleGap(prev, candidate)) break;
              group.add(candidate);
              prev = candidate;
            }
          }
        }
        return group;
      };
      const matchActiveSource = (source, active) => {
        if (!source) return null;
        if (!active.length) return source;
        if (active.includes(source)) return source;
        const related = active.find(node => node.contains(source) || source.contains(node));
        if (related) return related;
        const grouped = highlightGroup(source, active);
        const sibling = active.find(node => grouped.has(node));
        return sibling || null;
      };
      const currentAnchor = state => {
        const usable = node => node?.isConnected && reader(node) && !foldedNativeSource(node) && node.getClientRects().length;
        const active = [...document.querySelectorAll('.highlight-wrap-checking')].filter(usable);
        const recentSource = lastInteraction?.source;
        const matchedRecent = usable(recentSource) ? matchActiveSource(recentSource, active) : null;
        const recent = matchedRecent &&
          (!lastInteraction.hover || matchedRecent.classList.contains('highlight-wrap-checking')) ? matchedRecent : null;
        const selection = document.getSelection();
        if (selection?.rangeCount && !selection.isCollapsed) {
          const range = selection.getRangeAt(0);
          // A stale checking class on an earlier underline must not veto the
          // actual text range. A new source click can, however, precede the
          // native handler clearing the previous selection.
          if (reader(range.startContainer) && reader(range.endContainer) &&
              (!recent || range.intersectsNode(recent) || selectionVersion > lastInteraction.selectionVersion)) {
            const source = active.find(node => range.intersectsNode(node)) || null;
            return {range:range.cloneRange(), source, sources: source ? [...highlightGroup(source, active)] : []};
          }
        }
        if (recent) return {source:recent, sources:[...highlightGroup(recent, active)]};
        if (active.length === 1) return {source:active[0], sources:[active[0]]};
        if (active.length > 1) {
          const grouped = highlightGroup(active[0], active);
          if (grouped.size === active.length) return {source:active[0], sources:[...grouped]};
          let maxEpoch = 0;
          for (const node of active) maxEpoch = Math.max(maxEpoch, checkingEpochs.get(node) || 0);
          if (maxEpoch > 0) {
            const latest = active.filter(node => checkingEpochs.get(node) === maxEpoch);
            if (latest.length) {
              const latestGroup = highlightGroup(latest[0], active);
              if (latest.every(node => latestGroup.has(node))) return {source:latest[0], sources:[...latestGroup]};
            }
          }
        }
        if (usable(state.anchor?.source) || (state.anchor?.range?.startContainer?.isConnected && reader(state.anchor.range.startContainer))) {
          if (state.anchor?.source) {
            const matched = matchActiveSource(state.anchor.source, active) || state.anchor.source;
            return {source:matched, sources:[...highlightGroup(matched, active)]};
          }
          return state.anchor;
        }
        // Several native checking nodes without an interaction/range are
        // ambiguous. Retain native popup positioning instead of jumping to the
        // first underline in document order.
        return null;
      };
      const markCurrentSource = currentSet => {
        // Never suppress native .highlight-wrap-checking styling when no active
        // highlight has been positively identified (e.g. while a toolbar is
        // animating in, after clicking Comment opens the segment drawer, or
        // when anchor resolution is ambiguous).
        if (!currentSet.size) {
          for (const source of managedSources) {
            setClass(source, 'zd-annotation-current-source', false);
            setClass(source, 'zd-annotation-managed-source', false);
          }
          managedSources.clear();
          return;
        }
        for (const source of document.querySelectorAll('.highlight-wrap-checking')) {
          if (!reader(source)) continue;
          managedSources.add(source);
          setClass(source, 'zd-annotation-managed-source', true);
        }
        for (const source of managedSources) {
          if (!source.isConnected || !reader(source) || !source.classList.contains('highlight-wrap-checking')) {
            setClass(source, 'zd-annotation-current-source', false);
            setClass(source, 'zd-annotation-managed-source', false);
            managedSources.delete(source);continue;
          }
          setClass(source, 'zd-annotation-current-source', currentSet.has(source));
        }
      };
      const sourceRect = (anchor, topEdge) => {
        let rects = [];
        if (anchor.range) {
          rects = [...anchor.range.getClientRects()].filter(rect => rect.width > 0 && rect.height > 0);
        } else {
          const targets = anchor.sources?.length ? anchor.sources : (anchor.source ? [anchor.source] : []);
          for (const node of targets) {
            let nodeRects = [...node.getClientRects()].filter(rect => rect.width > 0 && rect.height > 0);
            if (!nodeRects.length) {
              const range = document.createRange();range.selectNodeContents(node);
              nodeRects = [...range.getClientRects()].filter(rect => rect.width > 0 && rect.height > 0);
            }
            rects.push(...nodeRects);
          }
        }
        if (!rects.length) return null;
        // Use the first visible line across all fragments of the same highlight
        // rather than a single clipped fragment or multi-line union.
        const first = rects.find(rect => rect.bottom > topEdge && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth) || rects[0];
        const mid = (first.top + first.bottom) / 2;
        const tol = Math.max(first.height, 14) * 0.75;
        const line = rects.filter(rect => rect.bottom > topEdge && rect.top < innerHeight && Math.abs((rect.top + rect.bottom) / 2 - mid) <= tol);
        if (line.length <= 1) return first;
        const left = Math.min(...line.map(r => r.left)), right = Math.max(...line.map(r => r.right));
        const top = Math.min(...line.map(r => r.top)), bottom = Math.max(...line.map(r => r.bottom));
        return {left, right, top, bottom, width: right - left, height: bottom - top};
      };
      const pointers = state => {
        const marked = new Set();
        for (const icon of state.shell.querySelectorAll('svg')) {
          if (state.toolbar.contains(icon) || icon.closest('.zd-annotation-action, button, a, [role="button"]')) continue;
          if (!/AgreeFill24|Triangle|Caret/i.test(icon.getAttribute('class') || '') || getComputedStyle(icon).position !== 'absolute') continue;
          icon.classList.add('zd-annotation-pointer');marked.add(icon);
        }
        for (const icon of state.shell.querySelectorAll('.zd-annotation-pointer')) if (!marked.has(icon)) icon.classList.remove('zd-annotation-pointer');
      };
      const update = () => {
        frame = 0;
        let openShell = false;
        let currentSources = new Set();
        const opened = [];
        let topEdge = 8;
        for (const header of document.querySelectorAll('.AppHeader, .zd-header, .zd-question-fixed')) {
          const rect = header.getBoundingClientRect();
          if (rect.width && rect.bottom > 0 && rect.top < innerHeight) topEdge = Math.max(topEdge, rect.bottom + 4);
        }
        for (const [shell, state] of states) {
          if (!shell.isConnected || !state.toolbar.isConnected) { sizes.unobserve(shell);states.delete(shell);continue; }
          shell.classList.remove('zd-annotation-offscreen');
          if(foldedNativeSource(state.anchor?.source)) {
            const recent=lastInteraction;
            if(recent?.version>(state.anchorInteraction||0)&&!recent.hover&&nativeSource(recent.source)&&!foldedNativeSource(recent.source)&&reader(recent.source)&&recent.source.getClientRects().length)state.anchor={source:recent.source};
            else {
              state.foldedAnchor=state.anchor.source;
              state.foldedInteraction=interactionVersion;state.foldedSelection=selectionVersion;
              state.anchor=null;state.nativeOpen=false;
            }
          }
          if(state.foldedAnchor) {
            const selection=document.getSelection();
            const range=selection?.rangeCount&&!selection.isCollapsed?selection.getRangeAt(0):null;
            const freshClick=lastInteraction?.version>state.foldedInteraction&&!lastInteraction.hover&&nativeSource(lastInteraction.source)&&!foldedNativeSource(lastInteraction.source);
            const freshSelection=selectionVersion>state.foldedSelection&&range&&reader(range.startContainer)&&reader(range.endContainer);
            if(!freshClick&&!freshSelection){setClass(shell,'zd-annotation-inactive-shell',true);setClass(shell,'zd-annotation-anchored',false);continue;}
            state.foldedAnchor=null;
          }
          setClass(shell, 'zd-annotation-inactive-shell', false);
          if (!nativeOpen(shell) || !nativeOpen(state.toolbar)) {
            state.anchor = null;state.nativeOpen = false;
            setClass(shell, 'zd-annotation-inactive-shell', true);continue;
          }
          openShell = true;
          if (!state.nativeOpen) state.openedVersion = ++openedVersion;
          state.nativeOpen = true;
          opened.push(state);
        }
        // Native portals can retain earlier overlays. Keep the most recently
        // opened one interactive, without changing their original hidden state.
        const currentState = opened.reduce((latest, state) => !latest || state.openedVersion > latest.openedVersion ? state : latest, null);
        for (const state of opened) {
          const shell = state.shell;
          if (state !== currentState) { setClass(shell, 'zd-annotation-inactive-shell', true);continue; }
          const anchor = currentAnchor(state);
          if (!anchor) { shell.classList.remove('zd-annotation-anchored');continue; }
          const rect = sourceRect(anchor, topEdge);
          if (!rect) continue;
          state.anchor = anchor;
          state.anchorInteraction=interactionVersion;
          pointers(state);
          if (rect.bottom <= topEdge || rect.top >= innerHeight || rect.right <= 0 || rect.left >= innerWidth) {
            shell.classList.add('zd-annotation-offscreen');continue;
          }
          currentSources = new Set(anchor.sources?.length ? anchor.sources : (anchor.source ? [anchor.source] : []));
          shell.classList.add('zd-annotation-anchored');
          const box = shell.getBoundingClientRect(), gap = 10;
          if (!box.width || !box.height) continue;
          const x = Math.min(innerWidth - 8, Math.max(8, (rect.left + rect.right) / 2));
          const left = Math.max(8, Math.min(innerWidth - box.width - 8, x - box.width / 2));
          const below = rect.top - box.height - gap < topEdge && rect.bottom + gap + box.height <= innerHeight - 8;
          const idealTop = below ? rect.bottom + gap : rect.top - box.height - gap;
          const top = Math.max(topEdge, Math.min(innerHeight - box.height - 8, idealTop));
          setClass(shell, 'zd-annotation-below', below);
          setVariable(shell, '--zd-annotation-left', left);
          setVariable(shell, '--zd-annotation-top', top);
          setVariable(shell, '--zd-annotation-arrow-x', Math.max(8, Math.min(box.width - 8, x - left)));
        }
        markCurrentSource(currentSources);
        // Keep a fresh non-hover click/pointerdown across the brief gap while
        // Zhihu closes an earlier highlight's toolbar before opening the next.
        if (hadOpenShell && !openShell && (!lastInteraction || lastInteraction.hover || performance.now() - (lastInteraction.time || 0) > 600)) {
          lastInteraction = null;
        }
        hadOpenShell = openShell;
      };
      const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
      const sizes = new ResizeObserver(schedule);
      const nativeClasses = value => String(value || '').split(/\s+/).filter(name => name && !name.startsWith('zd-')).sort().join(' ');
      const nativeStyle = value => String(value || '').replace(/--zd-annotation-[\w-]+\s*:[^;]*(?:;|$)/g, '').replace(/\s+/g, ' ').trim();
      const mutations = new MutationObserver(records => {
        const newlyChecking = [];
        for (const record of records) {
          if (record.type === 'attributes' && record.attributeName === 'class' && record.target instanceof Element) {
            const has = record.target.classList.contains('highlight-wrap-checking');
            const had = String(record.oldValue || '').split(/\s+/).includes('highlight-wrap-checking');
            if (has && !had) newlyChecking.push(record.target);
            else if (!has && had) checkingEpochs.delete(record.target);
          } else if (record.type === 'childList') {
            for (const node of record.addedNodes) {
              if (!(node instanceof Element)) continue;
              if (node.classList.contains('highlight-wrap-checking')) newlyChecking.push(node);
              for (const child of node.querySelectorAll('.highlight-wrap-checking')) newlyChecking.push(child);
            }
          }
        }
        if (newlyChecking.length) {
          const epoch = ++checkingEpoch;
          for (const node of newlyChecking) checkingEpochs.set(node, epoch);
        }
        if (!states.size) return;
        for (const record of records) {
          if (record.type === 'childList') {
            if (hadOpenShell) { schedule(); break; }
            const target = record.target instanceof Element ? record.target : null;
            if (target?.closest('.zd-annotation-shell, ' + ANNOTATION_SOURCE)) { schedule(); break; }
            let relevant = false;
            for (const node of [...record.addedNodes, ...record.removedNodes]) {
              if (node instanceof Element && (node.matches('.zd-annotation-shell, .zd-annotation-toolbar, .HighlightToolbar, .highlight-wrap-checking, ' + ANNOTATION_SOURCE) || node.querySelector('.zd-annotation-shell, .zd-annotation-toolbar, .HighlightToolbar, .highlight-wrap-checking'))) {
                relevant = true;
                break;
              }
            }
            if (relevant) { schedule(); break; }
            continue;
          }
          const node = record.target;
          if (!(node instanceof Element)) continue;
          if(record.attributeName==='class'&&(node.classList.contains('zd-reader-card')||String(record.oldValue||'').split(/\s+/).includes('zd-reader-card'))) {
            const old=new Set(String(record.oldValue||'').split(/\s+/));
            if(['zd-expanded','zd-collapsed'].some(name=>old.has(name)!==node.classList.contains(name))){schedule();break;}
          }
          if (record.attributeName === 'class' && nativeClasses(record.oldValue) === nativeClasses(node.className?.baseVal ?? node.className)) continue;
          if (record.attributeName === 'style' && nativeStyle(record.oldValue) === nativeStyle(node.getAttribute('style'))) continue;
          if (node.closest('.zd-annotation-shell, ' + ANNOTATION_SOURCE)) { schedule();break; }
        }
      });
      mutations.observe(document.body, {subtree:true, childList:true, attributes:true, attributeOldValue:true, attributeFilter:['class','style','hidden','aria-hidden']});
      const rememberSource = event => {
        const element = event.target instanceof Element ? event.target : event.target?.parentElement;
        let source = nativeSource(element) || element?.closest(ANNOTATION_SOURCE);
        if (!source || !reader(source) || foldedNativeSource(source)) return;
        const checkingHost = source.closest('.highlight-wrap-checking') || source.querySelector('.highlight-wrap-checking');
        if (checkingHost && reader(checkingHost) && !foldedNativeSource(checkingHost)) source = checkingHost;
        const hover = event.type === 'pointerover';
        if (hover) {
          if (event.relatedTarget instanceof Node && source.contains(event.relatedTarget)) return;
          // Do not let an accidental hover steal focus from an actively clicked
          // highlight or while a toolbar is already open from a click.
          if (lastInteraction && !lastInteraction.hover && (hadOpenShell || performance.now() - (lastInteraction.time || 0) < 600)) return;
        }
        lastInteraction = {source, selectionVersion, hover, version:++interactionVersion, time:performance.now()};
        schedule();
      };
      document.addEventListener('selectionchange', () => { selectionVersion++;schedule(); });
      document.addEventListener('pointerdown', rememberSource, {capture:true, passive:true});
      document.addEventListener('pointerover', rememberSource, {capture:true, passive:true});
      document.addEventListener('click', rememberSource, {capture:true, passive:true});
      document.addEventListener('pointerup', schedule, {passive:true});
      window.addEventListener('resize', schedule, {passive:true});
      window.addEventListener('scroll', schedule, {passive:true, capture:true});
      return {
        register(shell, toolbar) {
          for (const [previous, state] of states) if (state.toolbar === toolbar && previous !== shell) {
            sizes.unobserve(previous);
            previous.classList.remove('zd-annotation-anchored', 'zd-annotation-offscreen', 'zd-annotation-inactive-shell');
            states.delete(previous);
          }
          const state = states.get(shell) || {shell, anchor:null};
          state.toolbar = toolbar;states.set(shell, state);sizes.observe(shell);schedule();
        }
      };
    })();
    for (const node of find(root, '.zd-annotation-toolbar, .zd-annotation-shell, .zd-annotation-frame')) {
      if (containsSource(node)) node.classList.remove('zd-annotation-toolbar', 'zd-annotation-shell', 'zd-annotation-frame');
    }
    if (root.closest(sourceSelector)) return;
    const candidates = new Set(find(root, TOOLBARS).filter(safeToolbar));
    for (const node of find(root, '[role="toolbar"], [role="tooltip"], .Popover-content, .Tooltip-content')) {
      const quick = node.textContent;
      if (quick && quick.length <= 260 && quick.includes('复制') && safeToolbar(node) && text(node).length <= 220 && /复制/.test(text(node)) && node.querySelectorAll('svg').length >= 2) candidates.add(node);
    }
    for (const button of find(root, 'button, a[role="button"], [role="button"], span, div')) {
      if (button.children.length > 2) continue;
      const quick = button.textContent;
      const hasCopy = (quick && quick.length <= 20 && quick.includes('复制')) || button.getAttribute('aria-label') === '复制' || button.getAttribute('title') === '复制';
      if (!hasCopy || containsSource(button) || !/^复制$/.test(label(button))) continue;
      for (let node = button.parentElement, depth = 0; node && depth < 4 && !node.matches('body, main'); node = node.parentElement, depth++) {
        if (containsSource(node) || text(node).length > 180) break;
        if ((/AI\s*解释|解释这段|AI\s*解读/.test(text(node)) || /\d/.test(text(node))) && node.querySelectorAll('svg').length >= 2) {
          candidates.add(node);
          break;
        }
      }
    }
    const prepared = new Set();
    for (const candidate of candidates) {
      const toolbar = candidate.querySelector(TOOLBARS + ', .zd-annotation-toolbar') || candidate;
      if (prepared.has(toolbar) || !safeToolbar(toolbar)) continue;
      prepared.add(toolbar);
      toolbar.classList.add('zd-annotation-toolbar');
      let shell = toolbar;
      for (let node = toolbar.parentElement, depth = 0; node && depth < 5 && !node.matches('body, main, .App-main, .Modal, .Modal-content, [role="dialog"]'); node = node.parentElement, depth++) {
        if (containsSource(node) || text(node) !== text(toolbar) || node.matches('.AnswerItem, .ArticleItem, .PinItem, .ContentItem, .RichContent, .RichContent-inner, .zd-reader-card, .List-item, article') || text(node).length > 220) break;
        const rect = node.getBoundingClientRect();
        if (rect.width > 680 || rect.height > 240) break;
        if (node.children.length <= 2 || node.matches('.Popover-content, .Tooltip-content, [role="tooltip"], [role="toolbar"]')) shell = node;
      }
      shell.classList.add('zd-annotation-shell');
      for (let node = toolbar.parentElement; node && node !== shell && shell.contains(node); node = node.parentElement) node.classList.add('zd-annotation-frame');
      const actions = new Set(toolbar.querySelectorAll('button, a, [role="button"]'));
      for (const icon of toolbar.querySelectorAll('svg')) {
        if (icon.closest('button, a, [role="button"]')) continue;
        let action = icon.parentElement;
        while (action.parentElement !== toolbar && action.parentElement && action.parentElement.querySelectorAll('svg').length === 1) action = action.parentElement;
        if (action !== toolbar) actions.add(action);
      }
      for (const button of actions) {
        if (containsSource(button)) continue;
        button.classList.add('zd-annotation-action');
        const value = label(button);
        if (/^(?:AI\s*解释|AI\s*解读|AI\s*搜索|AI\s*总结|AI\s*摘要|总结全文|解释这段文字|解释这篇内容|知乎直答|直答|问看山|问\s*AI)$/.test(value)) {
          hide(button);
          continue;
        }
        if (value !== '复制') continue;
        button.classList.add('zd-copy-button');
        // Hide existing label elements through CSS. Bare text is suppressed by
        // the button's font rule, so React's original text node stays in place.
        for (const node of button.querySelectorAll('span')) if (text(node) === '复制' && !node.querySelector('svg')) node.classList.add('zd-copy-label');
      }
      positioning.register(shell, toolbar);
    }
  }

  function zeroActionCounts(root) {
    const rows='.ContentItem-actions,.RichContent-actions,.SearchItem-actions,.SearchResult-actions,.Post-SideActions,.Post-ActionMenu,.zd-card-actions-row,.zd-annotation-toolbar,.HighlightToolbar';
    const scopes=rows+',.zd-comment-like';
    const normalize=value=>String(value||'').replace(/[\u200b-\u200d\ufeff]/g,'').replace(/\s+/g,' ').trim();
    if(!zeroActionCounts.state) {
      const state=zeroActionCounts.state={pending:new Set(),frame:0};
      state.observer=new MutationObserver(records=>{
        for(const record of records) {
          const element=record.target instanceof Element?record.target:record.target.parentElement;
          const scope=element?.closest(scopes);
          if(!scope || element.closest('.zd-zero-action-count,.zd-owned-action,.zd-api-action-count'))continue;
          const changed=[...record.addedNodes,...record.removedNodes];
          if(record.type==='childList' && changed.length && changed.every(node=>node instanceof Element && node.matches('.zd-zero-action-count,.zd-owned-action,.zd-api-action-count')))continue;
          state.pending.add(scope);
        }
        if(state.pending.size && !state.frame)state.frame=requestAnimationFrame(()=>{
          state.frame=0;const pending=[...state.pending];state.pending.clear();
          for(const scope of pending)if(scope.isConnected)zeroActionCounts(scope);
        });
      });
      state.observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','title']});
    }
    const roots=new Set(find(root,scopes));
    const parent=root.closest?.(scopes);if(parent)roots.add(parent);
    const controls=new Set();
    for(const scope of roots) {
      if(scope.matches('.zd-comment-like'))controls.add(scope.matches(ACTION_CONTROL)?scope:scope.querySelector(ACTION_CONTROL)||scope);
      else for(const control of find(scope,ACTION_CONTROL+',.zd-annotation-action'))if(!(control.matches('[role="button"]') && control.querySelector('button')))controls.add(control);
    }
    const textNodes=node=>{
      const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT),nodes=[];
      while(walker.nextNode())if(!walker.currentNode.parentElement.closest('svg,script,style,.zd-zero-action-count'))nodes.push(walker.currentNode);
      return nodes;
    };
    for(const control of controls) {
      if(control.closest(READING+', '+AUTH+',.NumberBoard,.Profile-sideColumn,.ProfileHeader,.zd-owned-action'))continue;
      const commentLike=control.closest('.zd-comment-like');
      const inAnnotation=!!control.closest('.zd-annotation-toolbar,.HighlightToolbar,.zd-annotation-shell');
      let context=commentLike||control;
      const wrapper=control.parentElement;
      if(!commentLike && wrapper && !wrapper.matches(rows) && wrapper.querySelectorAll(ACTION_CONTROL).length===1 && !wrapper.closest(READING) && normalize(wrapper.textContent).length<=60)context=wrapper;
      const nodes=textNodes(context);
      const visible=normalize(nodes.map(node=>node.nodeValue).join(' '));
      const labels=[control.getAttribute('aria-label'),control.getAttribute('title'),visible].filter(Boolean).map(normalize);
      const owned=[...context.querySelectorAll('.zd-zero-action-count')];
      if(inAnnotation && labels.some(value=>/^0\s*条?\s*评论$/.test(value))) {
        const zeroNode=nodes.find(node=>/^0\s*条?\s*评论$/.test(normalize(node.nodeValue)));
        if(zeroNode) {
          for(const count of owned)count.remove();
          if(zeroNode.nodeValue!=='0')zeroNode.nodeValue='0';
          continue;
        }
      }
      const state=labels.join(' ');
      const numbered=/[\d０-９万亿]/.test(state) || /[零〇一二三四五六七八九十百千两]+\s*(?:条|次|个|赞|评论|喜欢|收藏)/.test(state);
      const expanded=labels.some(value=>/(?:展开|收起|隐藏|关闭).*评论|评论.*(?:展开|收起)/.test(value));
      const comment=labels.some(value=>/^(?:添加)?评论$/.test(value));
      const reaction=commentLike || labels.some(value=>/^(?:(?:取消|已)?(?:收藏|喜欢|点赞|赞同)|赞)$/.test(value));
      if(numbered || expanded || (!comment && !reaction)) {for(const count of owned)count.remove();continue;}
      const zeroText=comment && !inAnnotation ? '0 条评论' : '0';
      const nativeLabel=nodes.find(node=>/^(?:(?:添加)?评论|(?:取消|已)?(?:收藏|喜欢|点赞|赞同)|赞)$/.test(normalize(node.nodeValue)));
      if(nativeLabel) {
        for(const count of owned)count.remove();
        if(!control.dataset.zdActionHint)control.dataset.zdActionHint=normalize(nativeLabel.nodeValue);
        // Keep the exact React-owned Text node and its original parent.
        nativeLabel.nodeValue=zeroText;
      } else {
        const count=owned.shift()||document.createElement('span');
        count.className='zd-zero-action-count';
        if(count.textContent!==zeroText)count.textContent=zeroText;
        for(const extra of owned)extra.remove();
        if(count.parentElement!==control)control.append(count);
      }
    }
  }

  function articleDetails() {
    if (!/^\/p\/\d+\/?$/.test(location.pathname)) return;
    const post=document.querySelector('.Post-Main');
    const area=post?.closest('.Post-content');
    if(!post || !area)return;
    const states=articleDetails.states ||= new WeakMap();
    let state=states.get(post);
    if(!state){state={};states.set(post,state);}
    const mark=(node,name)=>{if(!node.classList.contains(name))node.classList.add(name);};
    mark(area,'zd-article-detail-root');
    let branch=post;
    for(let node=post.parentElement;node&&node!==area;node=node.parentElement) {
      mark(node,'zd-article-detail-path');branch=node;
    }
    if(branch!==post)mark(branch,'zd-article-main-branch');
    const emptyAncestors=parent=>{
      for(let node=parent;node&&node!==area&&!node.contains(post);node=node.parentElement) {
        if(text(node) || node.querySelector('a[href],button,input,img,video,iframe,svg,math'))break;
        mark(node,'zd-article-empty-column');
      }
    };
    for(const node of area.querySelectorAll('.zd-article-empty-column')) {
      if(text(node)||node.querySelector('a[href],button,input,img,video,iframe,svg,math'))node.classList.remove('zd-article-empty-column');
    }
    const author=area.querySelector('.AuthorCard');
    if(author) {
      mark(author,'zd-article-author');
      for(const image of find(author,AVATARS))mark(image,'zd-keep-avatar');
      if(author.parentElement!==area || area.firstElementChild!==author) {
        const previous=author.parentElement;area.prepend(author);emptyAncestors(previous);
      }
    }
    const catalog=area.querySelector('.Catalog');
    area.classList.toggle('zd-article-has-catalog',!!catalog);
    if(catalog) {
      mark(catalog,'zd-article-catalog');
      const nativeContent=catalog.querySelector('.Catalog-content:not(.zd-article-catalog-fallback)');
      const content=nativeContent?.querySelector('.Catalog-Title')?nativeContent:null;
      const head=catalog.firstElementChild;
      if(content) {
        state.catalogFallback?.remove();state.catalogFallback=null;
      } else {
        // Narrow native layouts only mount a collapsed menu trigger. A
        // permanent directory can use the original full article's headings
        // directly, without toggling that native popup or moving its content.
        const body=post.querySelector('.Post-RichText,.zd-card-body:not(.zd-owned-content)');
        const headings=body?[...body.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(node=>text(node)&&!node.closest('.LinkCard,.zd-link-embed,.zd-owned-content')):[];
        if(headings.length) {
          let fallback=state.catalogFallback;
          if(!fallback?.isConnected) {
            fallback=document.createElement('nav');fallback.className='Catalog-content zd-article-catalog-fallback';
            fallback.setAttribute('aria-label','文章目录');catalog.append(fallback);state.catalogFallback=fallback;
          }
          const links=state.catalogLinks ||= new Map();
          const current=new Set(headings),base=Math.min(...headings.map(node=>Number(node.tagName.slice(1))));
          for(const [heading,button]of links)if(!current.has(heading)){button.remove();links.delete(heading);}
          for(const heading of headings) {
            let button=links.get(heading);
            if(!button){
              button=document.createElement('button');button.type='button';button.className='Catalog-Title zd-article-toc-link';
              button.addEventListener('click',()=>{if(heading.isConnected)heading.scrollIntoView({block:'start',behavior:'instant'});});
              links.set(heading,button);
            }
            const value=text(heading),indent=String((Number(heading.tagName.slice(1))-base)*12+8)+'px';
            if(button.textContent!==value)button.textContent=value;
            if(button.style.paddingLeft!==indent)button.style.paddingLeft=indent;
          }
          const ordered=headings.map(heading=>links.get(heading));
          if(ordered.some((button,index)=>fallback.children[index]!==button)||fallback.children.length!==ordered.length)fallback.append(...ordered);
        }
      }
      if(head&&head!==content&&!head.matches('.Catalog-content')&&!head.querySelector('.Catalog-Title'))mark(head,'zd-article-catalog-controls');
      if(catalog.parentElement!==area) {
        const previous=catalog.parentElement;branch.before(catalog);emptyAncestors(previous);
      }
    }
    const header=post.querySelector('.Post-Header'),title=post.querySelector('.Post-Title');
    if(header&&title) {
      mark(header,'zd-article-title-row');
      let time=header.querySelector('.zd-article-title-time');
      const source=post.querySelector('.zd-intro-time,.Post-Time,.ContentItem-time');
      if(!time){time=document.createElement('time');time.className='zd-article-title-time';header.append(time);}
      const value=text(source);
      if(time.textContent!==value)time.textContent=value;
      if(time.hidden!==!value)time.hidden=!value;
    }
  }

  function run(root) {
    const inCard = root !== document.body && Boolean(root.closest('.TopstoryItem, .SearchResult-Card, .List-item, .AnswerItem, .ArticleItem, .PinItem, .zd-reader-card, ' + COMMENT_ROOT));
    const inSearchPanel = root !== document.body && Boolean(root.closest(SEARCH_PANELS + ', .zd-search-panel, .Popover-content, [role="listbox"]'));
    commentLayouts(root);
    cleanChrome(root);
    emptyCommentFooters(root);
    if (!inCard || root.matches(POPOVER + ', .Popover-content, .zd-comment-user-popover')) {
      userPopovers(root);
    }
    badges(root);
    if (root === document.body || inSearchPanel || (!inCard && (root.closest('.AppHeader, .ColumnPageHeader, header[role="banner"], .SearchBar, .zd-search-root') || root.querySelector('.SearchBar, .zd-search-root, ' + SEARCH_PANELS + ', .Popover-content, [role="listbox"]')))) {
      searches(root);
    }
    searchResultSurfaces(root);
    articleDetails();
    annotationToolbars(root);
    zeroActionCounts(root);
  }

  function flush() {
    frame = 0;
    // This pass synchronously reconciles the nodes it owns. Observing its own
    // moves would enqueue the same area again; native mutations outside the
    // pass are still collected normally, as are other modules' observers.
    observer.disconnect();
    try {
    // Metadata is moved within its original comment area. Treat all resulting
    // dirty siblings as one area, rather than revisiting the complete dialog
    // once for every moved timestamp, region and reaction.
    const boundaries = new Set();
    for (const node of pending) {
      if (!node.isConnected) continue;
      // Once a floor has been identified, a later timestamp/IP/reaction or
      // body update only dirties that floor. A newly mounted list/dialog still
      // takes the complete-area path below.
      const floor = node.closest('.zd-comment-item');
      if (floor && commentStates.get(floor)?.head?.isConnected) {
        boundaries.add(floor);
        continue;
      }
      const searchPanel = node.closest(SEARCH_PANELS + ', .zd-search-panel');
      if (searchPanel) {
        boundaries.add(searchPanel);
        continue;
      }
      const dialog = node.closest('.Modal, .Modal-content, [role="dialog"]');
      if (dialog && (dialog.matches('.zd-comments-scope') || dialog.querySelector('.CommentContent,.CommentItem-content,.CommentV2-content,' + COMMENT_ITEM))) {
        boundaries.add(dialog.closest('.Modal,[role="dialog"]') || dialog);
        continue;
      }
      let area = node.closest('.CommentsV2,.Comments-container,.CommentListV2,.CommentList,.zd-comments-scope');
      if (area) {
        for (let parent = area.parentElement?.closest('.CommentsV2,.Comments-container,.CommentListV2,.CommentList,.zd-comments-scope'); parent; parent = area.parentElement?.closest('.CommentsV2,.Comments-container,.CommentListV2,.CommentList,.zd-comments-scope')) area = parent;
      }
      boundaries.add(area || node);
    }
    pending.clear();
    const roots = [...boundaries].filter(node => {
      for (let parent = node.parentElement; parent; parent = parent.parentElement) if (boundaries.has(parent)) return false;
      return true;
    });
    const userPopoverRoots=[...pendingUserPopoverRoots];pendingUserPopoverRoots.clear();
    let pageChanged = false;
    const pageStructSelector = '.ProfileHeader,.Profile-main,.Topstory-container,.QuestionPage,.QuestionHeader,.QuestionHeader-footer,.AppHeader,.ColumnPageHeader';
    for (const root of roots) {
      if (!root.isConnected) continue;
      if (root === document.body) {
        pageChanged = true;
      } else if (root.closest('.Profile-main,.ProfileHeader')) {
        pageChanged = true;
      } else if (!root.matches('.Modal,.Modal-content,[role="dialog"],.CommentsV2,.Comments-container,.CommentListV2,.CommentList,.zd-comments-scope,.TopstoryItem,.AnswerItem,.ArticleItem,.PinItem,.SearchResult-Card,.zd-reader-card,.Popover-content,.Tooltip-content,[role="tooltip"],[role="listbox"],.zd-search-panel,.zd-annotation-shell') &&
        !root.closest(COMMENT_ROOT + ',.Topstory-mainColumn,.QuestionAnswers,.AnswerItem,.ArticleItem,.PinItem,.zd-reader-card,.Popover-content,.Tooltip-content') &&
        (root.matches(pageStructSelector) || root.closest('.QuestionHeader,.QuestionHeader-footer,.AppHeader,.ColumnPageHeader') || root.querySelector(pageStructSelector))) {
        pageChanged = true;
      }
      run(root);
      const popover = root.closest?.(POPOVER + ', .Popover-content');
      if (popover && popover !== root) userPopovers(popover);
      const menu = root.closest?.(SEARCH_PANELS + ', .zd-search-panel, .Popover-content, [role="listbox"]');
      if (menu && menu !== root) searches(menu);
    }
    // Preserve these incremental candidates even when unrelated native portal
    // removal made the general dirty boundary coalesce to document.body.
    for(const root of userPopoverRoots)if(root.isConnected)userPopovers(root);
    // Opening/voting/loading a comment does not change the page's profile,
    // question or header structure. Their full-page scans are independent.
    if (pageChanged) {
      profiles();
      topstoryPaths();
      questions();
      for (const header of document.querySelectorAll('.AppHeader, .ColumnPageHeader')) observeHeader(header);
      for (const header of observedHeaders) if (!header.isConnected) { sizes.unobserve(header); observedHeaders.delete(header); }
      measureHeaders();
    }
    } finally {
      observer.observe(document.body, observerOptions);
    }
  }

  const OWNED_SKIP = '#zd-image-preview,.zd-card-measure-root,.zd-copy-label,[data-zd-owned="true"],.zd-owned-intro,.zd-card-summary,.zd-card-toggle,.zd-title-media-line,.zd-image-placeholder,.zd-media-line,.zd-vote-widget,.zd-vote-layer,.zd-zero-action-count,.zd-owned-action,.zd-api-action-count,#zd-back-to-top,.zd-link-embed';
  const isOwnedSkipNode = node => node instanceof Element && (node.dataset.zdOwned === 'true' || node.matches('.zd-card-measure-root,.zd-vote-widget,.zd-vote-layer,.zd-zero-action-count,.zd-owned-action,.zd-api-action-count,.zd-owned-intro,.zd-card-summary,.zd-card-toggle,.zd-title-media-line,.zd-image-placeholder,.zd-media-line,.zd-image-run-end,#zd-back-to-top,#zd-image-preview,.zd-reading-fallback'));

  function queue(node) {
    if (!(node instanceof Element) || node.closest(OWNED_SKIP)) return;
    pending.add(node);
    rememberUserPopoverRoot(node);
    if (!frame) frame = requestAnimationFrame(flush);
  }
  const observer = new MutationObserver(records => {
    for (const record of records) {
      userPopoverMutation(record);
      if(record.type==='characterData') {
        const element=record.target.parentElement;
        if(!element || element.closest(OWNED_SKIP)) continue;
        if(element.closest(CREATION_OWNED) || element.textContent?.includes('创作声明') && /^创作声明(?:\s*[:：].*)?$/.test(text(element)) && !element.closest(CREATION_EXCLUDE)){queue(element);continue;}
        if(element.closest('.QuestionRichText,.QuestionHeader-detail,.QuestionHeader-actions,.QuestionHeader-Comment,.QuestionHeader-footer')){queue(element);continue;}
        if(element.closest(SEARCH_PANELS + ', .zd-search-panel')){queue(element);continue;}
        if(element.closest(COMMENT_ROOT) && !element.closest('[contenteditable="true"],.Editable'))queue(element);
        continue;
      }
      if (!(record.target instanceof Element) || record.target.closest(OWNED_SKIP)) continue;
      if (record.type === 'attributes') {
        searchStateMutation(record);
        if(headerSearchMutation(record))continue;
        // Native hover positioning/open state can change without mounting new
        // children. Reconcile that small popup rather than the comments list.
        if(record.target.matches('.zd-comment-user-popover')&&['class','style','hidden','aria-hidden'].includes(record.attributeName)){
          const native=value=>record.attributeName==='class'?String(value||'').split(/\s+/).filter(name=>name&&!name.startsWith('zd-')).sort().join(' '):record.attributeName==='style'?String(value||'').replace(/--zd-user-(?:left|top)\s*:[^;]*(?:;|$)/g,'').replace(/\s+/g,' ').trim():value;
          if(record.target.hidden||record.target.getAttribute('aria-hidden')==='true'||getComputedStyle(record.target).display==='none')commentUserPopovers.delete(record.target);
          if(native(record.oldValue)!==native(record.target.getAttribute(record.attributeName)))queue(record.target);continue;
        }
        if (record.attributeName === 'class') {
          const nativeClasses = value => String(value || '').split(/\s+/).filter(name => name && !name.startsWith('zd-')).sort().join(' ');
          const creation = record.target.closest(CREATION_OWNED), previouslyOwned = /\bzd-creation-declaration(?:-row|-group|-popup)?\b/.test(record.oldValue || '');
          if ((creation || previouslyOwned) && (nativeClasses(record.oldValue) !== nativeClasses(record.target.getAttribute('class')) || previouslyOwned && !creation)) { queue(record.target); continue; }
          if(record.target.matches('.QuestionRichText,.QuestionHeader-detail')&&nativeClasses(record.oldValue)!==nativeClasses(record.target.getAttribute('class'))){queue(record.target);continue;}
          if (nativeClasses(record.oldValue) === nativeClasses(record.target.getAttribute('class')) || !record.target.closest('.zd-search-panel,.zd-search-root,.SearchBar')) continue;
        }
        if (record.attributeName === 'style') {
          const nativeStyle = value => String(value || '').replace(/--zd-search-dropdown-[\w-]+\s*:[^;]*(?:;|$)/g,'').replace(/\s+/g,' ').trim();
          if (record.target.closest(CREATION_OWNED) && nativeStyle(record.oldValue) !== nativeStyle(record.target.getAttribute('style'))) { queue(record.target); continue; }
          if (nativeStyle(record.oldValue) === nativeStyle(record.target.getAttribute('style')) || !record.target.closest('.zd-search-panel,.zd-search-root,.SearchBar')) continue;
        }
        if (record.attributeName === 'placeholder' && record.target.matches(HEADER_SEARCH_INPUT)) {
          // React rotates recommendation placeholders independently of menu
          // hydration. Clear that attribute immediately, never input.value.
          clearSearchPlaceholders(record.target);
          continue;
        }
        if (record.attributeName === 'alt') {
          const alt = record.target.getAttribute('alt') || '';
          if (!record.target.matches('img') || (!/知乎直答|认证|答主|徽章|标识|盐选|会员|官方|机构|专栏/.test(alt) && !record.target.closest('.AuthorInfo-badge, .AuthorInfo-badgeText'))) continue;
        }
        if (record.attributeName === 'src') {
          const src = record.target.getAttribute('src') || '';
          if (!record.target.matches('img') || (!/badge|identity|vip|zhida/i.test(src) && !record.target.closest('.AuthorInfo-badge, .AuthorInfo-badgeText'))) continue;
        }
        if (record.attributeName === 'aria-expanded' && (record.target.closest('.SearchBar,.zd-search-root') || record.target.classList.contains('zd-reader-card'))) continue;
        queue(record.target);
      }
      else {
        const changed=[...record.addedNodes,...record.removedNodes];
        if(changed.length && changed.every(isOwnedSkipNode))continue;
        for (const node of record.addedNodes) if (node instanceof Element && !isOwnedSkipNode(node)) queue(node);
        if ([...record.addedNodes].some(node => node.nodeType === Node.TEXT_NODE)) queue(record.target);
        if (record.removedNodes.length) {
          const relevantRemoval = Boolean(record.target.closest(CREATION_OWNED + ',.zd-comment-item,.zd-comment-metadata-source,.zd-search-panel,.QuestionHeader,.zd-question-header'))
            || (questionHeaders.size > 0 && [...record.removedNodes].some(node => node instanceof Element && (node.matches('.QuestionHeader,.zd-question-header') || Boolean(node.querySelector('.QuestionHeader,.zd-question-header')))));
          if (relevantRemoval) queue(record.target);
        }
      }
    }
  });
  const observerOptions = {subtree:true, childList:true, characterData:true, attributes:true, attributeOldValue:true, attributeFilter:['class','style','aria-label', 'aria-hidden', 'aria-expanded', 'hidden', 'title', 'aria-controls', 'aria-owns', 'aria-describedby', 'placeholder', 'data-placeholder', 'data-tooltip', 'data-tooltip-content', 'data-tooltip-text', 'data-title', 'data-tip', 'data-testid', 'data-icon', 'alt', 'src']};
  observer.observe(document.body, observerOptions);
  let searchFrame = 0;
  const queueSearch = () => {
    if (searchFrame) return;
    searchFrame = requestAnimationFrame(() => {
      searchFrame = 0;
      observer.disconnect();
      try {
        const scope = currentSearchInput()?.closest('.AppHeader, .ColumnPageHeader, header[role="banner"]') || document.body;
        searches(scope);
        for (const panel of document.querySelectorAll(SEARCH_PANELS + ', .zd-search-panel, .Popover-content, [role="listbox"]')) {
          if (!scope.contains(panel)) searches(panel);
        }
      } finally {
        observer.observe(document.body, observerOptions);
      }
    });
  };
  document.addEventListener('input', event => { if (event.target.matches?.('.SearchBar input, .zd-search-root input')) queueSearch(); }, {passive:true});
  document.addEventListener('keyup', event => { if (event.target.matches?.('.SearchBar input, .zd-search-root input')) queueSearch(); }, {passive:true});
  document.addEventListener('focusin', event => { if (event.target.matches?.('.SearchBar input, .zd-search-root input')) queueSearch(); }, {passive:true});
  document.addEventListener('focusout', event => { if (event.target.matches?.('.SearchBar input, .zd-search-root input')) queueSearch(); }, {passive:true});
  document.addEventListener('click', event => { if (event.target.closest?.('.SearchBar, .zd-search-root')) queueSearch(); }, {passive:true});
  const trackCommentUserAnchor=event=>{
    const anchor=event.target.closest?.('a[href*="/people/"]');
    if(!anchor?.closest('.zd-comment-head')||anchor.closest('.zd-comment-user-view')||!peoplePath(anchor))return;
    if(peoplePath(commentHoverAnchor)!==peoplePath(anchor)){unresolvedUserPopoverRoots.clear();pendingUserPopoverRoots.clear();}
    commentHoverAnchor=anchor;
    for(const popover of commentUserPopovers.keys())userPopovers(popover);
  };
  document.addEventListener('pointerover',trackCommentUserAnchor,{capture:true,passive:true});
  document.addEventListener('focusin',trackCommentUserAnchor,{capture:true,passive:true});
  window.addEventListener('popstate', () => queue(document.body));
  window.navigation?.addEventListener('currententrychange', () => queue(document.body));
  window.addEventListener('resize', measureHeaders, {passive:true});
  window.addEventListener('resize', () => commentReplyLayouts(document.body), {passive:true});
  window.addEventListener('resize', () => {for(const [popover,state] of commentUserPopovers)positionCommentUserPopover(popover,state);}, {passive:true});
  window.addEventListener('scroll', () => {
    if ((!questionHeaders.size && !searchDropdowns.size && !commentUserPopovers.size) || measureFrame) return;
    measureFrame = requestAnimationFrame(() => {measureFrame = 0; measureHeaders();for(const [popover,state] of commentUserPopovers)positionCommentUserPopover(popover,state);});
  }, {passive:true, capture:true});
  // Run synchronously once so content.js can recognize avatar exceptions before
  // its first image pass. Later pages and popovers are handled incrementally.
  run(document.body);
  profiles();
  topstoryPaths();
  questions();
  for (const header of document.querySelectorAll('.AppHeader, .ColumnPageHeader')) observeHeader(header);
  requestAnimationFrame(measureHeaders);
})();
