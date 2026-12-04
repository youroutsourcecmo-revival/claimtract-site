/* North Star 9dk: the homeowner's tools on her binder page. Scan (declarations page front and back, insurance letter), Microphone (her story),
   and the permission line under the microphone (sent by the server), with its Terms link. Light. Camera is the page's own photo button. Share is not built (pending). */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search), C = Q.get('c') || '', K = Q.get('k') || '', D = null, open = '', rec = null, chunks = [], msg = '', t0 = 0, tick = null, off = false;
  // her uncheck holds on this phone even if saving it failed
  function shared() { return !off && !!(D && D.permission.on); }
  var foot = document.querySelector('footer.ft'); if (!foot || !C || !K) return;
  var qs = '?c=' + encodeURIComponent(C) + '&k=' + encodeURIComponent(K);
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var css = document.createElement('style');
  css.textContent = '#bsl{flex:none;display:flex;gap:6px;padding:5px 8px;background:#fff;border-top:1px solid #DCE3E1}#bsl button{flex:1;height:40px;border:0;border-radius:10px;background:#E6F2F0;color:#0F766E;font-weight:700;font-size:14px}#bsl button.on{background:#0F766E;color:#fff}' +
    '#bss{flex:none;max-height:55dvh;overflow-y:auto;background:#F6F5F1;color:#17212B;padding:8px 10px;font-size:14px;line-height:1.4;overflow-wrap:anywhere}#bss[hidden]{display:none}#bss h2{font-size:15px;margin-bottom:6px}' +
    '#bss button.w{display:block;width:100%;height:40px;border:1px solid #C9D1CF;border-radius:10px;background:#fff;color:#17212B;font-weight:600;font-size:14px;margin-bottom:6px}#bss button.go{background:#0F766E;border-color:#0F766E;color:#fff}' +
    '#bss label{display:flex;gap:10px;align-items:center;min-height:40px;font-size:13px;background:#fff;border:1px solid #DCE3E1;border-radius:10px;padding:6px 10px}#bss label input{width:24px;height:40px;flex:none;accent-color:#0F766E}' +
    '#bss a.tm{display:inline-flex;align-items:center;min-width:40px;min-height:40px;font-size:13px;color:#0F766E;font-weight:700}' +
    '#bss .it{background:#fff;border-radius:10px;padding:6px 10px;margin-bottom:6px;font-size:13px}#bss .m{color:#9A3412;font-size:13px;margin-bottom:6px}';
  document.head.appendChild(css);
  var sheet = document.createElement('section'); sheet.id = 'bss'; sheet.hidden = true;
  var lip = document.createElement('nav'); lip.id = 'bsl'; lip.innerHTML = '<button type="button" data-bs="scan">Scan</button><button type="button" data-bs="mic">Your story</button>';
  foot.parentNode.insertBefore(sheet, foot); foot.parentNode.insertBefore(lip, foot);

  function state(s) { return { reading: 'Reading', done: 'Received', retake: 'Blurry, scan again', failed: 'Received' }[s] || ''; }
  function paint() {
    [].forEach.call(lip.children, function (b) { b.classList.toggle('on', b.getAttribute('data-bs') === open); b.setAttribute('aria-expanded', b.getAttribute('data-bs') === open); });
    sheet.hidden = !open; if (!open) return;
    var h = msg ? '<div class="m" role="status">' + esc(msg) + '</div>' : '';
    if (open === 'scan') {
      h += '<h2>Scan document</h2><button type="button" class="w" data-doc="dec_front">Dec front</button><button type="button" class="w" data-doc="dec_back">Dec back</button><button type="button" class="w" data-doc="carrier_letter">Carrier letter</button>';
      h += ((D && D.scans) || []).map(function (s) { return '<div class="it">' + esc(s.label) + ' · ' + esc(state(s.state)) + '</div>'; }).join('');
    } else {
      h += '<h2>Your story</h2>';
      h += '<button type="button" class="w go" data-rec>' + (rec ? 'Stop' : 'Record') + '</button>';
      h += D ? '<label><input type="checkbox" data-perm' + (shared() ? ' checked' : '') + '><span>' + esc(D.permission.text) + '</span></label><a class="tm" href="/api/binder/story/terms" target="_blank" rel="noopener">Terms</a>' : '';
      h += ((D && D.stories) || []).map(function (s) { return '<div class="it"' + (s.state === 'done' ? ' data-user' : '') /* her own words */ + '>' + esc(s.state === 'done' ? s.text : s.state === 'writing' ? 'Writing it out' : 'Recording saved') + '</div>'; }).join('');
    }
    sheet.innerHTML = h;
  }
  function load() {
    return fetch('/api/binder/story' + qs).then(function (r) { return r.json(); }).then(function (j) { if (j.ok) { D = j; if (!rec) paint(); } }).catch(function () {});
  }
  function send(url, opt, ok) {
    msg = 'Sending'; paint();
    return fetch(url, opt).then(function (r) { return r.json(); }).then(function (j) { msg = j.ok ? ok : j.error || 'Not sent. Try again.'; return load().then(paint); }).catch(function () { msg = 'Not sent. Try again.'; paint(); });
  }
  function pick(accept, capture, done) {
    var i = document.createElement('input'); i.type = 'file'; i.accept = accept; if (capture) i.setAttribute('capture', capture); i.hidden = true; i.setAttribute('data-bsfile', '');
    document.body.appendChild(i); i.onchange = function () { if (i.files && i.files[0]) done(i.files[0]); i.remove(); }; i.click();
  }
  function upload(blob) { send('/api/binder/story/record' + qs + (shared() ? '' : '&share=0'),{ method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: blob }, 'Your story is saved.'); }
  function record() {
    if (rec) { rec.stop(); return; }
    // phones that cannot record in the page use their own recorder
    if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder)) return pick('audio/*', 'user', upload);
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      chunks = []; rec = new MediaRecorder(stream);
      rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = function () { clearInterval(tick); stream.getTracks().forEach(function (t) { t.stop(); }); var type = rec.mimeType; rec = null; upload(new Blob(chunks, { type: type })); };
      rec.start(); t0 = Date.now(); msg = 'Recording'; paint();
      tick = setInterval(function () { var s = Math.round((Date.now() - t0) / 1000), el = sheet.querySelector('.m'); if (el) el.textContent = 'Recording ' + Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); if (s >= 900 && rec) rec.stop(); }, 1000);
    }).catch(function () { msg = 'Allow the microphone, then retry.'; paint(); });
  }
  lip.addEventListener('click', function (e) { var b = e.target.closest('[data-bs]'); if (!b) return; var v = b.getAttribute('data-bs'); open = open === v ? '' : v; msg = rec ? 'Recording' : ''; paint(); if (open) load(); });
  sheet.addEventListener('click', function (e) {
    var d = e.target.closest('[data-doc]');
    if (d) return pick('image/*', 'environment', function (f) { var fd = new FormData(); fd.append('c', C); fd.append('k', K); fd.append('doc', d.getAttribute('data-doc')); fd.append('photo', f, f.name || 'scan.jpg'); send('/api/binder/story/scan', { method: 'POST', body: fd }, 'Scan received.'); });
    if (e.target.closest('[data-rec]')) record();
  });
  sheet.addEventListener('change', function (e) {
    if (!e.target.hasAttribute('data-perm')) return;
    var on = e.target.checked;
    off = !on;
    if (on && D) D.permission.on = true;
    send('/api/binder/story/permission', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ c: C, k: K, on: on }) }, on ? 'Allowed.' : 'Turned off.');
  });
  setInterval(function () { if (open && !document.hidden && !rec) load(); }, 8000);
  load();
})();
