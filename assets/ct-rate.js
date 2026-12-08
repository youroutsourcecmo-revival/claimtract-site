/* ct-rate (North Star 9di): the rate-and-review ask. The approval stack calls window.CTRate.batchDone() once, after the whole
   day's batch is approved. Same ask for everyone: nothing here looks at the star number. The words are sent exactly as in the box.
   "Talk" is the phone's own speech recognition; the button is not drawn where the phone has none. */
(function () {
  'use strict';
  var CSS = '#ct-rate{position:fixed;inset:auto 0 0 0;z-index:2147483000;max-height:calc(100% - env(safe-area-inset-top,0px));overflow:auto;background:#fff;color:#111;border-top:1px solid #ddd;border-radius:16px 16px 0 0;padding:12px 16px calc(12px + env(safe-area-inset-bottom,0px));box-shadow:0 -8px 30px rgba(0,0,0,.2);font:14px/1.4 system-ui}' +
    '#ct-rate h3{margin:0 0 8px;font-size:16px}#ct-rate p{margin:8px 0;font-size:14px}#ct-rate .r{display:flex;gap:8px;align-items:center}' +
    '#ct-rate button{height:40px;min-width:44px;padding:0 12px;border:1px solid #bbb;border-radius:10px;background:#fff;color:#111;font:600 14px system-ui}' +
    '#ct-rate button[aria-pressed=true]{background:#F5A524;border-color:#F5A524}#ct-rate .st{font-size:16px}' +
    '#ct-rate textarea{box-sizing:border-box;width:100%;height:80px;margin:8px 0;padding:8px;border:1px solid #bbb;border-radius:10px;font:16px system-ui;background:#fff;color:#111}' +
    '#ct-rate .e{color:#a40000;min-height:20px;margin:4px 0}';
  function el(tag, text, attrs) {
    var n = document.createElement(tag); if (text) n.textContent = text;
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); }); return n;
  }
  function open(api, max) {
    if (document.getElementById('ct-rate')) return;
    var box = el('div', '', { id: 'ct-rate', role: 'dialog', 'aria-label': 'Rate ClaimTract' }), stars = 0, show = null, rec = null;
    box.appendChild(el('style', CSS));
    box.appendChild(el('h3', 'Rate ClaimTract'));
    function choices(items, pick) {
      var row = el('div', '', { 'class': 'r' });
      var all = items.map(function (it) {
        var b = el('button', it.label, { type: 'button', 'aria-pressed': 'false', 'aria-label': it.name, 'class': it.cls || '' });
        b.onclick = function () { pick(it.value, all, b); }; row.appendChild(b); return b;
      });
      box.appendChild(row);
    }
    choices([1, 2, 3, 4, 5].map(function (n) { return { label: '☆', name: n + (n === 1 ? ' star' : ' stars'), value: n, cls: 'st' }; }), function (v, all) {
      stars = v; all.forEach(function (b, i) { b.textContent = i < v ? '★' : '☆'; b.setAttribute('aria-pressed', String(i === v - 1)); });
    });
    var ta = el('textarea', '', { 'aria-label': 'Your review', placeholder: 'Your review' }); box.appendChild(ta);
    var err = el('div', '', { 'class': 'e', role: 'status' });
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      var talk = el('button', 'Talk', { type: 'button', 'aria-pressed': 'false' });
      var stopped = function () { rec = null; talk.textContent = 'Talk'; talk.setAttribute('aria-pressed', 'false'); };
      talk.onclick = function () {
        if (rec) { rec.stop(); return; }
        rec = new SR(); rec.continuous = true; rec.interimResults = false; rec.lang = 'en-US';
        rec.onresult = function (e) {
          for (var i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) { var said = e.results[i][0].transcript.trim(); if (said) ta.value += (ta.value && !/\s$/.test(ta.value) ? ' ' : '') + said; }
        };
        rec.onerror = function () { err.textContent = 'Could not hear you. Type instead.'; };
        rec.onend = stopped;
        try { rec.start(); talk.textContent = 'Stop'; talk.setAttribute('aria-pressed', 'true'); } catch (e) { stopped(); err.textContent = 'Could not hear you. Type instead.'; }
      };
      box.appendChild(talk);
    }
    box.appendChild(el('p', 'Can we show this on our site with your first name and city?'));
    choices([{ label: 'Yes', name: 'Yes', value: true }, { label: 'No', name: 'No', value: false }], function (v, all, me) {
      show = v; all.forEach(function (b) { b.setAttribute('aria-pressed', String(b === me)); });
    });
    box.appendChild(err);
    var foot = el('div', '', { 'class': 'r' }), send = el('button', 'Send', { type: 'button' }), later = el('button', 'Not now', { type: 'button' });
    function close() { if (rec) rec.stop(); box.remove(); }
    later.onclick = close;
    send.onclick = function () {
      if (!stars) { err.textContent = 'Pick 1 to 5 stars.'; return; }
      if (!ta.value.trim()) { err.textContent = 'Write or say a few words.'; return; }
      if (ta.value.length > max) { err.textContent = 'Keep it to ' + max + ' characters.'; return; }
      if (show === null) { err.textContent = 'Choose Yes or No.'; return; }
      send.disabled = true; err.textContent = '';
      var fail = function (m) { send.disabled = false; err.textContent = m || 'Not saved. Tap Send again.'; };
      api('POST', '/api/app/reviews', { stars: stars, text: ta.value, show_ok: show }).then(function (r) {
        if (!r || !r.ok) return fail(r && r.error);
        if (rec) rec.stop();
        box.textContent = ''; box.appendChild(el('style', CSS)); box.appendChild(el('h3', 'Saved. Thank you.'));
        var ok = el('button', 'Close', { type: 'button' }); ok.onclick = function () { box.remove(); }; box.appendChild(ok);
      }, function () { fail(); });
    };
    foot.appendChild(send); foot.appendChild(later); box.appendChild(foot);
    document.body.appendChild(box);
  }
  window.CTRate = {
    batchDone: function (api) {
      api = api || (window.__ct && window.__ct.api);
      if (!api) return Promise.resolve(false);
      return api('GET', '/api/app/reviews/ask', null).then(function (r) {
        if (!r || !r.ok || !r.ask) return false;
        open(api, r.max_chars); api('POST', '/api/app/reviews/offered', {}); return true;
      }, function () { return false; });
    }
  };
})();
