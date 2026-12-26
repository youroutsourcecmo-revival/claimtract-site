/* ClaimTract walk-on: a short pop-up video of a presenter who walks on to the visitor, plus a cartoon adjuster closer when the visitor starts to leave.
   THE ONE SWITCH: set to true to turn it on for everyone. Off, the script does nothing at all.
   Preview without turning it on: add ?walkon=1 to the page address (the preview records nothing; ?walkon=1&cast=emma picks the presenter). */
var CT_WALKON_ON = false;
(function () {
  var q = location.search, preview = /[?&]walkon=1(&|$)/.test(q);
  if (!CT_WALKON_ON && !preview) return;
  var BASE = '/assets/walkon/', CAST = ['maria', 'emma', 'andrea', 'esther'];
  var CAP = {
    maria: ["I'm Maria. If any of these have ever happened to you, make your selection and see what happened. Looking is all you're doing.", 'Want to keep watching?', 'Thank you. Here we go.', "No problem. These will be right here whenever you're ready."],
    emma: ["Hi, I'm Emma. You don't have to know what any of this means. Make your selection and see what happened.", 'Can we keep watching?', 'Great. Here we go.', "That's okay. The choices stay right here."],
    andrea: ["I'm Andrea. Some of these may sound like your house. Make your selection, see what happened, and see how a licensed adjuster could help.", 'Shall we keep going?', "Good. Let's continue.", "That's all right. Come back to these whenever you like."],
    esther: ["I'm Esther, your adjuster's chief of staff, and I'll be right here with you. If any of these have happened to you, make your selection, or keep watching.", 'Shall we keep watching?', 'Good. Here we go.', "That's fine. I'll be right here."]
  };
  var CLOSER = { exit: "Before you go. My duty is to the homeowner, always. Nothing I do comes out of your personal budget. Make a choice, then hit the button.", slow: "Take your time. My duty is to look out for you, and nothing I do comes out of your personal budget. Make a choice, then hit the button." };
  var SEEN = 'ctwo_seen', CLOSED = 'ctwo_closer', CASTK = 'ctwo_cast';
  function get(k) { if (preview) return null; try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { if (preview) return; try { sessionStorage.setItem(k, v); } catch (e) {} }
  var cast = (q.match(/[?&]cast=(\w+)/) || [])[1];
  if (CAST.indexOf(cast) < 0) cast = get(CASTK);
  if (CAST.indexOf(cast) < 0) { cast = CAST[Math.floor(Math.random() * CAST.length)]; set(CASTK, cast); }
  var muted = true, box = null, vid = null, capEl = null, shown = false, closerDone = false, walkOpen = false;
  var touch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;

  var css = document.createElement('style');
  css.textContent = '.ctwo{position:fixed;z-index:2147483000;left:12px;right:12px;bottom:12px;margin:0 auto;width:auto;max-width:340px;background:#fff;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.28);overflow:hidden;font:16px/1.3 Inter,system-ui,sans-serif;color:#222;box-sizing:border-box}' +
    '@media(min-width:700px){.ctwo{left:auto;right:20px;bottom:20px;margin:0}}' +
    '.ctwo *{box-sizing:border-box}.ctwo .v{position:relative;background:#0a0;aspect-ratio:16/9;width:100%}.ctwo video{display:block;width:100%;height:100%;object-fit:cover}' +
    '.ctwo .cap{position:absolute;left:8px;right:8px;bottom:6px;color:#fff;font:600 13px/1.3 Inter,system-ui,sans-serif;text-align:center;pointer-events:none}' +
    '.ctwo button{font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.ctwo .x,.ctwo .snd{position:absolute;top:0;width:44px;height:44px;border:0;background:none;padding:0;display:flex;align-items:center;justify-content:center;color:#fff}' +
    '.ctwo .x{right:0}.ctwo .snd{left:0}.ctwo svg{width:26px;height:26px;stroke:#fff;fill:none;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 2px rgba(0,0,0,.6))}' +
    '.ctwo .row{display:flex;gap:8px;padding:10px}.ctwo .row[hidden]{display:none}' +
    '.ctwo .row button{flex:1 1 0;min-height:44px;border-radius:10px;border:1px solid #cfc8bb;background:#fff;color:#222;font-weight:700;font-size:15px;padding:0 8px}' +
    '.ctwo .row button.go{background:#E11D2E;border-color:#E11D2E;color:#fff}';
  document.head.appendChild(css);

  var XI = '<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg>';
  var SI = function (m) { return m ? '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 8c1.6 2.2 1.6 5.8 0 8"/></svg>'; };

  function build(label) {
    kill();
    box = document.createElement('div'); box.className = 'ctwo'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', label);
    box.innerHTML = '<div class="v"><video muted playsinline preload="auto"></video><div class="cap"></div><button type="button" class="snd" aria-label="Sound"></button><button type="button" class="x" aria-label="Close">' + XI + '</button></div><div class="row" hidden></div>';
    vid = box.querySelector('video'); capEl = box.querySelector('.cap');
    var snd = box.querySelector('.snd');
    function paint() { snd.innerHTML = SI(muted); snd.setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off'); }
    paint();
    snd.onclick = function () { muted = !muted; vid.muted = muted; paint(); if (vid.paused && !vid.ended) vid.play().catch(function () {}); };
    box.querySelector('.x').onclick = kill;
    document.body.appendChild(box);
    return box;
  }
  function kill() { if (box) { try { vid.pause(); } catch (e) {} box.remove(); box = null; vid = null; } walkOpen = false; }
  function play(name, caption, onend) {
    vid.muted = muted; vid.onended = onend || null; vid.src = BASE + name + '.mp4'; capEl.textContent = caption || '';
    var p = vid.play(); if (p && p.catch) p.catch(function () { /* autoplay refused: leave it paused, the visitor can still use X or the buttons */ if (onend) onend(); });
  }
  function row(btns) {
    var r = box.querySelector('.row'); r.innerHTML = ''; r.hidden = false;
    btns.forEach(function (b) { var e = document.createElement('button'); e.type = 'button'; e.textContent = b[0]; if (b[2]) e.className = 'go'; e.onclick = b[1]; r.appendChild(e); });
  }

  function walkOn() {
    if (shown || get(SEEN)) return; shown = true; set(SEEN, '1');
    build('A short welcome'); walkOpen = true;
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
    build('Before you go');
    play(kind === 'exit' ? 'adjuster-exit' : 'adjuster-slowtap', CLOSER[kind], function () {});
    row([['Back to the page', kill, true]]);
  }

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
  window.ctWalkonDebug = { closer: closer, walkOn: walkOn };
})();
