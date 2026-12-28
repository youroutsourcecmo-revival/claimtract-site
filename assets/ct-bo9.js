/* Back office nine (Dec 28): seven member screens on the claimtract.app back office.
   1 Welcome and first-day checklist   2 Needs your attention (Front Desk)   3 Message marks and kept drafts
   4 Help and Report a problem          5 Offline notice and notes saved on the phone  6 Text size   7 Export my data and the cancel words
   Nothing here pretends. A button that needs a server piece that is not online yet says so, and nothing is sent. */
(function () {
  'use strict';
  var C = window.__ct; if (!C || !C.V) return;
  var V = C.V;
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function st() { try { return C.state() || {}; } catch (e) { return {}; } }
  function realMode() { var s = st(); return !!(s.R && s.ME); }
  function acct() { var m = st().ME; return String((m && (m.id || m.email || (m.adjuster && m.adjuster.email))) || 'demo').replace(/[^A-Za-z0-9@._-]/g, '_'); }
  function lg(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ls(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function jget(k, d) { try { var v = JSON.parse(lg(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function first() { var m = st().ME, p = m && m.profile; var n = (p && (p.first_name || (p.name || '').split(' ')[0])) || (m && m.adjuster && (m.adjuster.name || '').split(' ')[0]) || (window.__boProf && window.__boProf.first) || ''; return n; }
  function q(s, r) { return (r || document).querySelector(s); }
  function qa(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }

  var IC = {
    x: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    chev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
    ok: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1E8E4E" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    help: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 9a3.5 3.5 0 1 1 5.2 3c-1 .6-1.7 1.2-1.7 2.5"/><path d="M12 18.5v.01"/></svg>',
    msg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    file: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg>',
    page: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h14v16H5z"/><path d="M9 9h6M9 13h6"/></svg>',
    note: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
    down: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
    txt: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7V5h10v2M9 5v14M7 19h4M14 12v-1h7v1M17.5 11v8M16 19h3"/></svg>',
    list: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></svg>',
    cancel: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 8v5M12 16.5v.01"/><path d="M10.3 3.9L2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>'
  };

  /* ---------- styles ---------- */
  var css = document.createElement('style'); css.id = 'ctbo9css';
  css.textContent =
    '.bo9w{margin:26px 0 10px;padding:12px 12px 4px;border-radius:16px}' +
    '.bo9wh{display:flex;align-items:flex-start;gap:8px}.bo9wh>div{flex:1;min-width:0}.bo9wh b{display:block;font:800 17px/1.25 Inter,system-ui}.bo9wh small{display:block;font:500 14px/1.35 Inter,system-ui;color:var(--mu,#5F646D);margin-top:2px}' +
    '.bo9x{flex:none;width:44px;height:44px;margin:-8px -8px 0 0;display:flex;align-items:center;justify-content:center;border:0;background:none;padding:0;color:var(--mu,#5F646D);cursor:pointer}' +
    '.bo9p{height:6px;border-radius:3px;background:var(--ln,#E2DFD6);margin:8px 0 4px;overflow:hidden}.bo9p i{display:block;height:100%;background:#F5A524;border-radius:3px;transition:width .3s}' +
    '.bo9pt{font:700 14px Inter,system-ui;color:var(--mu,#5F646D);margin-bottom:2px}' +
    '.bo9r{display:flex;align-items:center;gap:10px;min-height:48px;padding:6px 0;border-top:1px solid var(--ln,#E2DFD6);cursor:pointer;color:inherit}.bo9r:first-of-type{border-top:0}' +
    '.bo9r>.i{flex:none;width:22px;display:flex;justify-content:center;color:var(--mu,#5F646D)}.bo9r>span.t{flex:1;min-width:0}.bo9r b{display:block;font:700 15.5px/1.25 Inter,system-ui}.bo9r small{display:block;font:500 13.5px/1.3 Inter,system-ui;color:var(--mu,#5F646D)}.bo9r.d b{color:var(--mu,#5F646D);font-weight:600}' +
    '.bo9a{margin:0 0 10px;border-radius:16px;overflow:hidden}.bo9a h3{margin:0;padding:10px 12px 2px;font:800 13.5px Inter,system-ui;letter-spacing:.04em;text-transform:uppercase;color:#B45309}' +
    '.bo9ar{display:flex;align-items:center;gap:10px;min-height:52px;padding:6px 12px;border-top:1px solid var(--ln,#E2DFD6)}.bo9a h3+.bo9ar{border-top:0}.bo9ar>.i{flex:none;color:var(--mu,#5F646D);display:flex}.bo9ar>span.t{flex:1;min-width:0;font:600 15px/1.3 Inter,system-ui}' +
    '.bo9ab{flex:none;min-height:40px;min-width:64px;padding:0 14px;border:0;border-radius:10px;background:#F5A524;color:#111;font:800 14.5px Inter,system-ui;cursor:pointer}' +
    '.bo9help{margin-left:auto;flex:none;width:44px;height:44px;display:flex;align-items:center;justify-content:center;border:0;background:none;padding:0;color:inherit;cursor:pointer}' +
    '.bo9help.ctbd-i{margin-left:0}' +
    '.bo9row{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;min-height:52px;padding:6px 12px;border:0;border-top:1px solid var(--ln,#E2DFD6);background:none;color:inherit;text-align:left;font:inherit;cursor:pointer}.bo9row:first-child{border-top:0}' +
    '.bo9row>.i{flex:none;color:var(--mu,#5F646D);display:flex}.bo9row>span.t{flex:1;min-width:0}.bo9row b{display:block;font:700 15.5px/1.25 Inter,system-ui}.bo9row small{display:block;font:500 13.5px/1.35 Inter,system-ui;color:var(--mu,#5F646D)}' +
    '.bo9seg{display:flex;gap:6px;padding:10px 12px 4px}.bo9seg button{flex:1;min-height:44px;border:1px solid var(--ln,#E2DFD6);border-radius:10px;background:var(--cd,#fff);color:inherit;font:700 14.5px Inter,system-ui;cursor:pointer;padding:0 4px}.bo9seg button.on{background:#F5A524;border-color:#F5A524;color:#111}' +
    '.bo9n{margin:0;padding:4px 12px 12px;font:500 14px/1.45 Inter,system-ui;color:var(--mu,#5F646D)}' +
    '.bo9pol{padding:2px 12px 12px;font:500 15px/1.5 Inter,system-ui}.bo9pol p{margin:8px 0}.bo9pol a{color:#9A6200;font-weight:700}' +
    '.bo9st{padding:0 12px 10px;font:600 14px/1.4 Inter,system-ui;color:var(--mu,#5F646D)}.bo9st a{color:#9A6200;font-weight:800}' +
    '.bo9off{position:absolute;left:8px;right:64px;bottom:68px;z-index:2147480000;background:#7A2E0E;color:#fff;border-radius:12px;padding:10px 14px;font:700 14.5px/1.35 Inter,system-ui;text-align:center;box-shadow:0 6px 20px rgba(0,0,0,.3);pointer-events:none}' +
    '.bo9s{position:absolute;inset:0;z-index:2147470000;display:flex;align-items:flex-end;background:rgba(0,0,0,.45)}' +
    '.bo9s>div{width:100%;max-height:86%;overflow:auto;box-sizing:border-box;background:#fff;color:#111;border-radius:18px 18px 0 0;padding:6px 16px calc(14px + env(safe-area-inset-bottom));font-family:Inter,system-ui}' +
    '.bo9sh{display:flex;align-items:center;gap:4px;min-height:48px;margin:0 -8px}.bo9sh h2{flex:1;margin:0;padding-left:8px;font:800 18px/1.2 Inter,system-ui}.bo9sh button{flex:none;width:44px;height:44px;display:flex;align-items:center;justify-content:center;border:0;background:none;padding:0;color:#3A3F4A;cursor:pointer}' +
    '.bo9tp{border-top:1px solid #E6E3DA}.bo9tp>button{display:flex;align-items:center;width:100%;min-height:48px;border:0;background:none;color:#111;font:700 15.5px/1.3 Inter,system-ui;text-align:left;padding:6px 0;cursor:pointer;gap:8px}.bo9tp>button span{flex:1}.bo9tp>button svg{transition:transform .2s;flex:none}.bo9tp.on>button svg{transform:rotate(90deg)}.bo9tp>p{display:none;margin:0 0 10px;font:500 15px/1.5 Inter,system-ui;color:#3A3F4A}.bo9tp.on>p{display:block}' +
    '.bo9bt{display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;box-sizing:border-box;margin-top:10px;border:0;border-radius:12px;background:#F5A524;color:#111;font:800 15.5px Inter,system-ui;cursor:pointer;text-decoration:none}.bo9bt.g{background:#F2F0EA;color:#111}.bo9bt[disabled]{opacity:.6}' +
    '.bo9s label{display:block;font:700 14.5px Inter,system-ui;margin:12px 0 6px;color:#111}.bo9s textarea{width:100%;box-sizing:border-box;min-height:120px;border:1px solid #D6D9DE;border-radius:12px;padding:10px 12px;font:16px/1.4 Inter,system-ui;color:#111;background:#fff;resize:vertical}' +
    '.bo9s .auto{margin:10px 0 0;padding:10px 12px;border-radius:10px;background:#F6F5F1;font:500 13.5px/1.45 Inter,system-ui;color:#3A3F4A}' +
    '.bo9s .msg{margin:10px 0 0;font:700 14.5px/1.4 Inter,system-ui}.bo9s .msg.bad{color:#B42318}.bo9s .msg.ok{color:#1E7A45}.bo9s .msg.soon{color:#7A4B00}' +
    '.bo9s .shot{display:flex;align-items:center;gap:8px;min-height:44px}.bo9s .shot input{flex:1;min-width:0;font-size:14px}' +
    '.bo9mk{display:block;margin-top:3px;font:600 13px/1.3 Inter,system-ui;opacity:.85}' +
    '.bo9fail{display:block;margin:4px 0 0;min-height:40px;padding:6px 0;border:0;background:none;color:#FF9A8B;font:800 14px/1.3 Inter,system-ui;text-align:left;cursor:pointer;text-decoration:underline}' +
    '.bo9nv textarea{width:100%;box-sizing:border-box;min-height:96px;border:1px solid var(--ln,#E2DFD6);border-radius:12px;padding:10px 12px;font:16px/1.4 Inter,system-ui;color:inherit;background:var(--cd,#fff)}' +
    '.bo9nt{padding:10px 12px;border-top:1px solid var(--ln,#E2DFD6)}.bo9nt:first-child{border-top:0}.bo9nt p{margin:0 0 3px;font:500 15.5px/1.4 Inter,system-ui;white-space:pre-wrap;word-break:break-word}.bo9nt small{font:600 13.5px Inter,system-ui;color:var(--mu,#5F646D)}.bo9nt small.ok{color:#1E7A45}' +
    'html[data-ctsz="lg"] .app .view{zoom:1.12}html[data-ctsz="xl"] .app .view{zoom:1.26}';
  document.head.appendChild(css);

  /* ---------- 6. text size (remembered on this device) ---------- */
  var SIZES = [['std', 'Standard'], ['lg', 'Large'], ['xl', 'Extra large']];
  function sizeNow() { var v = lg('ct_bo9_size'); return v === 'lg' || v === 'xl' ? v : 'std'; }
  function sizeApply() { var v = sizeNow(); if (v === 'std') document.documentElement.removeAttribute('data-ctsz'); else document.documentElement.setAttribute('data-ctsz', v); }
  sizeApply();

  /* ---------- sheets ---------- */
  var SH = null;
  function sheetClose() { if (SH) { SH.remove(); SH = null; } }
  function sheet(title, body, back) {
    sheetClose();
    var app = document.getElementById('app') || document.body, o = document.createElement('div');
    o.className = 'bo9s'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', title);
    o.innerHTML = '<div><div class="bo9sh">' + (back ? '<button type="button" data-bo9="sback" aria-label="Back">' + IC.back + '</button>' : '') + '<h2>' + esc(title) + '</h2><button type="button" data-bo9="sclose" aria-label="Close">' + IC.x + '</button></div>' + body + '</div>';
    o.addEventListener('click', function (e) { if (e.target === o) sheetClose(); });
    app.appendChild(o); SH = o; return o;
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && SH) sheetClose(); });

  /* ---------- 4. help and report a problem ---------- */
  var TOPICS = [
    ['Where do my messages go?', 'Front Desk. Every homeowner conversation is there. A red dot means someone is waiting for you.'],
    ['How do I approve an article?', 'Nothing goes live until you say so. On Home, tap the pending approval icon, open the page, read it, then Approve or Send back.'],
    ['Where is my website?', 'Home, then Your website. That is the page homeowners see.'],
    ['What is a claim folder?', 'One place for a homeowner\'s photos, letters and your notes.'],
    ['Who are Esther and Sophia?', 'Esther shows you around the app. Sophia writes your articles.'],
    ['Does it work without internet?', 'Your notes are saved on this device and sync when you are back online. Everything else needs a connection.'],
    ['How do I make the text bigger?', 'Edit website, then Text size. Pick Standard, Large or Extra large.'],
    ['How do I cancel?', 'Edit website, then What happens if I cancel? It explains it in plain words and shows where to cancel.']
  ];
  function helpSheet() {
    var h = '<div>' + TOPICS.map(function (t, i) { return '<div class="bo9tp" data-t="' + i + '"><button type="button" data-bo9="topic" aria-expanded="false"><span>' + esc(t[0]) + '</span>' + IC.chev + '</button><p>' + esc(t[1]) + '</p></div>'; }).join('') + '</div>' +
      '<button type="button" class="bo9bt" data-bo9="report">Report a problem</button>' +
      '<a class="bo9bt g" href="mailto:ezekiel@claimtract.app">Email us</a>';
    sheet('Help', h, false);
  }
  var VN = { home: 'Home', messages: 'Front Desk', thread: 'Conversation', activity: 'Activity', share: 'Share', tools: 'Page', lab: 'Lab', sophia: 'Sophia', edit: 'Edit website', plans: 'Your system', binders: 'Claim folders', articles: 'Pages from this claim', notes: 'My notes', setup: 'Set up', mypage: 'Your website' };
  function screenName() { var h = q('#app .view .top h1'), c = ''; try { c = C.cur() || ''; } catch (e) {} return (h && h.textContent.trim()) || VN[c] || c || 'Unknown'; }
  function deviceStr() { var s = ''; try { s = navigator.userAgent; } catch (e) {} return s + ' | screen ' + (window.innerWidth || 0) + 'x' + (window.innerHeight || 0); }
  var RPT = { screen: '', time: '', device: '' };
  function reportSheet() {
    RPT = { screen: screenName(), time: new Date().toISOString(), device: deviceStr() };
    var h = '<label for="bo9what">What happened?</label><textarea id="bo9what" maxlength="2000" placeholder="Tell us in your own words"></textarea>' +
      '<label for="bo9shot">Screenshot (optional)</label><div class="shot"><input id="bo9shot" type="file" accept="image/*"></div>' +
      '<p class="auto">We add these for you: the screen you were on (' + esc(RPT.screen) + '), the time, and your device.</p>' +
      '<div class="msg" id="bo9rm" role="status"></div>' +
      '<button type="button" class="bo9bt" data-bo9="rsend">Send</button>';
    sheet('Report a problem', h, true);
    setTimeout(function () { var t = q('#bo9what'); if (t) t.focus(); }, 60);
  }
  function reportSend(btn) {
    var t = q('#bo9what'), m = q('#bo9rm'), f = q('#bo9shot'), what = (t && t.value || '').trim();
    function say(c, s) { if (m) { m.className = 'msg ' + c; m.textContent = s; } }
    if (what.length < 3) { say('bad', 'Tell us what happened first.'); if (t) t.focus(); return; }
    var file = f && f.files && f.files[0];
    if (file && file.size > 8 * 1024 * 1024) { say('bad', 'That picture is too big. Pick one under 8 MB, or send without it.'); return; }
    var fd = new FormData(); fd.append('what', what); fd.append('screen', RPT.screen); fd.append('time', RPT.time); fd.append('device', RPT.device); fd.append('page', location.pathname);
    if (file) fd.append('screenshot', file, file.name || 'screenshot.png');
    btn.disabled = true; say('', 'Sending...');
    var done = function () { btn.disabled = false; };
    fetch('/api/app/report', { method: 'POST', credentials: 'same-origin', headers: { 'X-CT-App': '1' }, body: fd }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { s: r.status, ok: r.ok, j: j || {} }; });
    }).then(function (r) {
      done();
      if (r.s === 404 || r.s === 405 || r.s === 501) { say('soon', 'Reporting a problem is coming online shortly. Nothing was sent. For now, tap Back, then Email us.'); return; }
      if (r.ok && r.j.ok !== false) { var b = q('.bo9s > div'); if (b) { b.innerHTML = '<div class="bo9sh"><h2>Sent</h2><button type="button" data-bo9="sclose" aria-label="Close">' + IC.x + '</button></div><p class="bo9pol" style="padding:6px 0 4px;font-size:16px">Thank you. We got it and we will look at it.</p><button type="button" class="bo9bt" data-bo9="sclose">Close</button>'; } return; }
      say('bad', 'Not sent. Check your connection and try again. Your words are still here.');
    }, function () { done(); say('bad', 'Not sent. Check your connection and try again. Your words are still here.'); });
  }

  /* ---------- 7. export and cancel words ---------- */
  function exportGo(btn) {
    var s = q('#bo9exs'); function say(h) { if (s) s.innerHTML = h; }
    if (btn.__busy) return; btn.__busy = true; say('Working on it...');
    var email = (st().ME && st().ME.adjuster && st().ME.adjuster.email) || '';
    fetch('/api/app/export', { method: 'POST', credentials: 'same-origin', headers: { 'X-CT-App': '1', 'Accept': 'application/json, application/zip' } }).then(function (r) {
      btn.__busy = false;
      if (r.status === 404 || r.status === 405 || r.status === 501) { say('Export is coming online shortly. Nothing was exported.'); return; }
      if (!r.ok) { say('Could not start your export. Try again in a moment.'); return; }
      var ct = r.headers.get('content-type') || '';
      if (/json/.test(ct)) return r.json().then(function (j) {
        if (j && j.ok === false) { say(esc(j.error || 'Could not start your export. Try again in a moment.')); return; }
        if (j && j.url && /^(\/|https:\/\/)/.test(j.url)) say('Your export is ready. <a href="' + esc(j.url) + '" target="_blank" rel="noopener">Download it</a>');
        else say(esc((j && j.message) || ('Your export has started.' + (email ? ' We will send it to ' + email + '.' : ''))));
      }, function () { say('Your export has started.'); });
      return r.blob().then(function (b) { var u = URL.createObjectURL(b); say('Your export is ready. <a href="' + u + '" download="my-claimtract-data.zip">Download it</a>'); });
    }, function () { btn.__busy = false; say('Could not reach ClaimTract. Check your connection and try again.'); });
  }
  function endsTxt() { try { return window.ctEnds ? window.ctEnds() : ''; } catch (e) { return ''; } }
  function cancelHtml() {
    var e = endsTxt();
    return '<div class="bo9pol"><p>You can cancel any time from Your system.</p>' +
      '<p>You keep full access until the end of the month you have paid for' + (e ? ', ' + esc(e) : '') + '. Then your plan stops.</p>' +
      '<p>Your articles stay published with your name on them. They stop growing.</p>' +
      '<p>Charges are not refunded. If you are on the $1 trial, cancelling ends the trial that day.</p>' +
      '<p>If you hold a founder seat, the founder price does not come back. Returning later is $299 a month.</p>' +
      '<p><a href="/billing/" target="_blank" rel="noopener">Read the full billing page</a></p>' +
      '<button type="button" class="bo9bt g" data-go="plans" style="margin-top:4px">Open Your system</button></div>';
  }

  /* ---------- settings block (wraps Edit website) ---------- */
  function settingsBlock() {
    var cur = sizeNow(), hid = lg('ct_bo9_wel_' + acct()) === 'hide';
    return '<p class="lb">Text size</p><div class="card"><div class="bo9seg" role="group" aria-label="Text size">' +
      SIZES.map(function (s) { return '<button type="button" data-bo9="size" data-v="' + s[0] + '" class="' + (cur === s[0] ? 'on' : '') + '" aria-pressed="' + (cur === s[0]) + '">' + s[1] + '</button>'; }).join('') + '</div>' +
      '<p class="bo9n">Makes the whole app bigger. Kept on this device.</p></div>' +
      '<p class="lb">Help and your data</p><div class="card">' +
      '<button type="button" class="bo9row" data-bo9="help"><span class="i">' + IC.help + '</span><span class="t"><b>Help</b><small>Short answers, and report a problem</small></span>' + IC.chev + '</button>' +
      '<button type="button" class="bo9row" data-go="notes"><span class="i">' + IC.note + '</span><span class="t"><b>My notes</b><small>Saved on this device, synced when online</small></span>' + IC.chev + '</button>' +
      '<button type="button" class="bo9row" data-bo9="export"><span class="i">' + IC.down + '</span><span class="t"><b>Export my data</b><small>Your claim folders, notes, messages and articles</small></span></button>' +
      '<div class="bo9st" id="bo9exs" role="status"></div>' +
      '<button type="button" class="bo9row" data-bo9="cancelq" aria-expanded="false"><span class="i">' + IC.cancel + '</span><span class="t"><b>What happens if I cancel?</b></span>' + IC.chev + '</button>' +
      '<div id="bo9cn" hidden>' + cancelHtml() + '</div>' +
      (hid ? '<button type="button" class="bo9row" data-bo9="welshow"><span class="i">' + IC.list + '</span><span class="t"><b>Show my first-day checklist</b></span></button>' : '') +
      '</div>';
  }
  var _edit = V.edit;
  V.edit = function () {
    var h = _edit.apply(this, arguments);
    try {
      var m = '<p class="lb">App settings', i = h.indexOf(m);
      if (i < 0) { i = h.lastIndexOf('<div class="nav">'); if (i < 0) i = h.length; var j = h.lastIndexOf('</div>', i); if (j > 0) i = j; }
      h = h.slice(0, i) + settingsBlock() + h.slice(i);
    } catch (e) {}
    return h;
  };

  /* ---------- 1. welcome and first-day checklist ---------- */
  var STEPS = [
    ['info', 'Confirm your info', 'Name, phone and license', 'go', 'edit'],
    ['site', 'See your website', 'What homeowners see', 'go', 'mypage'],
    ['pub', 'Connect publishing accounts', 'Later is fine', 'go', 'social'],
    ['folder', 'Open your first claim folder', 'Photos, letters and notes in one place', 'go', 'binders'],
    ['meet', 'Meet Esther and Sophia', 'Your guide and your writer', 'tab', 'sophia'],
    ['approve', 'Approve your first article', 'Nothing goes live until you say so', 'act', 'pend']
  ];
  function wkey() { return 'ct_bo9_steps_' + acct(); }
  function stepsDone() { return jget(wkey(), {}); }
  function derived(k) {
    if (!realMode()) return false;
    try {
      if (k === 'folder') { var M = window.__ctMsg; return !!(M && M.nClients && M.nClients() > 0); }
      if (k === 'approve') return /all approved/.test(window.__rvTxt || '');
    } catch (e) {}
    return false;
  }
  function isDone(k, d) { return !!d[k] || derived(k); }
  function wvSig() { var d = stepsDone(); return STEPS.map(function (x) { return isDone(x[0], d) ? 1 : 0; }).join('') + '|' + first(); }
  function welcomeHtml() {
    if (lg('ct_bo9_wel_' + acct()) === 'hide') return '';
    var d = stepsDone(), n = STEPS.filter(function (s) { return isDone(s[0], d); }).length, nm = first();
    var all = n === STEPS.length;
    return '<div class="card bo9w" id="bo9w" data-s="' + esc(wvSig()) + '"><div class="bo9wh"><div><b>' + (all ? 'You are all set' + (nm ? ', ' + esc(nm) : '') : 'Welcome' + (nm ? ', ' + esc(nm) : '')) + '</b><small>' + (all ? 'Your first day is done. Hide this any time.' : 'Your first day. Do these in any order.') + '</small></div>' +
      '<button type="button" class="bo9x" data-bo9="whide" aria-label="Hide this checklist">' + IC.x + '</button></div>' +
      '<div class="bo9p"><i style="width:' + Math.round(n / STEPS.length * 100) + '%"></i></div><div class="bo9pt">' + n + ' of ' + STEPS.length + '</div>' +
      STEPS.map(function (s) {
        var dn = isDone(s[0], d), at = s[3] === 'go' ? ' data-go="' + s[4] + '"' : s[3] === 'tab' ? ' data-tab="' + s[4] + '"' : ' data-act="' + s[4] + '"';
        return '<div class="bo9r' + (dn ? ' d' : '') + '" role="button" tabindex="0" data-bo9="step" data-k="' + s[0] + '"' + at + '><span class="i">' + (dn ? IC.ok : IC.chev) + '</span><span class="t"><b>' + esc(s[1]) + '</b><small>' + esc(dn ? 'Done' : s[2]) + '</small></span></div>';
      }).join('') + '</div>';
  }
  var _home = V.home;
  V.home = function () {
    var h = _home.apply(this, arguments);
    try { var w = welcomeHtml(), m = '<div class="scr">', i = h.indexOf(m); if (w && i >= 0) h = h.slice(0, i + m.length) + w + h.slice(i + m.length); } catch (e) {}
    return h;
  };

  /* ---------- 2. needs your attention (shown at the top of Front Desk) ---------- */
  function attnRows() {
    var rows = [], M = window.__ctMsg, list = [];
    try { list = (M && M.peek && M.peek()) || []; } catch (e) {}
    var unr = list.filter(function (t) { return t && !t._cr && !(t._s && realMode()) && +t.unread > 0; });
    if (unr.length) {
      var one = unr.length === 1;
      rows.push({ ic: IC.msg, t: one ? esc((unr[0].name || 'Someone').split(' ')[0]) + ' is waiting for your reply' : unr.length + ' people are waiting for your reply', b: one ? 'Reply' : 'Open', at: 'data-bo9="attn" data-w="msg" data-id="' + esc(unr[0].id) + '"' });
    }
    var al = []; try { var A = C.alr && C.alr(); al = (A && (A.alerts || A.items)) || []; } catch (e) {}
    var up = al.filter(function (a) { return (a.kind || a.name) === 'binder_doc' && !a.seen; }).length;
    if (up) rows.push({ ic: IC.file, t: up === 1 ? 'A homeowner sent you a new letter or photo' : up + ' new letters or photos from homeowners', b: 'See', at: 'data-tab="activity"' });
    var ap = 0;
    if (realMode()) ap = +window.__rvN || 0;
    else try { ap = window.ctArts ? window.ctArts.all().filter(function (a) { return a.st === 'ready'; }).length : 0; } catch (e) {}
    if (ap) rows.push({ ic: IC.page, t: ap === 1 ? '1 page is waiting for your OK' : ap + ' pages are waiting for your OK', b: 'Review', at: 'data-act="pend"' });
    return rows;
  }
  function attnHtml() {
    var r = attnRows(); if (!r.length) return '';
    return '<div class="card bo9a" role="region" aria-label="Needs your attention"><h3>Needs your attention</h3>' + r.map(function (x) {
      return '<div class="bo9ar"><span class="i">' + x.ic + '</span><span class="t">' + x.t + '</span><button type="button" class="bo9ab" ' + x.at + '>' + x.b + '</button></div>';
    }).join('') + '</div>';
  }

  /* ---------- 3. message marks and kept drafts ---------- */
  function mark(m, mi) {
    var s = m && m[2];
    if (s === 'sending') return '<small class="bo9mk">Sending...</small>';
    if (s === 'sent') return '<small class="bo9mk">Sent</small>';
    if (s === 'failed') return '<button type="button" class="bo9fail" data-bo9retry="' + (+mi) + '">Message not sent. Tap to try again.</button>';
    return '';
  }
  function dkey(id) { return 'ct_bo9_draft_' + acct() + '_' + id; }
  function curId() { try { return window.__ctMsg && window.__ctMsg.cur && window.__ctMsg.cur(); } catch (e) { return null; } }
  document.addEventListener('input', function (e) {
    var t = e.target; if (!t || t.id !== 'mti') return;
    var id = curId(); if (!id) return;
    var v = t.value; ls(dkey(id), v && v.trim() ? v : null);
  }, true);
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-mssend]'); if (!b) return;
    ls(dkey(b.getAttribute('data-mssend')), null); /* the send handler has already read the box; a message that fails stays in the chat with its own retry */
  }, true);
  function restoreDraft() {
    var t = document.getElementById('mti'); if (!t || t.__bo9) return; var id = curId(); if (!id) return;
    t.__bo9 = 1; var d = lg(dkey(id));
    if (d && !t.value) { t.value = d; try { t.dispatchEvent(new Event('input', { bubbles: true })); if (window.CTMsgBar) window.CTMsgBar.sync(); } catch (e) {} }
  }

  /* ---------- 5. offline notice and notes saved on the phone ---------- */
  var OFF = null;
  function offSync() {
    var on = navigator.onLine !== false, app = document.getElementById('app') || document.body;
    if (!on && !OFF) { OFF = document.createElement('div'); OFF.className = 'bo9off'; OFF.setAttribute('role', 'status'); OFF.textContent = 'You\'re offline. Some features may be unavailable.'; app.appendChild(OFF); }
    if (on && OFF) { OFF.remove(); OFF = null; }
  }
  var NS = { soon: false, busy: false };
  function nkey() { return 'ct_bo9_notes_' + acct(); }
  function notes() { var n = jget(nkey(), []); return Array.isArray(n) ? n : []; }
  function notesSave(n) { ls(nkey(), JSON.stringify(n)); }
  function notesPaint() {
    var el = document.getElementById('bo9nl'); if (!el) return;
    var n = notes();
    el.innerHTML = n.length ? n.map(function (x) { return '<div class="bo9nt"><p>' + esc(x.text) + '</p><small class="' + (x.st === 'synced' ? 'ok' : '') + '">' + (x.st === 'synced' ? 'Synced.' : 'Saved on this device. Waiting to sync.') + '</small></div>'; }).join('') : '<p class="bo9n">No notes yet.</p>';
    var s = document.getElementById('bo9ns'); if (s) s.textContent = NS.soon && n.some(function (x) { return x.st !== 'synced'; }) ? 'Syncing is coming online shortly. Your notes are safe on this device.' : '';
  }
  function notesSync() {
    if (NS.busy || navigator.onLine === false) return;
    var n = notes(), todo = n.filter(function (x) { return x.st !== 'synced'; }); if (!todo.length) return;
    NS.busy = true;
    var next = function (i) {
      if (i >= todo.length) { NS.busy = false; notesPaint(); return; }
      var x = todo[i];
      fetch('/api/app/notes', { method: 'POST', credentials: 'same-origin', headers: { 'X-CT-App': '1', 'Content-Type': 'application/json' }, body: JSON.stringify({ client_id: x.id, text: x.text, created_at: x.at }) }).then(function (r) {
        if (r.status === 404 || r.status === 405 || r.status === 501) { NS.soon = true; NS.busy = false; notesPaint(); return; }
        if (r.ok) { NS.soon = false; var all = notes(); all.forEach(function (y) { if (y.id === x.id) y.st = 'synced'; }); notesSave(all); notesPaint(); }
        next(i + 1);
      }, function () { NS.busy = false; notesPaint(); });
    };
    next(0);
  }
  function noteAdd() {
    var t = document.getElementById('bo9nta'); if (!t) return; var v = t.value.trim(); if (!v) { t.focus(); return; }
    var n = notes(); n.unshift({ id: 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), text: v.slice(0, 4000), at: new Date().toISOString(), st: 'wait' });
    notesSave(n); t.value = ''; notesPaint(); notesSync();
  }
  C.reg('notes', 'My notes', function () {
    return '<div class="bo9nv"><textarea id="bo9nta" maxlength="4000" placeholder="Write a note" aria-label="Write a note"></textarea><button type="button" class="bo9bt" data-bo9="noteadd">Save note</button></div>' +
      '<p class="lb">Your notes</p><div class="card" id="bo9nl"></div><p class="bo9n" id="bo9ns" role="status"></p>';
  });

  /* ---------- clicks ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-bo9]'); if (!el) return;
    var a = el.getAttribute('data-bo9');
    if (a === 'step') {
      var k = el.getAttribute('data-k');
      if (k !== 'folder' && k !== 'approve' || !realMode()) { var d = stepsDone(); d[k] = 1; ls(wkey(), JSON.stringify(d)); }
      return; /* the app's own handler does the navigation */
    }
    if (a === 'attn') {
      e.preventDefault(); e.stopPropagation();
      try { if (el.getAttribute('data-w') === 'msg' && window.__ctMsg && window.__ctMsg.openThread) { window.__ctMsg.openThread(el.getAttribute('data-id')); } } catch (x) {}
      return;
    }
    e.preventDefault();
    if (a === 'whide') { ls('ct_bo9_wel_' + acct(), 'hide'); var w = document.getElementById('bo9w'); if (w) w.remove(); return; }
    if (a === 'welshow') { ls('ct_bo9_wel_' + acct(), null); el.remove(); return; }
    if (a === 'help' || a === 'sback') return helpSheet();
    if (a === 'sclose') return sheetClose();
    if (a === 'topic') { var p = el.parentNode, on = !p.classList.contains('on'); p.classList.toggle('on', on); el.setAttribute('aria-expanded', String(on)); return; }
    if (a === 'report') return reportSheet();
    if (a === 'rsend') return reportSend(el);
    if (a === 'size') { ls('ct_bo9_size', el.getAttribute('data-v')); sizeApply(); qa('[data-bo9="size"]').forEach(function (b) { var on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); return; }
    if (a === 'export') return exportGo(el);
    if (a === 'cancelq') { var c = document.getElementById('bo9cn'), open = c.hasAttribute('hidden'); if (open) c.removeAttribute('hidden'); else c.setAttribute('hidden', ''); el.setAttribute('aria-expanded', String(open)); return; }
    if (a === 'noteadd') return noteAdd();
  }, true);
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-go="notes"],[data-go="plans"]'); if (b && SH) sheetClose();
    var h = e.target.closest && e.target.closest('.bo9help,#dkHelp'); if (h) { e.preventDefault(); e.stopPropagation(); helpSheet(); }
  }, true);
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.getAttribute && e.target.getAttribute('data-bo9') === 'step') { e.preventDefault(); e.target.click(); } });

  /* ---------- one Help button, top right of every screen ---------- */
  function helpBtns() {
    qa('#app .view').forEach(function (v) {
      if (v.querySelector('.bo9help')) return;
      var t = v.querySelector('.top'), h = v.querySelector('.hd.ctbd-t'), b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-label', 'Help'); b.title = 'Help'; b.innerHTML = IC.help;
      if (t) { b.className = 'bo9help'; t.appendChild(b); }
      else if (h) { b.className = 'bo9help ctbd-i'; var s = h.querySelector('.ver'); if (s && s.nextSibling) h.insertBefore(b, s.nextSibling); else h.appendChild(b); }
    });
  }

  /* ---------- keep things in step ---------- */
  var sig = '', raf = 0;
  function tick() {
    raf = 0;
    try { helpBtns(); restoreDraft(); offSync(); } catch (e) {}
    try {
      var host = document.getElementById('bo9attn');
      if (host) { var h = attnHtml(); if (h !== sig) { sig = h; host.innerHTML = h; } }
      if (document.getElementById('bo9nl') && !document.getElementById('bo9nl').__p) { document.getElementById('bo9nl').__p = 1; notesPaint(); notesSync(); }
      var wv = document.getElementById('bo9w'); if (wv) { var nw = welcomeHtml(); if (nw && wvSig() !== wv.getAttribute('data-s')) { var tmp = document.createElement('div'); tmp.innerHTML = nw; wv.replaceWith(tmp.firstChild); } }
    } catch (e) {}
  }
  function sched() { if (!raf) raf = requestAnimationFrame(tick); }
  function boot() {
    var app = document.getElementById('app') || document.body;
    new MutationObserver(sched).observe(app, { childList: true, subtree: true });
    setInterval(sched, 2500); sched();
  }
  window.addEventListener('online', function () { offSync(); notesSync(); });
  window.addEventListener('offline', offSync);
  if (document.readyState !== 'loading') boot(); else document.addEventListener('DOMContentLoaded', boot);

  window.ctBo9 = { attn: function () { var h = attnHtml(); sig = h; return '<div id="bo9attn">' + h + '</div>'; }, mark: mark, help: helpSheet, size: sizeNow };
})();
