/* Esther toast (founder, Dec 11): no more full Esther videos. Her voice plays while a small WhatsApp-style toast sits in the
   corner: her ToonBee face in a circle that talks with the sound (mouth, a soft bounce and a glow ring driven by the live audio
   level), her words as captions beside it, a pause/play button and an X that stops her.
   Where it sits: inside the app's phone frame (or the full-screen app on a phone) just above the bottom bar; on any other page,
   the bottom-right corner. It steps above any button that would sit under it.

   ctEstherToast.play({ audio: '/path.mp3', vtt: '/path.vtt' (optional), title: 'Binder buttons' (optional), onEnd: fn,
                        host: element (optional), face: '/img.jpg' (optional) })  -> the toast element (el.stop() closes it)
   ctEstherToast.stop()            closes whatever toast is up
   ctEstherToast.lookup(src)       the toast declared for a video path, or null (see TOASTS below)

   SWITCHING A CLIP TO A TOAST: add one line to TOASTS below, keyed by the video (or voice) path the page plays today:
     '/assets/esther/binder-tools.mp4': { audio: '/assets/esther/binder-tools.mp3', vtt: '/assets/esther/binder-tools.vtt', title: 'Binder buttons' },
   Every player that opens Esther today (ctToonEsther, ctEstherClip, the sample-site posts Esther, the homeowner binder explainers)
   checks this list first and plays the toast instead of the video. A single call can also pass toast:{audio,vtt,title} itself, and
   an entry in esther-clips.json can carry "audio" and "vtt" fields. Call it from a tap: phones block sound that starts on its own. */
