(() => {
  'use strict';

  // Keep native reading DOM, including React-owned AI-word wrappers.
  if (document.documentElement.dataset.zdActive) return;
  document.documentElement.dataset.zdActive = 'true';

  const CONTENT = '.RichText, .ztext, .RichContent, .Post-content, .PinItem, .PinDetail, .CommentItem, .CommentV2, .CommentContent, .zd-comment-body, .zd-comments-scope, .QuestionHeader-detail, .QuestionRichText';
  const QUESTION_BODY = '.QuestionRichText [itemprop="text"], .QuestionHeader-detail [itemprop="text"], .zd-question-detail-text, .zd-question-detail-complete';
  const IMAGE_SCOPE = `${CONTENT}, .ZvideoItem .ZVideoItem-video, .RichContent-cover, .TitleImage, .Post-TitleImage, .zd-title-media-line, .Image-Wrapper-Preview, .Image-PreviewVague, .HotItem-img`;
  const EDITOR = '[contenteditable="true"], .RichText--editable, .Editable, .DraftEditor-root';
  const AUTH = '.SignFlow, .SignContainer, .SignModal, .LoginModal, [class*="Captcha"], [class*="captcha"], [class*="yidun"], [class*="geetest"]';
  const MATH = '.ztext-math, .katex, .MathJax, .MathJax_Display, mjx-container, math';
  const AI_TEXT_SCOPE = '.RichText, .ztext, .zd-card-body, .zd-reading-fallback, .PinItem-content, .CommentItem-content, .CommentV2-content, .zd-comment-body, .QuestionHeader-detail';
  // Verified Zhihu entity-word variants, not arbitrary search/topic links.
  const AI_WORD = '.RichContent-EntityWord, .RichText-SearchWord, .SearchWord, [data-search-word], [data-search-entity], [data-entity-word], a[data-za-not-track-link], a[href*="zhida.zhihu.com"], .zd-comment-body a[href], .CommentItem-content a[href], .CommentV2-content a[href], .zd-ai-keyword-source';
  const AI_ANNOTATION = 'u, mark, .highlight-wrap, .has-comments, [data-pid], [data-annotation-id], [data-highlight-id], .RichText-Annotation, .ztext-annotation';
  const PROMOS = [
    '.TopstoryItem--advertCard', '.AdvertCard', '.Advertisement',
    '.pc-article-answer-big-img', '.pc-article-answer', '.pc-article-answer-text-chain',
    '.Pc-card', '.Pc-word', '.Pc-word-new', '.Pc-Business-Card-PcTopFeedBanner',
    '.Business-Card-PcRightBanner-link', '.RichText-ADLinkCardContainer',
    '.RichText-EduCardContainer', '.ZhiGoodsCard', '.VideoAnswerPlayerAd',
    '[data-za-detail-view-path-module="Ad"]', '[data-za-detail-view-path-module="Advert"]'
  ].join(',');
  const PAID_MARKERS = '.KfeCollection-PurchaseBtn, .KfeCollection-PurchaseButton, .KfeCollection-PaidAnswerFooter, .KfeCollection-AnswerTopCard, .KfeCollection-AnswerTopCard-Container, .KfeCollection-AnswerTopCard-newContainer, .KfeCollection-VipCard, .KfeCollection-Paywall, .KfeCollection-PaywallCard, [class*="PaidAnswer"], [class*="Paywall"], [class*="KnowledgeVip"], [class*="SaltColumn"], [data-za-detail-view-path-module*="Paid"], [data-za-detail-view-path-module*="Paywall"]';
  const PAID_LABELS = '.KfeCollection-OrdinaryLabel-content, .KfeCollection-PcCollegeCard-type, .KfeCollection-AnswerTopCard-Container, .KfeCollection-AnswerTopCard-newContainer, [class*="VipLabel"], [class*="PaidLabel"], [class*="SaltLabel"], [class*="ColumnLabel"]';
  const ITEM = '.AnswerItem, .ArticleItem, .AnswerCard, .Post-Main, .TopstoryItem, .SearchResult-Card, .List-item';
  const PAID_COMMENT_ITEM = '.CommentItem,.CommentV2,.zd-comment-item,[data-comment-id],[data-za-detail-view-path-module="CommentItem"]';
  const PAID_COMMENT_BODY = '.CommentContent,.CommentItem-content,.CommentV2-content,.zd-comment-body';
  const PAID_COMMENT_SCOPE = PAID_COMMENT_ITEM + ',' + PAID_COMMENT_BODY + ',.Comments-container,.CommentsV2,.CommentListV2,.CommentList,.CommentsForOia,.zd-comments-scope';
  const PAID_READING = '.RichText,.ztext,.zd-card-body,.zd-card-summary,.zd-reading-fallback';
  const PAID_OVERLAY = '.Modal,.Modal-content,[role="dialog"],[role="tooltip"],.Popover-content,.zd-annotation-shell';
  const PAID_IDENTITY = '.UserBadge,.UserLink-badge,.AuthorInfo-badge,.AuthorInfo-badgeText,.Avatar,.UserLink,.AuthorInfo,.zd-comment-author,.zd-comment-meta,.zd-intro';
  const PAID_PRIMARY = '.AnswerItem,.ArticleItem,.Post-Main';
  const paidIDs = new Set();
  const displayMathStates = new Map();
  const dirtyDisplayMath = new Set();
  let mathGlyphRoot = null;
  let mathGlyphObserver = null;

  const images = new WeakMap();
  const imageStates = new Set();
  const mediaStates = new WeakMap();
  const imageBlocks = new Set();
  const mediaLines = new Set();
  const imageSpacers = new Set();
  const warningMasks = new Map();
  const WARNING_PREFIX = '[可能令人不适] ';
  const placeholders = new WeakMap();
  let active = null;
  let preview = null;
  let previewImage = null;
  let previewStage = null;
  let previewLoader = null;
  let previewResizeObserver = null;
  const previewListeners = new WeakSet();
  let pointer = { x: 0, y: 0 };
  let closeTimer;
  let previewVersion = 0;
  let raf = 0;
  let lastURL = location.href;
  let needsImageCleanup = false;
  const GIF = '.GifPlayer, .GifPlayerV2, .RichText-GifPlayer, .RichText-Gif';
  const VIDEO = '.VideoCard, .ZVideo, .ZVideoPlayer, .ZVideoItem-video, .RichText-Video, .RichText-video, .VideoAnswerPlayer, a.video-box, div.video-box, .zd-legacy-video-source, [data-za-detail-view-element_name="Video"]';
  const QUESTION_PREVIEW = '.zd-question-detail-preview-cover,.QuestionRichText--wrapImgae,.QuestionRichText--wrapImage';
  const EMBED = '.LinkCard, .LinkCardV2, .RichText-LinkCard, .RichText-MCNLinkCard, .MCNLinkCard, .RichText-ADLinkCard, a.link-card, [data-za-detail-view-element_name="LinkCard"], .zd-link-embed';

  const find = (root, selector) => {
    const nodes = [...root.querySelectorAll(selector)];
    if (root instanceof Element && root.matches(selector)) nodes.unshift(root);
    return nodes;
  };
  const hide = node => node.classList.add('zd-hidden');

  function isEmoji(img) {
    return img.matches('.emoji, .Emoji, .emoticon, [data-emoji]') ||
      /(?:emoji|emoticon|expression)/i.test(`${img.className} ${img.getAttribute('src') || ''}`) ||
      /^\[[^\[\]]{1,12}\]$/.test(img.getAttribute('alt') || '');
  }

  function isFormula(img) {
    return img.matches('[eeimg], .ee_img, [data-tex], [data-formula]') || img.closest(MATH) ||
      ['src', 'data-src', 'data-actualsrc', 'data-original', 'srcset'].some(name =>
        /(?:\/equation(?:\?|\/)|[?&]tex=)/i.test(img.getAttribute(name) || ''));
  }

  // MathJax can retain an old full-line SVG canvas after the article narrows.
  // Crop only that canvas's empty horizontal space through parent CSS values;
  // the native SVG, glyphs, TeX, inline baseline and event nodes stay intact.
  function queueDisplayMath(display) {
    if (display) dirtyDisplayMath.add(display);
    else for (const node of displayMathStates.keys()) dirtyDisplayMath.add(node);
    if (dirtyDisplayMath.size && !raf) raf = requestAnimationFrame(flush);
  }
  const mathResizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(entries => {
    for (const entry of entries) queueDisplayMath(entry.target);
  }) : null;

  function prepareDisplayMath(root) {
    if (displayMathStates.size && (root.closest('defs') || root.querySelector('defs'))) queueDisplayMath();
    const glyphs = document.getElementById('MathJax_SVG_glyphs');
    if (glyphs !== mathGlyphRoot) {
      mathGlyphObserver?.disconnect();
      mathGlyphRoot = glyphs;
      if (glyphs) {
        mathGlyphObserver = new MutationObserver(() => queueDisplayMath());
        mathGlyphObserver.observe(glyphs, {subtree:true, childList:true, attributes:true,
          attributeFilter:['id','d','transform','href','xlink:href']});
        queueDisplayMath();
      }
    }
    const enclosing = root.closest('.MathJax_SVG_Display');
    const displays = enclosing ? [enclosing] : find(root, '.MathJax_SVG_Display');
    for (const display of displays) {
      if (!display.closest('.RichText,.ztext,.zd-card-body,.zd-reading-fallback,.QuestionHeader-detail') || display.closest(EDITOR)) continue;
      if (!displayMathStates.has(display)) {
        const observer = new MutationObserver(() => queueDisplayMath(display));
        observer.observe(display, {subtree:true, childList:true, attributes:true,
          attributeFilter:['width','height','viewBox','transform','d','href','xlink:href']});
        displayMathStates.set(display, {observer, span:null, svg:null});
        mathResizeObserver?.observe(display);
      }
      dirtyDisplayMath.add(display);
    }
  }

  function refreshDisplayMath() {
    for (const [display, state] of displayMathStates) if (!display.isConnected) {
      state.observer.disconnect();
      mathResizeObserver?.unobserve(display);
      displayMathStates.delete(display);
      dirtyDisplayMath.delete(display);
    }
    const pendingMath = [...dirtyDisplayMath];
    dirtyDisplayMath.clear();
    for (const display of pendingMath) {
      const state = displayMathStates.get(display);
      if (!state || !display.isConnected) continue;
      const span = display.querySelector(':scope > .MathJax_SVG');
      const svg = span?.querySelector(':scope > svg');
      if (state.span !== span || state.svg !== svg) {
        for (const name of ['--zd-math-empty-left','--zd-math-empty-right']) state.span?.style.removeProperty(name);
        state.span = span;
        state.svg = svg;
      }
      if (!svg || !display.getClientRects().length) continue;
      // A missing <use> glyph produces an incomplete bbox. Wait for the real
      // defs observer rather than permanently centering incomplete artwork.
      if ([...svg.querySelectorAll('use')].some(use => {
        const href = use.getAttribute('href') || use.getAttribute('xlink:href') || '';
        return href.startsWith('#') && !document.getElementById(href.slice(1));
      })) continue;
      const viewBox = svg.viewBox?.baseVal;
      const style = getComputedStyle(svg);
      const width = parseFloat(style.width), height = parseFloat(style.height);
      if (!viewBox?.width || !viewBox.height || !(width > 0) || !(height > 0)) continue;
      let ink;
      try { ink = svg.getBBox(); } catch { continue; }
      if (!(ink.width > 0) || !Number.isFinite(ink.x + ink.width)) continue;
      const ratio = svg.preserveAspectRatio?.baseVal;
      let scaleX = width / viewBox.width;
      let offsetX = 0;
      if (ratio && ratio.align !== 1) {
        scaleX = ratio.meetOrSlice === 2 ? Math.max(scaleX,height/viewBox.height) : Math.min(scaleX,height/viewBox.height);
        const alignment = (ratio.align - 2) % 3;
        offsetX = (width - viewBox.width * scaleX) * alignment / 2;
      }
      const left = Math.max(0, offsetX + (ink.x-viewBox.x)*scaleX - 2);
      const right = Math.max(0, width-offsetX-(ink.x+ink.width-viewBox.x)*scaleX - 2);
      for (const [name, value] of [['--zd-math-empty-left',left],['--zd-math-empty-right',right]]) {
        const next = value.toFixed(3) + 'px';
        if (span.style.getPropertyValue(name) !== next) span.style.setProperty(name,next);
      }
    }
  }

  document.fonts?.ready.then(() => queueDisplayMath());
  document.fonts?.addEventListener('loadingdone', () => queueDisplayMath());
  window.addEventListener('resize', () => queueDisplayMath(), {passive:true});

  const aiWordStates = new WeakMap();
  const aiWordWrappers = new WeakMap();
  const retargetedAnnotationClicks = new WeakSet();
  const AI_WORD_CLASSES = ['RichContent-EntityWord', 'RichText-SearchWord', 'SearchWord'];
  const AI_WORD_ATTRS = ['href', 'target', 'data-za-not-track-link', 'data-search-word', 'data-search-entity', 'data-entity-word', 'data-za-extra-module', 'data-za-detail-view-id', 'tabindex'];
  const AI_HIGHLIGHT_SELECTOR = '.highlight-wrap,.has-comments,[data-annotation-id],[data-highlight-id],.RichText-Annotation,.ztext-annotation';
  const AI_HIGHLIGHT_IDS = ['data-highlight-id', 'data-annotation-id', 'data-id', 'data-segment-id'];
  function isAIWord(node, sourceHref = node.getAttribute('href') || '', previous = null) {
    if (node.matches('.RichContent-EntityWord, .RichText-SearchWord, .SearchWord, [data-search-word], [data-search-entity], [data-entity-word]')) return true;
    if (previous && !node.getAttribute('href') && aiWordSignature(node) === previous.signature) return true;
    if (!node.matches('a')) return false;
    try {
      const url = new URL(sourceHref, location.href);
      const hasIcon = !!node.querySelector('svg,.ZDI,.Zi,.Icon,.Zi--Search,[class*="Search"],[class*="search"]');
      if (url.hostname === 'zhida.zhihu.com' && (url.pathname === '/search' || node.hasAttribute('data-za-not-track-link') || hasIcon)) return true;
      if (/(^|\.)zhihu\.com$/.test(url.hostname) && url.pathname === '/search') {
        const source = url.searchParams.get('search_source') || '';
        if (/^(?:Entity|CommentEntity|entity_word)$/i.test(source) || url.searchParams.has('hybrid_search_source') || node.hasAttribute('data-za-not-track-link') || hasIcon) return true;
      }
      return false;
    } catch { return false; }
  }

  function aiDecoration(node) {
    if (node.nodeType === Node.TEXT_NODE) return /^[\s✦✧✨]*$/.test(node.textContent);
    if (!(node instanceof Element)) return false;
    if (node.matches(MATH) || (node.matches('img') && isFormula(node))) return false;
    if (node.matches('svg, .ZDI, .Zi, .Icon')) return true;
    return !node.textContent.trim() && !!node.querySelector('svg, .ZDI, .Zi, .Icon') && !node.querySelector('img, math, mjx-container');
  }

  function aiWordWrapper(word) {
    let wrapper = word;
    // Zhihu puts the star and the React click handler on a surrounding span.
    // Take only a pure keyword wrapper, never its paragraph or annotation host.
    for (let depth = 0; depth < 3; depth++) {
      const parent = wrapper.parentElement;
      if (!parent?.matches('span') || parent.matches(`${AI_TEXT_SCOPE}, ${AI_ANNOTATION}`)) break;
      if (![...parent.childNodes].every(node => node === wrapper || aiDecoration(node))) break;
      wrapper = parent;
    }
    return wrapper;
  }

  function aiWordSignature(word) {
    return [...word.classList].filter(name=>!name.startsWith('zd-') && !AI_WORD_CLASSES.includes(name)).sort().join(' ')+'|'+(word.getAttribute('data-za-not-track-link')||'');
  }

  function neutralizeAIWords(root) {
    for (const word of find(root, AI_WORD)) {
      const previous=aiWordStates.get(word),href=word.getAttribute('href') || '';
      const signature=aiWordSignature(word);
      // A missing href is our own edit only while the native word signature is
      // unchanged. A new ordinary link is always classified from its new URL.
      const sourceHref=href || (previous?.signature===signature ? previous.href : '') || '';
      const eligible=word.isConnected && !!word.closest(AI_TEXT_SCOPE) && !word.closest(`${EDITOR}, ${AUTH}`) && isAIWord(word,sourceHref,previous);
      if(!eligible) {
        if(previous) {
          aiWordWrappers.delete(previous.wrapper);
          if(previous.wrapper && previous.wrapper!==word && previous.wrapper.classList.contains('zd-ai-keyword-wrapper'))previous.wrapper.classList.remove('zd-ai-keyword-wrapper');
          for(const decoration of previous.decorations)if(decoration.classList.contains('zd-ai-keyword-decoration'))decoration.classList.remove('zd-ai-keyword-decoration');
          for(const name of ['zd-ai-keyword-source','zd-ai-keyword-text'])if(word.classList.contains(name))word.classList.remove(name);
          aiWordStates.delete(word);
        }
        continue;
      }
      const decorations=new Set(),wrapper=aiWordWrapper(word);
      if(previous?.wrapper!==wrapper) {
        aiWordWrappers.delete(previous?.wrapper);
        if(previous?.wrapper && previous.wrapper!==word && previous.wrapper.classList.contains('zd-ai-keyword-wrapper'))previous.wrapper.classList.remove('zd-ai-keyword-wrapper');
      }
      const visit=node=>{
        if(node.nodeType===Node.TEXT_NODE) {
          const value=node.nodeValue.replace(/[✦✧✨]/g,'');
          if(value!==node.nodeValue)node.nodeValue=value;
          return;
        }
        if(!(node instanceof Element))return;
        if(node!==word && (node.matches(AI_ANNOTATION) || node.matches(MATH) || (node.matches('img') && isFormula(node))))return;
        if(node!==word && node.matches('svg,img,.ZDI,.Zi,.Icon,script,style,iframe,object,embed,button')) {
          decorations.add(node);
          if(!node.classList.contains('zd-ai-keyword-decoration'))node.classList.add('zd-ai-keyword-decoration');
          return;
        }
        for(const child of node.childNodes)visit(child);
      };
      visit(wrapper);
      for(const decoration of previous?.decorations || [])if(!decorations.has(decoration) && decoration.classList.contains('zd-ai-keyword-decoration'))decoration.classList.remove('zd-ai-keyword-decoration');
      // Strip Zhihu entity-word markers while preserving every React-owned Element
      // and Text parent so delegated AI search handlers never match this node.
      for(const name of AI_WORD_CLASSES)if(word.classList.contains(name))word.classList.remove(name);
      for(const attr of AI_WORD_ATTRS)if(word.hasAttribute(attr))word.removeAttribute(attr);
      if(wrapper!==word) {
        for(const name of AI_WORD_CLASSES)if(wrapper.classList.contains(name))wrapper.classList.remove(name);
        for(const attr of AI_WORD_ATTRS)if(wrapper.hasAttribute(attr))wrapper.removeAttribute(attr);
        if(!wrapper.classList.contains('zd-ai-keyword-wrapper'))wrapper.classList.add('zd-ai-keyword-wrapper');
      }
      for(const name of ['zd-ai-keyword-source','zd-ai-keyword-text'])if(!word.classList.contains(name))word.classList.add(name);
      aiWordStates.set(word,{href:sourceHref,signature:aiWordSignature(word),decorations,wrapper});
      aiWordWrappers.set(wrapper,word);
    }
  }

  function visibleGapBetween(a, b) {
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
        if (node.parentElement?.closest('.zd-ai-keyword-decoration, svg, script, style')) continue;
        let start = node === range.startContainer ? range.startOffset : 0;
        let end = node === range.endContainer ? range.endOffset : node.nodeValue.length;
        out += node.nodeValue.slice(start, end);
      }
      return out.replace(/[\s\u200b-\u200d\ufeff]/g, '');
    } catch { return 'x'; }
  }

  function outsideSiblingHighlight(annotation, wrapper) {
    const scope = annotation.closest(AI_TEXT_SCOPE) || annotation.parentElement;
    if (!scope) return null;
    const all = [...scope.querySelectorAll(AI_HIGHLIGHT_SELECTOR)];
    for (const attr of AI_HIGHLIGHT_IDS) {
      const val = annotation.getAttribute(attr);
      if (!val) continue;
      const matched = all.find(node => node !== annotation && !wrapper.contains(node) && node.getAttribute(attr) === val);
      if (matched) return matched;
    }
    const ownId = AI_HIGHLIGHT_IDS.map(attr => annotation.getAttribute(attr)).find(Boolean) || '';
    const idx = all.indexOf(annotation);
    if (idx < 0) return null;
    for (const dir of [-1, 1]) {
      let prev = annotation;
      for (let i = idx + dir; i >= 0 && i < all.length; i += dir) {
        const candidate = all[i];
        const candidateId = AI_HIGHLIGHT_IDS.map(attr => candidate.getAttribute(attr)).find(Boolean) || '';
        if (ownId && candidateId && ownId !== candidateId) break;
        if (visibleGapBetween(prev, candidate)) break;
        if (!wrapper.contains(candidate)) return candidate;
        prev = candidate;
      }
    }
    return null;
  }

  function redispatchAnnotationClick(target, event) {
    const synthetic = new MouseEvent('click', {
      bubbles: true, cancelable: true, view: window, detail: event.detail || 1,
      screenX: event.screenX, screenY: event.screenY, clientX: event.clientX, clientY: event.clientY,
      ctrlKey: event.ctrlKey, altKey: event.altKey, shiftKey: event.shiftKey, metaKey: event.metaKey,
      button: event.button, buttons: event.buttons
    });
    retargetedAnnotationClicks.add(synthetic);
    target.dispatchEvent(synthetic);
  }

  function cancelAIWordClick(event) {
    if (retargetedAnnotationClicks.has(event)) return;
    if (event.type === 'keydown' && !['Enter', ' '].includes(event.key)) return;
    const target = event.target instanceof Element ? event.target : event.target.parentElement;
    let word=null;
    for(let node=target;node instanceof Element;node=node.parentElement) {
      const source=node.classList.contains('zd-ai-keyword-source')?node:aiWordWrappers.get(node);
      const state=source && aiWordStates.get(source);
      if(state && source.isConnected && (node===source || state.wrapper===node && node.contains(source))){word=source;break;}
    }
    if(!word) {
      const fresh=target?.closest?.(AI_WORD);
      if(fresh) { neutralizeAIWords(fresh); if(aiWordStates.has(fresh))word=fresh; }
    }
    if(!word)return;
    const state=aiWordStates.get(word),href=word.getAttribute('href');
    if(href && href!==state.href) {
      // A native React commit can reuse the anchor immediately before a click,
      // ahead of our next animation frame. Classify its current URL now.
      neutralizeAIWords(word);
      if(!aiWordStates.has(word))return;
    }
    const annotation=target.closest(AI_HIGHLIGHT_SELECTOR);
    if(annotation && annotation.contains(word)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if(event.type==='click' && window.getSelection()?.isCollapsed!==false)redispatchAnnotationClick(annotation,event);
      return;
    }
    if(annotation && word.contains(annotation)) {
      const sibling=outsideSiblingHighlight(annotation,state.wrapper);
      if(sibling) {
        event.preventDefault();
        event.stopImmediatePropagation();
        if(event.type==='click' && window.getSelection()?.isCollapsed!==false)redispatchAnnotationClick(sibling,event);
        return;
      }
      if(event.type!=='click') {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
      // Single-word highlight wrapped inside the neutralized node: prevent link
      // navigation while letting the highlight handler run without AI markers.
      event.preventDefault();
      return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
  }
  // These precise markers alone are guarded; mouse selection stays native.
  document.addEventListener('click', cancelAIWordClick, true);
  document.addEventListener('auxclick', cancelAIWordClick, true);
  document.addEventListener('keydown', cancelAIWordClick, true);

  function imageWarning(img) {
    return img.hasAttribute('data-uncomfortable') || img.matches('.zd-card-media-source[data-zd-image-warning="uncomfortable"],.zd-title-media-source[data-zd-image-warning="uncomfortable"]');
  }
  function nativeWarningMask(node) {
    if(!node?.matches('div') || node.children.length!==2)return false;
    const photo=node.children[0],control=node.children[1];
    if(!photo.matches('img:not([data-original]):not([data-thumbnail]):not([data-uncomfortable])') || control.getAttribute('role')!=='button' || control.textContent.replace(/\s+/g,'')!=='该图片有可能会引起不适继续查看')return false;
    const style=getComputedStyle(node);
    return style.position==='relative' && parseFloat(style.height)===194 && style.overflow==='hidden';
  }
  function masksForImage(image) {
    const result=[];
    for(let branch=image,parent=image.parentElement,depth=0;parent&&depth<4;branch=parent,parent=parent.parentElement,depth++) {
      if(branch!==image && branch.querySelectorAll('img').length!==1)break;
      let sibling=branch.nextElementSibling;
      while(sibling?.matches('.zd-image-placeholder,.zd-image-run-end'))sibling=sibling.nextElementSibling;
      if(nativeWarningMask(sibling))result.push(sibling);
      if(parent.matches(CONTENT))break;
    }
    return result;
  }
  function prepareWarningMasks(root) {
    const scope=root.closest(CONTENT)||root,originals=new Set();
    for(const [mask,image]of warningMasks) {
      if(!mask.isConnected || !image.isConnected || scope.contains(mask) || scope.contains(image)) {
        if(!mask.isConnected || !image.isConnected || !masksForImage(image).includes(mask)){mask.classList.remove('zd-image-warning-mask');warningMasks.delete(mask);}
        else originals.add(image);
      }
    }
    for(const image of find(scope,'img[data-uncomfortable]')) {
      if(!image.closest(IMAGE_SCOPE)||image.closest('noscript,'+EDITOR+','+AUTH)||image.matches('.Avatar,[class*="avatar" i]')||isFormula(image)||isEmoji(image))continue;
      originals.add(image);
      for(const mask of masksForImage(image)){warningMasks.set(mask,image);if(!mask.classList.contains('zd-image-warning-mask'))mask.classList.add('zd-image-warning-mask');}
    }
    return originals;
  }
  function imageLabel(state,label,warning=false) {
    const display=(warning?WARNING_PREFIX:'')+label;
    if(state.placeholder.textContent!==display || !!state.placeholder.querySelector('.zd-image-warning')!==warning) {
      if(warning){const prefix=document.createElement('span');prefix.className='zd-image-warning';prefix.textContent=WARNING_PREFIX;state.placeholder.replaceChildren(prefix,document.createTextNode(label));}
      else state.placeholder.textContent=label;
    }
    state.warning=warning;
    if(display){if(state.placeholder.getAttribute('aria-label')!==display)state.placeholder.setAttribute('aria-label',display);}
    else if(state.placeholder.hasAttribute('aria-label'))state.placeholder.removeAttribute('aria-label');
  }
  function sourceURL(img) {
    // The page's src can still be a transparent lazy-load placeholder.
    const warning=imageWarning(img);
    const values=warning?[img.getAttribute('data-original'),img.getAttribute('data-thumbnail')]:[img.getAttribute('data-original'), img.getAttribute('data-actualsrc'),img.getAttribute('data-src'), img.currentSrc];
    if(!warning&&!/data:/i.test(img.getAttribute('srcset')||''))for(const candidate of (img.getAttribute('srcset')||'').split(',')) {
      const value=candidate.trim().split(/\s+/)[0];
      // A detached question-detail copy has no currentSrc. Keep a declared
      // network candidate before removing srcset from that read-only copy.
      if(value && !/^data:/i.test(value))values.push(value);
    }
    if(!warning)values.push(img.getAttribute('src'));
    for (const value of values) {
      if (!value) continue;
      try {
        const url = new URL(value, location.href);
        if (['https:', 'http:', 'blob:'].includes(url.protocol) || /^data:image\//i.test(value)) return url.href;
      } catch { /* Invalid lazy-load values are ignored until Zhihu updates them. */ }
    }
    return '';
  }
  function declaredGif(img) {
    const animated=value=>/\.gif(?:[?#]|$)|^data:image\/gif[;,]/i.test(value||'');
    return ['data-gif','data-gif-url'].some(name=>animated(img.getAttribute(name))) || animated(sourceURL(img));
  }

  function imageCaption(img,boundaryOverride=null) {
    const figure=img.closest('figure');
    const direct=figure?.querySelector('figcaption');
    if(direct?.textContent.trim())return direct;
    const boundary=img.closest(`${QUESTION_BODY},.RichText,.ztext,.zd-card-body,.zd-reading-fallback,.RichContent-inner,.zd-comment-body,.CommentItem-content,.CommentV2-content,.QuestionHeader-detail,.QuestionRichText`)||boundaryOverride;
    if(!boundary)return null;
    let block=figure || img,next;
    for(;;){next=block.nextElementSibling;while(next?.matches('.zd-image-warning-mask'))next=next.nextElementSibling;if(next||!block.parentElement||block.parentElement===boundary)break;block=block.parentElement;}
    while(next?.matches('br,p') && !next.textContent.trim() && !next.querySelector('img,video,iframe'))next=next.nextElementSibling;
    if(!next?.matches('p,figcaption,div,span') || !next.textContent.trim() || next.textContent.trim().length>240 || next.querySelector('img,video,iframe,button,input,svg,math,.katex'))return null;
    const computed=getComputedStyle(next),style={color:computed.color||next.style.color,textAlign:computed.textAlign||next.style.textAlign};
    const named=next.matches('figcaption,[class*="caption" i],[class*="imageDescription" i],[data-caption]');
    const channels=(style.color.match(/[\d.]+/g)||[]).slice(0,3).map(Number);
    const muted=channels.length===3 && Math.min(...channels)>=105 && Math.max(...channels)-Math.min(...channels)<=40;
    const centered=style.textAlign==='center' && muted && (!next.querySelector('a[href]'));
    return named || centered ? next : null;
  }

  function captionFor(img,boundary=null) {
    if (img.closest(GIF) || declaredGif(img)) return {text:'查看动图',caption:imageCaption(img,boundary)};
    const caption = imageCaption(img,boundary);
    if (caption?.textContent.trim()) return { text: caption.textContent.trim(), caption };
    const htmlCaption = img.getAttribute('data-caption');
    // Only data-caption is HTML; literal angle brackets in alt/text stay intact.
    if (htmlCaption) {
      const text = new DOMParser().parseFromString(htmlCaption, 'text/html').body.textContent.trim();
      if (text) return { text, caption };
    }
    return { text: img.getAttribute('alt')?.trim() || '查看图片', caption };
  }

  function resetImage(img, state) {
    if(state.kind==='video')releaseLegacyVideoCover(state);
    state.source.classList.remove('zd-image-source','zd-media-source','zd-video-source');
    state.caption?.classList.remove('zd-caption-source');
    state.placeholder.remove();
    state.lineBreak?.remove();
    if (active === state) closePreview();
    if(images.get(img)===state)images.delete(img);
    if(state.mediaOwner) mediaStates.delete(state.mediaOwner);
    imageStates.delete(state);
  }

  function prepareImage(img) {
    if (img.id === 'zd-preview-image' || img.closest('#zd-image-preview')) return;
    const existing = images.get(img);
    if(img.closest('noscript')) {if(existing)resetImage(img,existing);return;}
    if(img.closest('.zd-title-native-source,.zd-title-media-duplicate,.zd-title-leading-source,.zd-image-warning-mask,'+QUESTION_PREVIEW)) {
      const previousHost=existing?.inlineHost;
      if(existing)resetImage(img,existing);
      if(previousHost?.matches('.zd-media-line') && !previousHost.textContent.trim() && !previousHost.querySelector('img,math,video,iframe,button,input')) {
        previousHost.remove();mediaLines.delete(previousHost);
      }
      return;
    }
    if(img.closest('.zd-media-source') && !existing) return;
    if(img.closest('.zd-badge-source')) {
      if(existing)resetImage(img,existing);
      return;
    }
    if(img.closest(EMBED) && !img.closest(VIDEO)) {
      if(existing)resetImage(img,existing);
      img.classList.add('zd-embed-image');hide(img);return;
    }
    if(img.classList.contains('zd-embed-image'))img.classList.remove('zd-embed-image','zd-hidden');
    if (isFormula(img) || img.closest(`${EDITOR}, ${AUTH}`) || img.matches('.zd-keep-avatar') || img.closest('.zd-user-popover, .ProfileHeader, .MemberPopover, .UserPopover, .UserHoverCard')) {
      if (existing) resetImage(img, existing);
      return;
    }
    if (isEmoji(img)) {
      if (existing) resetImage(img, existing);
      img.classList.add('zd-emoji');
      return;
    }
    const titleLine=img.closest('.zd-title-media-line');
    const video=img.closest(VIDEO);
    if(video) {prepareVideo(video);return;}
    const gif=img.closest(GIF) || (declaredGif(img)?img:null);
    if(gif&&!titleLine) {prepareGif(gif,img);return;}
    if (img.closest('.RichContent-cover')) {
      if (existing) resetImage(img, existing);
      return;
    }
    if (!img.closest(IMAGE_SCOPE) || img.matches('.Avatar, [class*="avatar"], [class*="Avatar"]')) return;
    if (img.closest('.AuthorInfo, .Post-Author, .UserLink, .AuthorInfo-badge, .UserBadge')) return;

    const { text, caption } = captionFor(img);
    let state = existing;
    if (!state) {
      const placeholder = document.createElement('span');
      placeholder.className = 'zd-image-placeholder';
      placeholder.tabIndex = 0;
      placeholder.setAttribute('role', 'img');
      // The user-requested fallback is used only when no original label exists.
      const picture = img.closest('picture');
      let source = picture && picture.querySelectorAll('img').length === 1 && !picture.textContent.trim() ? picture : img;
      // Modern covers use unnamed sizing divs. Collapse image-only shells while
      // retaining any surrounding link and every caption/text node.
      while (source.parentElement?.matches('div, span') &&
        !source.parentElement.matches(`${CONTENT}, ${QUESTION_BODY}, .Post-Main, .Post-Header, .zd-title-media-line, .RichContent-inner, .CommentItem-content, .CommentV2-content, .PinItem-content`) &&
        source.parentElement.children.length === 1 && !source.parentElement.textContent.trim()) {
        source = source.parentElement;
      }
      state = { img, source, placeholder, caption: null };
      images.set(img, state);
      imageStates.add(state);
      placeholders.set(placeholder, state);
    }
    state.titleLine=titleLine;
    if(titleLine) {
      state.inlineHost=titleLine;
      if(state.placeholder.nextSibling!==img)img.before(state.placeholder);
    }
    imageLabel(state,text,imageWarning(img));
    state.placeholder.hidden = false;
    state.source.classList.add('zd-image-source');
    if (caption !== state.caption) state.caption?.classList.remove('zd-caption-source');
    state.caption = caption;
    caption?.classList.add('zd-caption-source');
    if (!state.inlineHost?.isConnected && state.source.previousSibling !== state.placeholder) state.source.before(state.placeholder);

    // Remove only image-sizing wrappers' reserved space, not rich-text structure.
    for (let node = state.source.parentElement, depth = 0; node && depth < 5; node = node.parentElement, depth++) {
      if (node.matches('figure, .RichText-ConditionalImagePortal, .Image-Wrapper-Preview, .Image-PreviewVague, .RichContent-cover, .TitleImage, .Post-TitleImage')) {
        node.classList.add('zd-image-container');
      }
      if (node.matches('.RichText, .ztext, .ContentItem, article')) break;
    }
    if (active === state) updatePreview();
  }

  function mediaShell(owner) {
    let source=owner;
    const boundary=`${CONTENT}, ${QUESTION_BODY}, .ZvideoItem, .RichContent-inner, .CommentItem-content, .CommentV2-content, .PinItem-content, .zd-card-body, .zd-reading-fallback`;
    while(source.parentElement?.matches('div,span,a,section') && !source.parentElement.matches(boundary)) {
      const parent=source.parentElement;
      if(parent.children.length===1 && parent.textContent.trim()===source.textContent.trim()) {source=parent;continue;}
      // Players reserve height on unnamed ancestors which also hold a poster,
      // controls and a source link. Collapse that whole media shell, not only
      // the <video>; never consume an adjacent prose paragraph.
      const siblings=[...parent.childNodes].filter(node=>node!==source && (node.nodeType!==Node.TEXT_NODE || node.textContent.trim()));
      const decoration=node=>{
        if(node.nodeType===Node.TEXT_NODE)return !node.textContent.trim();
        if(!(node instanceof Element) || node.matches(`p,h1,h2,h3,h4,blockquote,li,math,${VIDEO},video,iframe`) || node.querySelector(`p,h1,h2,h3,h4,blockquote,li,math,${VIDEO},video,iframe`))return false;
        if([...(node.matches('img')?[node]:[]),...node.querySelectorAll('img')].some(image=>isFormula(image)||isEmoji(image)||image.matches('.Avatar,.zd-keep-avatar')))return false;
        if(node.matches('img,picture,svg,button,source,[role="button"],.zd-image-placeholder,.zd-image-run-end,[class*="control" i],[class*="poster" i],[class*="cover" i]'))return true;
        if(node.matches('a[href]') && /zvideo|\/video\/|\.mp4(?:[?#]|$)/i.test(node.href))return true;
        if(node.children.length && [...node.childNodes].every(decoration))return true;
        const text=node.textContent.trim();
        return !text || /^(?:\d{1,2}:\d{2}(?:\s*\/\s*\d{1,2}:\d{2})?|播放|暂停|全屏|静音|重播)$/.test(text);
      };
      if(siblings.every(decoration)){source=parent;continue;}
      break;
    }
    return source;
  }
  function absoluteMediaURL(value) {
    if(!value)return '';
    try {const url=new URL(value,location.href);return ['http:','https:','blob:'].includes(url.protocol)?url.href:'';} catch{return '';}
  }
  const legacyVideoRequests=new WeakMap();
  function legacyVideoReference(owner) {
    const parse=globalThis.__ZD_DATA__?.videoReference;if(!parse)return null;
    for(const node of [owner,...owner.querySelectorAll('a[href],iframe')]) {
      const value=node.matches('a[href]')?node.getAttribute('href'):node.matches('iframe')?node.getAttribute('src')||node.getAttribute('data-src'):'';
      const ref=value&&parse(value);if(ref)return ref;
    }
    return null;
  }
  function releaseLegacyVideoCover(state) {
    const cover=state.legacyCover;
    if(cover?.classList.contains('zd-legacy-video-cover')) {
      cover.classList.remove('zd-legacy-video-cover','zd-media-source');
      if(cover.isConnected)queue(cover);
    }
    state.legacyCover=null;
  }
  function legacyVideoCover(owner,metadata) {
    if(!metadata?.poster)return null;
    const token=value=>{
      try {const url=new URL(value,location.href);return /(^|\.)zhimg\.com$/.test(url.hostname)?url.pathname.match(/\/(v2-[a-f\d]{16,})(?=[_.\/]|$)/i)?.[1]||'':'';}catch{return '';}
    };
    const expected=token(metadata.poster);if(!expected)return null;
    let next=mediaShell(owner).nextElementSibling;
    while(next?.matches('.zd-image-placeholder,.zd-image-run-end,br') || next?.matches('p')&&!next.textContent.trim()&&!next.querySelector('img,video,iframe'))next=next.nextElementSibling;
    if(!next?.matches('figure,p') || next.querySelector('video,iframe,math,.katex,button,input'))return null;
    const images=[...next.querySelectorAll('img')].filter(image=>!image.closest('noscript')&&!isFormula(image)&&!isEmoji(image)&&!image.matches('.Avatar,.zd-keep-avatar')&&/^https?:/i.test(sourceURL(image)));
    if(images.length!==1 || token(sourceURL(images[0]))!==expected)return null;
    const walker=document.createTreeWalker(next,NodeFilter.SHOW_TEXT);
    while(walker.nextNode())if(walker.currentNode.nodeValue.trim()&&!walker.currentNode.parentElement.closest('noscript,script,style,figcaption,.zd-caption-source,.zd-image-placeholder'))return null;
    return {source:next,image:images[0],caption:imageCaption(images[0])};
  }
  function requestLegacyVideo(owner,ref) {
    const service=globalThis.__ZD_DATA__?.video;if(!service)return null;
    let record=legacyVideoRequests.get(owner);
    if(record?.id!==ref.id) {
      const state=mediaStates.get(owner);if(state)releaseLegacyVideoCover(state);
      record={id:ref.id,pending:false,data:null,retryAt:0};legacyVideoRequests.set(owner,record);
    }
    if(!record.pending && (!record.data || record.data.expiresAt<=Date.now()) && record.retryAt<=Date.now()) {
      record.pending=true;
      service(ref.id).then(data=>{
        if(legacyVideoRequests.get(owner)!==record || !owner.isConnected || legacyVideoReference(owner)?.id!==ref.id)return;
        record.data=data;record.retryAt=0;queue(owner);
      }).catch(()=>{record.retryAt=Date.now()+15000;}).finally(()=>{record.pending=false;});
    }
    return record.data;
  }
  function bindLegacyVideo(state,ref,metadata) {
    state.legacyRef=ref;state.videoMetadata=metadata;
    if(!ref || state.legacyClickBound)return;
    state.legacyClickBound=true;
    const click=event=>{
      const current=legacyVideoReference(state.mediaOwner),service=globalThis.__ZD_DATA__?.video;
      if(!current || !state.legacyRef || !service || ![0,1].includes(event.button) || event.altKey)return;
      if(current.id===state.legacyRef.id && state.videoMetadata?.expiresAt>Date.now())return;
      // Open synchronously under the user's click; refresh an expired signed
      // file before navigating this tab, without changing the original link.
      event.preventDefault();event.stopPropagation();
      const tab=window.open('about:blank','_blank');if(tab)tab.opener=null;
      service(current.id,{refresh:true}).then(data=>{
        if(state.mediaOwner.isConnected && legacyVideoReference(state.mediaOwner)?.id===current.id) {
          const record=legacyVideoRequests.get(state.mediaOwner);if(record?.id===current.id)record.data=data;
          state.videoMetadata=data;state.legacyRef=current;prepareVideo(state.mediaOwner);
        }
        if(tab&&!tab.closed)tab.location.replace(data.href);
      }).catch(()=>{if(tab&&!tab.closed)tab.location.replace(current.url);});
    };
    state.placeholder.addEventListener('click',click);
    state.placeholder.addEventListener('auxclick',click);
  }
  function prepareLegacyVideos(root) {
    for(const owner of find(root,'a[href],iframe')) {
      if(owner.closest(`${EDITOR},${AUTH},#zd-image-preview,.zd-card-measure-root,.zd-image-placeholder`) || !owner.closest(IMAGE_SCOPE))continue;
      const ref=legacyVideoReference(owner);
      if(ref) {
        if(!owner.classList.contains('zd-legacy-video-source'))owner.classList.add('zd-legacy-video-source');
      } else if(owner.classList.contains('zd-legacy-video-source')) {
        const state=mediaStates.get(owner);if(state)resetImage(state.img,state);
        owner.classList.remove('zd-legacy-video-source');legacyVideoRequests.delete(owner);
      }
    }
  }
  function mediaState(owner,img,kind,label,previewURL,href='') {
    if(!owner.closest(IMAGE_SCOPE) || owner.closest(`${EDITOR},${AUTH}`))return;
    let state=mediaStates.get(owner);
    if(!state) {
      const placeholder=document.createElement(kind==='video'?'a':'span');
      placeholder.className=`zd-image-placeholder${kind==='video'?' zd-video-placeholder':''}`;
      placeholder.tabIndex=0;
      if(!href)placeholder.setAttribute('role','img');
      const source=mediaShell(owner);
      state={img,source,placeholder,caption:null,mediaOwner:owner,kind,previewURL};
      mediaStates.set(owner,state);images.set(img,state);imageStates.add(state);placeholders.set(placeholder,state);
    }
    const source=mediaShell(owner);
    if(source!==state.source) {
      state.source.classList.remove('zd-image-source','zd-media-source','zd-video-source');
      state.source=source;state.inlineHost=null;
    }
    state.previewURL=previewURL;
    imageLabel(state,label,kind==='gif'&&imageWarning(img));
    if(href) {
      if(state.placeholder.getAttribute('href')!==href)state.placeholder.href=href;
      if(state.placeholder.target!=='_blank')state.placeholder.target='_blank';
      if(state.placeholder.rel!=='noopener noreferrer')state.placeholder.rel='noopener noreferrer';
    }
    else if(kind==='video')state.placeholder.removeAttribute('href');
    state.source.classList.add('zd-image-source','zd-media-source');
    if(kind==='video' && !state.source.classList.contains('zd-video-source'))state.source.classList.add('zd-video-source');
    if(!state.inlineHost?.isConnected && state.source.previousSibling!==state.placeholder)state.source.before(state.placeholder);
    for(let node=state.source.parentElement;node&&!node.matches(`${CONTENT}, .ZvideoItem, .RichContent-inner`);node=node.parentElement) {
      node.classList.add('zd-image-container','zd-media-slot');
    }
    if(active===state)updatePreview();
  }
  function prepareGif(owner,img=owner.querySelector('img')) {
    if(!img || owner.closest('noscript') || img.closest('noscript'))return;
    if(owner.closest('.zd-title-native-source,.zd-title-media-duplicate,.zd-image-warning-mask,'+QUESTION_PREVIEW)) {
      const existing=mediaStates.get(owner)||images.get(img);if(existing)resetImage(existing.img,existing);
      return;
    }
    if(isFormula(img)||isEmoji(img)||img.matches('.zd-keep-avatar')||img.closest(`${EDITOR},${AUTH},.zd-user-popover,.ProfileHeader`)) {
      const existing=mediaStates.get(owner)||images.get(img);
      if(existing)resetImage(existing.img,existing);
      if(isEmoji(img))img.classList.add('zd-emoji');
      return;
    }
    const candidates=[];
    for(const node of [owner,img,...owner.querySelectorAll('source,a[href],video,[data-original],[data-src],[data-actualsrc],[data-gif],[data-actualurl]')]) {
      for(const attr of ['data-gif','data-gif-url','data-original','data-actualsrc','data-actualurl','data-src','src','href']) {
        const value=node.getAttribute(attr);if(value)candidates.push(value);
      }
    }
    // GifPlayer's img.src is often the static first-frame thumbnail. Prefer an
    // explicit animated source from any native lazy-load field in the player.
    let url=imageWarning(img)?sourceURL(img):candidates.find(value=>/\.gif(?:[?#]|$)/i.test(value));
    if(!url && !imageWarning(img)) {
      const explicit=[owner,img].flatMap(node=>['data-gif','data-gif-url'].map(name=>node.getAttribute(name))).find(value=>/^data:image\/gif[;,]/i.test(value||''));
      const original=sourceURL(img);
      url=explicit || (/^data:image\/gif[;,]/i.test(original)?original:'');
    }
    if(!url && !imageWarning(img)) {
      const staticURL=sourceURL(img);
      // Zhihu's GifPlayer deliberately requests *_b.jpg/webp as its preview;
      // the same CDN asset's *_b.gif is the player's original animation URL.
      try {const parsed=new URL(staticURL);if(/(^|\.)zhimg\.com$/.test(parsed.hostname) && /_b\.(?:jpe?g|webp|png)$/i.test(parsed.pathname)){parsed.pathname=parsed.pathname.replace(/\.(?:jpe?g|webp|png)$/i,'.gif');url=parsed.href;}}catch{}
      url ||= staticURL;
    }
    mediaState(owner,img,'gif','查看动图',url);
    const state=mediaStates.get(owner),caption=imageCaption(img);
    if(state) {
      if(state.caption!==caption)state.caption?.classList.remove('zd-caption-source');
      state.caption=caption;caption?.classList.add('zd-caption-source');
    }
  }
  function prepareVideo(owner) {
    if(owner.closest('noscript,.zd-image-warning-mask,'+QUESTION_PREVIEW) || !owner.closest(IMAGE_SCOPE))return;
    const outer=owner.parentElement?.closest(VIDEO);
    if(outer?.closest(IMAGE_SCOPE)){prepareVideo(outer);return;}
    const shell=mediaShell(owner);
    const video=owner.matches('video,iframe')?owner:owner.querySelector('video,iframe');
    const poster=shell.querySelector('img');
    if(poster&&isFormula(poster)) {
      const existing=mediaStates.get(owner);
      if(existing)resetImage(existing.img,existing);
      return;
    }
    const image=owner.querySelector('img') || video || owner;
    const card=owner.closest('.ZvideoItem');
    const detail=card?.querySelector('.ContentItem-title a[href*="/zvideo/"],a[itemprop="url"][href*="/zvideo/"]')?.href || card?.querySelector('meta[itemprop="url"][content*="/zvideo/"]')?.getAttribute('content');
    const fileLink=[...(owner.matches('a[href]')?[owner]:[]),...owner.querySelectorAll('a[href]')].map(node=>absoluteMediaURL(node.getAttribute('href'))).find(url=>/\.(?:mp4|webm|mov|m4v|m3u8|mpd)(?:[?#]|$)/i.test(url));
    const mediaURLs=[video?.getAttribute('src'),video?.currentSrc,...[...(video?.querySelectorAll('source[src]')||[])].map(node=>node.getAttribute('src')),video?.getAttribute('data-src'),owner.getAttribute('data-video-src'),owner.getAttribute('data-video-url'),owner.getAttribute('data-src'),fileLink].map(absoluteMediaURL).filter(Boolean);
    const parseLegacy=globalThis.__ZD_DATA__?.videoReference;
    const direct=mediaURLs.find(url=>/\.(?:mp4|webm|mov|m4v|m3u8|mpd)(?:[?#]|$)/i.test(url)) || mediaURLs.find(url=>!parseLegacy?.(url));
    const legacy=!direct?legacyVideoReference(owner):null;
    const metadata=legacy?requestLegacyVideo(owner,legacy):null;
    const related=legacy?legacyVideoCover(owner,metadata):null;
    let href=direct || metadata?.href || legacy?.url || (owner.matches('a[href]')?owner.href:owner.querySelector('a[href*="/zvideo/"],a[href*="/video/"]')?.href || detail || owner.querySelector('a[href]')?.href);
    let cover=video?.getAttribute('poster') || owner.getAttribute('data-poster') || owner.getAttribute('data-thumbnail') || (poster&&sourceURL(poster)) || metadata?.poster;
    if(!cover) for(const node of shell.querySelectorAll('[data-poster],[data-thumbnail],.VideoCard-cover,.VideoCard-thumbnail,.ZVideo-cover')) {
      cover=node.getAttribute('data-poster') || node.getAttribute('data-thumbnail') || getComputedStyle(node).backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1];
      if(cover)break;
    }
    const previewURL=absoluteMediaURL(cover);
    href=absoluteMediaURL(href);
    const caption=owner.hasAttribute('data-zd-video-caption')?null:related?.caption || imageCaption(shell);
    const captionText=owner.getAttribute('data-zd-video-caption') || caption?.textContent.trim() || metadata?.title || '';
    mediaState(owner,image,'video',captionText?'查看视频：'+captionText:'查看视频',previewURL,href);
    // A lazy native player can subsequently mount inside a larger outer owner.
    // Keep one label per actual player shell instead of one for each wrapper.
    const state=mediaStates.get(owner);
    if(state) {
      if(state.legacyCover!==related?.source)releaseLegacyVideoCover(state);
      if(related) {
        const previous=images.get(related.image);if(previous && previous!==state)resetImage(related.image,previous);
        state.legacyCover=related.source;
        if(!related.source.classList.contains('zd-legacy-video-cover'))related.source.classList.add('zd-legacy-video-cover','zd-media-source');
      }
      bindLegacyVideo(state,legacy,metadata);
      if(state.caption!==caption)state.caption?.classList.remove('zd-caption-source');
      state.caption=caption;
      if(caption && !caption.classList.contains('zd-caption-source'))caption.classList.add('zd-caption-source');
      if(state.placeholder.getAttribute('data-zd-video-poster')!==previewURL)state.placeholder.setAttribute('data-zd-video-poster',previewURL);
      if(state.placeholder.getAttribute('data-zd-video-caption')!==captionText)state.placeholder.setAttribute('data-zd-video-caption',captionText);
    }
    if(state && owner.matches('.ZVideoItem-video') && card) {
      if(!state.placeholder.classList.contains('zd-native-video-entry'))state.placeholder.classList.add('zd-native-video-entry');
    }
    if(state)for(const other of [...imageStates]) {
      if(other!==state && other.kind==='video' && state.source.contains(other.source))resetImage(other.img,other);
    }
    state?.source.classList.add('zd-image-source','zd-media-source');
  }

  function hasNormalContent(block) {
    if ([...block.querySelectorAll('img.zd-emoji, img.ee_img, img[eeimg], math, .katex, .MathJax, button, input, video, iframe')].some(node=>!node.closest('.zd-image-source,.zd-media-source,.zd-image-warning-mask,noscript,script,style,template'))) return true;
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    for (let node; (node = walker.nextNode());) {
      // With scripting enabled, native NOSCRIPT stores its fallback IMG HTML
      // as text. It contributes no visible prose or image-separating line.
      if (node.textContent.trim() && !node.parentElement.closest('.zd-image-placeholder, .zd-caption-source, figcaption, .zd-image-source, .zd-image-warning-mask, noscript, script, style, template')) return true;
    }
    return false;
  }
  function normalizeImageLayout() {
    const live=[...imageStates].filter(state=>state.img.isConnected&&state.source.isConnected);
    live.sort((a,b)=>a.source===b.source?0:(a.source.compareDocumentPosition(b.source)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1));
    const sources=new Map(live.map(state=>[state.source,state]));
    const desiredSpacers=new Set(),hosts=new Map();
    const emptyParagraph=node=>node.matches('p:not(.zd-media-line)') && !hasNormalContent(node) && !live.some(state=>node.contains(state.source));
    for (const block of imageBlocks) {
      if (!block.isConnected || hasNormalContent(block) || !live.some(state=>block.contains(state.source))) {
        block.classList.remove('zd-image-block'); imageBlocks.delete(block);
      }
    }
    for (const state of live) {
      if(state.titleLine?.isConnected) {
        state.inlineHost=state.titleLine;
        if(state.placeholder.nextSibling!==state.img)state.img.before(state.placeholder);
        state.lineBreak?.remove();
        continue;
      }
      if(state.kind==='video' && state.mediaOwner?.matches('.ZVideoItem-video')) {
        const card=state.mediaOwner.closest('.ZvideoItem');
        const body=card?.querySelector('.RichContent-inner .RichText:not(.zd-owned-content),.RichContent-inner .ztext:not(.zd-owned-content)');
        if(body && !state.source.contains(body)) {
          const tail=[...body.children].findLast(node=>node.matches('p') && hasNormalContent(node));
          const host=tail || body;
          state.inlineHost=host;
          if(!hosts.has(host))hosts.set(host,[]);
          hosts.get(host).push(state.placeholder);
          state.lineBreak?.remove();
          continue;
        }
      }
      let boundary = state.source.parentElement?.closest(`${QUESTION_BODY}, .RichText, .ztext, .zd-card-body, .zd-reading-fallback, .zd-comment-body, .CommentItem-content, .CommentV2-content, .PinItem-content, .RichContent-inner, .QuestionHeader-detail, .QuestionRichText`) || state.source.parentElement;
      // A paragraph cannot contain the owned fallback paragraph. It is a flow
      // block within its reading container, even when native comment markup
      // puts its content class on each individual paragraph.
      if(boundary?.matches('p'))boundary=boundary.parentElement;
      for (let node=state.source.parentElement; node && node!==boundary; node=node.parentElement) {
        if (node.matches('p, figure, .zd-image-container') && !hasNormalContent(node)) {
          node.classList.add('zd-image-block'); imageBlocks.add(node);
        }
      }
      let block=state.source;
      while(block.parentElement && block.parentElement!==boundary)block=block.parentElement;
      const startsWithMedia=block.matches('p') && (()=>{
        for(let cursor=state.source;cursor && cursor!==block;cursor=cursor.parentElement)for(let sibling=cursor.previousSibling;sibling;sibling=sibling.previousSibling) {
          if(sibling.nodeType===Node.TEXT_NODE && sibling.textContent.trim())return false;
          if(sibling instanceof Element && !sibling.matches('.zd-image-placeholder,.zd-image-run-end,.zd-image-source,.zd-caption-source,br,noscript,script,style,template') && (sibling.textContent.trim() || sibling.matches('img,math,video,iframe') || sibling.querySelector('img,math')))return false;
        }
        return true;
      })();
      let precedingText=false;
      for(let sibling=block.previousSibling;sibling;sibling=sibling.previousSibling) {
        if(sibling.nodeType===Node.TEXT_NODE && sibling.textContent.trim()){precedingText=true;break;}
        if(sibling instanceof Element && !sibling.matches('.zd-image-placeholder,.zd-media-line,.zd-image-source,.zd-image-run-end,br') && hasNormalContent(sibling))break;
      }
      const isolated=!precedingText && (block===state.source || (block.matches('p,figure,div,section,span,a,picture')&&!hasNormalContent(block)) || (startsWithMedia && block.previousElementSibling?.matches('p')));
      state.inlineHost=null;
      if(isolated) {
        let previous=block.previousElementSibling;
        while(previous && (previous.matches('.zd-image-placeholder,.zd-image-run-end,.zd-image-block,.zd-caption-source,figcaption,br') || sources.has(previous) || emptyParagraph(previous))) {
          if(emptyParagraph(previous) || previous.matches('br'))desiredSpacers.add(previous);
          previous=previous.previousElementSibling;
        }
        // The last prose paragraph can sit inside an extra native wrapper.
        // Read its final block, rather than forcing a fresh image-only line.
        let host=previous?.matches('p')?previous:null;
        if(!host && previous && !previous.matches(EMBED)) {
          let tail=previous;
          while(tail.lastElementChild && !tail.matches('p'))tail=tail.lastElementChild;
          if(tail.matches('p'))host=tail;
          else if(previous.matches('div,section') && hasNormalContent(previous) && !previous.querySelector('p,div,section,ul,ol,li,pre,blockquote,h1,h2,h3,h4,h5,h6,table,'+EMBED))host=previous;
        }
        if(host?.querySelector(EMBED))host=null;
        if(!host) {
          host=document.createElement('p');host.className='zd-media-line';block.before(host);mediaLines.add(host);
        }
        state.inlineHost=host;
        if(!hosts.has(host))hosts.set(host,[]);
        hosts.get(host).push(state.placeholder);
        state.lineBreak?.remove();
      } else if(state.source.previousSibling!==state.placeholder)state.source.before(state.placeholder);
      // Native RichText also puts a BR before an image inside an otherwise
      // textual paragraph. Moving isolated image paragraphs did not cover
      // this case; hide only those immediate media separators, preserving the
      // original BR nodes and every line break between prose fragments.
      for(let before=state.placeholder.previousSibling;before;before=before.previousSibling) {
        if(before.nodeType===Node.TEXT_NODE && !before.textContent.trim())continue;
        if(before instanceof Element && before.matches('br')){desiredSpacers.add(before);continue;}
        break;
      }
      function firstToken(node) {
        if (node.nodeType === Node.TEXT_NODE) return node.textContent.trim() ? {type:'text',node} : null;
        if (!(node instanceof Element)) return null;
        if(sources.has(node))return {type:'image',node};
        if (node.matches('.zd-image-source, .zd-media-source, .zd-caption-source, figcaption, .zd-image-run-end, .zd-image-placeholder, .zd-media-line, noscript, script, style, template')) return null;
        if(emptyParagraph(node)){desiredSpacers.add(node);return null;}
        if (node.tagName==='BR') {desiredSpacers.add(node);return null;}
        if (node.matches('img, math, video, iframe, button')) return {type:'text',node};
        for (const child of node.childNodes) {const result=firstToken(child);if(result)return result;}
        return null;
      }
      let token=null;
      for (let cursor=state.source; cursor && cursor!==boundary && !token; cursor=cursor.parentElement) {
        for (let sibling=cursor.nextSibling; sibling && !token; sibling=sibling.nextSibling) token=firstToken(sibling);
      }
      const paragraph=state.placeholder.closest('p');
      const textParagraph=token?.node.nodeType===Node.TEXT_NODE?token.node.parentElement.closest('p'):token?.node.closest('p');
      if(!isolated && token?.type==='text' && paragraph && paragraph===textParagraph) {
        if (!state.lineBreak) {state.lineBreak=document.createElement('br');state.lineBreak.className='zd-image-run-end';}
        if(state.placeholder.nextSibling!==state.lineBreak)state.placeholder.after(state.lineBreak);
      } else state.lineBreak?.remove();
    }
    for(const [host,labels] of hosts) {
      const children=[...host.childNodes].filter(node=>node.nodeType!==Node.TEXT_NODE || node.textContent.trim());
      const tail=children.slice(-labels.length);
      if(tail.length!==labels.length || !labels.every((label,index)=>tail[index]===label))host.append(...labels);
    }
    for(const spacer of imageSpacers)if(!desiredSpacers.has(spacer)){spacer.classList.remove('zd-image-spacer');imageSpacers.delete(spacer);}
    for(const spacer of desiredSpacers){spacer.classList.add('zd-image-spacer');imageSpacers.add(spacer);}
    for(const line of mediaLines)if(!line.isConnected || !line.querySelector('.zd-image-placeholder')){line.remove();mediaLines.delete(line);}
  }

  function prepareEmbeds(root) {
    const candidates=new Set(find(root,EMBED));
    for(const anchor of find(root,'a[href]')) {
      if(!anchor.closest(CONTENT) || anchor.closest(`${EDITOR},${AUTH},${VIDEO},${GIF}`) || anchor.closest('figure,figcaption') || anchor.querySelector('video,iframe') || !anchor.textContent.trim() || anchor.textContent.trim().length>320)continue;
      const explicit=anchor.matches('[data-draft-type="link-card"],[data-draft-type="linkCard"],[data-link-card],[data-card-type="link"],[class*="LinkCard"],[class*="link-card"]');
      if(explicit){candidates.add(anchor);continue;}
      const graphic=!!anchor.querySelector('img,[style*="background-image"]');
      if(!graphic)continue;
      if(anchor.querySelector(MATH) || [...anchor.querySelectorAll('img')].some(image=>isFormula(image)||isEmoji(image)))continue;
      const style=getComputedStyle(anchor);
      const cardDisplay=/^(?:block|flex|inline-flex|grid|inline-grid)$/.test(style.display);
      const painted=parseFloat(style.borderRadius)>0 || parseFloat(style.borderTopWidth)>0 || !['rgba(0, 0, 0, 0)','transparent'].includes(style.backgroundColor);
      if(cardDisplay && painted)candidates.add(anchor);
    }
    for(const embed of candidates) {
      if(!embed.closest(CONTENT) || embed.closest(`${EDITOR},${AUTH},${VIDEO}`) || embed.querySelector(VIDEO))continue;
      embed.classList.add('zd-link-embed');
      for(const image of embed.querySelectorAll('img'))prepareImage(image);
      for(const cover of embed.querySelectorAll('.LinkCard-image,.LinkCard-thumbnail,.LinkCard-cover,.LinkCard-icon,.LinkCard-imageCell,svg,picture,[style*="background-image"]')) {
        // A card may put its title on the same element as a background image.
        // In that case remove only the paint, preserving its title and link.
        if(cover.textContent.trim())cover.classList.add('zd-embed-no-background');else hide(cover);
      }
      for(const node of embed.querySelectorAll('div,span,p,strong,b')) {
        if(!node.textContent.trim() || node.matches('.zd-image-placeholder') || node.querySelector('div,span,p,strong,b'))continue;
        node.classList.add('zd-embed-text');
        for(let parent=node.parentElement;parent && parent!==embed;parent=parent.parentElement)parent.classList.add('zd-embed-text-path');
      }
    }
  }

  function simplifyHeader() {
    for (const header of document.querySelectorAll('.AppHeader, .ColumnPageHeader, header[role="banner"]')) {
      const search = header.querySelector('.SearchBar, [role="search"]');
      if (!search) continue;
      const form = search.querySelector('form') || search;
      search.classList.add('zd-search-root');
      for (let node = search; node && node !== header; node = node.parentElement) {
        node.classList.remove('zd-hidden');
        node.classList.add('zd-header-path');
        for (const sibling of node.parentElement.children) if (sibling !== node) hide(sibling);
      }
      header.classList.add('zd-header');
      for (const input of form.querySelectorAll('input:not([type="hidden"])')) {
        if (input.placeholder) input.setAttribute('placeholder', '');
      }
    }
  }

  function widenArticle() {
    for (const article of document.querySelectorAll('.Post-Main')) {
      for (let node = article.parentElement; node && !node.matches('.Post-content, main, .App-main, body'); node = node.parentElement) {
        node.classList.add('zd-article-path');
      }
    }
  }

  function cleanPromos(root) {
    for (const node of find(root, PROMOS)) {
      if (!node.closest(EDITOR)) {
        hide(node);
        // Remove the empty outer feed row only for an explicitly typed ad card.
        if (!node.closest('.RichText, .ztext')) {
          const row = node.closest('.TopstoryItem, .List-item');
          if (row && !row.querySelector('.AnswerItem, .ArticleItem, .PinItem')) hide(row);
        }
      }
    }
    for (const node of find(root, '.SearchBar-hotSearch, .SearchBar-trending, .SearchBar-hotList, .SearchBar-askButton, .SearchBar-searchRecommend, .AutoComplete-group--hot')) hide(node);
  }

  const PAID_FAST_HINT = /会员|付费|盐选|知识专栏|版权为知乎|解锁|试读|畅阅/;
  const PAID_SYSTEM_COPY = /(?:开通(?:知识|盐选|超级|知乎)?会员[，,、\s]*(?:畅阅|解锁|阅读|查看)(?:完整|全部)内容|成为(?:知识|盐选|知乎)会员后[，,]?\s*你将解锁|©\s*本内容版权为知乎及版权方所有[，,]?\s*(?:正在受版权保护中|侵权必究)|(?:知识|盐选)专栏名\s*[:：]\s*《|完整内容仅限(?:知乎|知识|盐选)?会员|(?:购买|付费|开通(?:知识|盐选|知乎)?会员)(?:后|即可)?(?:解锁|畅阅|阅读)(?:完整|全部)?(?:内容|全文)|(?:免费)?试读(?:已)?结束)/;
  const PAID_CTA_EXACT = /^(?:(?:立即|去)?开通(?:知识|盐选|超级|知乎)?会员(?:\s*[>›»]|$)|(?:最低\s*[\d.]+\s*元\/[天月年]\s*)?开通(?:知识|盐选|超级|知乎)?会员[，,、\s]*(?:畅阅|解锁|阅读|查看)(?:完整|全部)内容(?:\s*[>›»]|$)|解锁(?:剩余|完整|全部)(?:内容|全文)(?:\s*[>›»]|$)|成为(?:知识|盐选|知乎)会员后[，,]?\s*你将解锁|©\s*本内容版权为知乎及版权方所有[，,]?\s*(?:正在受版权保护中|侵权必究)|(?:知识|盐选)专栏名\s*[:：]\s*《)/;
  const PAID_LABEL_EXACT = /^(?:(?:选自\s*)?(?:盐选|知识)专栏|盐选会员|知识会员|会员专享|付费阅读|购买后阅读|盐选故事|盐选科普)$/;
  const PAID_EXTRA_MODULE = /"(?:is_paid|isPaid|has_paywall|hasPaywall|is_vip|isVip|is_salt|content_need_truncated|contentNeedTruncated|need_pay|needPay)"\s*:\s*true|"(?:answer_type|answerType)"\s*:\s*"(?:paid|vip|member|salt)"/i;
  const PROMO_EXTRA_MODULE = /"(?:is_advert|isAdvert|is_ad|isAd|is_promotion|isPromotion)"\s*:\s*true|"(?:card_type|cardType)"\s*:\s*"(?:FeedAdvert|Advert|AdCard)"|"(?:business_type|businessType)"\s*:\s*"(?:ad|advert|commercial|zplus|promotion)"/i;
  const PROMO_DOM_MARKERS = 'a[href*="xg.zhihu.com/plugin/"], a[href*="sugar.zhihu.com/plutus_adreaper"], a[href*="sugar.zhihu.com/glory_adreaper"], .RichText-ADLinkCard, .RichText-ADLinkCardContainer, .RichText-MCNLinkCard, .MCNLinkCard, .RichText-EduCardContainer, [data-draft-type="ad-link-card"], [data-draft-type="mcn-link-card"], [data-za-detail-view-element_name="ADLinkCard"]';
  const PROMO_DECL_EXACT = /^(?:(?:创作声明\s*[:：]\s*)?(?:内容包含\s*)?(?:含?商业推广|含推广内容|品牌合作|品牌特约|商业合作|本内容由品牌方提供)|广告)$/;
  const PAID_HREF_HINT = /\/(?:xen\/market\/vip|vip\/|market\/paid_column|market\/pub\/|market\/remix|salt-vip|knowledge-vip)|(?:vip_purchase|paywall)/i;
  const promoIDs = new Set();
  const isPromoExtraModule = raw => {
    if (!raw || typeof raw !== 'string') return false;
    if (PROMO_EXTRA_MODULE.test(raw)) return true;
    const m = raw.match(/"attached_info(?:_bytes)?"\s*:\s*"([^"]+)"/);
    return Boolean(m && globalThis.__ZD_DATA__?.isPromoAttachedInfo?.(m[1]));
  };
  const hasPromoAncestorAttr = item => {
    const own = item.getAttribute('data-za-extra-module');
    if (own && isPromoExtraModule(own)) return true;
    const outer = item.closest('.TopstoryItem, .SearchResult-Card, .List-item, .AnswerCard') || item.parentElement;
    for (let node = item.parentElement; node && node !== document.body; node = node.parentElement) {
      const attr = node.getAttribute?.('data-za-extra-module');
      if (attr && isPromoExtraModule(attr)) return true;
      if (node === outer) break;
    }
    return false;
  };
  const isPaidEntity = item => {
    if (!item || typeof item !== 'object') return false;
    if (globalThis.__ZD_DATA__?.paid?.(item)) return true;
    if (item.paid_info || item.paidInfo || item.vip_info || item.vipInfo || item.km_paid_info || item.paywall) return true;
    if (item.is_paid === true || item.isPaid === true || item.is_vip === true || item.isVip === true || item.need_pay === true || item.needPay === true || item.has_paid_content === true || item.is_paid_content === true || item.content_need_truncated === true || item.contentNeedTruncated === true) return true;
    if (/^(?:paid|vip|member|salt)$/i.test(String(item.answer_type || item.answerType || ''))) return true;
    if (/^(?:paid|vip|salt|knowledge)$/i.test(String(item.label_info?.type || item.labelInfo?.type || ''))) return true;
    if ((typeof item.paid_type === 'number' && item.paid_type > 0) || (typeof item.paid_type === 'string' && item.paid_type !== '' && item.paid_type !== '0' && item.paid_type !== 'free')) return true;
    const html = item.content || item.content_html || '';
    return typeof html === 'string' && html.length > 0 && PAID_SYSTEM_COPY.test(html);
  };
  let initialDataScript = null;
  function readPaidMetadata() {
    // Use only the page's already-delivered public content metadata, never APIs
    // or account storage. No network interception or changes to page scripts.
    if (!initialDataScript?.isConnected) initialDataScript = document.getElementById('js-initialData');
    const script = initialDataScript;
    if (!script || script.dataset.zdRead) return;
    try {
      const data = JSON.parse(script.textContent);
      const entities = data.initialState?.entities || data.entities || {};
      const isPromoEntity = item => Boolean(globalThis.__ZD_DATA__?.promo?.(item));
      for (const [collection, kind] of [['answers', 'answer'], ['articles', 'article'], ['zvideos', 'zvideo']]) {
        for (const [id, item] of Object.entries(entities[collection] || {})) {
          if (isPaidEntity(item)) paidIDs.add(`${kind}:${id}`);
          else if (isPromoEntity(item)) promoIDs.add(`${kind}:${id}`);
        }
      }
      const roots = [data.initialState?.topstory, data.initialState?.search, data.initialState?.question].filter(Boolean);
      const stack = [...roots];
      while (stack.length) {
        const value = stack.pop();
        if (!value || typeof value !== 'object') continue;
        if (value.id && ['answer', 'article', 'zvideo'].includes(value.type)) {
          if (isPaidEntity(value)) paidIDs.add(`${value.type}:${value.id}`);
          else if (isPromoEntity(value)) promoIDs.add(`${value.type}:${value.id}`);
        }
        for (const child of Object.values(value)) if (child && typeof child === 'object') stack.push(child);
      }
      script.dataset.zdRead = 'true';
    } catch { /* Incomplete SPA JSON is retried when its DOM changes. */ }
  }

  function hidePaidItem(marker, metadata = false) {
    if (marker.closest(EDITOR + ',' + AUTH + ',' + PAID_IDENTITY)) return false;
    // A paywall inside a comment is evidence about that floor only. Linked
    // article IDs and author membership badges are not paid-comment evidence.
    if (marker.closest(PAID_COMMENT_SCOPE)) {
      if (metadata) return false;
      const comment = marker.closest(PAID_COMMENT_ITEM) || marker.closest(PAID_COMMENT_BODY);
      if (comment) { comment.classList.add('zd-paid-hidden'); comment.dataset.zdPaid = 'true'; return true; }
      return false;
    }
    if (marker.closest(PAID_OVERLAY + ',' + EMBED + ',blockquote,pre,code') || metadata && marker.closest(PAID_READING)) return false;
    const item = marker.closest(ITEM);
    if (!item) return false;
    let row = item.closest('.TopstoryItem, .SearchResult-Card, .List-item, .AnswerCard') || item;
    // Search discussion groups can share a painted wrapper. Do not let one
    // paid answer hide unrelated answers sharing that surface.
    const peers = [...row.querySelectorAll(PAID_PRIMARY)].filter(node => !node.closest(PAID_COMMENT_SCOPE + ',' + PAID_READING + ',' + PAID_OVERLAY + ',' + EMBED + ',blockquote,pre,code'));
    if (metadata && !item.matches(PAID_PRIMARY) && peers.length > 1) return false;
    if (peers.some(peer => peer !== item && !item.contains(peer))) row = item;
    const changed = !row.classList.contains('zd-paid-hidden');
    row.classList.add('zd-paid-hidden');
    row.dataset.zdPaid = 'true';
    return changed;
  }

  function hidePaidOverlays(root) {
    const raw = root.textContent || '';
    if (!raw || !/成为(?:知识|盐选|知乎)会员|开通(?:知识|盐选|知乎)?会员|最低\s*[\d.]+\s*元\s*\/\s*天/.test(raw)) return;
    const protectedContent = '.AnswerItem,.ArticleItem,.AnswerCard,.Post-Main,.TopstoryItem,.SearchResult-Card,.List-item,.QuestionHeader,.AppHeader,.ColumnPageHeader';
    for (const node of find(root, 'div, section, aside, [role="dialog"], [role="tooltip"], .Popover-content, .Modal-content').reverse()) {
      if (node.classList.contains('zd-paid-hidden') || node.closest('.zd-paid-hidden') || node.querySelector('.zd-paid-hidden')) continue;
      if (node.closest(ITEM + ',' + PAID_COMMENT_SCOPE + ',' + EDITOR + ',' + AUTH) || node.matches('body,html,main,.App-main,' + protectedContent) || node.querySelector(protectedContent)) continue;
      const txt = node.textContent || '';
      if (txt.length > 600 || !/成为(?:知识|盐选|知乎)会员|开通(?:知识|盐选|知乎)?会员|最低\s*[\d.]+\s*元\s*\/\s*天/.test(txt)) continue;
      const isUpsell = /成为(?:知识|盐选|知乎)会员后[，,]?\s*你将解锁/.test(txt)
        || (/(?:开通(?:知识|盐选|知乎)?会员|最低\s*[\d.]+\s*元\s*\/\s*天)/.test(txt) && /(?:原价|惊喜价|限时|特惠|元\s*\/\s*月|元\s*\/\s*天|知识专栏|盐选专栏|电子书|学术论文|畅阅完整内容|解锁完整内容|畅读全文)/.test(txt));
      if (!isUpsell) continue;
      let shell = node;
      const selfPos = getComputedStyle(node).position;
      if (!/^(?:fixed|absolute|sticky)$/.test(selfPos) && !node.matches('.Popover-content,.Modal,.Modal-content,[role="dialog"],[role="tooltip"]')) {
        for (let parent = node.parentElement, depth = 0; parent && depth < 6 && !parent.matches('body,html,main,.App-main'); parent = parent.parentElement, depth++) {
          if (parent.matches(protectedContent) || parent.querySelector(protectedContent)) break;
          if (parent.children.length > 1 && parent.querySelector('.Popover-content,.Tooltip-content,.Modal-content,[role="dialog"],[role="tooltip"]')) break;
          if (parent.parentElement === document.body && parent.children.length > 1) break;
          const pos = getComputedStyle(parent).position;
          shell = parent;
          if (/^(?:fixed|absolute|sticky)$/.test(pos) || parent.matches('.Popover-content,.Modal,.Modal-content,[role="dialog"],[role="tooltip"]')) break;
        }
      }
      shell.classList.add('zd-paid-hidden');
      shell.dataset.zdPaid = 'true';
    }
  }

  function hidePaidContent(root) {
    let anyChanged = false;
    for (const row of find(root, '.zd-paid-hidden')) {
      row.classList.remove('zd-paid-hidden');
      delete row.dataset.zdPaid;
      anyChanged = true;
    }
    for (const marker of find(root, PAID_MARKERS)) if (hidePaidItem(marker)) anyChanged = true;
    for (const label of find(root, PAID_LABELS)) {
      const text = label.textContent.replace(/\s+/g, ' ').trim();
      if (PAID_LABEL_EXACT.test(text) && hidePaidItem(label)) anyChanged = true;
    }
    const items = find(root, `${ITEM}, [data-zop]`);
    for (const item of items) {
      if (item.closest(PAID_COMMENT_SCOPE + ',' + PAID_OVERLAY + ',' + PAID_IDENTITY + ',' + PAID_READING + ',' + EMBED + ',blockquote,pre,code,' + EDITOR + ',' + AUTH)) continue;
      if (item.classList.contains('zd-paid-hidden') || item.closest('.zd-paid-hidden')) continue;
      const isDetailPost = item.matches('.Post-Main');
      const extra = item.getAttribute('data-za-extra-module');
      if (extra && PAID_EXTRA_MODULE.test(extra)) {
        if (hidePaidItem(item, true)) anyChanged = true;
        continue;
      }
      if (!isDetailPost && hasPromoAncestorAttr(item)) {
        if (hidePaidItem(item, true)) anyChanged = true;
        continue;
      }
      if (!isDetailPost) {
        const promoNode = [...item.querySelectorAll(PROMO_DOM_MARKERS)].find(node =>
          !node.closest(PAID_COMMENT_SCOPE + ',' + PAID_OVERLAY + ',blockquote,pre,code') &&
          (node.closest(ITEM) === item || !node.closest(PAID_PRIMARY) || node.closest(PAID_PRIMARY) === item));
        if (promoNode) {
          if (hidePaidItem(item, true)) anyChanged = true;
          continue;
        }
      }
      if (paidIDs.size || promoIDs.size) {
        const raw = item.getAttribute('data-zop');
        if (raw) {
          try {
            const data = JSON.parse(raw);
            const kind = String(data.type || '').toLowerCase();
            const id = typeof data.itemId === 'number' && !Number.isSafeInteger(data.itemId)
              ? raw.match(/"itemId"\s*:\s*(\d+)/)?.[1] : data.itemId;
            const key = `${kind}:${id}`;
            if (paidIDs.has(key) || (!isDetailPost && promoIDs.has(key))) { if (hidePaidItem(item, true)) anyChanged = true; continue; }
          } catch { /* Unrelated tracking attributes are not content IDs. */ }
        }
        let matchedById = false;
        for (const link of item.querySelectorAll('.ContentItem-title a, .SearchItem-title')) {
          if (link.closest(ITEM) !== item || link.closest(PAID_COMMENT_SCOPE + ',' + PAID_OVERLAY + ',' + PAID_READING + ',' + EMBED + ',blockquote,pre,code')) continue;
          const url = new URL(link.href, location.href);
          const answer = url.pathname.match(/\/answer\/(\d+)/);
          const article = url.hostname === 'zhuanlan.zhihu.com' && url.pathname.match(/^\/p\/(\d+)/);
          const aKey = answer ? `answer:${answer[1]}` : '';
          const pKey = article ? `article:${article[1]}` : '';
          if ((aKey && (paidIDs.has(aKey) || (!isDetailPost && promoIDs.has(aKey)))) || (pKey && (paidIDs.has(pKey) || (!isDetailPost && promoIDs.has(pKey))))) {
            if (hidePaidItem(item, true)) anyChanged = true;
            matchedById = true;
            break;
          }
        }
        if (matchedById) continue;
        const article = location.hostname === 'zhuanlan.zhihu.com' && location.pathname.match(/^\/p\/(\d+)/);
        if (isDetailPost && article && paidIDs.has(`article:${article[1]}`)) {
          if (hidePaidItem(item, true)) anyChanged = true;
          continue;
        }
      }
      // Fast pre-check skips 99%+ of free cards without any inner DOM queries.
      const cardText = item.textContent || '';
      const hasPaidHint = PAID_FAST_HINT.test(cardText);
      const hasPromoHint = !isDetailPost && /商业推广|推广内容|品牌方提供|品牌合作|品牌特约|商业合作|广告/.test(cardText);
      if (!hasPaidHint && !hasPromoHint) continue;
      let paidDetected = false;
      for (const el of item.querySelectorAll('a, button, [role="button"], span, div, p')) {
        if (el.closest(PAID_COMMENT_SCOPE + ',' + PAID_IDENTITY + ',' + EMBED + ',blockquote,pre,code,.ContentItem-title,.Post-Title,.QuestionHeader-title')) continue;
        if (hasPaidHint && el.matches('a[href]') && PAID_HREF_HINT.test(el.getAttribute('href') || '')) {
          const t = el.textContent.replace(/\s+/g, ' ').trim();
          if (t.length <= 120 && /开通|会员|畅阅|解锁|购买|专栏/.test(t)) {
            if (hidePaidItem(el)) anyChanged = true;
            paidDetected = true;
            break;
          }
        }
        if (el.children.length > 4) continue;
        const t = el.textContent.replace(/[\u200b-\u200d\ufeff]/g, '').replace(/\s+/g, ' ').trim();
        if (!t || t.length > 160) continue;
        if (hasPaidHint && (PAID_CTA_EXACT.test(t) || PAID_SYSTEM_COPY.test(t) || (!el.closest(PAID_READING) && PAID_LABEL_EXACT.test(t)))) {
          if (hidePaidItem(el)) anyChanged = true;
          paidDetected = true;
          break;
        }
        if (hasPromoHint && !el.closest(PAID_READING + ',.ContentItem-actions,.RichContent-actions') && PROMO_DECL_EXACT.test(t)) {
          if (hidePaidItem(item, true)) anyChanged = true;
          paidDetected = true;
          break;
        }
      }
      if (paidDetected) continue;
    }
    hidePaidOverlays(root);
    if (anyChanged) globalThis.__ZD_CARDS_SYNC_VOTES__?.();
  }

  function ensurePreview() {
    if(!preview?.isConnected) {
      preview=document.getElementById('zd-image-preview') || document.createElement('div');
      preview.id='zd-image-preview';
      preview.hidden=true;preview.setAttribute('aria-hidden','true');
      if(!preview.isConnected)document.body.append(preview);
    }
    previewImage=preview.querySelector('#zd-preview-image') || document.createElement('img');
    previewImage.id='zd-preview-image';previewImage.alt='';previewImage.hidden=false;
    previewStage=preview.querySelector('.zd-preview-stage') || document.createElement('div');
    previewStage.className='zd-preview-stage';
    if(previewStage.parentElement!==preview)preview.append(previewStage);
    if(previewImage.parentElement!==previewStage)previewStage.append(previewImage);
    previewLoader=previewStage.querySelector('.zd-preview-loader') || document.createElement('div');
    previewLoader.className='zd-preview-loader';previewLoader.setAttribute('role','status');previewLoader.setAttribute('aria-label','图片加载中');
    if(!previewLoader.firstElementChild){const spinner=document.createElement('span');spinner.setAttribute('aria-hidden','true');previewLoader.append(spinner);}
    if(previewLoader.parentElement!==previewStage)previewStage.append(previewLoader);
    // Earlier metadata passes could mistake this owned image for a badge.
    // Restore the preview surface as well as preventing future classification.
    for(const node of [preview,previewImage])node.classList.remove('zd-badge-source','zd-layout-hidden','zd-hidden','zd-image-source','zd-media-source');
    if(!previewListeners.has(preview)) {
      preview.addEventListener('pointerenter',()=>clearTimeout(closeTimer));
      preview.addEventListener('pointerleave',scheduleClose);previewListeners.add(preview);
    }
    if(!previewResizeObserver)previewResizeObserver=new ResizeObserver(()=>{
      if(!active||!preview.classList.contains('zd-preview-loading')||!previewImage.naturalWidth||!previewImage.naturalHeight||previewImage.currentSrc!==previewImage.getAttribute('src'))return;
      // Browsers can learn the intrinsic size from the image header before
      // the download ends. Resize the placeholder without polling the network.
      active.previewSize={url:previewImage.getAttribute('src'),width:previewImage.naturalWidth,height:previewImage.naturalHeight};
      sizePreview(previewImage.naturalWidth,previewImage.naturalHeight);
    });
  }

  function sizePreview(width,height) {
    const scale=Math.min(1,Math.max(1,Math.min(768,innerWidth-36))/width,Math.max(1,innerHeight-36)/height);
    for(const [name,value] of [['width',width*scale],['height',height*scale]]) {
      const pixels=value+'px';
      if(previewStage.style.getPropertyValue('--zd-preview-'+name)!==pixels)previewStage.style.setProperty('--zd-preview-'+name,pixels);
    }
    positionPreview();
  }

  function previewSize(state,url) {
    if(state.previewSize?.url===url)return state.previewSize;
    const valid=(width,height)=>Number.isFinite(width)&&Number.isFinite(height)&&width>0&&height>0;
    const nodes=[...new Set([state.img,state.mediaOwner,state.source])].filter(node=>node instanceof Element);
    for(const node of nodes)if(valid(node.naturalWidth,node.naturalHeight)&&(node.currentSrc||node.getAttribute('src'))===url)return {width:node.naturalWidth,height:node.naturalHeight};
    for(const [w,h] of [['data-rawwidth','data-rawheight'],['data-width','data-height']]) {
      for(const node of nodes) {
        const width=Number(node.getAttribute(w)),height=Number(node.getAttribute(h));
        if(valid(width,height))return {width,height};
      }
    }
    for(const node of nodes)if(node.naturalWidth>1&&node.naturalHeight>1)return {width:node.naturalWidth,height:node.naturalHeight};
    for(const node of nodes) {
      const width=Number(node.getAttribute('width')),height=Number(node.getAttribute('height'));
      if(valid(width,height))return {width,height};
    }
    // Some native excerpts omit size metadata. Reserve space immediately;
    // the same image's intrinsic-size notification replaces this estimate.
    return {width:320,height:200};
  }

  function previewLoading(loading) {
    preview.classList.toggle('zd-preview-loading',loading);
    preview.setAttribute('aria-busy',String(loading));
    if(loading)previewResizeObserver.observe(previewImage);else previewResizeObserver.disconnect();
  }

  function positionPreview() {
    if (!preview || preview.hidden) return;
    const gap = 16;
    const width = preview.offsetWidth;
    const height = preview.offsetHeight;
    let left = pointer.x + gap;
    let top = pointer.y + gap;
    if (left + width > innerWidth - 12) left = pointer.x - width - gap;
    if (top + height > innerHeight - 12) top = pointer.y - height - gap;
    preview.style.left = `${Math.max(12, Math.min(left, innerWidth - width - 12))}px`;
    preview.style.top = `${Math.max(12, Math.min(top, innerHeight - height - 12))}px`;
  }

  function imagePreviewURL(state) {
    const value=state.kind?state.previewURL:sourceURL(state.img);
    if(!value)return '';
    try{return new URL(value,location.href).href;}catch{return '';}
  }

  function updatePreview() {
    if (!active) return;
    const url = imagePreviewURL(active);
    if (!url) {previewVersion++;if(preview){previewLoading(false);preview.hidden=true;preview.setAttribute('aria-hidden','true');}return;}
    ensurePreview();
    const version = ++previewVersion;
    previewImage.onload = () => {
      if (!active || version !== previewVersion || previewImage.getAttribute('src')!==url || !previewImage.complete || !previewImage.naturalWidth || !previewImage.naturalHeight) return;
      active.previewSize={url,width:previewImage.naturalWidth,height:previewImage.naturalHeight};
      previewLoading(false);
      sizePreview(previewImage.naturalWidth,previewImage.naturalHeight);
      preview.hidden = false;preview.setAttribute('aria-hidden','false');
      positionPreview();
    };
    previewImage.onerror = () => { if (version === previewVersion) {previewLoading(false);preview.hidden=true;preview.setAttribute('aria-hidden','true');} };
    preview.hidden=false;preview.setAttribute('aria-hidden','false');
    if(previewImage.getAttribute('src')===url) {
      if(previewImage.complete&&previewImage.naturalWidth)previewImage.onload();
      else if(previewImage.complete)previewImage.onerror();
      else {const size=previewSize(active,url);sizePreview(size.width,size.height);previewLoading(true);}
      return;
    }
    const size=previewSize(active,url);sizePreview(size.width,size.height);previewLoading(true);
    previewImage.src = url;
  }

  function openPreview(state, event) {
    clearTimeout(closeTimer);
    if (event && 'clientX' in event) pointer = { x: event.clientX, y: event.clientY };
    else {
      const rect = state.placeholder.getBoundingClientRect();
      pointer = { x: rect.left, y: rect.bottom };
    }
    if (active !== state) {
      if(previewImage?.complete&&previewImage.naturalWidth&&previewImage.naturalHeight&&previewImage.getAttribute('src')===imagePreviewURL(state))state.previewSize={url:previewImage.getAttribute('src'),width:previewImage.naturalWidth,height:previewImage.naturalHeight};
      active = state;
      // A previously loaded image must still reopen when hovered again.
      if (previewImage) previewImage.removeAttribute('src');
    }
    updatePreview();
    positionPreview();
  }

  function closePreview() {
    clearTimeout(closeTimer);
    active = null;
    previewVersion++;
    previewResizeObserver?.disconnect();
    if (preview) {preview.classList.remove('zd-preview-loading');preview.setAttribute('aria-busy','false');preview.hidden=true;preview.setAttribute('aria-hidden','true');}
  }
  function scheduleClose() { closeTimer = setTimeout(closePreview, 140); }

  document.addEventListener('pointerover', event => {
    const placeholder = event.target.closest?.('.zd-image-placeholder');
    if (placeholder && placeholders.has(placeholder)) openPreview(placeholders.get(placeholder), event);
  });
  document.addEventListener('pointerout', event => {
    if (event.target.closest?.('.zd-image-placeholder') && !preview?.contains(event.relatedTarget)) scheduleClose();
  });
  document.addEventListener('focusin', event => {
    const state = placeholders.get(event.target);
    if (state) openPreview(state);
  });
  document.addEventListener('focusout', event => { if (placeholders.has(event.target)) scheduleClose(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closePreview(); });
  window.addEventListener('scroll', closePreview, { passive: true, capture: true });
  window.addEventListener('resize', closePreview, { passive: true });
  window.addEventListener('pagehide', closePreview);

  const commentOwnerStates = new WeakMap();
  function commentOwnerBadges(root) {
    const items=new Set(find(root,'.zd-comment-item'));
    const enclosing=root.closest('.zd-comment-item');if(enclosing)items.add(enclosing);
    for(const item of items) {
      const previous=commentOwnerStates.get(item),flat=item.classList.contains('zd-comment-flat-head'),head=flat?item:item.querySelector('.zd-comment-head');
      const own=node=>node?.closest('.zd-comment-item')===item;
      const author=head?.querySelector('.zd-comment-author');
      const relation=[...item.querySelectorAll('.zd-comment-relation')].find(own) || null;
      const replyTo=relation?(relation.matches('.zd-comment-reply-to')?relation:relation.querySelector('.zd-comment-reply-to')):null;
      const owned=[...item.querySelectorAll('.zd-comment-owner-badge[data-zd-owned="true"]')].filter(own);
      const sources=new Map();
      const scope=own(head)&&(!relation||head.contains(relation))?head:item;
      if(own(head) && own(author) && !author.closest('.zd-comment-relation,.zd-comment-reply-to')) {
        const nameLink=author.matches('a[href]')?author:author.querySelector('a[href]');
        const replyLink=replyTo?(replyTo.matches('a[href]')?replyTo:replyTo.querySelector('a[href]')):null;
        for(const node of scope.querySelectorAll('span,a,div')) {
          if(!own(node) || node===author || node===nameLink || nameLink?.contains(node) || node===replyTo || node===replyLink || replyLink?.contains(node) || node.closest('.zd-comment-owner-badge,.zd-comment-tools,.zd-comment-meta,.zd-comment-body,button,[role="button"],svg,math'))continue;
          if(node.children.length && ![...node.children].every(child=>child.matches('svg') && !child.textContent.trim()))continue;
          const label=node.textContent.replace(/[\u200b-\u200d\ufeff]/g,'').trim();
          if(!/^(?:楼主|作者|答主)$/.test(label))continue;
          const role=label==='楼主'?'thread':'author';
          if(relation && (relation.contains(node) || !!(relation.compareDocumentPosition(node)&Node.DOCUMENT_POSITION_FOLLOWING)))sources.set('reply:'+role,node);
          else if(author.contains(node) || !!(author.compareDocumentPosition(node)&Node.DOCUMENT_POSITION_FOLLOWING))sources.set('author:'+role,node);
        }
      }
      // The original native role remains hidden and is the sole evidence. Do
      // not infer ownership from matching nicknames, avatars or profile links.
      if(!sources.size) {for(const badge of previous?.badges?.values() || [])badge.remove();for(const badge of owned)badge.remove();commentOwnerStates.delete(item);continue;}
      const badges=new Map();
      for(const [slot,anchor] of [['author',author],['reply',relation]]) {
        if(!anchor || !own(anchor) || !anchor.parentElement)continue;
        let cursor=anchor;
        for(const role of ['author','thread']) {
          const key=slot+':'+role;
          if(!sources.has(key))continue;
          const label=role==='author'?'作者':'楼主';
          let badge=previous?.badges.get(key);
          if(!badge?.isConnected) {
            badge=owned.find(node=>(node.dataset.zdCommentSlot||'author')===slot && (node.dataset.zdCommentRole===role || (!node.dataset.zdCommentRole && node.textContent===label))) || document.createElement('span');
            badge.className='zd-comment-owner-badge';badge.dataset.zdOwned='true';badge.dataset.zdCommentSlot=slot;badge.dataset.zdCommentRole=role;badge.textContent=label;
          }
          if(badge.parentElement!==anchor.parentElement || badge.previousElementSibling!==cursor)cursor.after(badge);
          badges.set(key,badge);cursor=badge;
        }
      }
      const live=new Set(badges.values());
      for(const badge of new Set([...owned,...(previous?.badges?.values() || [])]))if(!live.has(badge))badge.remove();
      commentOwnerStates.set(item,{badges,sources});
    }
  }

  const pending = new Set();
  let chromeDirty = true;
  const observerOptions = {
    subtree: true, childList: true, characterData: true,
    attributes: true, attributeOldValue: true,
    attributeFilter: ['src', 'srcset', 'data-src', 'data-original', 'data-actualsrc', 'data-actualurl', 'data-gif', 'data-gif-url', 'data-caption','data-uncomfortable','data-zd-image-warning', 'alt', 'eeimg', 'data-tex', 'data-formula', 'data-zop', 'data-za-extra-module','poster','data-poster','data-thumbnail','href','data-za-not-track-link','class']
  };
  const OWNED_NODES = '.zd-image-placeholder,.zd-image-run-end,.zd-comment-owner-badge,#zd-image-preview,.zd-card-measure-root,.zd-vote-widget,.zd-zero-action-count,#zd-back-to-top';
  function flush() {
    raf = 0;
    observer.disconnect();
    try {
      if (location.href !== lastURL) { lastURL = location.href; closePreview(); chromeDirty = true; }
      if (chromeDirty) {
        chromeDirty = false;
        simplifyHeader();
        widenArticle();
      }
      readPaidMetadata();
      if (needsImageCleanup) {
        needsImageCleanup = false;
        for (const state of [...imageStates]) {
          if (!state.img.isConnected || !state.source.contains(state.img)) resetImage(state.img, state);
          else if (!state.kind && state.source !== state.img && (state.source.querySelectorAll('img').length !== 1 || state.source.textContent.trim())) {
            resetImage(state.img, state);
            prepareImage(state.img);
          }
        }
      }
      const changed = new Set(pending);
      pending.clear();
      const roots = [...changed].filter(node => {
        for (let parent=node.parentElement;parent;parent=parent.parentElement) if(changed.has(parent))return false;
        return true;
      });
      const paidRoots = new Set();
      let imagesTouched = false;
      for (const root of roots) {
        if (!root.isConnected) continue;
        const warningOriginals=prepareWarningMasks(root);
        for(const image of warningOriginals)if(!root.contains(image)){prepareImage(image);imagesTouched=true;}
        commentOwnerBadges(root);
        prepareDisplayMath(root);
        cleanPromos(root);
        neutralizeAIWords(root);
        // A restored page can retain our old labels without their WeakMap state.
        // Rebuild only owned labels so each native image gets one live preview.
        for(const old of find(root,'.zd-image-placeholder'))if(!placeholders.has(old))old.remove();
        for(const old of find(root,'.zd-media-line'))if(!mediaLines.has(old) && !old.textContent.trim() && !old.querySelector('img,math,video,iframe,button,input'))old.remove();
        prepareLegacyVideos(root);
        prepareEmbeds(root);
        const paidRoot = root.closest('.TopstoryItem, .SearchResult-Card, .List-item, .AnswerCard') || root.closest(ITEM) || root;
        if (!root.closest(PAID_COMMENT_SCOPE) || root.matches(PAID_MARKERS) || root.querySelector(PAID_MARKERS)) paidRoots.add(paidRoot);
        for(const media of find(root, VIDEO)) prepareVideo(media);
        for(const video of find(root,'video,iframe')) if(video.closest(IMAGE_SCOPE)&&!video.closest(VIDEO))prepareVideo(video.closest('.video-box') || video);
        for(const gif of find(root,GIF))prepareGif(gif);
        for (const img of find(root, 'img')) { prepareImage(img); imagesTouched = true; }
      }
      const outerPaid = [...paidRoots].filter(node => {
        for (let p = node.parentElement; p; p = p.parentElement) if (paidRoots.has(p)) return false;
        return true;
      });
      for (const paidRoot of outerPaid) if (paidRoot.isConnected) hidePaidContent(paidRoot);
      if (imagesTouched) normalizeImageLayout();
      if (dirtyDisplayMath.size) refreshDisplayMath();
      if (active && (!active.img.isConnected || !active.placeholder.isConnected)) closePreview();
    } finally {
      observer.observe(document.body, observerOptions);
    }
  }
  function queue(root) {
    if (!(root instanceof Element) || root.closest('#zd-image-preview,.zd-card-measure-root,.zd-vote-widget')) return;
    if (root === document.body || root.matches('.AppHeader,.ColumnPageHeader,.Post-content,.Post-Main') || root.closest('.AppHeader,.ColumnPageHeader')) chromeDirty = true;
    // Lazy media and standalone captions update as separate siblings. Revisit
    // their nearest reading block so their shared flow is reconciled together.
    const nativePlayer=root.closest('.ZVideoItem-video');
    if(nativePlayer?.closest('.ZvideoItem'))root=nativePlayer;
    else if(root.matches('img,source,video,iframe,figure,figcaption,p') || root.closest(EMBED))root=root.closest('.RichText,.ztext,.zd-card-body,.zd-reading-fallback,.RichContent-inner,.zd-comment-body,.CommentItem-content,.CommentV2-content,.QuestionHeader-detail,.QuestionRichText') || root;
    pending.add(root);
    if (!raf) raf = requestAnimationFrame(flush);
  }
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.target.nodeType === Node.ELEMENT_NODE && record.target.closest('#zd-image-preview,.zd-card-measure-root,.zd-image-placeholder,.zd-comment-owner-badge,.zd-vote-widget,.zd-card-summary,.zd-intro')) continue;
      if(record.type==='characterData') {
        const parent=record.target.parentElement;
        if(parent?.closest('.zd-comment-item') && !parent.closest('.zd-comment-owner-badge'))queue(parent);
        continue;
      }
      if (record.type === 'attributes') {
        const target = record.target;
        if (record.attributeName === 'class') {
          const old=String(record.oldValue || '').split(/\s+/);
          const newlyReadable=target.classList.contains('zd-comment-body') && !old.includes('zd-comment-body');
          const newlyComment= ['zd-comment-item','zd-comment-head','zd-comment-author','zd-comment-relation','zd-comment-reply-to','zd-comment-meta'].some(name=>target.classList.contains(name) && !old.includes(name));
          const aiClass=['RichContent-EntityWord','RichText-SearchWord','SearchWord','zd-badge-source'];
          const aiChanged=aiClass.some(name=>target.classList.contains(name)!==old.includes(name));
          if(!newlyReadable && !newlyComment && !aiChanged)continue;
        } else if (['src','srcset','alt','data-src','data-original','data-actualsrc','data-actualurl'].includes(record.attributeName)) {
          if (target.matches('img.Avatar, img[class*="Avatar"], img[class*="avatar"]') || target.closest('.AuthorInfo-avatar,.UserLink-avatar,.ProfileHeader-avatar,.CommentItem-avatar,.CommentV2-avatar')) continue;
        }
        queue(target);
      }
      else {
        if (record.target instanceof Element && record.target.closest('.zd-image-source')) needsImageCleanup = true;
        for (const node of record.addedNodes) {
          if (node instanceof Element && !node.matches(OWNED_NODES)) queue(node);
        }
        if (record.addedNodes.length && [...record.addedNodes].some(node => node.nodeType === Node.TEXT_NODE) && record.target !== document.body) queue(record.target);
        if (record.removedNodes.length) {
          let relevantRemoval = false;
          for (const node of record.removedNodes) {
            if (node instanceof Element && node.matches(OWNED_NODES)) continue;
            if (node instanceof Element && (node.matches('img,.zd-image-source') || node.querySelector('img,.zd-image-source'))) needsImageCleanup = true;
            relevantRemoval = true;
          }
          if (relevantRemoval) {
            if (record.target instanceof Element && record.target !== document.body && record.target !== document.documentElement && record.target.closest(ITEM + ',' + CONTENT + ',' + PAID_COMMENT_SCOPE)) queue(record.target);
            if (active && !active.img.isConnected) closePreview();
          }
        }
        if (record.target instanceof Element && record.target.matches('figcaption')) queue(record.target.closest('figure'));
      }
    }
  });
  observer.observe(document.body, observerOptions);
  document.addEventListener('loadedmetadata',event=>{
    if(event.target.matches?.('video') && event.target.closest(IMAGE_SCOPE))queue(event.target.closest(VIDEO) || event.target);
  },true);
  // Cards own the title row's lifetime; this module owns only image preview
  // registration and retires its earlier inline label for the same source.
  globalThis.__ZD_TITLE_MEDIA__={sync(roots){
    for(const root of Array.isArray(roots)?roots:[roots])if(root instanceof Element && root.isConnected) {
      for(const img of find(root,'img'))prepareImage(img);
      if(!root.matches('.zd-title-media-line,.zd-title-native-source,.zd-title-media-duplicate,.zd-title-leading-source'))queue(root);
    }
  }};
  globalThis.__ZD_IMAGE_LABEL__={sourceURL,describe(image,{boundary}={}){
    if(!image?.matches('img'))return null;
    const description=captionFor(image,boundary),caption=description.text,warning=imageWarning(image);
    return {caption,captionNode:description.caption||null,warning,displayText:(warning?WARNING_PREFIX:'')+caption};
  }};
  window.addEventListener('popstate', () => { closePreview(); chromeDirty = true; queue(document.body); });
  queue(document.body);
})();
