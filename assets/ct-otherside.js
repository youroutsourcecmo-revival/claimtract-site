/* Sample Adjuster back office (Dec 21): the other side's phones. Two bare icons in the right-hand menu (homeowner, contractor) open ONE phone per person beside the adjuster's phone; the homeowner's papers and photos open inside that same phone. No words on the phones: the phones do the talking.
   - Content: the person currently open in Messages / Live / My People / My Clients. Each phone is an iframe of the EXISTING working page
     (the homeowner's /binder/ page, the contractor's page), fed the person's name, claim, appointment and chat. Nothing is a look-alike.
   - Nobody open: the sample homeowner (/binder/?c=sample), so the button never opens empty.
   - Opening a conversation thread slides that person's phones up by themselves; leaving the thread takes them away again (unless opened by hand).
   - Every phone: minimize, maximize, close, drag by the top bar, resize from the corner. */
(function () {
  'use strict';
  if (!/^\/backoffice\/sampleadjuster/.test(location.pathname)) return;
  try { if (window.top !== window.self) return; } catch (e) { return; }
  var H = document.documentElement, GAP = 12, MINW = 320, MAXW = 480, HB = 40, NARROW = 760;
  var P = [];            /* open phones: {k, el, hd, fr, min, max, custom, hand, r} */
  var SEL = null, lastM, lastL, sig = '', zTop = 10, savedCw = null, dismissed = {}, autoKey = '';
  var box = null, bar = null, SZ = { w: 0, h: 0 }, tight = false; /* SZ: the one size every other-side phone shares (0 = follow the adjuster's phone) */
  try { var z0 = JSON.parse(localStorage.getItem('ct_os_sz') || 'null'); if (z0 && z0.w) SZ = { w: Math.max(MINW, Math.min(MAXW, +z0.w || 0)), h: +z0.h || 0 }; } catch (e) {}
  function saveSz() { try { localStorage.setItem('ct_os_sz', JSON.stringify(SZ)); } catch (e) {} }

  function narrow() { return innerWidth < NARROW; }
  function frameView() { return H.classList.contains('ctframe'); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }
  var IC = {
    ho: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>',
    ct: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17h18"/><path d="M5 17a7 7 0 0 1 14 0"/><path d="M10 10V6h4v4"/><path d="M3 17v2h18v-2"/></svg>',
    mn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 12h12"/></svg>',
    mx: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };

  var css = document.createElement('style');
  css.textContent =
    '#ctox{position:fixed;z-index:100;overflow:hidden;pointer-events:none;display:none}#ctox.ctoon{display:block}#ctox.ctosc{pointer-events:auto;overflow-x:auto;overflow-y:hidden}' +
    '#ctox .ctop{position:absolute;display:flex;flex-direction:column;pointer-events:auto;background:#0B0B0D;border-radius:34px;padding:0 8px 8px;box-shadow:0 18px 44px rgba(0,0,0,.5),inset 0 0 0 2px #3A3A3C;overflow:hidden;animation:ctoxin .35s ease-out}' +
    '@keyframes ctoxin{from{opacity:0;transform:translateY(60px)}to{opacity:1;transform:none}}' +
    '#ctox .ctoh{flex:none;height:40px;display:flex;align-items:center;justify-content:flex-end;cursor:grab;touch-action:none;color:#C9CDD3;user-select:none}#ctox .ctoh:active{cursor:grabbing}' +
    '#ctox .ctoh:before{content:"";flex:1;height:4px;max-width:56px;margin:0 auto 0 22px;border-radius:2px;background:rgba(255,255,255,.35)}' +
    '#ctox .ctoh button{flex:none;width:40px;height:40px;border:0;margin:0;padding:0;background:transparent;color:#C9CDD3;display:grid;place-items:center;cursor:pointer}#ctox .ctoh button:hover{color:#fff}#ctox .ctoh button:focus-visible{outline:2px solid #fff;outline-offset:-3px}' +
    '#ctox .ctoh svg{width:20px;height:20px}' +
    '#ctox .ctof{flex:1;min-height:0;border:0;width:100%;background:#000;border-radius:0 0 26px 26px;display:block}#ctox .ctop.ctomn .fr{display:none}#ctox .ctop.ctomn{padding-bottom:0;border-radius:20px}' +
    '#ctox .ctoz{position:absolute;right:0;bottom:0;width:40px;height:40px;cursor:nwse-resize;touch-action:none;z-index:3}#ctox .ctoz:after{content:"";position:absolute;right:11px;bottom:11px;width:12px;height:12px;border-right:3px solid rgba(255,255,255,.55);border-bottom:3px solid rgba(255,255,255,.55);border-radius:0 0 8px 0}#ctox .ctop.ctomn .rz{display:none}' +
    '#ctox .ctoe{position:absolute;top:44px;bottom:44px;width:16px;cursor:ew-resize;touch-action:none;z-index:3;display:flex;align-items:center;justify-content:center}#ctox .ctoe.l{left:0}#ctox .ctoe.r{right:0}#ctox .ctoe:before{content:"";width:4px;height:44px;border-radius:2px;background:rgba(255,255,255,.7);opacity:0;transition:opacity .15s}#ctox .ctoe:hover:before,#ctox .ctoe:active:before{opacity:1}@media (pointer:coarse){#ctox .ctoe:before{opacity:.35}}#ctox .ctop.ctomn .ctoe{display:none}#ctox.ctonw .ctoe{display:none}' +
    '#ctox.ctonw{position:fixed;left:0!important;top:0!important;right:0!important;bottom:0!important;width:auto!important;height:auto!important;box-sizing:border-box;background:rgba(0,0,0,.72);pointer-events:auto;overflow-x:auto;overflow-y:hidden;display:none;scroll-snap-type:x mandatory;padding:0}#ctox.ctonw.ctoon{display:flex;gap:10px;padding:8px 14px}' +
    '#ctox.ctonw .ctop{position:relative!important;left:auto!important;top:auto!important;flex:none;width:calc(100vw - 36px)!important;height:calc(100% - 0px)!important;scroll-snap-align:center;max-height:100%}#ctox.ctonw .ctop.ctomn{height:40px!important;align-self:flex-start}#ctox.ctonw .ctoz{display:none}#ctox.ctonw .ctoh{cursor:default}' +
    '#ctox.ctonw .ctop.ctomx{position:fixed!important;left:0!important;top:0!important;width:100vw!important;height:100%!important;border-radius:0;z-index:5}' +
    '#ctox2{position:fixed;right:0;top:36%;z-index:2147483001;display:none;flex-direction:column;background:rgba(20,22,26,.92);border:1px solid rgba(255,255,255,.18);border-right:0;border-radius:14px 0 0 14px;overflow:hidden}' +
    '#ctox2 button{width:44px;height:44px;border:0;padding:0;margin:0;background:transparent;color:#C9CDD3;display:grid;place-items:center;cursor:pointer}#ctox2 button+button{border-top:1px solid rgba(255,255,255,.14)}#ctox2 button[aria-pressed=true]{background:#F5A524;color:#111}#ctox2 svg{width:22px;height:22px}' +
    '@media (max-width:759px){#ctox2{display:flex}}' +
    '#ctview button[data-os]{width:44px;height:44px}#ctview button[data-os] svg{width:22px;height:22px}';
  document.head.appendChild(css);

  /* ---------- who is selected ---------- */
  function poll() {
    var m, l;
    try { m = window.__ctMsg && window.__ctMsg.cur && window.__ctMsg.cur(); } catch (e) {}
    try { l = window.ctLiveTab && window.ctLiveTab.openId && window.ctLiveTab.openId(); } catch (e) {}
    if (m !== lastM) { lastM = m; if (m) SEL = { src: 'm', id: m }; }
    if (l !== lastL) { lastL = l; if (l) SEL = { src: 'l', id: l }; }
    return SEL;
  }
  function data() {
    if (!SEL) return null;
    try {
      if (SEL.src === 'm') {
        var tw = threads().filter(function (x) { return x.id === SEL.id; })[0], M = tw && tw.win && tw.win.__ctMsg && tw.win.__ctMsg.hoData ? tw.win.__ctMsg : window.__ctMsg;
        var r = M && M.hoData && M.hoData(SEL.id); if (r) return r; if (M !== window.__ctMsg && window.__ctMsg && window.__ctMsg.hoData) return window.__ctMsg.hoData(SEL.id);
      }
      if (SEL.src === 'l' && window.ctLiveTab && window.ctLiveTab.hoSrc && window.__ctMsg && window.__ctMsg.adj) {
        var s = window.ctLiveTab.hoSrc(SEL.id), a = window.__ctMsg.adj();
        if (s) return { first: String(s.name || '').split(' ')[0], full: s.name, claim: s.claim, appt: s.appt, adj: a.adj, adjFull: a.adjFull, photo: a.photo, msgs: s.msgs, bk: s.bk || null };
      }
    } catch (e) {}
    return null;
  }
  function sigOf(o) { return o ? o.full + '|' + (o.msgs || []).length + '|' + JSON.stringify((o.msgs || []).slice(-1)).slice(0, 80) + '|' + (o.appt || '') + '|' + (o.bk ? o.bk.state + (o.bk.slots || []).length : '') : 'none'; }
  function srcFor(k, o) {
    var t = Date.now();
    if (k === 'cc') return '/backoffice/sampleadjuster/contractor.html?lbl=' + encodeURIComponent('Contractor') + (o ? '&n=' + encodeURIComponent(o.first) + '&t=' + t : '');
    if (o) { try { localStorage.setItem('ct_hov', JSON.stringify({ first: o.first, claim: o.claim || '', appt: o.appt || '', adj: o.adj || 'Cedric', adjFull: o.adjFull || '', photo: o.photo || '', msgs: o.msgs || [], bk: o.bk || null, at: t })); } catch (e) {} }
    return '/binder/?c=sample&lbl=' + encodeURIComponent('Homeowner') + (o ? '&pv=1' : '') + '&t=' + t;
  }
  function reload() {
    var o = data(); sig = sigOf(o);
    P.forEach(function (p) { p.fr.src = srcFor(p.k, o); });
  }

  /* ---------- layout ---------- */
  function stage() {
    var vw = innerWidth, vh = innerHeight, l, t = 12;
    if (frameView()) {
      var a = document.querySelector('.app'), r = a && a.getBoundingClientRect();
      l = r && r.width ? r.right + 20 : 360;
      var q = document.getElementById('dkq'), qr = q && q.getBoundingClientRect();
      if (qr && qr.width) { var row = q.closest('#dkr'), rr = row ? row.getBoundingClientRect() : qr; t = Math.max(rr.bottom, 112) + 18; }
      else t = 60;
    } else {
      l = Math.min(parseInt(getComputedStyle(H).getPropertyValue('--ctcw')) || 430, vw) + GAP;
    }
    return { l: l, t: t, w: Math.max(0, vw - 60 - l), h: Math.max(300, vh - t - 12) };
  }
  function layout() {
    if (!box) return;
    var n = P.length;
    box.classList.toggle('ctoon', n > 0);
    document.querySelectorAll('[data-os]').forEach(function (b) { var k = b.getAttribute('data-os'); b.setAttribute('aria-pressed', P.some(function (p) { return p.k.charAt(0) === (k === 'ho' ? 'h' : 'c'); }) ? 'true' : 'false'); });
    /* Auto-fit: every phone is the same width. It starts at the adjuster's phone width (or the size he chose), shrinks equally to fit beside the adjuster's phone,
       and when even the smallest size cannot fit two, phones show one at a time (swipe) like a narrow screen. */
    var S0 = stage(), cnt = n + (frameView() ? 0 : 1), avail = innerWidth - 60 - (frameView() ? S0.l : 12);
    var want = SZ.w || (frameView() ? (function () { var a = document.querySelector('.app'), r = a && a.getBoundingClientRect(); return r && r.width ? Math.round(r.width) : 430; })() : (parseInt(localStorage.getItem('ct_sa_cw')) || 430));
    want = Math.max(MINW, Math.min(MAXW, want));
    var fit = Math.floor((avail - GAP * (cnt - 1)) / cnt), W = Math.min(want, fit);
    tight = n > 1 && fit < MINW;
    if (narrow() || tight) { box.classList.add('ctonw'); box.style.cssText = ''; box.classList.toggle('ctoon', n > 0); P.forEach(function (p) { p.el.style.cssText = ''; p.el.classList.toggle('ctomn', !!p.min); p.el.classList.toggle('ctomx', !!p.max); }); return; }
    W = Math.max(MINW, W);
    box.classList.remove('ctonw');
    var S = S0;
    if (!frameView() && n) { if (savedCw === null) savedCw = H.style.getPropertyValue('--ctcw'); H.style.setProperty('--ctcw', W + 'px'); S = stage(); }
    else if (!n && savedCw !== null) { var v = null; try { v = parseInt(localStorage.getItem('ct_sa_cw')); } catch (e) {} H.style.setProperty('--ctcw', (v || 430) + 'px'); savedCw = null; }
    var ph = Math.max(320, Math.min(SZ.h || Math.min(S.h, 880), S.h)), need = n * W + (n - 1) * GAP;
    box.style.cssText = 'left:' + S.l + 'px;top:' + S.t + 'px;width:' + S.w + 'px;height:' + S.h + 'px';
    box.classList.toggle('ctosc', need > S.w);
    var i = 0;
    P.forEach(function (p) {
      var r;
      if (p.max) r = { l: 0, t: 0, w: S.w, h: S.h };
      else if (p.custom) r = { l: p.r.l, t: p.r.t, w: W, h: ph };
      else r = { l: i * (W + GAP), t: 0, w: W, h: ph };
      if (!p.custom) p.r = r; else { p.r.w = W; p.r.h = ph; }
      i++;
      var s = p.el.style; s.left = r.l + 'px'; s.top = r.t + 'px'; s.width = r.w + 'px'; s.height = (p.min ? HB + 8 : r.h) + 'px';
      p.el.classList.toggle('ctomn', !!p.min); p.el.classList.toggle('ctomx', !!p.max);
      if (p.max) p.el.style.zIndex = ++zTop;
    });
    if (P.some(function (p) { return p.max; })) box.scrollLeft = 0;
  }

  /* ---------- phones ---------- */
  function mkBox() {
    if (box) return;
    box = el('div', 'ctox'); box.id = 'ctox'; document.body.appendChild(box);
  }
  function add(k, hand) {
    mkBox();
    var ex = P.filter(function (p) { return p.k === k; })[0];
    if (ex) { if (hand) ex.hand = true; return ex; }
    var o = data(), p = { k: k, hand: !!hand, min: false, max: false, custom: false };
    var e = el('div', 'ctop'), lab = k === 'cc' ? 'Contractor phone' : 'Homeowner phone';
    e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', lab);
    e.innerHTML = '<div class="ctoh"><button type="button" data-a="mn" aria-label="Minimize">' + IC.mn + '</button><button type="button" data-a="mx" aria-label="Maximize or restore">' + IC.mx + '</button><button type="button" data-a="x" aria-label="Close">' + IC.x + '</button></div><iframe class="ctof" title="' + lab + '" allow="autoplay;clipboard-write;web-share"></iframe><div class="ctoe l" aria-label="Make thinner or wider"></div><div class="ctoe r" aria-label="Make thinner or wider"></div><div class="ctoz" aria-label="Resize"></div>';
    p.el = e; p.hd = e.querySelector('.ctoh'); p.fr = e.querySelector('iframe');
    p.fr.src = srcFor(k, o); sig = sigOf(o);
    p.fr.addEventListener('load', function () { if (p.pend) { var m = p.pend; p.pend = null; setTimeout(function () { try { p.fr.contentWindow.postMessage({ ct: 'one-tap', text: m.text, title: m.title }, location.origin); } catch (x) {} }, 900); } });
    e.style.zIndex = ++zTop;
    e.addEventListener('pointerdown', function () { e.style.zIndex = ++zTop; }, true);
    p.hd.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return; ev.stopPropagation();
      var a = b.getAttribute('data-a');
      if (a === 'x') { remove(p, true); return; }
      if (a === 'mn') { p.min = !p.min; if (p.min) p.max = false; }
      if (a === 'mx') { p.max = !p.max; if (p.max) p.min = false; }
      layout();
    });
    drag(p);
    box.appendChild(e); P.push(p); layout(); focusSync();
    return p;
  }
  function remove(p, user) {
    var i = P.indexOf(p); if (i < 0) return; P.splice(i, 1); p.el.remove();
    if (user && (autoKey || SEL)) dismissed[(autoKey || (SEL && SEL.id)) + p.k] = 1;
    P.forEach(function (q) { q.custom = false; });
    layout(); focusSync();
  }
  function drag(p) {
    function begin(ev, mode) {
      if (narrow() || tight || p.max) return; if (ev.button !== undefined && ev.button !== 0) return;
      if (mode === 'm' && ev.target.closest('button')) return;
      ev.preventDefault(); var r0 = { l: p.r.l, t: p.r.t, w: p.r.w, h: p.r.h }, x0 = ev.clientX, y0 = ev.clientY, tg = ev.currentTarget, S = stage();
      try { tg.setPointerCapture(ev.pointerId); } catch (x) {}
      if (mode === 'm') p.custom = true;
      function mv(e) {
        var dx = e.clientX - x0, dy = e.clientY - y0;
        if (mode === 'm') { p.r = { l: Math.max(0, Math.min(Math.max(S.w, box.scrollWidth) - 80, r0.l + dx)), t: Math.max(0, Math.min(S.h - 240, r0.t + dy)), w: r0.w, h: r0.h }; }
        /* every size change applies to all the phones together */
        else if (mode === 'l') SZ.w = Math.max(MINW, Math.min(MAXW, r0.w - dx));
        else if (mode === 'e') SZ.w = Math.max(MINW, Math.min(MAXW, r0.w + dx));
        else { SZ.w = Math.max(MINW, Math.min(MAXW, r0.w + dx)); SZ.h = Math.max(HB + 280, Math.min(S.h, r0.h + dy)); }
        layout();
      }
      function up() { tg.removeEventListener('pointermove', mv); tg.removeEventListener('pointerup', up); tg.removeEventListener('pointercancel', up); if (mode !== 'm') saveSz(); }
      tg.addEventListener('pointermove', mv); tg.addEventListener('pointerup', up); tg.addEventListener('pointercancel', up);
    }
    p.hd.addEventListener('pointerdown', function (e) { begin(e, 'm'); });
    p.el.querySelector('.ctoz').addEventListener('pointerdown', function (e) { begin(e, 'r'); });
    p.el.querySelector('.ctoe.l').addEventListener('pointerdown', function (e) { begin(e, 'l'); });
    p.el.querySelector('.ctoe.r').addEventListener('pointerdown', function (e) { begin(e, 'e'); });
  }

  /* ---------- the two menu icons ---------- */
  function toggle(kind) {
    var keys = kind === 'ho' ? ['hc'] : ['cc']; /* one phone per person (Dec 21): the papers and photos open inside the homeowner's own phone */
    var on = P.filter(function (p) { return keys.indexOf(p.k) >= 0; });
    if (on.length) { on.forEach(function (p) { remove(p, false); }); return; }
    poll(); keys.forEach(function (k) { add(k, true); });
  }
  function mkBtn(kind, lab) {
    var b = el('button', '', IC[kind]); b.type = 'button'; b.setAttribute('data-os', kind); b.setAttribute('aria-label', lab); b.title = lab; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function (e) { e.stopPropagation(); toggle(kind); });
    return b;
  }
  function mkMenus() {
    var v = document.getElementById('ctview');
    if (v && !v.querySelector('[data-os]')) {
      var w = v.querySelector('[data-wr]'), a = mkBtn('ho', 'Homeowner side'), c = mkBtn('ct', 'Contractor side');
      if (w) { v.insertBefore(a, w); v.insertBefore(c, w); } else { v.appendChild(a); v.appendChild(c); }
    }
    if (!document.getElementById('ctox2') && document.body) {
      var d = el('div'); d.id = 'ctox2'; d.appendChild(mkBtn('ho', 'Homeowner side')); d.appendChild(mkBtn('ct', 'Contractor side')); document.body.appendChild(d);
    }
  }

  /* ---------- auto: opening a thread slides that person's phones up; leaving takes them away ---------- */
  function threads() { try { return window.ctThreadWins ? window.ctThreadWins() : []; } catch (e) { return []; } }
  function auto() {
    var inThread = false, id = null, tw = threads();
    try { inThread = window.__ct && window.__ct.cur && window.__ct.cur() === 'thread'; id = window.__ctMsg && window.__ctMsg.cur && window.__ctMsg.cur(); } catch (e) {}
    /* Dec 21: a live conversation (the Live chat card, Join the chat) counts too: the person's phone appears before anything is typed. A contractor conversation brings the contractor phone. */
    var lid = null, pro = false;
    try { lid = window.ctLiveTab && window.ctLiveTab.openId && window.ctLiveTab.openId(); if (lid && !(window.__ct && window.__ct.cur && window.__ct.cur() === 'messages')) lid = null; pro = !!(lid && window.ctLiveTab.isContractor && window.ctLiveTab.isContractor(lid)); } catch (e) { lid = null; }
    var key = narrow() ? '' : tw.length ? tw[tw.length - 1].id : (inThread && id ? id : lid ? 'l:' + lid : '');
    if (key !== autoKey) {
      autoKey = key;
      /* the previous thread's self-opened phones go; ones opened by hand stay */
      P.slice().forEach(function (p) { if (!p.hand) remove(p, false); });
      if (key) {
        poll();
        if (key.indexOf('l:') === 0) { SEL = { src: 'l', id: lid }; lastL = lid; } else { SEL = { src: 'm', id: key }; lastM = key; }
        [pro ? 'cc' : 'hc'].forEach(function (k) { if (!dismissed[key + k]) { add(k, false); } });
      }
    }
  }
  /* ---------- focus: while other-side phones are open, the rest of the workspace is hidden; closing the last phone brings it back exactly as it was ---------- */
  var HIDE = '.ctwp,#ctws,#ctnt,#dkr,.dlv-qr,.dke,#toast,#esb,#esc', HID = null;
  function lastThw() { var x = document.querySelectorAll('.ctthw'); return x[x.length - 1] || null; }
  function exempt(e) { return !!(e.__os || e.classList.contains('ctsw') || (autoKey && e === lastThw())); } /* the conversation window he types in stays, over the adjuster's own column */
  function put(e, v) { if (v === null) { e.style.removeProperty('visibility'); e.style.removeProperty('pointer-events'); } else { e.style.setProperty('visibility', v[0], v[1]); e.style.setProperty('pointer-events', v[2], v[3]); } }
  function focusSync() {
    if (P.length && !HID) {
      HID = new Map();
      document.querySelectorAll(HIDE).forEach(function (e) {
        if (e.closest('#ctox,#ctox2,#ctview,#ctcol,#app') && !e.classList.contains('ctwp')) return;
        if (exempt(e)) return;
        HID.set(e, { v: e.style.getPropertyValue('visibility'), vp: e.style.getPropertyPriority('visibility'), p: e.style.getPropertyValue('pointer-events'), pp: e.style.getPropertyPriority('pointer-events') });
        e.style.setProperty('visibility', 'hidden', 'important'); e.style.setProperty('pointer-events', 'none', 'important');
      });
    } else if (P.length && HID) {
      HID.forEach(function (o, e) { if (exempt(e)) { restore(e, o); HID.delete(e); } }); /* a window the conversation just claimed */
    } else if (!P.length && HID) {
      HID.forEach(function (o, e) { restore(e, o); }); HID = null;
    }
  }
  function restore(e, o) {
    e.style.removeProperty('visibility'); e.style.removeProperty('pointer-events');
    if (o.v) e.style.setProperty('visibility', o.v, o.vp); if (o.p) e.style.setProperty('pointer-events', o.p, o.pp);
  }
  /* the conversation window sits over the adjuster's own column, so the other side's phones have the open space to themselves */
  function nudge() {
    if (narrow() || frameView() || !P.length) return;
    var bx = document.querySelectorAll('.ctthw'), b = bx[bx.length - 1];
    if (!b || b.__os) return; b.__os = 1;
    var w = Math.min(parseInt(getComputedStyle(H).getPropertyValue('--ctcw')) || 430, innerWidth) - 16;
    [['left', 8], ['top', 8], ['width', w], ['height', innerHeight - 16]].forEach(function (x) { b.style.setProperty(x[0], x[1] + 'px', 'important'); });
  }
  function tick() {
    poll(); auto(); nudge(); focusSync();
    if (P.length && sigOf(data()) !== sig) reload();
    if (P.length && !(box && box.classList.contains('ctoon'))) layout();
  }

  addEventListener('resize', function () { if (P.length) layout(); });
  /* Dec 21: a message typed on the homeowner phone lands in the open conversation on the adjuster's side */
  /* Dec 22: the insured answers the booker on the homeowner phone (a time, or None of these); the answer lands in the open thread */
  addEventListener('message', function (e) { try { var d = e.data; if (e.origin !== location.origin || !d || d.ct !== 'ho-time' || !SEL) return; var M = window.__ctMsg;
    if (SEL.src === 'l' && window.ctLiveTab) { if (d.none) window.ctLiveTab.bookerNone(SEL.id); else if (d.slot) window.ctLiveTab.bookerAnswer(SEL.id, d.slot); }
    else if (SEL.src === 'm') { var tw = threads().filter(function (x) { return x.id === SEL.id; })[0], MM = tw && tw.win && tw.win.__ctMsg && tw.win.__ctMsg.bookerAnswer ? tw.win.__ctMsg : M; if (MM && MM.bookerAnswer) { if (d.none) MM.bookerNone(SEL.id); else if (d.slot) MM.bookerAnswer(SEL.id, d.slot); } } } catch (x) {} });
  addEventListener('message', function (e) { try { var d = e.data; if (e.origin !== location.origin || !d || d.ct !== 'ho-msg' || !d.t || !SEL) return; var ok = false; if (SEL.src === 'l' && window.ctLiveTab && window.ctLiveTab.homeSent) ok = window.ctLiveTab.homeSent(SEL.id, d.t); else if (SEL.src === 'm') { var tw = threads().filter(function (x) { return x.id === SEL.id; })[0], M = tw && tw.win && tw.win.__ctMsg && tw.win.__ctMsg.homeSent ? tw.win.__ctMsg : window.__ctMsg; if (M && M.homeSent) ok = M.homeSent(SEL.id, d.t); } } catch (x) {} });
  var tm = setInterval(function () { mkMenus(); tick(); }, 800);
  /* Dec 22: a one-tap message lands in the homeowner phone as an Esther toast over the claim folder (the phone reloads first so the thread already holds the note) */
  function deliver(m) { try { poll(); var p = P.filter(function (q) { return q.k === 'hc'; })[0]; if (p) { p.pend = m; reload(); } else { p = add('hc', true); p.pend = m; } if (p.min) { p.min = false; layout(); } return true; } catch (e) { return false; } }
  window.ctOther = { deliver: deliver, toggle: toggle, count: function () { return P.length; }, refresh: reload, selected: function () { return SEL; } };
})();
