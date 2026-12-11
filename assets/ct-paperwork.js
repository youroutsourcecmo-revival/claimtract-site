/* Your paperwork (founder decision Dec 10): everything that belongs to a claim lives in the claim binder, signed paperwork included.
   Settings > Your paperwork: the adjuster's own forms (letter of representation, contract, other), upload / replace / remove.
   Claim binder > Master > PAPERWORK: each form "Not signed" with "Have Gloria sign", or "Signed Jan 14 ✓" (opens the signed copy).
   "Have Gloria sign" offers (a) Sign here, on this phone (kitchen table, the default) or (b) Send to Gloria's binder.
   Real: GET/POST /api/app/paperwork (multipart: name, file), POST /api/app/paperwork/sign, POST /api/app/paperwork/send.
   A missing endpoint (404/503) keeps everything usable: uploads and signatures stay on this phone until the office opens it. */
(function () {
  'use strict';
  if (window.ctPaperwork) return;
  var C = window.__ct; if (!C || !C.reg) return;
  function st() { try { return C.state() || {}; } catch (e) { return {}; } }
  function real() { var s = st(); return !!(s.R && s.ME) && !/[?&]demo=/.test(location.search); }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function say(a, b) { try { C.toast(a, b || ''); } catch (e) { if (window.toast) window.toast(a, b || ''); } }
  function smpTag() { return window.ctSample ? ctSample.tag : '<span class="ctsmp">SAMPLE</span>'; }
  function day(d) { return (d ? new Date(d) : new Date()).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
  function host() { return document.querySelector('.app') || document.body; }

  var SAMPLE_FORMS = [
    { id: 's-lor', name: 'Letter of representation', file: 'letter-of-representation.pdf', pages: 2, _s: 1 },
    { id: 's-pac', name: 'Public adjuster contract', file: 'public-adjuster-contract.pdf', pages: 3, _s: 1 }
  ];
  var forms = null, closed = false, loading = false, busy = false, pickName = '', nameVal = '';
  /* signed / sent state per claim: ST[claimKey][formId] = { at, png, signer, local, sent } */
  var ST = {}, LS = 'ct_ppw_pending';

  function load(force) {
    if (!real()) { if (!forms) forms = SAMPLE_FORMS.slice(); return; }
    if (loading || (forms && !force)) return; loading = true;
    fetch('/api/app/paperwork', { credentials: 'include', headers: { 'X-CT-App': '1' } }).then(function (r) {
      if (r.status === 404 || r.status === 503 || r.status === 405) { closed = true; return null; }
      return r.json().catch(function () { return null; });
    }).then(function (j) {
      loading = false;
      var mine = (forms || []).filter(function (f) { return f._local; });
      var got = (j && j.ok && j.forms) || [];
      if (!got.length && !mine.length && (!window.ctSample || ctSample.want(true))) got = SAMPLE_FORMS.slice();
      forms = got.concat(mine); paint();
    }, function () { loading = false; closed = true; if (!forms) forms = SAMPLE_FORMS.slice(); paint(); });
  }
  function list() { load(); return forms || []; }
  function byId(id) { return list().filter(function (f) { return String(f.id) === String(id); })[0]; }

  /* ===== Settings > Your paperwork ===== */
  var CHIPS = ['Letter of representation', 'Public adjuster contract', 'Other'];
  function view() {
    var L = list(), h = '';
    h += '<p class="ppwln">These are your own forms under your license. ClaimTract collects the signature and keeps the signed copy in the claim binder.</p>';
    if (closed) h += '<div class="ppwnote">Uploading opens tonight. Anything you add now stays on this phone until then.</div>';
    if (forms === null) h += '<p class="ppwe">Loading your forms...</p>';
    else if (!L.length) h += '<p class="ppwe">No forms yet. Upload your letter of representation first.</p>';
    else h += '<div class="card ppwl">' + L.map(function (f) {
      return '<div class="ppwr"><span class="ppwi"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg></span><div class="ppwb"><b>' + esc(f.name) + (f._s ? ' ' + smpTag() : '') + '</b><small>' + esc(f.file || fileOf(f.file_url) || 'Your file') + (f.pages ? ' · ' + f.pages + (f.pages > 1 ? ' pages' : ' page') : '') + (f._local ? ' · on this phone' : '') + '</small>' +
        '<div class="ppwa"><button type="button" data-ppwrep="' + esc(f.id) + '">Replace</button><button type="button" data-ppwrm="' + esc(f.id) + '">Remove</button></div></div></div>';
    }).join('') + '</div>';
    h += '<p class="ppwlb">Add a form</p><div class="card ppwadd"><div class="ppwchips">' + CHIPS.map(function (c) { return '<button type="button" class="ppwchip' + (pickName === c ? ' on' : '') + '" data-ppwchip="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div>' +
      '<input id="ppwname" class="ppwin" maxlength="60" placeholder="Form name" aria-label="Form name" value="' + esc(nameVal) + '" autocomplete="off">' +
      '<button type="button" class="cta ppwup" data-ppwup="1"' + (busy ? ' disabled' : '') + '>' + (busy ? 'Uploading...' : 'Upload a form') + '</button><small class="ppwsm">PDF or a photo of each page.</small></div>';
    return h;
  }
  function fileOf(u) { return u ? String(u).split('?')[0].split('/').pop() : ''; }
  function paint() {
    if (!C.cur) return;
    if (C.cur() === 'paperwork') { var el = document.querySelector('.view[data-v="paperwork"] #tnpv') || document.getElementById('tnpv'); if (el) { el.innerHTML = view(); } }
    if (C.cur() === 'thread' && window.__ctMsg && __ctMsg.refresh) __ctMsg.refresh();
  }
  C.reg('paperwork', 'Your paperwork', view);

  function pickFile(cb) {
    var i = document.createElement('input'); i.type = 'file'; i.accept = 'application/pdf,image/*';
    i.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.appendChild(i);
    i.onchange = function () { var f = i.files && i.files[0]; i.remove(); if (f) cb(f); };
    i.click();
  }
  function localForm(f, name, replace) {
    var o = { id: replace ? replace.id : 'l' + Date.now(), name: name, file: f.name, pages: f.type === 'application/pdf' ? 0 : 1, url: URL.createObjectURL(f), type: f.type, _local: 1 };
    if (replace) { var k = forms.indexOf(replace); forms[k] = o; } else forms.push(o);
    /* the samples step aside once the adjuster has a form of their own */
    if (!replace && real()) forms = forms.filter(function (x) { return !x._s; });
    return o;
  }
  function upload(file, name, replace) {
    name = (name || '').trim() || (replace ? replace.name : file.name.replace(/\.[^.]+$/, ''));
    if (!real() || (replace && replace._s && !real())) { localForm(file, name, replace); say('Form added', 'This is a sample screen. Your real form saves once you are signed in.'); paint(); return; }
    if (closed) { localForm(file, name, replace); say('Uploading opens tonight', 'Saved on this phone until then.'); paint(); return; }
    var fd = new FormData(); fd.append('name', name); fd.append('file', file); if (replace && !replace._s && !replace._local) fd.append('replace_id', replace.id);
    busy = true; paint();
    fetch('/api/app/paperwork', { method: 'POST', credentials: 'include', headers: { 'X-CT-App': '1' }, body: fd }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; j._s = r.status; return j; });
    }).then(function (j) {
      busy = false;
      if (j._s === 404 || j._s === 503 || j._s === 405) { closed = true; localForm(file, name, replace); say('Uploading opens tonight', 'Saved on this phone until then.'); return paint(); }
      if (j.ok === false || j._s >= 400) { say('Not uploaded', j.error || 'Try again.'); return paint(); }
      say(replace ? 'Form replaced' : 'Form saved', 'It shows in every claim binder now.'); load(true);
    }, function () { busy = false; localForm(file, name, replace); say('No connection', 'Saved on this phone. It uploads when you are back online.'); paint(); });
  }
  function remove(f) {
    if (f._s || f._local || !real()) { forms = forms.filter(function (x) { return x !== f; }); say('Removed', f._s ? 'Sample form removed from this screen.' : ''); return paint(); }
    if (closed) { say('Removing opens tonight', 'Your form stays until then.'); return; }
    fetch('/api/app/paperwork/' + encodeURIComponent(f.id), { method: 'DELETE', credentials: 'include', headers: { 'X-CT-App': '1' } }).then(function (r) {
      if (r.status === 404 || r.status === 503 || r.status === 405) { say('Removing opens tonight', 'Your form stays until then.'); return; }
      if (!r.ok) { say('Not removed', 'Try again.'); return; }
      forms = forms.filter(function (x) { return x !== f; }); say('Removed', ''); paint();
    }, function () { say('No connection', 'Try again when you are back online.'); });
  }

  /* ===== claim binder: PAPERWORK section ===== */
  function key(claimId) { return String(claimId); }
  function stateOf(claimId, f, presigned) {
    var s = ST[key(claimId)] && ST[key(claimId)][f.id]; if (s) return s;
    var p = presigned && (presigned[f.id] || presigned[f.name]);
    if (p) return typeof p === 'string' ? { at: p, pre: 1 } : { at: p.signed_at ? day(p.signed_at) : '', url: p.signed_url || p.url, pre: 1, sent: p.status === 'sent' };
    return null;
  }
  function setState(claimId, fid, s) { (ST[key(claimId)] = ST[key(claimId)] || {})[fid] = s; }
  /* o: { claimId, first, presigned: {formId|name: 'Jan 14' | {signed_at, signed_url}}, sample } */
  function section(o) {
    var L = list(), fn = esc(o.first || 'them');
    var h = '<p class="mbl">Paperwork</p>';
    if (forms === null) return h + '<div class="mbr d"><span>Loading your forms...</span></div>';
    if (!L.length) return h + '<div class="mbr ppwrow" data-go="paperwork" style="cursor:pointer"><span>Add your letter of representation and contract in Settings</span><span>&#8250;</span></div>';
    return h + L.map(function (f) {
      var s = stateOf(o.claimId, f, o.presigned), tag = f._s ? smpTag() : '';
      var ctx = ' data-ppwc="' + esc(o.claimId) + '" data-ppwf="' + esc(f.id) + '" data-ppwn="' + fn + '"';
      if (s && s.at && !s.sent) {
        return '<div class="mbr ppwrow" data-ppwview="1"' + ctx + ' role="button" style="cursor:pointer"><span><b>' + esc(f.name) + '</b>' + tag + '<br><small class="ppwok">Signed ' + esc(s.at) + ' &#10003;' + (s.local ? ' · saved on this phone' : '') + '</small></span><span>&#8250;</span></div>' +
          (s.fresh ? '<div class="mbr ppwrow" data-ppwview="1"' + ctx + ' role="button" style="cursor:pointer"><span>Signed copy · ' + esc(f.name) + '</span><span>&#8250;</span></div>' : '');
      }
      if (s && s.sent) return '<div class="mbr ppwrow"><span><b>' + esc(f.name) + '</b>' + tag + '<br><small class="ppwpd"><i></i>' + (s.local ? 'Waiting to go to ' + fn + '\'s binder tonight' : 'Sent to ' + fn + '\'s binder') + '</small></span><button type="button" class="ppwbt g" data-ppwhave="1"' + ctx + '>Sign here</button></div>';
      return '<div class="mbr ppwrow"><span><b>' + esc(f.name) + '</b>' + tag + '<br><small>Not signed</small></span><button type="button" class="ppwbt" data-ppwhave="1"' + ctx + '>Have ' + fn + ' sign</button></div>';
    }).join('');
  }

  /* ===== sheets: choice, signing, signed copy ===== */
  function overlay(cls, html) { close(); var d = document.createElement('div'); d.id = 'ppwo'; d.className = cls; d.innerHTML = html; host().appendChild(d); document.body.classList.add('ppw-on'); return d; }
  function close() { var d = document.getElementById('ppwo'); if (d) d.remove(); document.body.classList.remove('ppw-on'); }
  function choice(c, fid, fn) {
    var f = byId(fid); if (!f) return;
    overlay('ppws', '<div class="ppwbk" data-ppwx="1"></div><div class="ppwp" role="dialog" aria-modal="true" aria-label="How ' + esc(fn) + ' signs"><div class="ppwh"><b>' + esc(f.name) + '</b><button type="button" class="ppwxb" data-ppwx="1" aria-label="Close">&times;</button></div>' +
      '<button type="button" class="ppwopt on" data-ppwhere="1" data-ppwc="' + esc(c) + '" data-ppwf="' + esc(fid) + '" data-ppwn="' + esc(fn) + '"><b>Sign here, on this phone</b><small>Hand ' + esc(fn) + ' the phone at the kitchen table</small></button>' +
      '<button type="button" class="ppwopt" data-ppwsend="1" data-ppwc="' + esc(c) + '" data-ppwf="' + esc(fid) + '" data-ppwn="' + esc(fn) + '"><b>Send to ' + esc(fn) + '\'s binder</b><small>' + esc(fn) + ' signs from their own claim binder</small></button>' +
      '<button type="button" class="ppwcan" data-ppwx="1">Cancel</button></div>');
  }
  function pagesHtml(f, sig) {
    var n = f.pages || (f._s ? 2 : 1), out = '';
    if (f.url || f.file_url) {
      var u = f.url || f.file_url, img = /^image\//.test(f.type || '') || /\.(png|jpe?g|webp|gif|heic)(\?|$)/i.test(u);
      out = img ? '<img class="ppwimg" src="' + esc(u) + '" alt="' + esc(f.name) + '">' : '<iframe class="ppwpdf" src="' + esc(u) + '" title="' + esc(f.name) + '"></iframe>';
    } else {
      for (var i = 1; i <= n; i++) out += '<div class="ppwpg"><div class="ppwpgh"><b>' + esc(f.name) + '</b>' + (f._s ? smpTag() : '') + '<small>Page ' + i + ' of ' + n + '</small></div><p>Your own ' + esc(f.name.toLowerCase()) + ' shows here. This sample page holds no terms.</p>' + '<i></i><i></i><i class="s"></i><i></i><i></i><i class="s"></i><i></i><i class="s"></i></div>';
    }
    if (sig) out += '<div class="ppwpg ppwsig"><small>Signed by</small><b>' + esc(sig.signer || '') + '</b>' + (sig.png ? '<img src="' + esc(sig.png) + '" alt="Signature">' : '<em>Signature on file</em>') + '<small>' + esc(sig.at || '') + (sig.mode === 'in_person' || sig.pre ? ' · signed in person' : '') + '</small></div>';
    return out;
  }
  function signView(c, fid, fn, full) {
    var f = byId(fid); if (!f) return;
    var d = overlay('ppwf', '<div class="ppwfh"><button type="button" class="ppwxb" data-ppwx="1" aria-label="Close">&times;</button><div><b>' + esc(f.name) + '</b><small>Sign with ' + esc(fn) + '</small></div></div>' +
      '<div class="ppwfb"><div class="ppwpages">' + pagesHtml(f) + '</div>' +
      '<label class="ppwlbl" for="ppwsn">Homeowner\'s name</label><input id="ppwsn" class="ppwin" maxlength="80" autocomplete="off" value="' + esc(full || fn) + '">' +
      '<div class="ppwpadh"><span>' + esc(fn) + ' signs with a finger</span><button type="button" class="ppwclr" data-ppwclr="1">Clear</button></div><canvas class="ppwpad" aria-label="Signature pad"></canvas></div>' +
      '<div class="ppwff"><button type="button" class="ppwcan" data-ppwx="1">Cancel</button><button type="button" class="cta ppwgo" data-ppwsign="1" data-ppwc="' + esc(c) + '" data-ppwf="' + esc(fid) + '" data-ppwn="' + esc(fn) + '">Sign</button></div>');
    var cv = d.querySelector('canvas'), x, drawing = false; d._ink = false;
    function size() { var r = cv.getBoundingClientRect(), k = window.devicePixelRatio || 1; cv.width = Math.max(1, r.width * k); cv.height = Math.max(1, r.height * k); x = cv.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); x.lineWidth = 2.6; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#111'; }
    size();
    function pt(e) { var r = cv.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return [t.clientX - r.left, t.clientY - r.top]; }
    function down(e) { e.preventDefault(); drawing = true; d._ink = true; var p = pt(e); x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(p[0] + .1, p[1] + .1); x.stroke(); }
    function move(e) { if (!drawing) return; e.preventDefault(); var p = pt(e); x.lineTo(p[0], p[1]); x.stroke(); }
    function up() { drawing = false; }
    if (window.PointerEvent) { cv.addEventListener('pointerdown', function (e) { try { cv.setPointerCapture(e.pointerId); } catch (_) {} down(e); }); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); }
    else { cv.addEventListener('touchstart', down, { passive: false }); cv.addEventListener('touchmove', move, { passive: false }); cv.addEventListener('touchend', up); cv.addEventListener('mousedown', down); cv.addEventListener('mousemove', move); document.addEventListener('mouseup', up); }
    d._clear = function () { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.restore(); d._ink = false; };
    d._png = function () { return cv.toDataURL('image/png'); };
  }
  function copyView(c, fid, fn) {
    var f = byId(fid); if (!f) return; var s = ST[key(c)] && ST[key(c)][fid];
    if (!s) { var pre = PRE[key(c)]; s = stateOf(c, f, pre) || {}; s.signer = s.signer || FULL[key(c)] || fn; }
    if (s.url && !s.png) { try { window.open(s.url, '_blank', 'noopener'); } catch (_) {} return; }
    overlay('ppwf', '<div class="ppwfh"><button type="button" class="ppwxb" data-ppwx="1" aria-label="Close">&times;</button><div><b>Signed copy</b><small>' + esc(f.name) + ' · ' + esc(s.at || '') + '</small></div></div>' +
      '<div class="ppwfb"><div class="ppwpages">' + pagesHtml(f, s) + '</div><p class="ppwln">This copy is locked in the claim binder. ' + esc(fn) + ' has the same copy.</p></div>' +
      '<div class="ppwff"><button type="button" class="cta ppwgo" data-ppwx="1">Done</button></div>');
  }
  var PRE = {}, FULL = {};

  function post(u, b) {
    return fetch(u, { method: 'POST', credentials: 'include', headers: { 'X-CT-App': '1', 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; j._s = r.status; return j; });
    });
  }
  function sample(c) { return !real() || String(c).indexOf('s:') === 0; }
  function stash(p) { try { var a = JSON.parse(localStorage.getItem(LS) || '[]'); a.push(p); localStorage.setItem(LS, JSON.stringify(a.slice(-20))); } catch (_) {} }
  function doSign(btn) {
    var d = document.getElementById('ppwo'), c = btn.getAttribute('data-ppwc'), fid = btn.getAttribute('data-ppwf'), fn = btn.getAttribute('data-ppwn');
    var nm = (document.getElementById('ppwsn').value || '').trim();
    if (!nm) { say('Add the name', 'Type the homeowner\'s full name above the signature.'); return; }
    if (!d._ink) { say('Sign first', fn + ' signs in the box with a finger.'); return; }
    var png = d._png(), at = day(), s = { at: at, png: png, signer: nm, mode: 'in_person', fresh: 1 };
    if (sample(c)) { setState(c, fid, s); close(); say('Signed', 'The signed copy is in ' + fn + '\'s claim binder.'); return paint(); }
    btn.disabled = true; btn.textContent = 'Signing...';
    var body = { form_id: fid, claim_id: String(c).replace(/^r:/, ''), signer_name: nm, signature_png: png, mode: 'in_person' };
    var fail = function () { s.local = 1; setState(c, fid, s); stash(body); close(); say('Saved on this phone', 'It files to the binder when the office opens it tonight.'); paint(); };
    post('/api/app/paperwork/sign', body).then(function (j) {
      if (j._s >= 400 || j.ok === false) return fail();
      if (j.signed_url) s.url = j.signed_url; if (j.signed_at) s.at = day(j.signed_at);
      setState(c, fid, s); close(); say('Signed and filed', 'The signed copy is in ' + fn + '\'s claim binder.'); paint();
    }, fail);
  }
  function doSend(btn) {
    var c = btn.getAttribute('data-ppwc'), fid = btn.getAttribute('data-ppwf'), fn = btn.getAttribute('data-ppwn');
    if (sample(c)) { setState(c, fid, { sent: 1 }); close(); say('Sent to ' + fn + '\'s binder', fn + ' signs from there. You see it here the moment it is signed.'); return paint(); }
    btn.disabled = true;
    post('/api/app/paperwork/send', { form_id: fid, claim_id: String(c).replace(/^r:/, '') }).then(function (j) {
      if (j._s >= 400 || j.ok === false) { setState(c, fid, { sent: 1, local: 1 }); close(); say('Sending opens tonight', 'It goes to ' + fn + '\'s binder as soon as the office opens it.'); return paint(); }
      setState(c, fid, { sent: 1 }); close(); say('Sent to ' + fn + '\'s binder', fn + ' signs from there.'); paint();
    }, function () { setState(c, fid, { sent: 1, local: 1 }); close(); say('No connection', 'It goes to ' + fn + '\'s binder when you are back online.'); paint(); });
  }
  /* signatures kept on this phone file themselves once the office opens */
  function retry() {
    if (!real()) return; var a; try { a = JSON.parse(localStorage.getItem(LS) || '[]'); } catch (_) { a = []; } if (!a.length) return;
    var left = [], n = 0;
    a.forEach(function (b) { post('/api/app/paperwork/sign', b).then(function (j) { if (j._s >= 400 || j.ok === false) left.push(b); }, function () { left.push(b); }).then(function () { if (++n === a.length) { try { localStorage.setItem(LS, JSON.stringify(left)); } catch (_) {} } }); });
  }
  setTimeout(retry, 8000);

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-ppwhave],[data-ppwview],[data-ppwx],[data-ppwhere],[data-ppwsend],[data-ppwsign],[data-ppwclr],[data-ppwup],[data-ppwrep],[data-ppwrm],[data-ppwchip]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var c = b.getAttribute('data-ppwc'), fid = b.getAttribute('data-ppwf'), fn = b.getAttribute('data-ppwn');
    if (b.hasAttribute('data-ppwhave')) return b.closest('.ppwrow') && /Sign here/.test(b.textContent) ? signView(c, fid, fn, FULL[key(c)]) : choice(c, fid, fn);
    if (b.hasAttribute('data-ppwview')) return copyView(c, fid, fn);
    if (b.hasAttribute('data-ppwx')) return close();
    if (b.hasAttribute('data-ppwhere')) return signView(c, fid, fn, FULL[key(c)]);
    if (b.hasAttribute('data-ppwsend')) return doSend(b);
    if (b.hasAttribute('data-ppwsign')) return doSign(b);
    if (b.hasAttribute('data-ppwclr')) { var d = document.getElementById('ppwo'); if (d && d._clear) d._clear(); return; }
    if (b.hasAttribute('data-ppwchip')) { pickName = b.getAttribute('data-ppwchip'); nameVal = pickName === 'Other' ? '' : pickName; paint(); var i = document.getElementById('ppwname'); if (i && pickName === 'Other') i.focus(); return; }
    if (b.hasAttribute('data-ppwup')) { if (busy) return; var nv = (document.getElementById('ppwname') || {}).value || nameVal; return pickFile(function (f) { upload(f, nv); nameVal = ''; pickName = ''; }); }
    if (b.hasAttribute('data-ppwrep')) { var fr = byId(b.getAttribute('data-ppwrep')); if (fr) pickFile(function (f) { upload(f, fr.name, fr); }); return; }
    if (b.hasAttribute('data-ppwrm')) { var fm = byId(b.getAttribute('data-ppwrm')); if (fm) remove(fm); return; }
  }, true);
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'ppwname') nameVal = e.target.value; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.getElementById('ppwo')) close(); });

  var css = document.createElement('style');
  css.textContent =
    '.ppwln{font-size:13px;line-height:1.45;color:var(--mu);margin:0 0 10px}.ppwe{font-size:13px;color:var(--mu);text-align:center;padding:14px 6px}' +
    '.ppwnote{font-size:13px;line-height:1.4;margin:0 0 10px;padding:10px 12px;border-radius:12px;border:1px solid var(--go);color:inherit;background:rgba(245,165,36,.1)}' +
    '.ppwlb{font:700 13px Inter,system-ui;color:var(--mu);margin:14px 2px 6px;letter-spacing:.3px;text-transform:uppercase}' +
    '.ppwl .ppwr{display:flex;align-items:flex-start;gap:10px;padding:8px 10px;border-top:1px solid var(--ln)}.ppwl .ppwr:first-child{border-top:0}' +
    '.ppwi{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:rgba(245,165,36,.14);color:var(--go)}' +
    '.ppwb{flex:1;min-width:0}.ppwb b{display:block;font-size:13.5px;line-height:1.3}.ppwb small{display:block;font-size:13px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.ppwa{display:flex;gap:4px;margin:-4px 0 -8px -10px}.ppwa button{min-height:44px;min-width:44px;padding:0 10px;border:0;background:none;color:var(--go);font:700 13px Inter,system-ui;cursor:pointer}.ppwa button[data-ppwrm]{color:var(--mu)}' +
    '.ppwadd{padding:10px}.ppwchips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}.ppwchip{min-height:44px;padding:0 12px;border-radius:999px;border:1px solid var(--ln);background:transparent;color:inherit;font:600 13px Inter,system-ui;cursor:pointer}.ppwchip.on{background:var(--go);color:#111;border-color:transparent}' +
    '.ppwin{width:100%;box-sizing:border-box;min-height:44px;border:1px solid var(--ln);background:var(--bg);color:inherit;border-radius:12px;padding:0 12px;font:500 16px Inter,system-ui;outline:none;margin-bottom:8px}' +
    '.ppwup{min-height:44px}.ppwsm{display:block;text-align:center;font-size:13px;color:var(--mu);margin-top:6px}' +
    '#mbp .ppwrow{min-height:44px}#mbp .ppwrow small{color:var(--mu)}#mbp .ppwrow .ctsmp{margin:0 0 0 6px}#mbp .ppwok{color:var(--gr)!important;font-weight:600}' +
    '.ppwpd{display:inline-flex;align-items:center;gap:6px}.ppwpd i{width:8px;height:8px;border-radius:50%;background:var(--go);box-shadow:0 0 0 3px rgba(245,165,36,.25)}' +
    '.ppwbt{flex:none;min-height:44px;padding:0 12px;border:0;border-radius:12px;background:var(--go);color:#111;font:700 13px Inter,system-ui;cursor:pointer;white-space:nowrap}.ppwbt.g{background:transparent;color:var(--go);border:1.5px solid var(--go)}' +
    'body.ppw-on #wr,body.ppw-on .dlv-pop{display:none!important}' +
    '#ppwo.ppws{position:absolute;inset:0;z-index:90;display:flex;flex-direction:column;justify-content:flex-end}.ppwbk{position:absolute;inset:0;background:rgba(0,0,0,.55)}' +
    '.ppwp{position:relative;background:#111316;color:#E9EDEF;border-radius:18px 18px 0 0;padding:4px 14px max(14px,env(safe-area-inset-bottom));box-shadow:0 -10px 30px rgba(0,0,0,.45);animation:ppwup .22s cubic-bezier(.2,.8,.2,1)}@keyframes ppwup{from{transform:translateY(100%)}}' +
    '.ppwh{display:flex;align-items:center;gap:8px;padding:6px 0 4px}.ppwh b{flex:1;min-width:0;font:700 15px Inter,system-ui}' +
    '.ppwxb{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:none;color:inherit;font:400 28px/1 Inter,system-ui;cursor:pointer}' +
    '.ppwopt{display:block;width:100%;text-align:left;min-height:56px;margin:6px 0 0;padding:9px 12px;border-radius:14px;border:1px solid #2A2E35;background:#1A1D22;color:inherit;cursor:pointer}.ppwopt.on{border-color:#F5A524;background:rgba(245,165,36,.12)}.ppwopt b{display:block;font:700 14px Inter,system-ui}.ppwopt small{display:block;font-size:13px;color:#A9AEB7;margin-top:2px}' +
    '.ppwcan{width:100%;min-height:44px;margin-top:8px;border:1px solid #3A3F45;border-radius:12px;background:transparent;color:inherit;font:700 14px Inter,system-ui;cursor:pointer}' +
    '#ppwo.ppwf{position:absolute;inset:0;z-index:95;display:flex;flex-direction:column;background:var(--bg);color:inherit}' +
    '.ppwfh{display:flex;align-items:center;gap:6px;padding:max(8px,env(safe-area-inset-top)) 12px 6px 4px;border-bottom:1px solid var(--ln)}.ppwfh div{flex:1;min-width:0}.ppwfh b{display:block;font:700 15px Inter,system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ppwfh small{display:block;font-size:13px;color:var(--mu)}' +
    '.ppwfb{flex:1;min-height:0;overflow-y:auto;padding:10px 12px;-webkit-overflow-scrolling:touch}' +
    '.ppwpages{display:flex;flex-direction:column;gap:8px;margin-bottom:12px}.ppwpg{background:#fff;color:#15171C;border-radius:8px;padding:14px;box-shadow:0 1px 3px rgba(0,0,0,.25);min-height:200px;box-sizing:border-box}' +
    '.ppwpgh{display:flex;align-items:center;gap:6px;margin-bottom:8px}.ppwpgh b{flex:1;font-size:14px}.ppwpgh small{font-size:13px;color:#5F646D}.ppwpg p{font-size:13px;line-height:1.45;color:#5F646D;margin:0 0 10px}' +
    '.ppwpg i{display:block;height:7px;border-radius:4px;background:#E7E5DF;margin:9px 0}.ppwpg i.s{width:62%}' +
    '.ppwsig{min-height:0;display:flex;flex-direction:column;gap:4px}.ppwsig small{font-size:13px;color:#5F646D}.ppwsig b{font-size:15px}.ppwsig img{max-width:100%;height:90px;object-fit:contain;object-position:left;border-bottom:1px solid #C9C6BD}.ppwsig em{font-size:13px;color:#5F646D}' +
    '.ppwimg{width:100%;border-radius:8px;background:#fff}.ppwpdf{width:100%;height:60vh;border:0;border-radius:8px;background:#fff}' +
    '.ppwlbl{display:block;font:700 13px Inter,system-ui;margin:0 0 6px}' +
    '.ppwpadh{display:flex;align-items:center;justify-content:space-between;font:700 13px Inter,system-ui}.ppwclr{min-height:44px;min-width:56px;border:0;background:none;color:var(--go);font:700 13px Inter,system-ui;cursor:pointer}' +
    '.ppwpad{display:block;width:100%;height:150px;border:2px dashed #B9B5AA;border-radius:12px;background:#fff;touch-action:none;cursor:crosshair}' +
    '.ppwff{display:flex;gap:8px;padding:8px 12px max(10px,env(safe-area-inset-bottom));border-top:1px solid var(--ln)}.ppwff .ppwcan{margin:0;flex:1;color:inherit;border-color:var(--ln)}.ppwff .ppwgo{flex:1.4;min-height:44px}';
  document.head.appendChild(css);

  window.ctPaperwork = {
    section: function (o) { if (o.presigned) PRE[key(o.claimId)] = o.presigned; if (o.full) FULL[key(o.claimId)] = o.full; return section(o); },
    view: view,
    signed: function (claimId, name) { var f = list().filter(function (x) { return x.name === name; })[0]; return !!(f && ST[key(claimId)] && ST[key(claimId)][f.id] && ST[key(claimId)][f.id].at); }
  };
  load();
})();
