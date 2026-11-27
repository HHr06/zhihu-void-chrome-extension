(() => {
  'use strict';
  function startBackToTop() {
    let button;
    const update = () => {
      const excluded = /\/(?:signin|signup|account|settings|creator|write|consult|captcha|verify|verification|edit|draft)(?:\/|$)/i.test(location.pathname);
      if (!document.body || excluded) {
        if (button && !button.hidden) button.hidden = true;
        return;
      }
      if (!button?.isConnected) {
        button = document.createElement('button');
        button.id = 'zd-back-to-top';
        button.type = 'button';
        button.hidden = true;
        button.title = '回到顶部';
        button.setAttribute('aria-label', '回到顶部');
        button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14M12 20V8m-5 5 5-5 5 5"/></svg>';
        button.addEventListener('click', () => {
          window.scrollTo({top:0, left:window.scrollX, behavior:'instant'});
          update();
        });
        document.body.append(button);
      }
      const hidden = (document.scrollingElement?.scrollTop ?? window.scrollY) <= 0;
      if (button.hidden !== hidden) button.hidden = hidden;
    };
    window.addEventListener('scroll', update, {passive:true});
    window.addEventListener('pageshow', update);
    window.addEventListener('popstate', update);
    window.addEventListener('hashchange', update);
    document.addEventListener('DOMContentLoaded', update, {once:true});
    update();
  }
  function startInitialPaint() {
    const allowed = () => {
      const path = location.pathname;
      if (/\/(?:signin|signup|account|settings|creator|write|consult|captcha|verify|verification|edit|draft)(?:\/|$)/i.test(path)) return false;
      if (location.hostname === 'zhuanlan.zhihu.com') return /^\/p\/\d+\/?$/.test(path);
      return /^\/(?:$|(?:follow|hot|search)\/?$|question\/\d+(?:\/answer\/\d+)?\/?$|(?:people|org)\/[^/]+(?:\/[^/]+)*\/?$|(?:pin|zvideo)\/\d+\/?$)/.test(path);
    };
    const auth = '.SignFlow,.SignContainer,.SignModal,.LoginModal,[class*="Captcha"],[class*="captcha"],[class*="yidun"],[class*="geetest"],iframe[src*="captcha"],iframe[src*="geetest"]';
    if (!allowed() || document.querySelector(auth) || globalThis.__ZD_INITIAL_PAINT__) return;
    const cover = document.createElement('div');
    cover.setAttribute('aria-hidden', 'true');
    cover.dataset.zdInitialPaint = 'pending';
    cover.style.cssText = 'all:initial!important;position:fixed!important;inset:0!important;z-index:2147483647!important;background:#fff!important;pointer-events:none!important;opacity:1!important;visibility:visible!important;display:block!important;contain:strict!important';
    document.documentElement.append(cover);
    const holds = new Set();
    let phase = 'pending', requested = false, quietTimer = 0;
    const setPhase = value => { phase = value;cover.dataset.zdInitialPaint = value; };
    const active = () => phase !== 'visible';
    const open = () => {
      if (!active()) return;
      setPhase('visible');clearTimeout(quietTimer);clearTimeout(deadline);
      observer.disconnect();holds.clear();cover.remove();
      document.removeEventListener('pointerdown', userInput, true);
      document.removeEventListener('keydown', userInput, true);
    };
    const settle = () => {
      clearTimeout(quietTimer);
      if (active() && requested && !holds.size && phase !== 'navigating') quietTimer = setTimeout(open, 180);
    };
    const observer = new MutationObserver(records => {
      if (!allowed() || document.querySelector(auth)) { open();return; }
      if (document.body && records.some(record => record.target === document.body || document.body.contains(record.target))) settle();
    });
    observer.observe(document.documentElement, {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:['class','style','hidden','aria-hidden']});
    const userInput = event => { if (event.isTrusted) open(); };
    document.addEventListener('pointerdown', userInput, {capture:true, passive:true});
    document.addEventListener('keydown', userInput, {capture:true, passive:true});
    // A failed script, blocked request or stalled navigation must never leave
    // the page covered. The deadline belongs to this document, not to a hop.
    const deadline = setTimeout(open, 3500);
    globalThis.__ZD_INITIAL_PAINT__ = Object.freeze({
      ready() {
        if (!active()) return;
        if (!allowed() || document.querySelector(auth)) { open();return; }
        requested = true;
        if (!quietTimer) settle();
      },
      hold() {
        if (!active()) return () => {};
        clearTimeout(quietTimer);quietTimer = 0;
        const token = {};holds.add(token);
        if (phase !== 'navigating') setPhase('holding');
        return () => {
          if (!holds.delete(token)) return;
          if (active() && phase !== 'navigating' && !holds.size) setPhase('pending');
          settle();
        };
      },
      navigating() {
        if (!active()) return;
        clearTimeout(quietTimer);quietTimer = 0;setPhase('navigating');
      },
      get phase() { return phase; }
    });
  }
  function start() {
  if (document.documentElement.dataset.zdTabChrome) return;
  document.documentElement.dataset.zdTabChrome = 'true';
  startInitialPaint();
  startBackToTop();

  const item = String.raw`\d[\d,，]*\s*\+?\s*(?:封(?:新)?私信|条(?:新)?消息|条(?:新)?通知|条私信)`;
  const group = String.raw`[（(]\s*${item}(?:\s*[/／|｜、,，;；]\s*${item})*\s*[）)]`;
  const leading = new RegExp(String.raw`^(?:\s*${group}\s*)+`, 'u');
  const trailing = new RegExp(String.raw`(?:\s*${group}\s*)+$`, 'u');
  const iconURL = chrome.runtime.getURL('favicon-monochrome.ico') + '?style=blue-cap-transparent';
  let head;
  let ownedIcon;
  let queued = false;

  function readingTitle() {
    const path = location.pathname;
    if (/\/(?:signin|signup|account|settings|creator|write|consult|captcha|verify|verification|edit|draft)(?:\/|$)/i.test(path)) return '';
    if (/^\/p\/\d+\/?$/.test(path)) return '文章';
    if (location.hostname === 'zhuanlan.zhihu.com') return '';
    if (/^\/(?:$|(?:follow|hot)\/?$)/.test(path)) return '主页';
    if (/^\/search\/?$/.test(path)) return '搜索';
    if (/^\/question\/\d+(?:\/answer\/\d+)?\/?$/.test(path)) return '问题';
    if (/^\/(?:people|org)\/[^/]+(?:\/[^/]+)*\/?$/.test(path)) return '用户';
    return '';
  }
  function isIcon(node) {
    return node instanceof HTMLLinkElement && node.rel.toLowerCase().split(/\s+/).includes('icon');
  }
  function normalizeIcon(icon) {
    if (icon.getAttribute('href') !== iconURL) icon.setAttribute('href', iconURL);
    if (icon.type !== 'image/x-icon') icon.type = 'image/x-icon';
    if (icon.getAttribute('sizes') !== '32x32') icon.setAttribute('sizes', '32x32');
    if (icon.hasAttribute('media')) icon.removeAttribute('media');
    if (icon.hasAttribute('color')) icon.removeAttribute('color');
  }
  function refresh() {
    queued = false;
    if (head !== document.head) {
      headObserver.disconnect();
      head = document.head;
      if (head) headObserver.observe(head, {subtree: true, childList: true, characterData: true,
        attributes: true, attributeFilter: ['href', 'rel', 'type', 'sizes', 'media', 'color']});
    }
    if (!head) return;
    const title = document.title;
    const cleaned = readingTitle() || title.replace(leading, '').replace(trailing, '');
    if (cleaned !== title) document.title = cleaned;
    for (const icon of head.querySelectorAll('link[rel]')) if (isIcon(icon)) normalizeIcon(icon);
    if (!ownedIcon?.isConnected || ownedIcon.parentElement !== head) {
      ownedIcon = document.createElement('link');
      ownedIcon.rel = 'icon';
      ownedIcon.dataset.zdFavicon = 'true';
      normalizeIcon(ownedIcon);
      head.append(ownedIcon);
    } else {
      if (ownedIcon.rel !== 'icon') ownedIcon.rel = 'icon';
      normalizeIcon(ownedIcon);
    }
  }
  function schedule() {
    if (queued) return;
    queued = true;
    // Unread counts usually change in background tabs, where rAF is paused.
    queueMicrotask(refresh);
  }
  const headObserver = new MutationObserver(schedule);
  new MutationObserver(records => {
    if (document.head !== head || records.some(record => [...record.addedNodes, ...record.removedNodes]
      .some(node => node instanceof Element && node.tagName === 'HEAD'))) schedule();
  }).observe(document.documentElement, {childList: true});
  document.addEventListener('visibilitychange', schedule);
  document.addEventListener('DOMContentLoaded', schedule, {once: true});
  window.addEventListener('pageshow', schedule);
  window.addEventListener('popstate', schedule);
  window.navigation?.addEventListener('currententrychange', schedule);
  schedule();
  }
  if (document.documentElement) start();
  else {
    const ready = new MutationObserver(() => {
      if (!document.documentElement) return;
      ready.disconnect();
      start();
    });
    ready.observe(document, {childList: true});
  }
})();