(function () {
  'use strict';
  if (window.ctEstherToast && window.ctEstherToast.manual) return;

  /* video or voice path the page plays today -> the toast that replaces it (founder approved all six, Dec 11) */
  var E = '/assets/esther/', TV = '?v=1';
  function T(n, title) { return { audio: E + n + '.mp3' + TV, vtt: E + n + '.vtt' + TV, title: title }; }
  var TOASTS = {
    '/assets/toon/esther-late-v2.mp4': T('late-v3', 'Running late'),         /* homeowner running-late card */
    '/assets/esther/late-v3.mp3': T('late-v3', 'Running late'),
    '/assets/esther/thanks.mp3': T('thanks', 'Thank you'),                    /* homeowner thank-you card */
    '/assets/toon/esther-welcome-gs-v2.mp4': T('welcome-video', 'Your welcome video'),   /* app: share card's welcome-video step */
    '/assets/sophia-tools-v8-sp.mp4': T('welcome-app', 'Welcome to your app'),          /* app intro (ct-genie) + app preview card */
    '/assets/sophia-found-v2.mp4': T('google-profile', 'Google profile'),               /* app: Get found kit */
    '/assets/door-avatar-v2.mp4': T('door-pitch', 'Marketing codes')                    /* app: door-ticket lesson */
  };

  var FACE = '/assets/toon/esther-head.jpg';
  /* where the mouth sits on esther-head.jpg (192 x 192) */
  var MX = 116, MY = 105, MW = 22;

  var RM = false; try { RM = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  /* the box itself lives on the page; everything inside it sits in its own shadow root, so app styles never reach it */
  var CSS =
    '.cetst{all:initial;position:fixed;right:16px;bottom:16px;z-index:2147483600;display:block;box-sizing:border-box;width:min(360px,calc(100% - 20px));max-width:360px!important;' +
    'opacity:0;transform:translateY(14px);transition:opacity .3s,transform .3s;-webkit-tap-highlight-color:transparent}' +
    '.cetst.in{opacity:1;transform:none}' +
    '.cetst.abs{position:absolute;left:0;right:0;width:100%!important;max-width:none!important}' +
    '@media (max-width:699px){.cetst:not(.abs){right:10px}}@media (min-width:700px){.cetst:not(.abs){right:24px;bottom:24px}}';
  var IN =
    '.w{position:relative;box-sizing:border-box;display:flex;align-items:center;gap:10px;padding:8px 6px 10px 8px;border-radius:18px;background:rgba(20,22,26,.95);color:#fff;' +
    'box-shadow:0 10px 30px rgba(0,0,0,.35),0 0 0 1px rgba(255,255,255,.08);font:14px/1.35 Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;overflow:hidden;text-align:left}' +
    '.fc{position:relative;flex:none;width:54px;height:54px;border-radius:50%}' +
    'canvas{width:54px;height:54px;border-radius:50%;display:block;background:#2a2c31}' +
    '.rg{position:absolute;inset:-3px;border-radius:50%;box-shadow:0 0 0 2px rgba(245,165,36,.9),0 0 14px rgba(245,165,36,.55);opacity:.35;pointer-events:none}' +
    '.bd{flex:1;min-width:0}' +
    '.hd{display:flex;align-items:baseline;gap:6px;font-size:12.5px;color:#9AA0A8;white-space:nowrap;overflow:hidden}' +
    '.hd b{color:#fff;font-weight:700;font-size:13.5px}.hd span{overflow:hidden;text-overflow:ellipsis}' +
    '.cp{margin-top:2px;min-height:2.7em;font-weight:600;font-size:14.5px;line-height:1.35;color:#fff;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:break-word}' +
    '.cp.dim{color:#C9CDD3;font-weight:500}' +
    '.bt{display:flex;flex-direction:column;flex:none}' +
    'button{all:unset;box-sizing:border-box;width:40px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:12px;color:#fff;cursor:pointer}' +
    'button:hover{background:rgba(255,255,255,.08)}button:focus-visible{outline:2px solid #F5A524;outline-offset:-2px}' +
    'svg{width:18px;height:18px;fill:currentColor}' +
    '.pg{position:absolute;left:0;bottom:0;height:3px;width:0;background:#F5A524;border-radius:0 2px 2px 0}' +
    '.w.m{align-items:flex-start}.w.m .fc{margin-top:2px}.ls{margin-top:2px;max-height:12vh;overflow-y:auto;overscroll-behavior:contain}' +
    '.ln{display:flex;align-items:center;gap:6px;min-height:40px;font-size:14px;line-height:1.35;color:#fff}.li{flex:none;width:24px;height:24px;display:grid;place-items:center;color:#7FF0DC}.li svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.lt{flex:1;min-width:0}' +
    '.ln button.sp{flex:none;width:40px;height:40px}.ln button.sp.on{color:#F5A524}' +
    '.w:not(.mg){flex-direction:column;align-items:stretch;gap:2px;padding:8px 14px 12px;border-radius:18px 18px 0 0;background:var(--zb);color:var(--zt);box-shadow:0 -8px 26px var(--zs),0 0 0 1px var(--zl)}' +
    '.w.l{--zb:#FBF8F1;--zt:#1B2233;--zh:#8A5A00;--zl:#E3DCCB;--zs:rgba(0,0,0,.18)}.w.d{--zb:#141A26;--zt:#F4F5F7;--zh:#E9D6AE;--zl:#2B3550;--zs:rgba(0,0,0,.45)}' +
    '.w:not(.mg) .tp{display:flex;align-items:center;gap:6px}.w:not(.mg) .hd{flex:1;min-width:0;font-size:13px;color:var(--zh)}.w:not(.mg) .hd b{color:var(--zh);font-size:15px}' +
    '.w:not(.mg) .fc{position:absolute;top:-26px;right:104px;width:52px;height:52px}.w:not(.mg) canvas{width:52px;height:52px;box-shadow:0 3px 10px rgba(0,0,0,.35)}.w:not(.mg){overflow:visible;padding-top:12px;max-height:var(--mh,25vh)}.w:not(.mg) .bd{overflow-y:auto;overscroll-behavior:contain;max-height:calc(var(--mh,25vh) - 70px)}.w:not(.mg) .bt{flex-direction:row;align-items:center}' +
    '.w:not(.mg) button{width:40px;height:40px;color:var(--zt)}.w:not(.mg) button.pp{color:var(--zh)}.w:not(.mg) button.pp svg{width:14px;height:14px}' +
    '.w:not(.mg) .cp{color:var(--zt);font-size:16px;line-height:1.5;-webkit-line-clamp:6;min-height:0}.w:not(.mg) .cp.dim{color:var(--zt);opacity:.7}' +
    '.w:not(.mg) .ln,.w:not(.mg) .lt{color:var(--zt)}' +
    '.w:not(.mg) button.sh{width:auto;height:40px;margin:6px 0 0;padding:0 14px 0 10px;gap:6px;border-radius:10px;border:1px solid var(--zl);align-self:flex-start;font:700 14px Inter,system-ui,sans-serif;color:var(--zh)}.w:not(.mg) button.sh svg{width:20px;height:20px}' +
    '.w:not(.mg) button.gp{display:block;width:100%;height:22px;margin:-8px 0 -6px;border-radius:0;background:none;cursor:ns-resize;touch-action:none}.w:not(.mg) button.gp:hover{background:none}.gp i{display:block;width:44px;height:5px;border-radius:3px;margin:9px auto 0;background:var(--zl);filter:brightness(.8)}' +
    '.w:not(.mg) .tx{margin:0;color:var(--zt);font-weight:500;font-size:16px;line-height:1.5;overflow-wrap:break-word}.w:not(.mg) .fc img{display:block;width:52px;height:52px;border-radius:50%;object-fit:cover;box-shadow:0 3px 10px rgba(0,0,0,.35);border:2px solid #F5A524;box-sizing:border-box;background:#0E1726}' +
    '@media (max-width:359px){.cp{font-size:14px}.w{gap:8px}}';
  function addCss(d) { if (d.getElementById('cetst-css')) return; var s = d.createElement('style'); s.id = 'cetst-css'; s.textContent = CSS; (d.head || d.documentElement).appendChild(s); }

  var ICON = {
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
    spk: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9zM16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.3 5.7 12 12l6.3 6.3-1.4 1.4L10.6 13.4 4.3 19.7 2.9 18.3 9.2 12 2.9 5.7 4.3 4.3l6.3 6.3 6.3-6.3z" transform="translate(1.2 0)"/></svg>'
  };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- captions (same WebVTT files the caption engine uses) ---------- */
  function ts(s) { var a = s.trim().split(':').map(parseFloat); return a.length === 3 ? a[0] * 3600 + a[1] * 60 + a[2] : a[0] * 60 + a[1]; }
  function loadVtt(u) {
    if (!u) return Promise.resolve([]);
    return fetch(u).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      var out = []; (t || '').replace(/\r/g, '').split(/\n\n+/).forEach(function (b) {
        var m = b.match(/([\d:.]+)\s*-->\s*([\d:.]+)[^\n]*\n([\s\S]+)/); if (m) out.push([ts(m[1]), ts(m[2]), m[3].trim().replace(/\s*\n\s*/g, ' ')]);
      }); return out;
    }).catch(function () { return []; });
  }

  /* ---------- where it goes ---------- */
  function gcs(e) { return (e.ownerDocument.defaultView || window).getComputedStyle(e); }
  function visible(el) { if (!el || !el.isConnected) return false; var r = el.getBoundingClientRect(); return r.width > 40 && r.height > 40 && gcs(el).display !== 'none'; }
  function pickHost(o) {
    var d = (o.host && o.host.ownerDocument) || document;
    if (o.host && o.host !== d.body && o.host.nodeType === 1) return o.host;
    var app = d.getElementById('app'); if (visible(app)) return app;
    return d.body;
  }
  /* the app's bottom bar: a nav (or bar) that runs along the bottom of the host */
  function barLift(host) {
    if (host === host.ownerDocument.body) return 0;
    var hr = host.getBoundingClientRect(), lift = 0, k = hr.width / (host.offsetWidth || hr.width || 1);
    host.querySelectorAll('nav,#gnav,.nav,[data-bottombar]').forEach(function (n) {
      if (!visible(n) || gcs(n).visibility === 'hidden') return; var r = n.getBoundingClientRect();
      if (r.bottom >= hr.bottom - 6 && r.width >= hr.width * 0.6) lift = Math.max(lift, (hr.bottom - r.top) / (k || 1));
    });
    return lift;
  }
  /* step above any button or link that would sit under the toast */
  function clear(el) {
    var doc = el.ownerDocument; if (!el.isConnected || !doc.elementsFromPoint) return;
    var base = parseFloat(el.style.bottom) || 0;
    for (var n = 0; n < 4; n++) {
      var r = el.getBoundingClientRect(), hit = null;
      [[r.left + 6, r.bottom - 4], [r.right - 6, r.bottom - 4], [r.left + r.width / 2, r.bottom - 4], [r.left + 6, r.top + 4], [r.right - 6, r.top + 4]].forEach(function (p) {
        if (hit) return;
        var list = doc.elementsFromPoint(p[0], p[1]) || [];
        for (var i = 0; i < list.length; i++) {
          var e = list[i]; if (e === el || el.contains(e)) continue;
          var c = e.closest && e.closest('button,a[href],[role=button],input,select,textarea');
          if (c && !el.contains(c) && !c.closest('.cetst,.ctcap') && fixedish(c)) { hit = c; break; }
        }
      });
      if (!hit) return;
      var hr = hit.getBoundingClientRect(), k = r.height / (el.offsetHeight || r.height || 1);
      base += (r.bottom - hr.top + 8) / (k || 1); el.style.bottom = base + 'px';
    }
  }
  /* only controls that stay put (fixed, sticky or absolute in a fixed frame) count; page content scrolls out of the way on its own */
  function fixedish(e) {
    for (var p = e; p && p !== e.ownerDocument.body; p = p.parentElement) { var cs = gcs(p).position; if (cs === 'fixed' || cs === 'sticky') return true; }
    return false;
  }

  /* ---------- the talking face ---------- */
  function Face(cv, img) {
    var cx = cv.getContext('2d'), S = cv.width, sc = S / 192;
    function draw(a) {
      cx.clearRect(0, 0, S, S);
      if (!img.complete || !img.naturalWidth) return;
      cx.drawImage(img, 0, 0, S, S);
      if (a < 0.04) return;
      var drop = a * 9 * sc, mx = MX * sc, my = MY * sc, mw = MW * sc;
      /* the open mouth */
      cx.save(); cx.fillStyle = '#5a1f22';
      cx.beginPath(); cx.ellipse(mx, my + drop * 0.45, mw * (0.82 + a * 0.12), drop * 0.75 + 0.6 * sc, 0, 0, Math.PI * 2); cx.fill();
      cx.fillStyle = 'rgba(255,255,255,.85)'; cx.beginPath(); cx.ellipse(mx, my + 0.5 * sc, mw * 0.55, Math.min(drop * 0.22, 1.6 * sc), 0, 0, Math.PI); cx.fill();
      cx.restore();
      /* the lower lip and chin drop with the sound */
      cx.save(); cx.beginPath(); cx.ellipse(mx, my + 26 * sc + drop, 40 * sc, 27 * sc, 0, 0, Math.PI * 2); cx.clip();
      cx.beginPath(); cx.rect(0, my + 0.8 * sc + drop, S, S); cx.clip();
      cx.drawImage(img, 0, 0, 192, 192, 0, drop, S, S);
      cx.restore();
    }
    return draw;
  }

  /* opposite of the app: dark app gets a light card, light app a dark card */
  function dk(host) { try { var d = host.ownerDocument, r = host.getBoundingClientRect(), L = d.elementsFromPoint(r.left + r.width / 2, r.top + r.height * 0.45) || []; for (var i = 0; i < L.length; i++) { var e = L[i]; if (e.closest && e.closest('.ctfz,.cetst,#toast')) continue; var m = (gcs(e).backgroundColor || '').match(/[\d.]+/g) || []; if (m.length >= 3 && (m.length < 4 || +m[3] > 0.5)) return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) < 140; } return true; } catch (e) { return true; } }
  var cur = null;
  /* the standard toast handle: drag up to grow (to most of the screen), down to shrink, tap to jump between small and big */
  function wireDrag(R, host, win) {
    var g = R.querySelector('.gp'), w = R.querySelector('.w'); if (!g || !w) return; var dr = null;
    function H() { var r = host.getBoundingClientRect(); return host === host.ownerDocument.body ? win.innerHeight : r.height; }
    function setH(px) { var h = H(); px = Math.max(h * .25, Math.min(h * .85, px)); w.style.setProperty('--mh', Math.round(px) + 'px'); }
    g.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); dr = { y: e.clientY, h: w.getBoundingClientRect().height, m: 0 }; try { g.setPointerCapture(e.pointerId); } catch (x) {} });
    g.addEventListener('pointermove', function (e) { if (!dr) return; var dy = dr.y - e.clientY; dr.m = Math.max(dr.m, Math.abs(dy)); setH(dr.h + dy); });
    g.addEventListener('pointerup', function () { if (!dr) return; var mv = dr.m > 6; dr = null; if (!mv) { var h = H(); setH(w.getBoundingClientRect().height > h * .4 ? h * .25 : h * .55); } });
    g.addEventListener('pointercancel', function () { dr = null; }); g.addEventListener('click', function (e) { e.stopPropagation(); });
  }
  function stopCur() { if (cur) { var c = cur; cur = null; c(); } }

  function play(o) {
    o = o || {};
    stopCur();
    var manual = !!(o.lines && o.lines.length);
    if (!o.audio && !manual) { if (o.onEnd) try { o.onEnd(); } catch (e) {} return null; }
    var host = pickHost(o), doc = host.ownerDocument, win = doc.defaultView || window, inApp = host !== doc.body;
    addCss(doc);
    var el = doc.createElement('div'); el.className = 'cetst' + (inApp ? ' abs' : '');
    el.setAttribute('role', 'status'); el.setAttribute('aria-label', 'Esther' + (o.title ? ': ' + o.title : ''));
    var R = el.attachShadow ? el.attachShadow({ mode: 'open' }) : el;
    var LS = '', xb = o.storyBtn || (/door-pitch/.test(o.audio || '') ? 'See what to expect' : '');
    if (manual) o.lines.forEach(function (l, i) { LS += '<div class="ln" data-i="' + i + '"><span class="li">' + (l.icon || '') + '</span><span class="lt">' + esc(l.text) + '</span><button type="button" class="sp" style="display:none" aria-label="Hear this">' + ICON.spk + '</button></div>'; });
    R.innerHTML = '<style>' + IN + '</style><div class="w ' + (dk(host) ? 'l' : 'd') + (manual ? ' m' : '') + '"><button type="button" class="gp" aria-label="Drag up to make this bigger, down to make it smaller"><i></i></button><div class="tp"><div class="hd"><b>Esther</b>' + (o.title ? '<span>&middot; ' + esc(o.title) + '</span>' : '') + '</div><div class="fc"><canvas width="132" height="132" aria-hidden="true"></canvas><i class="rg"></i></div>' +
      '<div class="bt"><button type="button" class="pp" aria-label="Pause">' + ICON.pause + '</button><button type="button" class="x" aria-label="Close">' + ICON.x + '</button></div></div>' +
      '<div class="bd">' + (manual ? '<div class="ls">' + LS + '</div>' : '<div class="cp dim" aria-live="polite">' + esc(o.title ? 'Talking about ' + o.title.toLowerCase() : 'Talking...') + '</div>') + '</div>' + (xb ? '<button type="button" class="sh xb">' + esc(xb) + '</button>' : '') + '<i class="pg"></i></div>';
    var Q = function (q) { return R.querySelector(q); }; wireDrag(R, host, win);
    var xbEl = Q('.xb'); if (xbEl) xbEl.addEventListener('click', function (e) { e.stopPropagation(); stopCur(); try { window.ctFoundToast.open('STORY'); } catch (x) {} });
    var cv = Q('canvas'), ring = Q('.rg'), fc = Q('.fc'), cp = Q('.cp'), pp = Q('.pp'), pg = Q('.pg');
    var img = new Image(); img.src = o.face || FACE; var draw = Face(cv, img); img.onload = function () { draw(0); };

    var au = new Audio(); au._ctNoCap = true; if (!manual) { au.preload = 'auto'; au.src = o.audio; } else au.preload = 'none';
    var live = true, full = false, raf = 0, cues = [], lastLine = null, lvl = 0, an = null, buf = null, ac = null;
    if (!manual) loadVtt(o.vtt).then(function (c) { cues = c; if (c.length && cp) { cp.textContent = c.map(function (q) { return q[2]; }).join(' '); cp.classList.remove('dim'); full = true; } });

    function setLine(t) { if (manual || full || t === lastLine) return; lastLine = t; if (t) { cp.textContent = t; cp.classList.remove('dim'); } }
    function level() {
      if (an) { an.getByteTimeDomainData(buf); var s = 0; for (var i = 0; i < buf.length; i++) { var d = (buf[i] - 128) / 128; s += d * d; } return Math.min(1, Math.sqrt(s / buf.length) * 5.5); }
      /* no Web Audio: a gentle made-up talking rhythm while it plays */
      var t = au.currentTime; return 0.35 + 0.3 * Math.sin(t * 17) * Math.sin(t * 5.3);
    }
    function frame() {
      raf = 0; if (!live) return;
      var t = au.currentTime, line = '';
      for (var j = 0; j < cues.length; j++) { if (t >= cues[j][0] && t < cues[j][1]) { line = cues[j][2]; break; } }
      if (line) setLine(line);
      if (au.duration) pg.style.width = Math.min(100, t / au.duration * 100) + '%';
      var target = au.paused ? 0 : level(); if (target < 0.08) target = 0;
      lvl += (target - lvl) * (target > lvl ? 0.55 : 0.25);
      if (!RM) { draw(lvl); fc.style.transform = 'scale(' + (1 + lvl * 0.06).toFixed(3) + ') translateY(' + (-lvl * 1.5).toFixed(2) + 'px)'; ring.style.opacity = (0.3 + lvl * 0.7).toFixed(2); }
      if (!au.paused) raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf && live) raf = requestAnimationFrame(frame); }

    function finish(ended) {
      if (!live) return; live = false; if (cur === finish) cur = null;
      cancelAnimationFrame(raf); try { au.pause(); } catch (e) {} try { ac && ac.close(); } catch (e) {}
      doc.documentElement.classList.remove('ct-esther-talk');
      el.classList.remove('in'); setTimeout(function () { try { el.remove(); } catch (e) {} }, 320);
      if (ended && o.onEnd) try { o.onEnd(); } catch (e) {}
      if (!ended && o.onClose) try { o.onClose(); } catch (e) {}
    }
    el.stop = function () { finish(false); };
    el.audio = au;   /* callers that sync things to her words read el.audio.currentTime */
    cur = el.stop;

    function setPP() { var p = au.paused; pp.innerHTML = p ? ICON.play : ICON.pause; pp.setAttribute('aria-label', p ? 'Play' : 'Pause'); }
    au.addEventListener('playing', function () { setPP(); kick(); });
    au.addEventListener('pause', function () { setPP(); kick(); });
    au.addEventListener('ended', function () { pg.style.width = '100%'; if (manual) { lineEnded(); return; } setTimeout(function () { finish(true); }, 500); });
    /* the voice file isn't there (or won't play): close quietly (a written toast stays; only the X closes it) */
    au.addEventListener('error', function () { if (!manual) { finish(false); return; } if (curI >= 0 && sps[curI]) { voiced[curI] = false; sps[curI].style.display = 'none'; chain = false; curI = -1; sync(); } });
    pp.addEventListener('click', function (e) { e.stopPropagation(); if (au.paused) start(); else au.pause(); });
    el.x = Q('.x'); el.x.addEventListener('click', function (e) { e.stopPropagation(); try { window.track && track('esther_toast_close', { at: Math.round(au.currentTime) }); } catch (_) {} finish(false); });
    el.addEventListener('click', function (e) { e.stopPropagation(); });

    function start() {
      if (!ac && !RM) {
        try {
          var AC = window.AudioContext || window.webkitAudioContext;
          if (AC) { ac = new AC(); var src = ac.createMediaElementSource(au); an = ac.createAnalyser(); an.fftSize = 512; buf = new Uint8Array(an.fftSize); src.connect(an); an.connect(ac.destination); }
        } catch (e) { an = null; }
      }
      try { ac && ac.state === 'suspended' && ac.resume(); } catch (e) {}
      var p = au.play(); if (p && p.catch) p.catch(function () { setPP(); });
    }

    /* written toast (Dec 21): the words stay until the X is tapped, no timer; a speaker shows on a line only once its voice file is really there; sound only on a tap */
    var sps = [], voiced = [], curI = -1, chain = false;
    function sync() { sps.forEach(function (b, i) { if (!b) return; var on = i === curI && !au.paused; b.innerHTML = on ? ICON.pause : ICON.spk; b.classList.toggle('on', on); b.setAttribute('aria-label', on ? 'Pause' : 'Hear this'); }); }
    function playLine(i) {
      if (!voiced[i]) return false;
      if (curI === i && !au.paused) { au.pause(); chain = false; sync(); return true; }
      curI = i; au.src = o.lines[i].audio; start(); sync(); return true;
    }
    function lineEnded() {
      var n = curI;
      if (chain) { for (var j = n + 1; j < voiced.length; j++) if (voiced[j]) { playLine(j); return; } chain = false; }
      curI = -1; sync();
    }
    au.addEventListener('playing', sync); au.addEventListener('pause', sync);
    el.playLine = playLine;
    el.readAll = function () { for (var j = 0; j < voiced.length; j++) if (voiced[j]) { chain = true; playLine(j); return true; } return false; };
    if (manual) {
      o.lines.forEach(function (l, i) {
        var b = R.querySelector('.ln[data-i="' + i + '"] .sp'); sps[i] = b; voiced[i] = false;
        b.addEventListener('click', function (e) { e.stopPropagation(); chain = false; playLine(i); });
        if (l.voiced && l.audio) { voiced[i] = true; b.style.display = 'flex'; }
        if (!l.audio) return;
        var pr = new Audio(); pr.preload = 'metadata';
        pr.addEventListener('loadedmetadata', function () { voiced[i] = true; b.style.display = 'flex'; });
        pr.src = l.audio;
      });
      pp.style.display = 'none';
    }
    host.appendChild(el);
    var lift = barLift(host);
    el.style.bottom = inApp ? lift + 'px' : 'calc(' + (win.innerWidth >= 700 ? 24 : 16) + 'px + env(safe-area-inset-bottom))';
    doc.documentElement.classList.add('ct-esther-talk');
    requestAnimationFrame(function () { if (!inApp) el.style.bottom = (parseFloat(gcs(el).bottom) || 16) + 'px'; clear(el); el.classList.add('in'); });
    if (!manual) { start(); setPP(); }
    return el;
  }

  /* ---------- one-tap message toast (Ezekiel Dec 22) ----------
     Thanks, running late, inspection reminder, checking in, referral thanks: these go to people who already have a claim folder and
     arrive as ONE extra Esther toast inside that folder. Esther stands in the corner (a still today; o.loop = a keyed green-screen
     webm slots in the same corner when the clip exists). Her words are always on screen. Only the X closes it, no timer.
     A bare play button stays pinned beside the text: it plays just this message, pauses, and replays.
     Voice order: o.audio (the box voice file) -> o.voice(text) returning a promise of a file link -> window.ctBoxVoice.say(text)
     -> the phone's own voice (the app's existing speechSynthesis read-aloud). The voice follows the homeowner chat's speaker setting (ct_ho_speaker, on unless set to 0; o.speakerOn overrides): on = it starts by itself, and if the browser refuses, on the first tap or key on the page; off = quiet, tap the play icon. */
  var MSGCSS =
    '.cetst:has(.mg){overflow:visible}' +
    '.w.mg{overflow:visible;align-items:stretch;gap:6px;padding:8px 2px 8px 12px;border-radius:18px;background:#14161A;border:1px solid rgba(255,255,255,.14)}' +
    '.mg .bd{display:flex;flex-direction:column;min-width:0;flex:1;padding-top:2px}' +
    '.mg .tx{margin-top:3px;max-height:106px;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.45) transparent;color-scheme:dark;font-weight:400;font-size:15px;line-height:1.42;color:#fff;overflow-wrap:break-word;padding-right:2px}' +
    '.mg .bt{justify-content:flex-start;gap:2px;padding-top:0}' +
    '.mg button{width:44px;height:44px;border-radius:0;background:none;color:#fff}.mg button:hover{background:none}.mg button svg{width:22px;height:22px}.mg button.x svg{width:24px;height:24px}' +
    '.co{position:relative;flex:none;width:76px;align-self:flex-end;margin-bottom:-8px;margin-top:-30px;pointer-events:none}.co img.st{position:absolute;left:0;top:0;width:76px;height:108px;display:block}.co canvas{display:block;position:relative;width:76px;height:108px;border-radius:0;background:transparent}.co video{position:absolute;width:2px;height:2px;opacity:0;pointer-events:none;left:0;top:0}';

  /* Esther in the corner: two silent green-screen clips (arms folded = idle, mouth moving = talk), keyed live on a small canvas.
     The clips drift sideways, so each frame is shifted back by a measured per-frame offset (CT_ID / CT_TK: her head's x every 1/8 s, in source px)
     which keeps her standing still, also across the idle <-> talk swap. Loops and swaps crossfade (0.5 s / 0.2 s) so nothing jumps. */
  var CLIP = { idle: '/assets/toon/esther-corner/esther-idle.mp4?v=1', talk: '/assets/toon/esther-corner/esther-talk.mp4?v=1' };
  var TRK = {
    idle: [420,422,424,426,428,430,430,431,431,430,430,428,426,427,429,432,435,438,440,442,444,446,448,450,452,453,454,455,456,456,456,456,456,457,457,457,457,457,457,456,456,456,456,456,456,456,456,456,457,457,456,456,456,456,456,456],
    talk: [420,423,425,425,424,425,426,427,427,428,427,427,427,427,427,427,427,427,427,427,427,427,427,427,427,427,427,427,427,427,427,427,427,427,427,427,426,426,426,427,428,429,429,429,429,430,430,430,429,429,430,431,431,431,431,431]
  };
  var CW = 190, CH = 270, CX0 = 440, HEAD = 6;   /* the crop in the 864x480 source: 240 wide centred on x=440, top 330 rows (waist up), 8 px of head room */
  function Corner(host, o, RMo) {
    var cv = document.createElement('canvas'), W = 152, H = 216; cv.width = W; cv.height = H; cv.setAttribute('aria-hidden', 'true');
    var st = document.createElement('img'); st.className = 'st'; st.alt = ''; st.src = o.still || '/assets/toon/esther-corner/esther-still.png?v=1'; host.appendChild(st); host.appendChild(cv); var shown = false;
    var cx = cv.getContext('2d'), tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H;
    var tx = tmp.getContext('2d', { willReadFrequently: true }), key = document.createElement('canvas'); key.width = W; key.height = H;
    var kx = key.getContext('2d');
    var src = { idle: o.idle || CLIP.idle, talk: o.talk || CLIP.talk }, pool = { idle: [], talk: [] }, dead = false, alive = true;
    function mk(kind) {
      var v = document.createElement('video'); v.muted = true; v.defaultMuted = true; v.loop = false; v.playsInline = true; v.preload = 'auto';
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.setAttribute('aria-hidden', 'true');
      v.src = src[kind]; v.onerror = function () { dead = true; }; host.appendChild(v); return v;
    }
    pool.idle = [mk('idle'), mk('idle')]; pool.talk = [mk('talk')]; pool.talk.push(mk('talk'));
    var kind = 'idle', want = 'idle', main = pool.idle[0], inc = null, incKind = '', incAt = 0, fadeMs = 0, raf = 0;
    function go(v) { try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
    function off(k, t) { var a = TRK[k], f = Math.max(0, t) * 8, i = Math.min(a.length - 1, Math.floor(f)), j = Math.min(a.length - 1, i + 1), w = f - i; return CX0 - (a[i] * (1 - w) + a[j] * w); }
    /* draw one video frame, cropped and keyed, into the key canvas */
    function frame(v, k) {
      var dx = off(k, v.currentTime), sc = W / CW;
      tx.clearRect(0, 0, W, H);
      try { tx.drawImage(v, CX0 - CW / 2 - dx, -HEAD, CW, CH, 0, 0, W, H); } catch (e) { return false; }
      var im = tx.getImageData(0, 0, W, H), d = im.data;
      for (var i = 0; i < d.length; i += 4) {
        var r = d[i], g = d[i + 1], b = d[i + 2], m = r > b ? r : b, df = g - m;
        if (df > 30) {
          var a = (100 - df) / 70; a = a < 0 ? 0 : a > 1 ? 1 : a;
          d[i + 3] = d[i + 3] * a; d[i + 1] = m + 6;                    /* despill: pull the green fringe back to the edge colour */
        }
      }
      /* soft top edge: the source head is clipped a little, so fade the first rows instead of showing a hard cut */
      for (var y = 0; y < 12; y++) { var f2 = y / 12; for (var x = 0; x < W; x++) { var q = (y * W + x) * 4; d[q + 3] = d[q + 3] * f2; } }
      kx.putImageData(im, 0, 0); return true;
    }
    function spare(k) { var l = pool[k]; for (var i = 0; i < l.length; i++) if (l[i] !== main && (!inc || l[i] !== inc)) return l[i]; return null; }
    function begin(k, ms) { var v = spare(k); if (!v) return; try { v.currentTime = 0; } catch (e) {} go(v); inc = v; incKind = k; incAt = performance.now(); fadeMs = ms; }
    function loop() {
      raf = 0; if (!alive) return;
      var dur = main.duration || 7.04, t = main.currentTime;
      if (!inc) {
        if (want !== kind) begin(want, 200);
        else if (dur - t < 0.55 && main.readyState > 1) begin(kind, Math.max(150, (dur - t) * 1000 - 40));
      }
      var ok = main.readyState >= 2;
      if (ok) {
        cx.clearRect(0, 0, W, H); cx.globalAlpha = 1;
        var a = 1; if (inc && inc.readyState >= 2) { a = Math.min(1, (performance.now() - incAt) / fadeMs); }
        if (frame(main, kind)) { cx.drawImage(key, 0, 0); if (!shown) { shown = true; try { st.remove(); } catch (e) {} } }
        if (inc && inc.readyState >= 2 && a > 0) { if (frame(inc, incKind)) { cx.globalAlpha = a; cx.drawImage(key, 0, 0); cx.globalAlpha = 1; } }
        if (inc && a >= 1) { try { main.pause(); } catch (e) {} main = inc; kind = incKind; inc = null; }
      }
      raf = requestAnimationFrame(loop);
    }
    function start() { if (!raf && alive) raf = requestAnimationFrame(loop); }
    go(main); main.addEventListener('loadeddata', function () { if (RMo) { try { main.currentTime = 1; main.pause(); } catch (e) {} } });
    if (RMo) { main.addEventListener('seeked', function () { if (frame(main, 'idle')) { cx.clearRect(0, 0, W, H); cx.drawImage(key, 0, 0); } }, { once: true }); }
    else start();
    return {
      talk: function (on) { want = on ? 'talk' : 'idle'; },
      stop: function () { alive = false; cancelAnimationFrame(raf); pool.idle.concat(pool.talk).forEach(function (v) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {} }); },
      failed: function () { return dead; }
    };
  }
  function playMsg(o) {
    stopCur();
    var text = String(o.msg || '').trim(); if (!text) return null;
    var host = pickHost(o), doc = host.ownerDocument, win = doc.defaultView || window, inApp = host !== doc.body;
    addCss(doc);
    var el = doc.createElement('div'); el.className = 'cetst' + (inApp ? ' abs' : '');
    el.setAttribute('role', 'status'); el.setAttribute('aria-label', 'Esther: ' + (o.title || 'message'));
    var R = el.attachShadow ? el.attachShadow({ mode: 'open' }) : el;
    R.innerHTML = '<style>' + IN + '</style><div class="w ' + (dk(host) ? 'l' : 'd') + '"><button type="button" class="gp" aria-label="Drag up to make this bigger, down to make it smaller"><i></i></button>' +
      '<div class="tp"><div class="hd"><b>Esther</b>' + (o.title ? '<span>&middot; ' + esc(o.title) + '</span>' : '') + '</div><div class="fc"><img src="' + esc(o.face || FACE) + '" alt="Esther"></div>' +
      '<div class="bt"><button type="button" class="pp" aria-label="Play this message">' + ICON.play + '</button><button type="button" class="x" aria-label="Close">' + ICON.x + '</button></div></div>' +
      '<div class="bd"><div class="tx" tabindex="0"></div></div>' + (o.onShare ? '<button type="button" class="sh" aria-label="Share this with a homeowner you know">' + ICON.share + '<span>Share</span></button>' : '') + '</div>';
    var corner = null;
    R.querySelector('.tx').textContent = text; wireDrag(R, host, win);
    var shb = R.querySelector('.sh'); if (shb) shb.addEventListener('click', function (e) { e.stopPropagation(); try { o.onShare(); } catch (x) {} });
    var pp = R.querySelector('.pp'), live = true, au = null, speaking = false, tok = 0;
    /* the homeowner chat's speaker setting (the speaker icon in its header saves it as ct_ho_speaker: 1 on, 0 off); never touched = on, as the chat itself starts; the sample phone is on unless that icon was turned off */
    function spkOn() { if (o.speakerOn === true) return true; if (o.speakerOn === false) return false; var v = null; try { v = localStorage.getItem('ct_ho_speaker'); } catch (x) {} return v !== '0'; }
    function setPP(on) { pp.innerHTML = on ? ICON.pause : ICON.play; pp.setAttribute('aria-label', on ? 'Pause' : 'Play this message'); }
    function haltVoice() { tok++; speaking = false; if (corner) corner.talk(false); try { au && au.pause(); } catch (e) {} try { win.speechSynthesis && win.speechSynthesis.cancel(); } catch (e) {} setPP(false); }
    /* the browser may refuse sound that starts on its own: fall back to the bare play icon, and if the speaker is on start the voice on the first tap or key anywhere on the page */
    var armed = false, gest = ['click', 'keydown', 'touchend'];
    function onGesture(e) {
      try { if (e && e.composedPath && e.composedPath().indexOf(el) >= 0) return; } catch (x) {}
      disarm(); if (live && !speaking && spkOn()) say();
    }
    function disarm() { if (!armed) return; armed = false; gest.forEach(function (g) { try { doc.removeEventListener(g, onGesture, true); } catch (x) {} }); }
    function arm() { if (armed || !live) return; armed = true; gest.forEach(function (g) { try { doc.addEventListener(g, onGesture, true); } catch (x) {} }); }
    function blocked() { tok++; speaking = false; if (corner) corner.talk(false); setPP(false); arm(); }
    function say() {
      var my = ++tok; disarm();
      var done = function () { if (my === tok) { speaking = false; if (corner) corner.talk(false); setPP(false); if (o.onPlayEnd) try { o.onPlayEnd(); } catch (e) {} } };
      function viaFile(u) {
        if (my !== tok) return; au = au || new Audio(); au._ctNoCap = true; au.onended = done; au.onplaying = function () { if (my === tok && corner) corner.talk(true); }; au.onerror = function () { if (my === tok) speech(); };
        au.src = u; var p = au.play(); if (p && p.catch) p.catch(function (er) { if (my !== tok) return; if (er && er.name === 'NotAllowedError') blocked(); else speech(); });
      }
      function speech() {
        if (my !== tok) return;
        try {
          var S = win.speechSynthesis; if (!S || typeof win.SpeechSynthesisUtterance === 'undefined') { done(); return; }
          S.cancel(); var u = new win.SpeechSynthesisUtterance(text), vs = S.getVoices() || [];
          var v = vs.filter(function (x) { return /^en/i.test(x.lang) && /female|samantha|aria|jenny|natural|google us english/i.test(x.name); })[0] || vs.filter(function (x) { return /^en/i.test(x.lang); })[0];
          if (v) u.voice = v; u.onend = done; u.onerror = function (er) { if (my === tok && er && er.error === 'not-allowed') blocked(); else done(); }; u.onstart = function () { if (my === tok && corner) corner.talk(true); }; S.speak(u); if (corner) corner.talk(true);
        } catch (e) { done(); }
      }
      speaking = true; setPP(true);
      if (o.audio) { viaFile(o.audio); return; }
      var src = o.voice || (win.ctBoxVoice && win.ctBoxVoice.say);
      if (src) { Promise.resolve().then(function () { return src(text); }).then(function (u) { if (u) viaFile(u); else speech(); }, speech); return; }
      speech();
    }
    function finish() {
      if (!live) return; live = false; if (cur === finish) cur = null; disarm(); haltVoice(); if (corner) corner.stop();
      doc.documentElement.classList.remove('ct-esther-talk');
      el.classList.remove('in'); setTimeout(function () { try { el.remove(); } catch (e) {} }, 320);
      if (o.onClose) try { o.onClose(); } catch (e) {}
    }
    el.stop = finish; cur = finish;
    pp.addEventListener('click', function (e) { e.stopPropagation(); if (speaking) haltVoice(); else say(); });
    R.querySelector('.x').addEventListener('click', function (e) { e.stopPropagation(); finish(); });
    el.addEventListener('click', function (e) { e.stopPropagation(); });
    host.appendChild(el);
    var lift = barLift(host);
    el.style.bottom = inApp ? (lift + 10) + 'px' : 'calc(' + (win.innerWidth >= 700 ? 24 : 16) + 'px + env(safe-area-inset-bottom))';
    requestAnimationFrame(function () { if (!inApp) el.style.bottom = (parseFloat(gcs(el).bottom) || 16) + 'px'; clear(el); el.classList.add('in'); });
    if (spkOn()) say();
    return el;
  }

  function norm(u) { try { return new URL(u, location.href).pathname; } catch (e) { return String(u || '').split('?')[0]; } }
  function lookup(u) { if (!u) return null; var k = norm(u); return TOASTS[k] || null; }

  window.ctEstherToast = { manual: true, play: function (o) { return o && o.msg ? playMsg(o) : play(o); }, message: playMsg, stop: stopCur, lookup: lookup, list: TOASTS };
  try { window.dispatchEvent(new CustomEvent('ct-esthertoast-ready')); } catch (e) {}
})();

/* one voice at a time: tell the parent page when Esther is on, so Ezekiel's full-size avatar steps aside (Ezekiel Dec 9) */
(function(){if(window.__ctTW)return;window.__ctTW=1;var SEL='.cte,.ctl-fe,.ctx-e:not(.out),.cetst',last=null,q=0;
function chk(){q=0;var on=document.documentElement.classList.contains('ct-esther-talk')||!!document.querySelector(SEL);if(on===last)return;last=on;try{if(window.parent!==window)window.parent.postMessage({ct:'esther-talk',on:on},'*')}catch(e){}}
function sch(){if(!q){q=1;requestAnimationFrame(chk)}}
try{new MutationObserver(sch).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class']})}catch(e){}})();
;(function(){try{if(!window.__ctTS&&!document.getElementById('cttsjs')){var j=document.createElement('script');j.id='cttsjs';j.src='/assets/ct-toastscroll.js?v=1';document.head.appendChild(j)}}catch(e){}})();
