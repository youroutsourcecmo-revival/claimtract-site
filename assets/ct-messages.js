/* ClaimTract Messages: Live + My People + Clients in one place, like iPhone Messages (ruling Dec 4).
   Red dot = new lead (My People), yellow = client. One evergreen chat per homeowner, the assistant's lines included.
   Real mode reads /api/app/messages (Atlas); the sample shows made-up homeowners. */
(function () {
  'use strict';
  var C = window.__ct; if (!C || !C.reg) return;
  function st() { try { return C.state() || {}; } catch (e) { return {}; } }
  function real() { var s = st(); return !!(s.R && s.ME) && !/[?&]demo=/.test(location.search); }
  function first() { var m = st().ME, p = m && m.profile; return (p && (p.first_name || (p.name || '').split(' ')[0])) || 'Cedric'; }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var SAMPLE = [
    { id: 'm1', name: 'Mary Collins', city: 'Ponte Vedra', at: '9:42 PM', kind: 'lead', unread: 1, live: 1, last: 'Assistant: I can get Cedric a photo of that ceiling tonight.',
      msgs: [['h', 'Hi, water is coming through my kitchen ceiling. Who should I call first?'], ['a', 'I\'m Cedric\'s assistant. Is the water still coming in right now, or has it stopped?'], ['h', 'It stopped. There\'s a brown ring and the paint is bubbling.'], ['a', 'Thank you, Mary. Could you snap a photo of the ring from where you\'re standing? Cedric looks at every photo himself.'], ['h', '[photo]'], ['a', 'I can get Cedric a photo of that ceiling tonight. He normally responds very quickly, but please allow up to 24 hours, as he may be on a roof, meeting with an insurance company or helping somebody else.']] },
    { id: 'm2', name: 'Jane Ortiz', city: 'Jacksonville Beach', at: '6:15 PM', kind: 'lead', unread: 1, live: 0, last: 'Sally sent me. My water heater leaked into the garage.',
      msgs: [['h', 'Sally sent me. My water heater leaked into the garage.'], ['a', 'Thanks for reaching out, Jane. When did you first notice the water?'], ['h', 'Saturday morning.']] },
    { id: 'm3', name: 'Mike Brennan', city: 'Neptune Beach', at: 'Yesterday', kind: 'lead', unread: 0, live: 0, last: 'You: Thursday at 10 works. See you then.',
      msgs: [['h', 'A few shingles came off after the storm. Here\'s the roof from the yard.'], ['h', '[photo]'], ['c', 'Thanks Mike. I can come out Thursday at 10 for a free inspection. Does that work?'], ['h', 'Yes.'], ['c', 'Thursday at 10 works. See you then.']] },
    { id: 'm4', bin: { go: 'claim', claim: 'Roof and ceiling, wind', carrier: 'Citizens', no: 'CL-0417-22', steps: [['Contract signed', 1], ['Declarations scanned', 1], ['Insurance adjuster visit Fri 1:00 PM', 0], ['Estimate sent', 0]], calls: [['Mon', 'Claims line', 'Adjuster assigned, visit Friday at 1']], docs: ['Declarations, 6 pages', 'Roof photos, 24'] }, name: 'Sally Grant', city: 'Atlantic Beach', at: 'Mon', kind: 'client', unread: 1, live: 0, last: 'The insurance adjuster is coming Friday at 1.',
      msgs: [['c', 'Sally, your claim binder is ready. Scan every page of your declarations, front and back.'], ['h', 'Done. The insurance adjuster is coming Friday at 1.']] },
    { id: 'm5', bin: { go: 'articles', claim: 'Water, kitchen and hall', carrier: 'Universal', no: 'UP-88213', steps: [['Contract signed', 1], ['Estimate sent', 1], ['First payment received', 1], ['Supplement sent', 1], ['Supplement paid', 0]], calls: [['Nov 28', 'Desk adjuster', 'Supplement received, review 10 to 14 days']], docs: ['Estimate', 'Supplement', 'Payment letter'] }, name: 'Tom and Rita Vance', city: 'Mandarin', at: 'Nov 28', kind: 'client', unread: 0, live: 0, last: 'You: The supplement went in today.',
      msgs: [['c', 'The supplement went in today.']] }
  ];
  function raw(m, u, b) { var h = { 'X-CT-App': '1' }; if (b) h['Content-Type'] = 'application/json'; return fetch(u, { method: m, credentials: 'include', headers: h, body: b ? JSON.stringify(b) : undefined }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; j._s = r.status; return j; }); }); }
  var list = null, loading = false, filt = 'all', q = '', open = null, pro = true, note = '';
  function load() {
    if (!real()) { list = SAMPLE; return; }
    if (loading || list) return; loading = true;
    raw('GET', '/api/app/messages').then(function (j) { if (j._s === 403) pro = false; list = (j && j.ok && j.threads) || []; loading = false; refresh(); }, function () { list = []; loading = false; refresh(); });
  }
  function ini(n) { return n.split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); }
  function rows() {
    var L = (list || []).filter(function (t) { return filt === 'all' || (filt === 'people' ? t.kind === 'lead' : t.kind === 'client'); });
    if (q) { var k = q.toLowerCase(); L = L.filter(function (t) { return (t.name + ' ' + t.city + ' ' + t.last + ' ' + (t.msgs || []).map(function (m) { return m[1]; }).join(' ')).toLowerCase().indexOf(k) >= 0; }); }
    return L;
  }
  function view() {
    load();
    var all = list || [], live = all.filter(function (t) { return t.live; });
    var nP = all.filter(function (t) { return t.kind === 'lead' && t.unread; }).length, nC = all.filter(function (t) { return t.kind === 'client' && t.unread; }).length;
    var h = '<div class="msq"><input id="msq" type="search" placeholder="Search names and words" value="' + esc(q) + '" autocomplete="off"></div>';
    h += '<div class="msl" data-go="livechat"><span class="mslive"></span><b>Live now</b><span>' + (live.length ? live.map(function (t) { return esc(t.name.split(' ')[0]); }).join(', ') + ' talking with your assistant' : 'Nobody on your website this minute') + '</span><i>&#8250;</i></div>';
    h += '<div class="seg msf">' + [['all', 'All'], ['people', 'My People' + (nP ? ' <em class="r">' + nP + '</em>' : '')], ['clients', 'Clients' + (nC ? ' <em class="y">' + nC + '</em>' : '')]].map(function (f) { return '<span class="' + (filt === f[0] ? 'on' : '') + '" data-msf="' + f[0] + '">' + f[1] + '</span>'; }).join('') + '</div>';
    var R = rows();
    if (!pro) return h.replace(/<div class="seg msf">[\s\S]*$/, '') + '<div class="card" style="padding:14px;text-align:center"><b style="font-size:13px">See every homeowner by name</b><p style="font-size:11px;color:var(--mu);margin:6px 0 10px;line-height:1.45">On freemium you see that someone is talking with your assistant. Pro shows who, the whole conversation, and lets you answer from here.</p><button class="cta" data-go="plans">See Pro</button></div>';
    if (list === null) h += '<p class="mse">Loading...</p>';
    else if (!R.length) h += '<p class="mse">' + (q ? 'Nothing matches "' + esc(q) + '".' : filt === 'clients' ? 'Tap Move to Clients inside any conversation and that person shows here.' : 'When a homeowner talks to your assistant, the conversation lands here.') + '</p>';
    else h += '<div class="card msr">' + R.map(function (t) {
      return '<div class="msi" data-msopen="' + esc(t.id) + '"><span class="msa' + (t.kind === 'client' ? ' c' : '') + '">' + esc(ini(t.name)) + (t.live ? '<i class="mslive"></i>' : '') + '</span><div class="msb"><div><b>' + esc(t.name) + '</b><small>' + esc(t.at) + '</small></div><p>' + esc(t.last) + '</p><small>' + esc(t.city) + ' · ' + (t.kind === 'client' ? 'Client' : 'My People') + '</small></div>' + (t.unread ? '<span class="msd ' + (t.kind === 'client' ? 'y' : 'r') + '"></span>' : '') + '</div>';
    }).join('') + '</div>';
    return h;
  }
  var PG = [['Pillar', 'Public Adjuster vs. Insurance Adjuster: Who Works for You on Your Claim?', '/cedric-moore/'],['Answer', 'Why Is My First Insurance Check Smaller Than My Estimate?', '/cedric-moore/first-check-smaller/'],['Answer', 'Should I Cash My Insurance Check If It Is Too Low?', '/cedric-moore/cash-the-check/'],['Answer', 'What To Do When the Adjuster Only Looked at Part of the Damage', '/cedric-moore/adjuster-only-roof/'],['Answer', 'My Claim Was Denied for Wear and Tear. Now What?', '/cedric-moore/wear-and-tear-denial/'],['Answer', 'How Much Does a Public Adjuster Cost in Florida?', '/cedric-moore/public-adjuster-cost-florida/'],['Answer', 'Will My Insurance Company Drop Me If I Hire a Public Adjuster?', '/cedric-moore/will-insurer-drop-me/'],['Answer', 'Should I Make Repairs Before the Insurance Adjuster Comes?', '/cedric-moore/repairs-before-adjuster/'],['Answer', 'What Is Recoverable Depreciation and How Do I Get It Back?', '/cedric-moore/recoverable-depreciation/'],['Answer', 'Can My Roofer or Contractor Handle My Insurance Claim?', '/cedric-moore/roofer-handle-claim/'],['Answer', 'How Long Do I Have to File or Reopen a Claim in Florida?', '/cedric-moore/claim-deadlines-florida/'],['Answer', 'What Does a Reservation of Rights Letter Mean?', '/cedric-moore/reservation-of-rights-letter/'],['Answer', 'My Insurance Claim Is Taking Forever. What Can I Do?', '/cedric-moore/claim-taking-too-long/']];
  function artsFor(t) { if (!t.arts) t.arts = PG.map(function (p) { return [p[0], p[1], t.id === 'm5' ? 'Ready for your approval' : 'Draft', 0, p[2]]; }); return t.arts; }
  var bOpen = false, rb = null, aOpen = 0, aSel = 0, aRead = -1;
  function binHtml(t) {
    var b = t.bin;
    if (real()) {
      if (rb === null) { rb = 'loading'; raw('GET', '/api/app/binders').then(function (j) { rb = (j && j.binders) || []; refresh(); }, function () { rb = []; refresh(); }); }
      if (rb === 'loading') return '<p class="mse">Loading the claim binder...</p>';
      var k = t.name.toLowerCase(), m = rb.filter(function (x) { return x.contact && String(x.contact.name || '').toLowerCase() === k; })[0];
      if (!m) return '<p class="mse">' + esc(t.name.split(' ')[0]) + ' has no claim binder yet.</p>';
      var qs = m.questions || [], op = qs.filter(function (q) { return !q.answer; }).length, c = m.contact || {};
      return '<div class="mbg">' + [c.phone, c.email, c.address].filter(Boolean).map(esc).join(' · ') + '</div>' +
        (qs.length ? '<p class="mbl">Questions' + (op ? ' · ' + op + ' waiting' : '') + '</p>' + qs.map(function (q) { return '<div class="mbr"><span>' + esc(q.text) + '</span><i>' + (q.answer ? '&#10003;' : '') + '</i></div>'; }).join('') : '') +
        ((m.calls || []).length ? '<p class="mbl">Call log</p>' + m.calls.map(function (x) { return '<div class="mbr"><span><b>' + esc(x.who || 'Call') + '</b> ' + esc(x.note || '') + '</span></div>'; }).join('') : '') +
        ((m.letters || []).length ? '<p class="mbl">Letters</p>' + m.letters.map(function (l) { return '<div class="mbr"><a href="' + esc(l.url) + '" target="_blank">' + esc(l.label) + '</a></div>'; }).join('') : '') +
        '<button class="ghost" data-go="binders" style="margin-top:8px">Open all claim binders</button>';
    }
    if (!b) return '<p class="mse">' + esc(t.name.split(' ')[0]) + ' has no claim binder yet.</p>';
    return '<div class="mbg">' + esc(b.claim) + ' · ' + esc(b.carrier) + ' · Claim ' + esc(b.no) + '</div>' +
      '<p class="mbl">Where it stands</p>' + b.steps.map(function (x) { return '<div class="mbr' + (x[1] ? ' d' : '') + '"><span>' + esc(x[0]) + '</span><i>' + (x[1] ? '&#10003;' : '') + '</i></div>'; }).join('') +
      '<p class="mbl">Call log</p>' + b.calls.map(function (x) { return '<div class="mbr"><span><b>' + esc(x[0]) + ', ' + esc(x[1]) + '</b> ' + esc(x[2]) + '</span></div>'; }).join('') +
      '<p class="mbl">Documents</p>' + b.docs.map(function (x) { return '<div class="mbr"><span>' + esc(x) + '</span></div>'; }).join('');
  }
  var rec = null, recT = 0, recChunks = [], pendVN = null;
  function curT() { return (list || []).filter(function (x) { return x.id === open; })[0]; }
  function addDoc(label, sh) { var t = curT(); if (!t) return; if (sh) { label += ' · private'; pendVN = sh; } t.bin = t.bin || { claim: '', carrier: '', no: '', steps: [], calls: [], docs: [] }; t.bin.docs.unshift(label); bOpen = true; refresh(); }
  function mbTool(k, btn) {
    var t = curT(); if (!t) return;
    if (k === 'scan' || k === 'camera') {
      var i = document.createElement('input'); i.type = 'file'; i.accept = k === 'scan' ? 'image/*,application/pdf' : 'image/*,video/*'; i.setAttribute('capture', 'environment');
      i.onchange = function () { var n = i.files ? i.files.length : 0; if (n) var lb = (k === 'scan' ? 'Scanned page' : (i.files[0].type.indexOf('video') === 0 ? 'Video' : 'Photo')) + (n > 1 ? 's, ' + n : ''); addDoc(lb + ', just now', { txt: '\uD83D\uDCCE ' + lb, last: lb }); };
      i.click(); return;
    }
    if (k === 'mic') {
      if (rec) { try { rec.stop(); } catch (x) {} return; }
      if (!navigator.mediaDevices || !window.MediaRecorder) { note = 'This phone can\'t record here.'; return refresh(); }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
        recChunks = []; rec = new MediaRecorder(st); recT = Date.now();
        rec.ondataavailable = function (ev) { if (ev.data && ev.data.size) recChunks.push(ev.data); };
        rec.onstop = function () { st.getTracks().forEach(function (x) { x.stop(); }); var sec = Math.max(1, Math.round((Date.now() - recT) / 1000)); rec = null; var b = document.getElementById('mbmic'); if (b) b.classList.remove('on'); var d = Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2); addDoc('Voice note to Sophia, ' + d, { txt: '\uD83C\uDFA4 Voice note, ' + d, last: 'Voice note' }); };
        rec.start(); var b = document.getElementById('mbmic'); if (b) b.classList.add('on');
      }, function () { note = 'Allow the microphone, then tap again.'; refresh(); });
      return;
    }
    if (k === 'clip') {
      var f = document.createElement('input'); f.type = 'file'; f.multiple = true;
      f.onchange = function () { var n = f.files ? f.files.length : 0; if (n) var lb = n > 1 ? n + ' files' : (f.files[0].name || 'File'); addDoc(lb + ', just now', { txt: '\uD83D\uDCCE ' + lb, last: lb }); };
      f.click(); return;
    }
    if (k === 'meet') {
      try { window.open('https://meet.new', '_blank'); } catch (x) {}
      addDoc('Google Meet with ' + t.name.split(' ')[0] + ', just now · transcript lands here'); return;
    }
    if (k === 'pages') { aOpen = 1; aSel = 0; aRead = -1; return refresh(); }
    if (k === 'share') {
      var b = t.bin || {}, txt = t.name + '\'s claim binder' + (b.no ? ' · Claim ' + b.no : '') + (b.steps ? '\n' + b.steps.map(function (x) { return (x[1] ? '[x] ' : '[ ] ') + x[0]; }).join('\n') : '');
      if (navigator.share) navigator.share({ title: t.name + '\'s claim binder', text: txt }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { note = 'Binder copied.'; refresh(); });
    }
  }
  function tview() {
    var t = (list || []).filter(function (x) { return x.id === open; })[0]; if (!t) return '<p class="mse">This conversation is gone.</p>';
    t.unread = 0;
    if (real() && !t._full) { t._full = 1; raw('GET', '/api/app/messages/' + encodeURIComponent(t.id)).then(function (j) { if (j && j.ok) { t.msgs = (j.msgs || []).map(function (m) { return [m[0], m[3] ? '[photo]' : m[1]]; }); } refresh(); }); }
    var A = t.kind === 'client' ? artsFor(t) : [];
    var ash = t.kind === 'client' ? '<div class="mas' + (aOpen ? ' on' : '') + (aOpen === 2 ? ' full' : '') + '" id="mas"><div class="mat"><b>Pages from this claim</b><small>' + A.filter(function (a) { return a[3]; }).length + ' of ' + A.length + ' approved</small></div>' + (aRead >= 0 && A[aRead] ? '<div class="mard"><button class="marb" data-maback="1" aria-label="Back to the list">&#8249;</button><span>' + esc(A[aRead][1]) + '</span></div><iframe class="mafr" src="' + esc(A[aRead][4]) + '" title="Article"></iframe>' : '<div class="mal">' + (A.length ? A.map(function (a, i) { return '<div class="mar' + (i === aSel ? ' sel' : '') + (a[3] ? ' ok' : '') + '" data-masel="' + i + '"><span class="mak">' + esc(a[0]) + '</span><b>' + esc(a[1]) + '</b><small>' + (a[3] ? '&#10003; Approved' : esc(a[2])) + '</small></div>'; }).join('') : '<p class="mse">No pages from this claim yet. Talk it through in the binder and Sophia starts writing.</p>') + '</div>') + (A.length ? '<div class="mab"><button data-maact="edit">Edit</button><button data-maact="ok">Approve</button></div>' : '') + '<div class="mah" data-mah="1"><i></i></div></div>' : '';
    var h = ash + (t.kind === 'client' ? '<div class="mbp' + (bOpen ? ' on' : '') + '" id="mbp"><div class="mbt"><b>' + esc(t.name) + '\'s claim binder</b></div>' + binHtml(t) + (pendVN ? '<div class="mbvn"><span>Saved for you and Sophia. Share it with ' + esc(t.name.split(' ')[0]) + ' too?</span><button data-mbvn="share">Share</button><button data-mbvn="keep">Keep private</button></div>' : '') + '<div class="mbfw" data-mbfwd="1" role="button" aria-label="Copy the forwarding address"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v16H4z"/><path d="M22 6l-10 7L2 6"/></svg><span>Forward emails to <b>' + esc(window.__ctFwd || 'cedric@files.claimtract.com') + '</b></span><em>Copy</em></div>' + '<div class="mblip"><button data-mbt="scan" aria-label="Scan a document"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/></svg></button><button data-mbt="camera" aria-label="Take a photo"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg></button><button data-mbt="clip" aria-label="Add a file"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.4 11.1l-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5"/></svg></button>' + (window.__ctGPaid === false ? '' : '<button data-mbt="meet" aria-label="Start a Google Meet (needs a paid Google plan)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="14" height="12" rx="2"/><path d="M16 10l6-4v12l-6-4z"/></svg></button>') + '<button data-mbt="mic" aria-label="Record a voice note" id="mbmic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4"/></svg></button><button data-mbt="pages" aria-label="Pillar and answer articles from this claim"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg></button><button data-mbt="share" aria-label="Share the claim binder"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M16 6l-4-4-4 4M12 2v13"/></svg></button></div><div class="mbx" data-mbx="1" aria-label="Close"><i></i></div></div>' : '') + '<div class="mth">' + (t.kind === 'client' ? '<div class="mbh" data-mbo="1" role="button" aria-label="Pull down for the claim binder"><i></i></div>' : '') + '<button class="mtb" data-back aria-label="Back">&#8249;</button><span class="msa' + (t.kind === 'client' ? ' c' : '') + '">' + esc(ini(t.name)) + '</span><div><b>' + esc(t.name) + '</b><small>' + esc(t.city) + ' · ' + (t.kind === 'client' ? 'Client' : 'My People') + '</small></div>' + ((t.kind === 'lead' || t.kind === 'client') ? '<button class="mtcall" data-mscall="' + esc(t.id) + '" aria-label="Call ' + esc(t.name.split(' ')[0]) + '"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg></button>' : '') + '</div>';
    h += '<div class="mtc">' + (t.msgs || []).map(function (m) {
      var who = m[0], txt = m[1] === '[photo]' ? '<span class="mtp">Photo</span>' : esc(m[1]);
      var av = who === 'a' ? '<img class="mtav" src="/assets/esther-face.png" alt="Your assistant" title="Your assistant">' : who === 'h' ? '<span class="mtav mti2" title="' + esc(t.name) + '">' + esc(ini(t.name)) + '</span>' : '';
      return '<div class="mtr ' + who + '">' + av + '<div class="mtm ' + who + '"><p>' + txt + '</p></div></div>';
    }).join('') + '</div>';
    if (t.kind === 'lead') h += '<button class="ghost" data-msclient="' + esc(t.id) + '" style="margin-top:6px">Move to Clients</button>';
    if (note) h += '<p class="mse" style="padding:8px 4px;color:#C4473A">' + esc(note) + '</p>';
    h += '<div class="mti"><input id="mti" placeholder="Message ' + esc(t.name.split(' ')[0]) + '" autocomplete="off"><button class="cta" data-mssend="' + esc(t.id) + '">Send</button></div>';
    return h;
  }
  function refresh() { var el = document.getElementById('tnpv'); if (!el || !C.cur) return; if (C.cur() === 'messages') el.innerHTML = view(); else if (C.cur() === 'thread') { el.innerHTML = tview(); var c = el.querySelector('.mtc'); if (c) c.scrollTop = c.scrollHeight; } }
  C.reg('messages', 'Messages', view);
  C.reg('thread', 'Conversation', tview);
  document.addEventListener('click', function (e) {
    var ms = document.getElementById('mas'); if (ms && ms.classList.contains('on') && !ms.contains(e.target) && e.target.closest && e.target.closest('.view[data-v=thread]')) { e.stopPropagation(); e.preventDefault(); aOpen = 0; ms.classList.remove('on'); return; }
    var bp = document.getElementById('mbp'); if (bp && bp.classList.contains('on') && !bp.contains(e.target) && !(ms && ms.contains(e.target)) && e.target.closest && e.target.closest('.view[data-v=thread]')) { e.stopPropagation(); e.preventDefault(); bOpen = false; bp.classList.remove('on'); return; }
    var hd = e.target.closest && !e.target.closest('[data-back],[data-mscall]') && e.target.closest('.view[data-v=thread] .mth'); if (hd && document.getElementById('mbp')) { e.stopPropagation(); bOpen = true; document.getElementById('mbp').classList.add('on'); return; }
    var t = e.target.closest && e.target.closest('[data-msf],[data-msopen],[data-msclient],[data-mssend],[data-mbo],[data-mbx],[data-mscall],[data-mbt],[data-mbvn],[data-mbfwd],[data-masel],[data-maact],[data-mah],[data-maback]'); if (!t) return;
    if (t.dataset.masel) { e.stopPropagation(); aSel = +t.dataset.masel; aRead = aSel; aOpen = 2; return refresh(); }
    if (t.dataset.maback) { e.stopPropagation(); aRead = -1; return refresh(); }
    if (t.dataset.mah) { e.stopPropagation(); aOpen = aOpen === 2 ? 1 : 2; return refresh(); }
    if (t.dataset.maact) { e.stopPropagation(); var tt = curT(), a = tt && tt.arts && tt.arts[aSel]; if (!a) return; if (t.dataset.maact === 'ok') { a[3] = 1; var nx = tt.arts.findIndex(function (x) { return !x[3]; }); if (nx >= 0) { aSel = nx; if (aRead >= 0) aRead = nx; } return refresh(); } aOpen = 0; return C.go('articles'); }
    if (t.dataset.mbvn) { e.stopPropagation(); var th = curT(); if (th && t.dataset.mbvn === 'share') { th.msgs = th.msgs || []; th.msgs.push(['c', pendVN.txt]); th.last = 'You: ' + pendVN.last; th.at = 'Now'; if (th.bin && th.bin.docs[0]) th.bin.docs[0] = th.bin.docs[0].replace(' · private', ' · shared with ' + th.name.split(' ')[0]); } pendVN = null; bOpen = true; return refresh(); }
    if (t.dataset.mbt) { e.stopPropagation(); return mbTool(t.dataset.mbt, t); }
    if (t.dataset.mscall) { e.stopPropagation(); var w = (list || []).filter(function (y) { return y.id === t.dataset.mscall; })[0]; note = 'Calling ' + (w ? w.name.split(' ')[0] : '') + ' inside the app connects here.'; return refresh(); }
    if (t.dataset.mbo || t.dataset.mbx) { e.stopPropagation(); bOpen = !!t.dataset.mbo; var p = document.getElementById('mbp'); if (p) p.classList.toggle('on', bOpen); return; }
    e.stopPropagation();
    if (t.dataset.msf) { filt = t.dataset.msf; return refresh(); }
    if (t.dataset.msopen) { open = t.dataset.msopen; bOpen = false; aOpen = 0; aRead = -1; pendVN = null; return C.go('thread'); }
    if (t.dataset.msclient) {
      var x = list.filter(function (y) { return y.id === t.dataset.msclient; })[0]; if (!x) return;
      if (!real()) { x.kind = 'client'; return refresh(); }
      raw('POST', '/api/app/messages/' + encodeURIComponent(x.id) + '/client', { signed: true }).then(function (j) { if (j.ok) { x.kind = 'client'; note = ''; } else note = j._s === 403 ? 'Moving people to Clients is part of Pro.' : 'That didn\'t save. Try again.'; refresh(); });
      return;
    }
    if (t.dataset.mbfwd) {
      var ad = window.__ctFwd || 'cedric@files.claimtract.com';
      if (navigator.clipboard) navigator.clipboard.writeText(ad).then(function () { note = 'Address copied. Forward any email about this claim to it.'; refresh(); });
      return;
    }
    if (t.dataset.mssend) {
      var inp = document.getElementById('mti'), v = inp && inp.value.trim(); if (!v) return;
      var th = list.filter(function (y) { return y.id === t.dataset.mssend; })[0];
      var add = function () { th.msgs = th.msgs || []; th.msgs.push(['c', v]); th.last = 'You: ' + v; th.at = 'Now'; note = ''; refresh(); };
      if (!real()) return add();
      t.disabled = true;
      raw('POST', '/api/app/messages/' + encodeURIComponent(th.id), { text: v }).then(function (j) { if (j.ok) return add(); t.disabled = false; note = j._s === 409 ? (th.name.split(' ')[0] + ' left the chat and has no claim binder yet' + (j.phone ? '. Call ' + j.phone + '.' : '.')) : j._s === 403 ? 'Answering from here is part of Pro.' : 'Not sent. Check your connection and try again.'; refresh(); });
      return;
    }
  }, true);
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'msq') { q = e.target.value; var el = document.getElementById('tnpv'), pos = e.target.selectionStart; if (el && C.cur() === 'messages') { el.innerHTML = view(); var n = document.getElementById('msq'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} } } });
  var ay = null;
  document.addEventListener('touchstart', function (e) { var m = document.getElementById('mas'); if (m && m.classList.contains('on') && e.target.closest && (e.target.closest('.mah') || e.target.closest('.mat'))) ay = e.touches[0].clientY; else ay = null; }, { passive: true });
  document.addEventListener('touchmove', function (e) { if (ay === null) return; var dy = e.touches[0].clientY - ay, m = document.getElementById('mas'); if (!m) return;
    if (dy > 50 && aOpen === 1) { aOpen = 2; m.classList.add('full'); ay = null; }
    else if (dy < -50) { if (aOpen === 2) { aOpen = 1; m.classList.remove('full'); } else { aOpen = 0; m.classList.remove('on'); } ay = null; } }, { passive: true });

  var y0 = null, yEl = null;
  document.addEventListener('touchstart', function (e) { if (!C.cur || C.cur() !== 'thread') return; var p = document.getElementById('mbp'); if (!p) return; var inP = p.contains(e.target), c = document.querySelector('.view[data-v=thread] .mtc');
    if (inP) { if (p.scrollTop <= 0 || e.target.closest('.mbx')) { y0 = e.touches[0].clientY; yEl = 'up'; } }
    else if (e.target.closest('.mth')) { y0 = e.touches[0].clientY; yEl = 'down'; } }, { passive: true });
  document.addEventListener('touchmove', function (e) { if (y0 === null) return; var dy = e.touches[0].clientY - y0, p = document.getElementById('mbp'); if (!p) return;
    if (yEl === 'down' && dy > 60) { bOpen = true; p.classList.add('on'); y0 = null; }
    else if (yEl === 'up' && dy < -60) { bOpen = false; p.classList.remove('on'); y0 = null; } }, { passive: true });
  document.addEventListener('touchend', function () { y0 = null; }, { passive: true });
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target && e.target.id === 'mti') { var b = document.querySelector('[data-mssend]'); if (b) b.click(); } });
  window.__ctMsg = { search: function (s) { q = s || ''; filt = 'all'; C.go('messages'); }, filter: function (f) { filt = f; q = ''; C.go('messages'); } };
  var css = document.createElement('style');
  css.textContent = '.msq input{width:100%;box-sizing:border-box;border:1px solid var(--ln);background:var(--cd);border-radius:12px;padding:9px 12px;font:500 12px Inter;color:inherit;outline:none}' +
    '.msl{display:flex;align-items:center;gap:8px;margin:10px 0;padding:10px 12px;border-radius:14px;background:var(--cd);border:1px solid var(--ln);cursor:pointer;font-size:11px}.msl b{font-size:12px}.msl span:not(.mslive){flex:1;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.msl i{font-style:normal;color:var(--mu)}' +
    '.mslive{width:9px;height:9px;border-radius:50%;background:var(--gr);flex:none;box-shadow:0 0 0 3px rgba(91,212,138,.25)}.msf{margin-bottom:10px}.msf em{font-style:normal;font-size:9px;padding:0 5px;border-radius:9px;margin-left:3px;color:#fff}.msf em.r{background:#E5484D}.msf em.y{background:#D9A400}' +
    '.msr .msi{display:flex;gap:10px;align-items:center;padding:10px 12px;border-top:1px solid var(--ln);cursor:pointer}.msr .msi:first-child{border-top:0}.msa{position:relative;width:38px;height:38px;border-radius:50%;background:var(--cd2);display:grid;place-items:center;font:700 12px Inter;flex:none}.msa.c{background:var(--gd)}.msa .mslive{position:absolute;right:-1px;bottom:-1px;border:2px solid var(--cd);box-shadow:none}' +
    '.msb{flex:1;min-width:0}.msb>div{display:flex;justify-content:space-between;gap:6px}.msb b{font-size:12.5px}.msb small{font-size:9.5px;color:var(--mu)}.msb p{margin:2px 0;font-size:11px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.msd{width:10px;height:10px;border-radius:50%;flex:none}.msd.r{background:#E5484D}.msd.y{background:#D9A400}.mse{text-align:center;color:var(--mu);font-size:11px;padding:24px 10px}' +
    '.mth{display:flex;gap:10px;align-items:center;margin-bottom:10px}.mth b{font-size:13px;display:block}.mth small{font-size:10px;color:var(--mu)}.mtc{display:flex;flex-direction:column;gap:6px;max-height:430px;overflow:auto;padding:2px}' +
    '.mtm{max-width:82%}.mtm p{margin:0;padding:8px 11px;border-radius:16px;font-size:12px;line-height:1.4;background:var(--cd);border:1px solid var(--ln)}.mtm small{font-size:9px;color:var(--mu);margin-left:8px}.mtm.a p{background:var(--cd2)}.mtm.c{align-self:flex-end}.mtm.c p{background:var(--go);color:#111;border-color:transparent}.mtp{font-weight:700}' +
    '.mbfw{display:flex;align-items:center;gap:6px;margin:10px 0 0;padding:7px 9px;border-radius:10px;background:var(--cd);border:1px solid var(--ln);font-size:11px;cursor:pointer;color:var(--mu)}.mbfw span{flex:1;min-width:0;overflow-wrap:anywhere}.mbfw b{color:var(--tx,inherit)}.mbfw em{font:700 10.5px Inter;font-style:normal;color:var(--go)}.mbfw svg{flex:none;color:var(--go)}.app.thr #gnav{display:none}.mab{padding:6px 0 2px!important;gap:6px!important}.mab button{padding:6px 10px!important;font-size:11.5px!important;border-radius:9px!important;line-height:1.2}.mard{display:flex;align-items:center;gap:4px;margin:0 0 6px}.mard span{font:700 12px/1.3 Inter;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.marb{background:none;border:0;color:inherit;font:400 26px/1 Inter;padding:0 6px 3px;cursor:pointer}.mafr{flex:1;min-height:0;width:100%;border:1px solid var(--ln);border-radius:10px;background:#fff}.mas{position:absolute;left:0;right:0;top:0;z-index:30;height:50%;display:flex;flex-direction:column;background:var(--bg);border-radius:0 0 18px 18px;box-shadow:0 14px 34px rgba(0,0,0,.45);padding:max(40px,calc(env(safe-area-inset-top) + 8px)) 12px 0;transform:translateY(-105%);transition:transform .3s cubic-bezier(.2,.8,.2,1),height .3s cubic-bezier(.2,.8,.2,1)}.mas.on{transform:none}.mas.full{height:100%;border-radius:0}.mat{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:6px}.mat b{font-size:13.5px}.mat small{font-size:10px;color:var(--mu)}.mal{flex:1;min-height:0;overflow-y:auto}.mar{padding:7px 8px;border-radius:10px;border:1px solid transparent;cursor:pointer;margin-bottom:2px}.mar.sel{border-color:var(--go);background:var(--cd)}.mar b{display:block;font-size:12px;line-height:1.3;margin:2px 0}.mar small{font-size:9.5px;color:var(--mu)}.mar.ok small{color:var(--gr)}.mak{font:700 8.5px Inter;letter-spacing:.6px;text-transform:uppercase;color:var(--go)}.mab{display:flex;gap:8px;padding:8px 0 4px;border-top:1px solid var(--ln)}.mab button{flex:1;border-radius:12px;padding:10px;font:700 12.5px Inter;cursor:pointer;border:1px solid var(--ln);background:var(--cd);color:inherit}.mab button[data-maact=ok]{background:var(--go);color:#111;border-color:transparent}.mah{display:flex;justify-content:center;padding:6px 0 8px;cursor:pointer}.mah i{width:38px;height:4px;border-radius:4px;background:var(--mu);opacity:.5}.mbvn{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:10px 0 0;padding:8px 10px;border-radius:12px;background:var(--cd);border:1px solid var(--ln);font-size:11.5px}.mbvn span{flex:1 1 100%}.mbvn button{flex:1;border-radius:10px;padding:7px;font:700 11.5px Inter;cursor:pointer;border:1px solid var(--ln);background:transparent;color:inherit}.mbvn button[data-mbvn=share]{background:var(--go);color:#111;border-color:transparent}.mblip{position:sticky;bottom:28px;display:flex;justify-content:space-between;gap:4px;margin:10px -12px 0;padding:8px 12px;background:var(--bg);border-top:1px solid var(--ln)}.mblip button{background:var(--cd);border:1px solid var(--ln);color:var(--go);width:40px;height:38px;border-radius:12px;display:grid;place-items:center;cursor:pointer}.mblip button.on{background:#E5484D;color:#fff;border-color:#E5484D}.mbx{display:flex;justify-content:center;padding:6px 0 8px!important}.mbx i{width:38px;height:4px;border-radius:4px;background:var(--mu);opacity:.5}.view[data-v=thread],.view[data-v=thread] .scr{overflow-x:hidden!important;max-width:100%}.view[data-v=thread] *{box-sizing:border-box}.mbp{padding-left:12px!important;padding-right:12px!important}.mbr{padding:5px 0!important;font-size:12px!important}.mbr span{min-width:0;overflow-wrap:anywhere}.mbl{margin:8px 0 3px!important}.mbt b{font-size:13.5px!important}.mbx{padding:8px 0!important}.view[data-v=thread] .mti input{min-width:0}.mtr{display:flex;align-items:flex-end;gap:6px}.mtr.c{justify-content:flex-end}.mtr .mtm{max-width:78%}.mtav{width:26px;height:26px;border-radius:50%;flex:none;object-fit:cover;background:#1F2226}.mti2{display:grid;place-items:center;font:700 9.5px Inter;color:#E9EDEF;background:#2A3942}.view[data-v=thread] .mtc{gap:5px}.view[data-v=thread]{background:#000!important;color:#E9EDEF}.view[data-v=thread] .scr{background:#000}.view[data-v=thread] .mth{background:#0B0B0D!important;border-bottom-color:#1F2226!important;color:#E9EDEF;cursor:pointer}.view[data-v=thread] .mth small{color:#8696A0}.view[data-v=thread] .msa{background:#1F2226!important;color:#E9EDEF;border:0!important}.view[data-v=thread] .mtm p{background:#1F2C34!important;color:#E9EDEF!important;border:0!important}.view[data-v=thread] .mtm.a p{background:#232D36!important}.view[data-v=thread] .mtm.c p{background:var(--go)!important;color:#111!important}.view[data-v=thread] .mtm small{color:#8696A0}.view[data-v=thread] .ghost{background:#1F2226;color:#E9EDEF;border-color:#2A2E35}.view[data-v=thread] .mse{color:#8696A0}.view[data-v=thread] .mbh i{background:#8696A0}.view[data-v=thread] .nav,.view[data-v=messages] .view .nav{display:none!important}.view[data-v=thread] .mtm{background:none!important;border:0!important;padding:0!important;box-shadow:none!important;border-radius:0!important}.view[data-v=thread] .mtm p{font-size:13px}.mtcall{margin-left:auto;background:none;border:0;color:var(--go);padding:6px;cursor:pointer}.view[data-v=thread] .msa{width:34px;height:34px}.view[data-v=thread] .hd,.view[data-v=thread] .sstw,.view[data-v=thread] .tsub,.view[data-v=messages] .hd,.view[data-v=messages] .sstw{display:none!important}.view[data-v=messages] .tsub{padding-top:max(30px,env(safe-area-inset-top))}.msf span{white-space:nowrap}.msf em{display:inline-block!important;width:auto!important;line-height:15px;vertical-align:1px}.art:not(.on){transform:translateY(calc(100% + 140px))}.view[data-v=thread] .scr{padding-top:0}.view[data-v=thread] .mth{position:sticky;top:0;z-index:4;background:var(--bg);margin:0 -12px 8px;padding:max(30px,env(safe-area-inset-top)) 8px 8px 2px;border-bottom:1px solid var(--ln)}.mtb{background:none;border:0;color:inherit;font:400 30px/1 Inter;padding:0 6px 4px;cursor:pointer}.mbh{position:absolute;left:0;right:0;bottom:-1px;display:flex;justify-content:center;padding:4px 0;cursor:pointer}.mbh i{width:38px;height:4px;border-radius:4px;background:var(--mu);opacity:.5}.mbp{position:absolute;left:0;right:0;top:0;z-index:20;max-height:82%;overflow:auto;background:var(--bg);border-radius:0 0 18px 18px;box-shadow:0 12px 30px rgba(0,0,0,.35);padding:max(44px,calc(env(safe-area-inset-top) + 12px)) 14px 0;transform:translateY(-105%);transition:transform .3s cubic-bezier(.2,.8,.2,1)}.mbp.on{transform:none}.mbt b{font-size:14px}.mbg{font-size:10.5px;color:var(--mu);margin:4px 0 6px}.mbl{font:700 9.5px Inter;letter-spacing:.6px;text-transform:uppercase;color:var(--go);margin:10px 0 4px}.mbr{display:flex;justify-content:space-between;gap:8px;font-size:11.5px;padding:6px 0;border-top:1px solid var(--ln)}.mbr.d span{color:var(--mu)}.mbr i{font-style:normal;color:var(--gr)}.mbr a{color:inherit}.mbx{text-align:center;font:600 10px Inter;color:var(--mu);padding:12px 0 10px;cursor:pointer;position:sticky;bottom:0;background:var(--bg)}.view[data-v=thread] .scr{padding-bottom:62px;min-height:0;flex:1 1 0;overflow-y:auto;-webkit-overflow-scrolling:touch}.view[data-v=thread] .mtc{max-height:none}.view[data-v=thread] .mti{position:absolute;left:0;right:0;bottom:0;margin:0;z-index:5;background:#000;padding:7px 8px max(7px,calc(env(safe-area-inset-bottom) - 16px))}.view[data-v=thread] .mti input{padding:9px 12px;font-size:14px}.view[data-v=thread] .mti .cta{padding:9px 14px}.view[data-v=thread] .mti input{background:#1C1F24;border-color:#2A2E35;color:#fff}' +
    '.mti{display:flex;gap:8px;margin-top:10px}.mti input{flex:1;border:1px solid var(--ln);background:var(--cd);border-radius:20px;padding:9px 12px;font:500 12px Inter;color:inherit;outline:none}.mti .cta{width:auto;padding:9px 16px;border-radius:20px}';
  document.head.appendChild(css);
})();
