/* Captions for every spoken video and Esther voice on the site (Dec 11). People watch with the sound off, so captions are ON by default.
   One engine for every player: it notices any video or voice that starts playing (in the page, detached, or drawn on a canvas),
   loads the WebVTT file that sits next to that media file, and draws the line in a dark translucent box near the bottom of what the
   visitor is looking at: the video itself, or the floating Esther / Ezekiel it belongs to. Two short lines max, centered, never on top of a face
   where avoidable. Videos with captions burned into the picture (pa-v2, owed-v6, share, alex-*) are not listed, so they never get a second set.
   To add a video: put <name>.vtt next to <name>.mp4 (or .mp3) and add its path to HAS below. -packed and -wide copies share the plain name's file.
   Dec 22: small inline videos (phone sheets) get 13-15px captions clipped inside the video box at its bottom.
   A player can point the caption at its own element with media._ctCapAnchor = el. */
(function () {
  'use strict';
  if (window.__ctCap) return; window.__ctCap = 1;
  var V = 3;
  var HAS = [
    '/assets/esther/binder-chat', '/assets/esther/binder-master', '/assets/esther/binder-tools', '/assets/esther/calls-voice', '/assets/esther/posts-voice',
    '/assets/esther/eeat-voice', '/assets/esther/eeat-authority-voice', '/assets/esther/eeat-experience-voice', '/assets/esther/eeat-expertise-voice', '/assets/esther/eeat-trust-voice',
    '/assets/esther/card-before', '/assets/esther/word',
    '/assets/toon/esther-welcome-gs', '/assets/toon/ezekiel-founders', '/assets/toon/esther-late', '/assets/toon/esther-doors', '/assets/toon/esther-doors-v2', '/assets/toon/card-placeholder',
    '/assets/pieces/instr-who', '/assets/pieces/instr-what', '/assets/pieces/instr-side', '/assets/pieces/instr-jog', '/assets/pieces/instr-next',
    '/assets/pieces/instr-invite', '/assets/pieces/instr-late', '/assets/pieces/instr-thanks', '/assets/pieces/instr-overview',
    '/assets/ezekiel-vsl1', '/assets/ezekiel-intro', '/assets/ezekiel-versions', '/assets/video/vsl2',
    '/assets/sophia-found', '/assets/sophia-full', '/assets/sophia-tools-v6', '/assets/door-avatar', '/assets/sample-video',
    '/assets/sw/sw-s01', '/assets/sw/sw-s02', '/assets/sw/sw-s03', '/assets/sw/sw-s04', '/assets/sw/sw-s05', '/assets/sw/sw-s06', '/assets/sw/sw-s07a',
    '/assets/sw/sw-s07b', '/assets/sw/sw-s07b-v2', '/assets/sw/sw-s08', '/assets/sw/sw-s09', '/assets/sw/sw-s10', '/assets/sw/sw-s11',
    '/assets/sw/ez-demo-1-wind-wave', '/assets/sw/ez-demo-2-disposal-wave', '/assets/sw/ez-demo-3-dryout-wave',
    /* Dec 11: one tenth faster, pauses closed (new files, captions retimed to match) */
    '/assets/pieces/v3/instr-who', '/assets/pieces/v3/instr-what', '/assets/pieces/v3/instr-side', '/assets/pieces/v3/instr-jog', '/assets/pieces/v3/instr-next',
    '/assets/pieces/v3/instr-invite', '/assets/pieces/v3/instr-late', '/assets/pieces/v3/instr-thanks', '/assets/pieces/v3/instr-overview',
    '/assets/esther/word-v2', '/assets/sample-video-v2', '/assets/toon/card-placeholder-v2', '/assets/toon/esther-welcome-gs-v2', '/assets/sw/sw-s02-v2', '/assets/sw/sw-s11-v2', '/assets/toon/esther-doors-v6-sp',
    '/assets/video/vsl2-v2', '/assets/ezekiel-vsl1-v2', '/assets/ezekiel-versions-v3-sp', '/assets/door-avatar-v2', '/assets/sophia-found-v2', '/assets/sophia-full-v2', '/assets/sophia-tools-v8-sp',
    '/assets/toon/ezekiel-founders-v3-sp', '/assets/toon/esther-late-v2', '/assets/esther/card-before-v2',
    '/assets/esther/binder-chat-v2', '/assets/esther/binder-master-v4', '/assets/esther/binder-tools-v3-sp', '/assets/esther/calls-voice-v5-sp', '/assets/esther/posts-voice-v2',
    '/assets/esther/eeat-voice-v2', '/assets/esther/eeat-authority-voice-v2', '/assets/esther/eeat-experience-voice-v2', '/assets/esther/eeat-expertise-voice-v2', '/assets/esther/eeat-trust-voice-v2',
    '/assets/sw/sw-s01-v2', '/assets/sw/sw-s03-v2', '/assets/sw/sw-s04-v2', '/assets/sw/sw-s05-v2', '/assets/sw/sw-s06-v2', '/assets/sw/sw-s07a-v2', '/assets/sw/sw-s07b-v3',
    '/assets/sw/sw-s08-v2', '/assets/sw/sw-s09-v2', '/assets/sw/sw-s10-v2',
    '/assets/sw/ez-demo-1-wind-wave-v2', '/assets/sw/ez-demo-2-disposal-wave-v2', '/assets/sw/ez-demo-3-dryout-wave-v2'
  ];
  /* Dec 20 (founder): no captions over the live-action adjuster clips, they look bad over a real face. Captions stay on the cartoon (ToonBee) and voice parts. */
  var LIVE_ACTION = /^\/assets\/(pieces\/|sample-video|door-avatar)/;
  var SET = {}; HAS.forEach(function (k) { if (!LIVE_ACTION.test(k)) SET[k] = 1; });
  /* the visible stand-ins for media that is drawn on a canvas or plays as a separate voice, newest wins */
  var ANCHORS = '.cte,.ctl-fe,.ctx-e,.mbesf,#ez,#ctez';
  var FLOAT = /(^|\s)(cte|ctl-fe)(\s|$)/;
  /* labels and buttons a caption steps above instead of covering */
  var AVOID = '#csw .sw-tag,#csw .sw-next,#csw .sw-bar,#csw .sw-rail,#csw .sw-recb,.ctx-e .snd,.cte .tp';

  function stem(u) {
    if (!u || /^(blob|data):/.test(u)) return '';
    var p; try { p = new URL(u, location.href).pathname; } catch (e) { return ''; }
    p = p.replace(/\.(mp4|webm|mp3|m4a|mov)$/i, '').replace(/-(packed|wide)$/, '');
    return SET[p] ? p : '';
  }
  var CUES = {};
  function ts(s) { var a = s.trim().split(':').map(parseFloat); return a.length === 3 ? a[0] * 3600 + a[1] * 60 + a[2] : a[0] * 60 + a[1]; }
  function load(k) {
    if (CUES[k]) return CUES[k];
    CUES[k] = fetch(k + '.vtt?v=' + V).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      var out = []; (t || '').replace(/\r/g, '').split(/\n\n+/).forEach(function (b) {
        var m = b.match(/([\d:.]+)\s*-->\s*([\d:.]+)[^\n]*\n([\s\S]+)/); if (m) out.push([ts(m[1]), ts(m[2]), m[3].trim()]);
      }); return out;
    }).catch(function () { return []; });
    return CUES[k];
  }

  var CSS = '.ctcap{position:fixed;left:0;top:0;z-index:2147483646;pointer-events:none;display:none;justify-content:center;box-sizing:border-box}' +
    '.ctcap span{display:inline-block;max-width:100%;box-sizing:border-box;padding:3px 10px 4px;border-radius:8px;' +
    'background:none;color:#fff;font:600 16px/1.32 Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;text-align:center;letter-spacing:.005em;' +
    'white-space:pre-line;overflow-wrap:anywhere;text-shadow:none;-webkit-box-decoration-break:clone;box-decoration-break:clone}';
  function addCss(d) { if (d.getElementById('ctcap-css')) return; var s = d.createElement('style'); s.id = 'ctcap-css'; s.textContent = CSS; (d.head || d.documentElement).appendChild(s); }

  var LIVE = [], raf = 0;
  function track(m) {
    if (m._ctNoCap) return; /* the Esther toast shows its own captions */
    var k = stem(m.currentSrc || m.src); if (!k) return;
    for (var i = 0; i < LIVE.length; i++) if (LIVE[i].m === m) { LIVE[i].k = k; kick(); return; }
    var o = { m: m, k: k, box: null, cues: null }; LIVE.push(o);
    load(k).then(function (c) { o.cues = c; kick(); });
    kick();
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }

  function seen(el) {
    if (!el || !el.isConnected) return null;
    var r = el.getBoundingClientRect(); if (r.width < 40 || r.height < 40) return null;
    var w = el.ownerDocument.defaultView || window, cs = w.getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none' || parseFloat(cs.opacity) < 0.05) return null;
    if (r.bottom < 0 || r.top > w.innerHeight || r.right < 0 || r.left > w.innerWidth) return null;
    return r;
  }
  /* the part of a <video> element the picture actually fills (object-fit: contain leaves bars) */
  function picture(v, r) {
    if (v.tagName !== 'VIDEO' || !v.videoWidth) return r;
    var fit = (v.ownerDocument.defaultView || window).getComputedStyle(v).objectFit;
    if (fit !== 'contain' && fit !== 'scale-down') return r;
    var s = Math.min(r.width / v.videoWidth, r.height / v.videoHeight), w = v.videoWidth * s, h = v.videoHeight * s;
    return { left: r.left + (r.width - w) / 2, top: r.top + (r.height - h) / 2, width: w, height: h, right: r.left + (r.width + w) / 2, bottom: r.top + (r.height + h) / 2 };
  }
  function anchorOf(o) {
    var m = o.m, d = m.ownerDocument || document;
    if (m._ctCapAnchor) { var ra = seen(m._ctCapAnchor); if (ra) return { el: m._ctCapAnchor, r: ra }; }
    if (m.tagName === 'VIDEO' && m.isConnected) { var r = seen(m); if (r) return { el: m, r: picture(m, r), box: r }; }
    var list = d.querySelectorAll(ANCHORS);
    for (var i = list.length - 1; i >= 0; i--) { var ri = seen(list[i]); if (ri) return { el: list[i], r: ri }; }
    var w = d.defaultView || window;
    /* Dec 22: a voice with no picture of its own (the door-ticket lesson) speaks inside the phone: its caption lives in the phone, small, never on the whole screen */
    if (d.querySelector('.cetst')) return { el: null, none: 1, r: { left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 } }; /* the Esther toast shows its own captions: no second set */
    var ph = d.getElementById('tko') || d.getElementById('app'), rp = ph && seen(ph);
    if (rp && rp.width <= 520) return { el: ph, r: rp, box: rp, phone: 1 };
    return { el: null, r: { left: 0, top: 0, width: w.innerWidth, height: w.innerHeight, right: w.innerWidth, bottom: w.innerHeight } };
  }
  function navH(d, b) { var n = d.querySelector('#app .nav'), q = n && n.getBoundingClientRect(); return q && q.height > 10 && q.top > b.top + b.height / 2 && q.top < b.bottom ? b.bottom - q.top : 0; }
  function place(o, text) {
    var d = o.m.ownerDocument || document, w = d.defaultView || window;
    if (!o.box || !o.box.isConnected) { addCss(d); o.box = d.createElement('div'); o.box.className = 'ctcap'; o.box.setAttribute('aria-hidden', 'true'); o.box.innerHTML = '<span></span>'; (d.body || d.documentElement).appendChild(o.box); }
    var sp = o.box.firstChild, nt = sp._t !== text; if (nt) { sp._t = text; sp.textContent = text; }
    var a = anchorOf(o); if (a.none) { o.box.style.display = 'none'; return; }
    var r = a.r, vw = w.innerWidth, vh = w.innerHeight, cls = a.el ? String(a.el.className || '') : '';
    var fs = vw < 360 ? 15 : r.width >= 900 ? 22 : r.width >= 640 ? 19 : 16;
    /* Dec 22: a small inline explainer video (the phone sheets) gets small captions that live inside the video box, at its bottom */
    var inl = !!(a.el && (a.phone || a.el.tagName === 'VIDEO') && !a.el._ctCapAnchor && a.box && a.box.width <= 520);
    if (inl) { /* covered by another sheet or overlay: say nothing */
      var pe = a.el.ownerDocument.elementFromPoint(Math.max(0, Math.min(vw - 1, a.box.left + a.box.width / 2)), Math.max(0, Math.min(vh - 1, a.box.top + a.box.height / 2)));
      if (pe && !(a.el.parentElement || a.el).contains(pe)) { o.box.style.display = 'none'; return; }
    }
    if (inl) { var sc = a.el.offsetWidth ? a.box.width / a.el.offsetWidth : 1; fs = Math.round(Math.max(13, Math.min(15, 13 * sc))); }
    if (sp._fs !== fs) { sp._fs = fs; sp.style.fontSize = fs + 'px'; nt = true; }
    var float = a.el && (FLOAT.test(cls) || a.el.id === 'ez' || a.el.id === 'ctez'), small = r.height < 150;
    var bw = Math.min(vw - 16, float ? 560 : Math.max(r.width - 16, 300), 680);
    if (inl) bw = Math.max(80, Math.min(vw - 16, a.box.width - 16));
    var cx = float && vw < 700 ? vw / 2 : (inl ? a.box.left + a.box.width / 2 : r.left + r.width / 2);
    var left = Math.max(8, Math.min(vw - 8 - bw, cx - bw / 2));
    var lift = small ? 0 : Math.max(10, r.height * 0.06) + (o.m.controls ? 44 : 0) + (/ctx-e/.test(cls) ? 40 : 0);
    var bottom = small ? r.top - 6 : r.bottom - lift;
    o.box.style.display = 'flex'; o.box.style.width = bw + 'px'; o.box.style.left = left + 'px';
    if (inl) { bottom = a.box.bottom - 8 - (a.phone ? navH(d, a.box) : 0); o.box.style.overflow = 'hidden'; o.box.style.maxHeight = Math.max(20, Math.min(a.box.height - 12, fs * 1.32 * 2 + 10)) + 'px'; }
    else { o.box.style.overflow = ''; o.box.style.maxHeight = ''; }
    if (nt || sp._bw !== bw) { sp._bw = bw; sp.textContent = text; if (sp.offsetHeight > fs * 1.32 * 1.5 + 8) sp.textContent = halves(text); }
    var h = sp.offsetHeight || fs * 2.8, tw = sp.offsetWidth || bw;
    /* a letterboxed video: the bar under the picture holds the caption, so nothing in the picture is covered */
    if (a.box && a.box.bottom - r.bottom >= h + 16) bottom = r.bottom + 8 + h;
    bottom = Math.min(bottom, vh - 8);
    if (inl) h = Math.min(h, o.box.offsetHeight || h);
    var top = Math.max(inl ? a.box.top + 4 : 8, bottom - h), x0 = left + (bw - tw) / 2, x1 = x0 + tw;
    var av = d.querySelectorAll(AVOID);
    for (var n = 0; n < (inl ? 0 : 3); n++) {
      var moved = false;
      for (var i = 0; i < av.length; i++) {
        var q = av[i].getBoundingClientRect(); if (q.width < 2 || q.height < 2) continue;
        var cs = w.getComputedStyle(av[i]); if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) continue;
        if (q.right > x0 && q.left < x1 && q.bottom > top && q.top < top + h) { top = q.top - h - 6; moved = true; }
      }
      if (!moved) break;
    }
    o.box.style.top = Math.max(inl ? a.box.top + 4 : 8, top) + 'px';
  }
  /* two even lines instead of a long line and a stub */
  function halves(t) {
    var w = t.split(' '), best = 0, bd = 1e9, L = 0;
    for (var i = 1; i < w.length; i++) { L += w[i - 1].length + 1; var d = Math.abs(L - (t.length - L)); if (d < bd) { bd = d; best = i; } }
    return best ? w.slice(0, best).join(' ') + '\n' + w.slice(best).join(' ') : t;
  }
  function hide(o) { if (o.box) o.box.style.display = 'none'; }
  function tick() {
    raf = 0; var any = false;
    for (var i = LIVE.length - 1; i >= 0; i--) {
      var o = LIVE[i], m = o.m;
      if (m.ended || m.error || m.paused) { hide(o); if (o.box) o.box.remove(); LIVE.splice(i, 1); continue; }
      any = true;
      var k = stem(m.currentSrc || m.src); if (k !== o.k) { hide(o); o.k = k; o.cues = null; if (!k) continue; load(k).then(function (c) { this.cues = c; }.bind(o)); }
      if (!o.cues) continue;
      var t = m.currentTime, line = '';
      for (var j = 0; j < o.cues.length; j++) { if (t >= o.cues[j][0] && t < o.cues[j][1]) { line = o.cues[j][2]; break; } }
      if (line) place(o, line); else hide(o);
    }
    if (any) raf = requestAnimationFrame(tick);
  }

  /* catch every play: in-page media (autoplay included) and detached voices and canvas-drawn clips */
  try {
    var P = HTMLMediaElement.prototype, op = P.play;
    P.play = function () { var r = op.apply(this, arguments); try { track(this); } catch (e) {} return r; };
  } catch (e) {}
  document.addEventListener('play', function (e) { var m = e.target; if (m && m.tagName && /^(VIDEO|AUDIO)$/.test(m.tagName)) track(m); }, true);
  document.addEventListener('playing', function (e) { var m = e.target; if (m && m.tagName && /^(VIDEO|AUDIO)$/.test(m.tagName)) track(m); }, true);
  /* a video already playing when this file arrives */
  try { Array.prototype.forEach.call(document.querySelectorAll('video,audio'), function (m) { if (!m.paused) track(m); }); } catch (e) {}
})();
