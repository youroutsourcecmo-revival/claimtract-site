/* Thumbs up and down under every Esther answer (note 20261204-1426). One file for every surface. STAGED. */
(function () {
  'use strict';
  if (window.CTThumbs) return;
  var UP = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v11H3V10zM7 10l4-8a3 3 0 0 1 3 3v4h6a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.6 21H7"/></svg>';
  var PL = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PS = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
  var curAu = null, curBtn = null;
  function stopPlay() { try { if (curAu) { curAu.pause(); curAu = null; } if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} if (curBtn) { curBtn.innerHTML = PL; curBtn.setAttribute('aria-label', 'Play this again'); curBtn = null; } }
  function playText(btn, text) {
    if (curBtn === btn) { stopPlay(); return; } stopPlay(); curBtn = btn; btn.innerHTML = PS; btn.setAttribute('aria-label', 'Pause');
    var end = function () { if (curBtn === btn) stopPlay(); };
    function speech() { try { var S = window.speechSynthesis; if (!S || typeof SpeechSynthesisUtterance === 'undefined') { end(); return; } S.cancel(); var u = new SpeechSynthesisUtterance(text), vs = S.getVoices() || [], v = vs.filter(function (x) { return /^en/i.test(x.lang) && /female|samantha|aria|jenny|natural|google us english/i.test(x.name); })[0] || vs.filter(function (x) { return /^en/i.test(x.lang); })[0]; if (v) u.voice = v; u.onend = end; u.onerror = end; S.speak(u); } catch (e) { end(); } }
    function file(u) { if (curBtn !== btn) return; var a = new Audio(); a._ctNoCap = true; curAu = a; a.onended = end; a.onerror = speech; a.src = u; var pr = a.play(); if (pr && pr.catch) pr.catch(speech); }
    var src = window.ctBoxVoice && window.ctBoxVoice.say;
    if (src) { Promise.resolve().then(function () { return src(text); }).then(function (u) { if (u) file(u); else speech(); }, speech); } else speech();
  }
  var DN = UP.replace('aria-hidden="true"', 'aria-hidden="true" style="transform:rotate(180deg)"');
  /* answer bubble, her question bubble, the place, and how to tell it is Esther's */
  var S = [
    { a: '#talk .b.es', q: '.b.me', where: 'binder' },
    { a: '.th[data-claim] .m:not(.me)', q: '.m.me', where: 'esther-chat', is: function (e) { var t = e.querySelector('.t'); return !!t && t.textContent === 'Esther'; } },
    { a: '.ctal-m .ctal-b:not(.me):not(.ctal-cat)', q: '.ctal-b.me', where: 'app' }
  ];
  var rated = {};
  function words(e) { var p = e.querySelector('p'); if (p) return p.textContent.trim(); var c = e.cloneNode(true); [].forEach.call(c.querySelectorAll('small,button,audio'), function (x) { x.remove(); }); return c.textContent.trim(); }
  function question(e, sel) { for (var n = e.previousElementSibling; n; n = n.previousElementSibling) if (n.matches(sel)) return words(n); return ''; }
  function send(v, q, a, where) { try { fetch('/api/thumbs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ v: v, q: q, a: a, where: where }) }).catch(function () {}); } catch (e) { /* the tap still shows */ } }
  function row(q, a, where) {
    var d = document.createElement('div'), key = where + q + a; d.className = 'ctth'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Rate this answer');
    d.innerHTML = '<button type="button" data-v="play" aria-label="Play this again">' + PL + '</button><button type="button" data-v="up" aria-label="Thumbs up">' + UP + '</button><button type="button" data-v="dn" aria-label="Thumbs down">' + DN + '</button>';
    function paint() { [].forEach.call(d.children, function (b) { if (b.getAttribute('data-v') === 'play') return; b.setAttribute('aria-pressed', String(rated[key] === b.getAttribute('data-v'))); }); }
    d.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; e.stopPropagation(); var v = b.getAttribute('data-v'); if (v === 'play') { playText(b, a); return; } if (rated[key] === v) return; rated[key] = v; paint(); send(v, q, a, where); });
    paint(); return d;
  }
  function sweep() {
    S.forEach(function (s) {
      [].forEach.call(document.querySelectorAll(s.a), function (e) {
        var nx = e.nextElementSibling; if (nx && nx.classList.contains('ctth')) return;
        if (s.is && !s.is(e)) return;
        var q = question(e, s.q), a = words(e);
        if (!q || !a || a === '…') return; /* a greeting answers nothing */
        e.parentNode.insertBefore(row(q, a, s.where), nx);
      });
    });
  }
  var st = document.createElement('style');
  /* bare outline icons: no words, no pill. The colour is inherited, so they read on black and on light; the chosen one fills in. */
  st.textContent = '.ctth{display:flex;flex-direction:row;flex:none;align-self:flex-start;gap:4px;color:inherit}.ctth button{width:28px;height:28px;min-width:28px;min-height:28px;border:0;padding:0;margin:0;background:none;box-shadow:none;color:inherit;opacity:.65;display:flex;align-items:center;justify-content:center;cursor:pointer}.ctth button[aria-pressed=true]{opacity:1}.ctth button[aria-pressed=true] svg{fill:currentColor}';
  document.head.appendChild(st);
  window.CTThumbs = { send: send, row: row, sweep: sweep };
  new MutationObserver(sweep).observe(document.body, { childList: true, subtree: true });
  sweep();
})();

;(function(){var z=document.createElement("style");z.textContent="/* ct-size-law */.ctth button{width:40px!important;height:40px!important}.ctth{gap:0!important}";document.head.appendChild(z)})();
