/* ClaimTract walk-on: a short pop-up video of a presenter who walks on to the visitor, plus a cartoon adjuster closer when the visitor starts to leave.
   Dec 26: the green is keyed out in the browser (assets/ct-walkon-key.js), so the character stands cut out with no rectangle. On the homeowner card (the watch-video card an adjuster shares) the same character
   speaks one short line in the lower corner BEFORE the card video plays; the moment the card video plays, the character closes. Home page: walk-on + closer, as before.
   THE ONE SWITCH: set to true to turn it on for everyone. Off, the script does nothing at all.
   Preview without turning it on: add ?walkon=1 to the page address (the preview records nothing; ?walkon=1&cast=emma picks the presenter). */
var CT_WALKON_ON = false;
(function () {
  var q = location.search, preview = /[?&]walkon=1(&|$)/.test(q);
  if (!CT_WALKON_ON && !preview) return;
  var HOME = /^\/(index\.html)?$/.test(location.pathname);
  var BASE = '/assets/walkon/', CAST = ['maria', 'emma', 'andrea', 'esther'];
  var CAP = {
    maria: ["I'm Maria. If any of these have ever happened to you, make your selection and see what happened. Looking is all you're doing.", 'Want to keep watching?', 'Thank you. Here we go.', "No problem. These will be right here whenever you're ready."],
    emma: ["Hi, I'm Emma. You don't have to know what any of this means. Make your selection and see what happened.", 'Can we keep watching?', 'Great. Here we go.', "That's okay. The choices stay right here."],
    andrea: ["I'm Andrea. Some of these may sound like your house. Make your selection, see what happened, and see how a licensed adjuster could help.", 'Shall we keep going?', "Good. Let's continue.", "That's all right. Come back to these whenever you like."],
    esther: ["I'm Esther, your adjuster's chief of staff, and I'll be right here with you. If any of these have happened to you, make your selection, or keep watching.", 'Shall we keep watching?', 'Good. Here we go.', "That's fine. I'll be right here."]
  };
  var CLOSER = { exit: "Before you go. My duty is to the homeowner, always. Nothing I do comes out of your personal budget. Make a choice, then hit the button.", slow: "Take your time. My duty is to look out for you, and nothing I do comes out of your personal budget. Make a choice, then hit the button." };
  var SEEN = 'ctwo_seen', CLOSED = 'ctwo_closer', CASTK = 'ctwo_cast', CARDSEEN = 'ctwo_card';
  function get(k) { if (preview) return null; try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { if (preview) return; try { sessionStorage.setItem(k, v); } catch (e) {} }
  var cast = (q.match(/[?&]cast=(\w+)/) || [])[1];
  if (CAST.indexOf(cast) < 0) cast = get(CASTK);
  if (CAST.indexOf(cast) < 0) { cast = CAST[Math.floor(Math.random() * CAST.length)]; set(CASTK, cast); }
  var muted = true, box = null, vid = null, capEl = null, key = null, shown = false, closerDone = false, walkOpen = false, mode = 'home', chunkTimer = null, cardVid = null, guard = null;
  var touch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;

  var css = document.createElement('style');
  css.textContent = '.ctwo{position:fixed;z-index:2147483000;display:flex;flex-direction:column;align-items:flex-end;width:min(300px,calc(100vw - 24px));font:16px/1.3 Inter,system-ui,sans-serif;color:#222;box-sizing:border-box;pointer-events:none}' +
    '.ctwo *{box-sizing:border-box}.ctwo>*{pointer-events:auto}' +
    /* speech bubble: solid dark panel, plain white 13px words (white on the light page would not be readable without it) */
    '.ctwo .bub{display:flex;align-items:center;width:100%;min-height:44px;background:#17212B;border-radius:14px 14px 4px 14px;box-shadow:0 4px 16px rgba(0,0,0,.25)}' +
    '.ctwo .cap{flex:1 1 auto;min-width:0;padding:6px 2px 6px 4px;color:#fff;font:600 13px/1.3 Inter,system-ui,sans-serif;text-align:left}' +
    '.ctwo button{font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.ctwo .x,.ctwo .snd{flex:none;width:44px;height:44px;border:0;background:none;padding:0;display:flex;align-items:center;justify-content:center}' +
    '.ctwo svg{width:24px;height:24px;stroke:#fff;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}' +
    '.ctwo .st{position:relative;flex:none;margin-top:2px;pointer-events:none}.ctwo .st canvas{display:block;width:100%;height:100%}' +
    '.ctwo .st video{position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none}' +
    '.ctwo .st.fb{border-radius:50%;overflow:hidden;background:#E7E0D2}.ctwo .st.fb video{width:100%;height:100%;opacity:1;object-fit:cover;transform:scale(1.9);transform-origin:50% 20%}' +
    '.ctwo .row{display:flex;gap:8px;padding:10px;width:100%;background:#fff;border-radius:14px;box-shadow:0 4px 16px rgba(0,0,0,.2);margin-top:6px}.ctwo .row[hidden]{display:none}' +
    '.ctwo .row button{flex:1 1 0;min-height:44px;border-radius:10px;border:1px solid #cfc8bb;background:#fff;color:#222;font-weight:700;font-size:15px;padding:0 8px}' +
    '.ctwo .row button.go{background:#E11D2E;border-color:#E11D2E;color:#fff}';
  document.head.appendChild(css);

  var XI = '<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg>';
  var SI = function (m) { return m ? '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 8c1.6 2.2 1.6 5.8 0 8"/></svg>'; };

  function build(label, sz) {
    kill();
    box = document.createElement('div'); box.className = 'ctwo'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', label);
    box.innerHTML = '<div class="bub"><button type="button" class="snd" aria-label="Sound"></button><div class="cap"></div><button type="button" class="x" aria-label="Close">' + XI + '</button></div>' +
      '<div class="st" style="width:' + sz + 'px;height:' + sz + 'px"><video muted playsinline preload="auto"></video></div><div class="row" hidden></div>';
    vid = box.querySelector('video'); vid._ctNoCap = true; capEl = box.querySelector('.cap');
    var snd = box.querySelector('.snd');
    function paint() { snd.innerHTML = SI(muted); snd.setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off'); }
    paint();
    snd.onclick = function () { muted = !muted; vid.muted = muted; paint(); if (vid.paused && !vid.ended) vid.play().catch(function () {}); };
    box.querySelector('.x').onclick = kill;
    /* cut the green out: canvas keyer; if the browser cannot, show the plain clip zoomed into a round mask */
    var st = box.querySelector('.st');
    key = window.ctWalkonKey ? window.ctWalkonKey.attach(vid, { w: sz, h: sz, crop: [0.24, 0.80] }) : { ok: false };
    function fallback() { st.classList.add('fb'); if (key && key.canvas && key.canvas.parentNode) key.canvas.remove(); }
    if (key.ok) { st.appendChild(key.canvas); key.onfail = fallback; } else fallback();
    box.style.visibility = 'hidden'; document.body.appendChild(box); fit(); box.style.visibility = '';
    return box;
  }
  function kill() {
    clearInterval(guard); guard = null; clearTimeout(chunkTimer);
    if (box) { try { vid.pause(); } catch (e) {} if (key && key.destroy) key.destroy(); box.remove(); box = null; vid = null; key = null; }
    walkOpen = false;
  }

  /* Where it stands. Home: lower right. Card: the lower corner with nothing under it (right or left, lifted above any bottom bar), never over the card's controls, checkboxes, scrub line or round help button. */
  var CLEAR = '.ctw-fab,.cth-wi,.ctscrubx,[role=checkbox],.cta-list li,.cth-lip,.cth-wtp,.ctlp';
  function inter(a, b) { var w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return w > 0 && h > 0 ? w * h : 0; }
  function fit() {
    if (!box) return;
    var vw = innerWidth, vh = innerHeight, bw = box.offsetWidth, bh = box.offsetHeight, edge = mode === 'home' && vw >= 700 ? 20 : 12, bars = 0, clear = [];
    [].forEach.call(document.querySelectorAll(CLEAR), function (e) { if (box.contains(e)) return; var r = e.getBoundingClientRect(); if (r.width > 0 && r.height > 0 && r.top < vh && r.bottom > 0) clear.push(r); });
    if (mode === 'card') {
      var all = document.body.getElementsByTagName('*');
      for (var i = 0; i < all.length; i++) { var e = all[i]; if (box.contains(e) || e.children.length > 30) continue; var cs = getComputedStyle(e); if (cs.position !== 'fixed' && cs.position !== 'sticky') continue; var r = e.getBoundingClientRect(); if (r.width > 150 && r.height > 20 && r.height < 150 && r.top < vh && r.bottom >= vh - 4 && r.top > vh * 0.45) bars = Math.max(bars, vh - r.top); }
    }
    var best = null, tops = [edge + bars];
    clear.forEach(function (r) { if (r.bottom > vh * 0.45 && r.top < vh) tops.push(vh - r.top + 8); });
    ['right', 'left'].forEach(function (side) {
      tops.forEach(function (b) {
        var L = side === 'right' ? vw - edge - bw : edge, R = { left: L, right: L + bw, top: vh - b - bh, bottom: vh - b };
        if (R.top < 8) return;
        var sc = 0; clear.forEach(function (c) { sc += inter(R, c); });
        sc = sc * 1000 + b; if (!best || sc < best.sc) best = { sc: sc, left: L, bottom: b };
      });
    });
    if (!best) best = { sc: 0, left: vw - edge - bw, bottom: edge };
    box.style.left = Math.max(0, best.left) + 'px'; box.style.bottom = best.bottom + 'px'; box.style.right = 'auto'; box.style.top = 'auto';
    box.__score = Math.floor(best.sc / 1000);
  }
  addEventListener('resize', function () { fit(); });

  /* captions: one sentence at a time (two short lines), timed across the clip by length */
  function chunks(t) { return (t.match(/[^.?!]+[.?!]+(\s|$)|[^.?!]+$/g) || [t]).map(function (x) { return x.trim(); }).filter(Boolean); }
  function captions(text) {
    var ch = chunks(text || ''), tot = ch.join('').length || 1, v = vid;
    function upd() {
      if (!box || v !== vid) return;
      var d = v.duration || 0, pos = d ? Math.min(0.999, v.currentTime / d) : 0, acc = 0, i;
      for (i = 0; i < ch.length; i++) { acc += ch[i].length / tot; if (pos < acc) break; }
      var txt = ch[Math.min(i, ch.length - 1)]; if (capEl.textContent !== txt) { capEl.textContent = txt; fit(); }
    }
    capEl.textContent = ch[0] || ''; v.ontimeupdate = upd; fit();
  }
  function play(name, caption, onend) {
    vid.muted = muted; vid.onended = onend || null; vid.src = BASE + name + '.mp4'; captions(caption);
    var p = vid.play(); if (p && p.catch) p.catch(function () { /* autoplay refused: leave it paused, the visitor can still use X or the buttons */ if (onend) onend(); });
  }
  function row(btns) {
    var r = box.querySelector('.row'); r.innerHTML = ''; r.hidden = false;
    btns.forEach(function (b) { var e = document.createElement('button'); e.type = 'button'; e.textContent = b[0]; if (b[2]) e.className = 'go'; e.onclick = b[1]; r.appendChild(e); });
    fit();
  }

  /* ---------- home page ---------- */
  function walkOn() {
    if (shown || get(SEEN)) return; shown = true; set(SEEN, '1');
    mode = 'home'; build('A short welcome', 200); walkOpen = true;
    var c = CAP[cast];
    function ask() {
      play(cast + '-question', c[1]);
      row([['Yes, keep watching', function () { box.querySelector('.row').hidden = true; play(cast + '-resume', c[2], kill); }, true],
           ['Not now', function () { box.querySelector('.row').hidden = true; play(cast + '-notnow', c[3], kill); }]]);
    }
    play(cast + '-line', c[0], ask);
  }
  function closer(kind) {
    if (closerDone || get(CLOSED)) return; closerDone = true; set(CLOSED, '1');
    mode = 'home'; build('Before you go', 200);
    play(kind === 'exit' ? 'adjuster-exit' : 'adjuster-slowtap', CLOSER[kind], function () {});
    row([['Back to the page', kill, true]]);
  }

  /* ---------- homeowner card ---------- */
  /* Rule: the character speaks only while the card video is paused at the start. The moment the card video plays, the character closes (the card's own sound always wins). Once per visit. */
  function cardShow(cv) {
    if (get(CARDSEEN) || !cv.isConnected || !cv.paused || cv.currentTime > 0.3 || box) return;
    set(CARDSEEN, '1'); mode = 'card'; cardVid = cv; build('A short welcome', 128); walkOpen = true;
    var c = CAP[cast], done = false;
    function end() { if (done) return; done = true; setTimeout(kill, 1400); }
    play(cast + '-line', c[0], end);
    guard = setInterval(function () { if (!cardVid || !cardVid.isConnected || !cardVid.paused) kill(); }, 300);
  }
  function cardWatch() {
    var n = 0, t = setInterval(function () {
      var cv = document.querySelector('.cth-wp .cth-wv video');
      if (cv) { clearInterval(t); cv.addEventListener('play', kill); setTimeout(function () { cardShow(cv); }, 1400); }
      else if (++n > 48) clearInterval(t);
    }, 250);
  }

  function start() {
    if (!HOME) { cardWatch(); addEventListener('keydown', function (e) { if (e.key === 'Escape') kill(); }); window.ctWalkonDebug = { card: cardShow, kill: kill, fit: fit, key: function () { return key; }, box: function () { return box; } }; return; }
    /* walk-on shows a couple of seconds after the page settles */
    setTimeout(walkOn, 2500);
    /* closer: desktop = mouse leaves through the top; phone = about 8 seconds with no tap */
    if (!touch) {
      document.addEventListener('mouseout', function (e) { if (!e.relatedTarget && e.clientY <= 0 && !walkOpen) closer('exit'); });
    }
    var idle = null;
    function arm() { clearTimeout(idle); if (closerDone) return; idle = setTimeout(function () { if (touch) { if (walkOpen) arm(); else closer('slow'); } }, 8000); }
    if (touch) { ['pointerdown', 'touchstart'].forEach(function (t) { addEventListener(t, arm, { passive: true }); }); setTimeout(arm, 0); }
    addEventListener('keydown', function (e) { if (e.key === 'Escape') kill(); });
    window.ctWalkonDebug = { closer: closer, walkOn: walkOn, kill: kill, fit: fit, key: function () { return key; }, box: function () { return box; } };
  }
  /* the keyer loads only when the walk-on is actually going to run (switch on, or ?walkon=1) */
  if (window.ctWalkonKey) start();
  else { var ks = document.createElement('script'); ks.src = '/assets/ct-walkon-key.js?v=5eeae88f'; ks.onload = start; ks.onerror = start; document.head.appendChild(ks); }
})();
