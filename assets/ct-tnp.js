/* 2 Dec 2026, "nothing aspirational": the Back office side of the tools the sales page promised.
   Home gets a compact "Your toolbox" card (Leads pipeline, Knowledge library, Homeowner reminders, Your other websites); each opens a native Back office
   screen (V.tnp, with the app's own top bar and back button). Marketing code batch counts show under the batch chips. The two Founders Lab buttons that were
   stubs (Talk to Ezekiel: text, voice note, video; I'm in for the next lab) open here too.
   Server: ct-pages lib/tnp.js (/api/app/library, /reminders, /ticket-batches, /embed), lib/lab.js, hleads (/api/app/leads). Nothing here sends a message to anyone.
   Density law: labels two words, helper sentences behind a ?, sentence case, short dates. */
(function () {
  'use strict';
  function real() { try { return !!(window.__ct && window.__ct.api) && !/[?&]demo=/.test(location.search) && window.top === window.self; } catch (e) { return false; } }
  function api(m, u, b) { return window.__ct.api(m, u, b); }
  function st() { try { return window.__ct.state(); } catch (e) { return {}; } }
  function isPro() { var s = st(); return !!s && s.plan && s.plan !== 'free' && s.plan !== 'trial'; }
  function upgrade() { try { if (typeof window.__ctUpgrade === 'function') window.__ctUpgrade(); else window.__ct.go('plans'); } catch (e) {} }
  function hx(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function day(iso) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(iso || '')); return m ? MON[+m[2] - 1] + ' ' + (+m[3]) : ''; }
  function say(t) { try { var x = document.createElement('div'); x.className = 'tnt'; x.textContent = t; document.body.appendChild(x); setTimeout(function () { x.remove(); }, 3000); } catch (e) {} }
  var css = document.createElement('style');
  css.textContent = '#tnpv .hd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:2px 0 6px}#tnpv h2{font:800 15px Inter,system-ui,sans-serif;margin:0}' +
    '#tnpv .q{width:28px;height:28px;border-radius:14px;border:1px solid var(--ln,#2A2D33);background:transparent;color:inherit;font:700 13px Inter;cursor:pointer;padding:0}' +
    '#tnpv .s{color:var(--mu,#A9AEB7);font-size:13px;margin:4px 0 8px}#tnpv [hidden]{display:none!important}' +
    '#tnpv details summary{cursor:pointer;font-size:13px;min-height:28px;display:flex;align-items:center;color:var(--go,#F5A524)}' +
    '#tnpv .lb{font:700 13px Inter,system-ui;color:var(--go,#F5A524);margin:10px 0 4px;text-transform:none;letter-spacing:0}' +
    '#tnpv .c{border:1px solid var(--ln,#2A2D33);background:var(--cd,#16181D);border-radius:14px;padding:8px 12px;margin-bottom:6px}#tnpv .c b{font-size:14px}#tnpv .c small{display:block;color:var(--mu,#A9AEB7);font-size:13px}' +
    '#tnpv .r{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}#tnpv .row{display:flex;gap:8px;align-items:center;cursor:pointer;min-height:40px}#tnpv .row>div{flex:1;min-width:0}' +
    '#tnpv button.b,#tnpv a.b,#tnpv label.b{min-height:32px;max-height:40px;box-sizing:border-box;padding:0 12px;border-radius:10px;border:1px solid var(--ln,#2A2D33);background:transparent;color:inherit;font:700 13px Inter;cursor:pointer;display:inline-flex;align-items:center;text-decoration:none}#tnpv .g{background:#F5A524;color:#111;border:0!important}' +
    '#tnpv textarea,#tnpv input{width:100%;box-sizing:border-box;border-radius:10px;border:1px solid var(--ln,#2A2D33);background:transparent;color:inherit;font:15px Inter,system-ui,sans-serif;padding:7px 10px}#tnpv textarea{height:76px;resize:none}#tnpv input{height:38px}' +
    '#tnpv .body p{margin:0 0 8px;font-size:14px}#tnpv code{display:block;word-break:break-all;font:13px ui-monospace,monospace;background:rgba(127,127,127,.15);border-radius:8px;padding:6px 8px;margin-top:5px}' +
    '#tnpv .tp{display:flex;gap:6px;flex-wrap:wrap}#tnpv .tp button{min-height:32px;padding:0 12px;border-radius:16px;border:1px solid var(--ln,#2A2D33);background:transparent;color:inherit;font:600 13px Inter;cursor:pointer}#tnpv .tp button.on{background:#F5A524;color:#111;border-color:#F5A524}' +
    '#tnpv .rec{display:flex;gap:8px;align-items:center}#tnpv .dot{width:10px;height:10px;border-radius:50%;background:#E5484D;animation:tnb 1s infinite}@keyframes tnb{50%{opacity:.3}}' +
    '.tnt{position:fixed;left:50%;bottom:calc(86px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483300;background:#111;color:#fff;border-radius:12px;padding:8px 14px;font:600 13px Inter,system-ui;max-width:86vw}' +
    '.tnbx{padding:8px 12px;border-radius:16px;margin:0 0 10px}.tnbx .rw{display:flex;align-items:center;gap:8px;min-height:40px;cursor:pointer;border-top:1px solid var(--ln,#2A2D33)}.tnbx .rw:first-of-type{border-top:0}.tnbx .rw b{font-size:13px}.tnbx .rw small{display:block;font-size:13px;color:var(--mu,#A9AEB7)}.tnbx .rw i{font-style:normal;font-weight:800;font-size:13px;background:#E5484D;color:#fff;border-radius:9px;padding:1px 7px}' +
    '.tnbc{margin-top:8px;font:13px Inter,system-ui;color:var(--mu,#777)}.tnbc b{color:var(--tx,#111)}';
  document.head.appendChild(css);
  var S = { due: 0, mode: '', rec: null };
  var LABEL = { lib: 'Library', rem: 'Reminders', web: 'Other sites', pipe: 'Pipeline', talk: 'Direct line', lab: 'Next lab' };
  function ensureView(cb) {
    var el = document.getElementById('tnpv');
    if (el && document.body.contains(el)) { S.next = null; cb(el); return; }
    S.next = cb; // the latest request wins; the screen is opened once
    if (S.opening) return; S.opening = true;
    try { window.__ct.reg('tnp', 'Toolbox', function () { return ''; }); window.__ct.go('tnp'); } catch (e) { S.opening = false; return; }
    var e0 = document.getElementById('tnpv'); if (e0) { S.opening = false; var f0 = S.next; S.next = null; if (f0) f0(e0); return; }
    var n = 0, iv = setInterval(function () { var e2 = document.getElementById('tnpv'); if (e2) { clearInterval(iv); S.opening = false; var f = S.next; S.next = null; if (f) f(e2); } else if (++n > 40) { clearInterval(iv); S.opening = false; } }, 40);
  }
  function shell(mode, help, inner) {
    S.mode = mode;
    ensureView(function (el) {
      var h1 = el.closest('.view') && el.closest('.view').querySelector('.top h1'); if (h1) h1.textContent = LABEL[mode] || 'Toolbox';
      el.innerHTML = (help ? '<div class="hd"><h2>' + hx(LABEL[mode]) + '</h2><button class="q" data-thelp aria-label="What is this?">?</button></div><p class="s" id="thelp" hidden>' + help + '</p>' : '') + inner;
    });
  }
  function copy(t) { try { navigator.clipboard.writeText(t); say('Copied'); } catch (e) { say('Press and hold to copy'); } }

  /* ---------- card on Home ---------- */
  function paintCard(w) {
    var pro = isPro();
    var rows = [['pipe', 'Leads pipeline', 'Every lead, new to won' + (pro ? '' : ' (Pro)'), S.fu ? '<i>' + S.fu + ' to follow up</i>' : ''],
      ['lib', 'Knowledge library', pro ? 'Every lesson open' : 'A new lesson weekly', ''],
      ['rem', 'Homeowner reminders', 'Opt-in, who is due' + (pro ? '' : ' (Pro)'), S.due ? '<i>' + S.due + ' due</i>' : ''],
      ['web', 'Your other websites', 'Assistant and form' + (pro ? '' : ' (Pro)'), '']];
    w.innerHTML = '<b style="font-size:13px;display:block;margin-bottom:2px">Your toolbox</b>' + rows.map(function (r) { return '<div class="rw" data-tnp="' + r[0] + '"><div style="flex:1;min-width:0"><b>' + r[1] + '</b><small>' + r[2] + '</small></div>' + r[3] + '<span style="color:var(--mu,#999)">&rsaquo;</span></div>'; }).join('');
  }
  setInterval(function () {
    if (!real()) return;
    var ln = document.getElementById('lnow'); if (!ln || !ln.parentNode) return;
    if (ln.parentNode.querySelector('#tnpbox')) return;
    var w = document.createElement('div'); w.id = 'tnpbox'; w.className = 'card tnbx'; paintCard(w);
    var anchor = ln.parentNode.querySelector('#cengine') || ln; ln.parentNode.insertBefore(w, anchor.nextSibling);
    if (isPro()) { api('GET', '/api/app/reminders').then(function (j) { if (j && j.ok) { S.due = j.due || 0; var b = document.getElementById('tnpbox'); if (b) paintCard(b); } }); api('GET', '/api/app/followups').then(function (j) { if (j && j.ok) { S.fu = j.count || 0; var b = document.getElementById('tnpbox'); if (b) paintCard(b); } }); }
  }, 700);

  /* ---------- 75, 77, 81, 86 leads pipeline: every website lead, new to won ---------- */
  /* Ezekiel Dec 9: no 'Lost' stage; a claim that doesn't settle goes to Appraisal or Legal */
  var STG = [['new', 'New'], ['contacted', 'Contacted'], ['booked', 'Booked'], ['won', 'Won'], ['appraisal', 'Appraisal'], ['legal', 'Legal']];
  var DEF_REPLIES = ['Thanks for reaching out. I can come take a look this week. What day works?', 'Got your message. Please send photos of the damage and your policy page when you can.', 'Checking in on your claim. Anything new from your insurance company?', 'Your claim deadline is coming up. Can we talk today?'];
  function replies() { var s = st(), r = s && s.ME && s.ME.settings && s.ME.settings.saved_replies; return r && r.length ? r : DEF_REPLIES; }
  var DMG = { 'Roof or wind': 'Roof', 'Water or a leak': 'Water', 'Fire or smoke': 'Fire', 'Flood': 'Flood', 'Mold': 'Mold', 'Something else': 'Other' };
  function shortTag(x) { x = DMG[x] || x; return x.length > 14 ? x.slice(0, 13) + '.' : x; }
  function tagsOf(l) { var q = String(l.question || ''), t = /Town: ([^\n]*)/.exec(q), w = /What happened: ([^\n]*)/.exec(q), o = []; if (w && w[1] && w[1] !== '-') o.push(shortTag(w[1].trim())); if (t && t[1] && t[1] !== '-') o.push(shortTag(t[1].trim())); return o; }
  /* Ezekiel Dec 9: an empty Pipeline fills with SAMPLE leads (app-wide SAMPLE system) so a new account sees how it works. Nothing done to a sample is sent or saved. */
  var SMPL = [
    { id: 's1', name: 'Maria Lopez', phone: '4075550141', email: 'maria@example.com', kind: 'intake', stage: 'new', d: 0, question: 'Town: Kissimmee\nWhat happened: Roof or wind\nShingles came off in the last storm and the ceiling in the back bedroom has a brown ring.' },
    { id: 's2', name: 'James Carter', phone: '4075550188', kind: 'ask', stage: 'new', d: 1, question: 'Town: Orlando\nWhat happened: Water or a leak\nMy insurance said the leak under the sink was wear and tear. Is that right?' },
    { id: 's3', name: 'Linda Nguyen', phone: '3215550123', email: 'linda@example.com', kind: 'jogger', stage: 'contacted', d: 3, question: 'Town: Sanford\nWhat happened: Water or a leak\nChecklist: paint bubbling by the window, spots that came back after bleach.' },
    { id: 's4', name: 'Robert Hayes', phone: '4075550166', kind: 'intake', stage: 'booked', d: 5, question: 'Town: Winter Park\nWhat happened: Roof or wind\nAdjuster from the carrier is coming Thursday. I want someone on my side there.' },
    { id: 's5', name: 'Angela Brooks', email: 'angela@example.com', kind: 'ask', stage: 'won', d: 12, question: 'Town: Orlando\nWhat happened: Fire or smoke\nKitchen fire. Signed the letter of representation.' },
    { id: 's6', name: 'Tom Walsh', phone: '3215550199', kind: 'intake', stage: 'appraisal', d: 20, question: 'Town: Apopka\nWhat happened: Roof or wind\nCarrier paid half the roof. We invoked appraisal.' },
    { id: 's7', name: 'Denise Parker', email: 'denise@example.com', kind: 'ask', stage: 'legal', d: 34, question: 'Town: Orlando\nWhat happened: Water or a leak\nDenied twice after the reinspection. Sent to the attorney.' }
  ];
  function smpOn(empty) { try { return !!(window.ctSample && (window.ctSample.realAcct() || !real()) && window.ctSample.want(empty)); } catch (e) { return false; } }
  function smpLeads(stage) { var now = Date.now(); return SMPL.filter(function (l) { return stage === 'all' || l.stage === stage; }).map(function (l) { var o = {}; for (var k in l) o[k] = l[k]; o.created_at = new Date(now - l.d * 864e5).toISOString(); o.sample = 1; return o; }); }
  function openPipe(stage) {
    if (!isPro()) { upgrade(); return; }
    S.stage = stage || S.stage || 'all';
    shell('pipe', '', '<p class="s">Loading</p>');
    Promise.all([api('GET', '/api/app/leads' + (S.stage !== 'all' ? '?stage=' + S.stage : '')), api('GET', '/api/app/followups')]).then(function (a) {
      var j = a[0], fu = a[1];
      var SM = false; if (j && j.ok && !j.leads.length && smpOn(true)) { j = { ok: true, leads: smpLeads(S.stage) }; SM = true; if (!(fu && fu.ok && fu.count)) fu = { ok: true, count: 1, items: [{ name: 'James Carter', days: 1, sample: 1 }] }; }
      if (!j || !j.ok) { shell('pipe', '', '<p class="s">' + hx((j && j.error) || 'Could not load') + '</p>'); return; }
      var all = {}; j.leads.forEach(function (l) { tagsOf(l).forEach(function (x) { all[x] = 1; }); });
      var tagList = Object.keys(all).sort(), cur = S.tag && all[S.tag] ? S.tag : '';
      var leads = cur ? j.leads.filter(function (l) { return tagsOf(l).indexOf(cur) >= 0; }) : j.leads;
      var tabs = '<div class="tp" style="margin-bottom:6px">' + [['all', 'All']].concat(STG).map(function (t) { return '<button data-tstage="' + t[0] + '" class="' + (S.stage === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>';
      var tg = tagList.length ? '<div class="tp" style="margin-bottom:8px">' + tagList.map(function (x) { return '<button data-ttag="' + hx(x) + '" class="' + (cur === x ? 'on' : '') + '">' + hx(x) + '</button>'; }).join('') + '</div>' : '';
      var fh = fu && fu.ok && fu.count ? '<div class="c"><b>Follow up</b><small>' + fu.count + ' waiting</small>' + fu.items.slice(0, 5).map(function (f) { return '<div class="r"><span style="flex:1;min-width:0;align-self:center;font-size:13px">' + hx(String(f.name || '').split(' ')[0]) + ' ' + f.days + 'd</span>' + (f.text_link ? '<a class="b g" href="' + hx(f.text_link) + '">Text</a>' : '') + (f.mail_link ? '<a class="b" href="' + hx(f.mail_link) + '">Email</a>' : '') + '</div>'; }).join('') + '</div>' : '';
      var KIND = { intake: 'Intake', ask: 'Question', jogger: 'Checklist' }, RP = replies();
      var h = (SM && window.ctSample ? '<p class="s">' + window.ctSample.tag + 'These are sample leads so you can see how it works. Yours replace them as they come in. ' + window.ctSample.what() + '</p>' : '') + fh + tabs + tg + (leads.length ? leads.map(function (l) {
        var first = String(l.name || '').split(' ')[0], sm = function (body) { return encodeURIComponent(body.replace(/\{name\}/g, first)); };
        var contact = (l.phone ? '<a class="b g" href="tel:+1' + hx(l.phone) + '">Call</a><a class="b" href="sms:+1' + hx(l.phone) + '">Text</a>' : '') + (l.email ? '<a class="b" href="mailto:' + hx(l.email) + '">Email</a>' : '');
        var rp = (l.phone || l.email) ? '<details><summary>Saved replies</summary>' + RP.map(function (r) { return '<div class="r"><span style="flex:1;min-width:0;font-size:13px">' + hx(r) + '</span>' + (l.phone ? '<a class="b" href="sms:+1' + hx(l.phone) + '?&body=' + sm(r) + '">Text</a>' : '') + (l.email ? '<a class="b" href="mailto:' + hx(l.email) + '?body=' + sm(r) + '">Email</a>' : '') + '</div>'; }).join('') + '</details>' : '';
        return '<div class="c"><b>' + (l.sample && window.ctSample ? window.ctSample.tag : '') + hx(l.name || 'Someone') + '</b><small>' + hx(KIND[l.kind] || l.kind) + ' &middot; ' + hx(day(l.created_at)) + '</small>' + (l.question ? '<details><summary>What they wrote</summary><small style="color:inherit;white-space:pre-line">' + hx(String(l.question).slice(0, 600)) + '</small></details>' : '') +
          '<div class="r">' + contact + '</div>' + rp + '<div class="tp" style="margin-top:6px">' + STG.map(function (t) { return '<button ' + (l.sample ? 'data-tsmp="1" ' : '') + 'data-tlead="' + l.id + '" data-tto="' + t[0] + '" class="' + (l.stage === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div></div>';
      }).join('') : '<p class="s">None yet</p>');
      h += '<details style="margin-top:8px"><summary>Edit replies</summary><textarea id="trep" maxlength="2400" style="height:80px">' + hx(RP.join('\n')) + '</textarea><div class="r"><button class="b g" data-trepsave>Save</button></div></details>';
      shell('pipe', 'Every lead from your pages and forms lands here, from new to won. Tap a stage to move it, or a tag (damage type or town) to filter. Call, text or email from the card, with a saved reply if you like. A lead that sits too long shows under Follow up: nothing is sent unless you tap.', h);
    });
  }

  /* ---------- 94 library ---------- */
  var SHORT = { 'first-call': 'First call', deadlines: 'Deadlines', photos: 'Photos', 'denial-letter': 'Denial letter', 'carrier-adjuster': 'Their adjuster', depreciation: 'Depreciation', matching: 'Matching', 'door-hanger': 'Marketing code', 'three-am': 'Night pages', 'say-no': 'Saying no', reminders: 'Reminders', 'first-year': 'First year' };
  function openLib() {
    shell('lib', '', '<p class="s">Loading</p>');
    api('GET', '/api/app/library').then(function (j) {
      if (!j || !j.ok) { shell('lib', '', '<p class="s">' + hx((j && j.error) || 'Could not load') + '</p>'); return; }
      S.lib = j;
      var sub = (j.pro ? 'Every lesson is open.' : (j.free_left ? 'You have one new lesson to open this week.' : 'You have used this week\'s lesson. A new one opens Monday, or Pro opens them all.')) + ' Ezekiel reads every answer to the first-year question at the bottom.';
      j.lessons = j.lessons || []; j.question = j.question || {};
      var h = j.lessons.map(function (l) {
        var stt = l.open ? (l.read ? 'Read' : 'Open') : (j.pro ? '' : 'Locked');
        return '<div class="c"><div class="row" data-tlesson="' + hx(l.id) + '"><div><b>' + hx(SHORT[l.id] || l.title) + '</b><small>' + l.min + ' min &middot; ' + (l.soon ? 'Founders' : (l.new ? 'New &middot; ' : '') + stt) + '</small></div><span>&rsaquo;</span></div><div class="body" data-tbody="' + hx(l.id) + '" hidden></div></div>';
      }).join('');
      h += '<p class="lb">First year</p><div class="c"><textarea id="tans" maxlength="2000" placeholder="What do you wish somebody had told you your first year?"></textarea><div class="r"><button class="b g" data-tans>Send</button>' + (j.question.answered ? '<small style="align-self:center;color:#22C55E">Thanks</small>' : '') + '</div></div>';
      shell('lib', sub, h);
    });
  }
  function toggleLesson(id) {
    var el = document.querySelector('[data-tbody="' + id + '"]'); if (!el) return;
    var l = (S.lib && S.lib.lessons || []).filter(function (x) { return x.id === id; })[0];
    if (!el.hidden) { el.hidden = true; return; }
    function show(lesson) { el.innerHTML = '<p><b>' + hx(lesson.title || (l && l.title) || '') + '</b></p>' + lesson.body.map(function (p) { return '<p>' + hx(p) + '</p>'; }).join(''); el.hidden = false; }
    if (l && l.body) { show(l); return; }
    api('POST', '/api/app/library/open', { id: id }).then(function (j) {
      if (j && j.ok) { if (l) l.body = j.lesson.body; show(j.lesson); }
      else if (j && (j.locked || j.__s === 402)) { say(j.error); setTimeout(upgrade, 900); } else say((j && j.error) || 'Could not open it');
    });
  }

  /* ---------- 73 reminders ---------- */
  function openRem() {
    if (!isPro()) { upgrade(); return; }
    shell('rem', '', '<p class="s">Loading</p>');
    api('GET', '/api/app/reminders').then(function (j) {
      if (!j || !j.ok) { shell('rem', '', '<p class="s">' + hx((j && j.error) || 'Could not load') + '</p>'); return; }
      S.due = j.due || 0; var s = st(), slug = ((s.ME && s.ME.page && s.ME.page.slug) || ''), link = slug ? 'https://claimtract.app/' + slug + '/remind/' : '';
      var SH = { inspection: 'Inspection', appointment: 'Appointment', deadline: 'Deadline', check_in: 'Check-in' };
      var h = '<div class="c"><b>Your link</b>' + (link ? '<code>' + hx(link) + '</code><div class="r"><button class="b g" data-tcopy="' + hx(link) + '">Copy</button><a class="b" href="' + hx(link) + '" target="_blank" rel="noopener">Open</a></div>' : '<small>Publish first</small>') + '</div>';
      j.items = j.items || [];
      var RS = !j.items.length && smpOn(true); /* Ezekiel Dec 9: SAMPLE reminders in an empty account; Text, Email and Done on a sample save nothing */
      if (RS) { var n0 = Date.now(); j.items = [{ id: 'smp-r1', sample: 1, name: 'Maria Lopez', kind: 'inspection', remind_at: new Date(n0 + 864e5).toISOString(), status: 'due', text_link: 'sms:+14075550141' }, { id: 'smp-r2', sample: 1, name: 'Robert Hayes', kind: 'deadline', remind_at: new Date(n0 + 6 * 864e5).toISOString(), status: 'waiting', mail_link: 'mailto:robert@example.com' }, { id: 'smp-r3', sample: 1, name: 'Angela Brooks', kind: 'check_in', remind_at: new Date(n0 + 20 * 864e5).toISOString(), status: 'waiting', text_link: 'sms:+13215550123' }]; }
      if (!j.items.length) h += '<p class="s">None yet</p>';
      else h += '<p class="lb">Reminders</p>' + (RS && window.ctSample ? '<p class="s">' + window.ctSample.tag + 'Sample reminders so you can see how it works. ' + window.ctSample.what() + '</p>' : '') + j.items.map(function (r) {
        return '<div class="c"' + (r.sample ? ' data-smprow' : '') + '><b>' + (r.sample && window.ctSample ? window.ctSample.tag : '') + hx(r.name) + '</b><small>' + hx(SH[r.kind] || r.kind) + ' &middot; ' + hx(day(r.remind_at)) + ' &middot; ' + (r.status === 'due' ? '<span style="color:#F5A524">Due</span>' : hx(r.status === 'out' ? 'Stopped' : r.status === 'waiting' ? 'Waiting' : r.status)) + '</small>' + (r.status === 'due' || r.status === 'waiting' ? '<div class="r">' + (r.text_link ? '<a class="b g" href="' + hx(r.text_link) + '" data-tdone="' + r.id + '">Text</a>' : '') + (r.mail_link ? '<a class="b" href="' + hx(r.mail_link) + '" data-tdone="' + r.id + '">Email</a>' : '') + '<button class="b" data-tmark="' + r.id + '">Done</button></div>' : '') + '</div>';
      }).join('');
      shell('rem', 'She chooses the reminder on your page: the day before an inspection, an appointment, a deadline or a check-in. You see who opted in and what is due, and text or email her with one tap. Put your link in a text, on a marketing code, or under your video.', h);
    });
  }

  /* ---------- 84 + 81 other websites ---------- */
  function openWeb() {
    if (!isPro()) { upgrade(); return; }
    shell('web', '', '<p class="s">Loading</p>');
    Promise.all([api('GET', '/api/app/embed'), api('GET', '/api/app/voice')]).then(function (a) {
      var j = a[0], v = a[1];
      if (!j || !j.ok) { shell('web', '', '<p class="s">' + hx((j && j.error) || 'Could not load') + '</p>'); return; }
      var h = '<div class="c"><b>Assistant</b><code>' + hx(j.snippet) + '</code><div class="r"><button class="b g" data-tcopy="' + hx(j.snippet) + '">Copy</button></div></div>' +
        '<div class="c"><b>Intake form</b><code>' + hx(j.intake_url) + '</code><div class="r"><button class="b g" data-tcopy="' + hx(j.intake_url) + '">Copy</button></div></div>' +
        '<div class="c"><b>Reminder form</b><code>' + hx(j.remind_url) + '</code><div class="r"><button class="b" data-tcopy="' + hx(j.remind_url) + '">Copy</button></div></div>';
      if (v && v.ok && v.counts) h += '<div class="c"><b>Read it to me</b><small>' + v.counts.done + ' ready &middot; ' + (v.counts.queued + v.counts.rendering) + ' recording</small></div>';
      shell('web', 'Paste the assistant line before the closing body tag of any page you own: a button appears, and she answers homeowners with your name, license and phone. Link the intake form from any site or text it: every answer lands in your Pipeline with her name, number and town. The reminder form lets her pick a reminder and a day. Your pages also read themselves aloud in Sofia\'s voice; the Listen button appears when the recording is ready.', h);
    });
  }

  /* ---------- 44 Talk to Ezekiel (text, voice note, video) ---------- */
  function openTalk() {
    shell('talk', 'A direct line to Ezekiel: type, record a voice note, or send a short video. He answers in his own voice and his reply shows below.', '<div class="c"><textarea id="ttxt" maxlength="4000" placeholder="What is on your mind?"></textarea><div class="r" id="trow">' +
      '<button class="b g" data-tsend>Send</button><button class="b" data-trec>Voice note</button><label class="b" style="cursor:pointer">Video<input type="file" id="tvid" accept="video/*" capture="user" style="display:none"></label></div><div id="tst" class="s" style="margin:6px 0 0"></div></div><p class="lb">Sent</p><div id="tlist"><p class="s">Loading</p></div>');
    setTimeout(loadReplies, 120);
  }
  function loadReplies() {
    api('GET', '/api/app/lab/replies').then(function (j) {
      var el = document.getElementById('tlist'); if (!el) return;
      if (!j || !j.ok) { el.innerHTML = '<p class="s">' + hx((j && j.error) || 'Could not load') + '</p>'; return; }
      var L = j.messages || j.items || [], TS = !L.length && smpOn(true);
      if (TS) L = [{ sample: 1, kind: 'text', created_at: new Date(Date.now() - 2 * 864e5).toISOString(), text: 'The carrier says the roof can be repaired, but the shingles are discontinued. How do you handle a matching dispute?' }];
      el.innerHTML = L.length ? (TS && window.ctSample ? '<p class="s">' + window.ctSample.tag + 'A sample of what you sent. Replies play here. ' + window.ctSample.what() + '</p>' : '') + L.slice(0, 20).map(function (m) { return '<div class="c"><small>' + (m.sample && window.ctSample ? window.ctSample.tag : '') + hx(day(m.created_at)) + ' &middot; ' + hx(m.kind || 'text') + '</small>' + (m.text ? '<details><summary>Your words</summary><small style="color:inherit">' + hx(m.text) + '</small></details>' : '') + (m.replies || []).map(function (r) { return '<small style="margin-top:6px"><b>Ezekiel</b></small><audio controls preload="none" src="' + hx(r.url) + '" style="width:100%;height:34px"></audio>'; }).join('') + '</div>'; }).join('') : '<p class="s">Nothing yet</p>';
    });
  }
  function sent(j) { var t = document.getElementById('tst'); if (j && j.ok) { if (t) t.textContent = 'Sent'; var x = document.getElementById('ttxt'); if (x) x.value = ''; loadReplies(); } else if (t) t.textContent = (j && j.error) || 'Could not send'; }
  function sendMedia(kind, blob, name) {
    var f = new FormData(); f.append('kind', kind); var tx = document.getElementById('ttxt'); if (tx && tx.value.trim()) f.append('text', tx.value.trim()); f.append('media', blob, name);
    var t = document.getElementById('tst'); if (t) t.textContent = 'Sending';
    fetch('/api/app/lab/talk', { method: 'POST', credentials: 'same-origin', headers: { 'X-CT-App': '1' }, body: f }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; if (!r.ok) j.ok = false; sent(j); }); }).catch(function () { sent({ ok: false, error: 'No connection' }); });
  }
  function startRec() {
    if (!navigator.mediaDevices || !window.MediaRecorder) { say('No recording on this phone. Type, or add a video'); return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (str) {
      var ch = [], mr = new MediaRecorder(str); S.rec = mr; var t0 = Date.now();
      mr.ondataavailable = function (e) { if (e.data && e.data.size) ch.push(e.data); };
      mr.onstop = function () { str.getTracks().forEach(function (t) { t.stop(); }); S.rec = null; var b = new Blob(ch, { type: mr.mimeType || 'audio/webm' }); if (b.size < 800) { say('Too short'); openTalk(); return; } sendMedia('voice', b, 'voice.' + (/mp4/.test(b.type) ? 'm4a' : /ogg/.test(b.type) ? 'ogg' : 'webm')); var r = document.getElementById('trow'); if (r) r.innerHTML = '<small>Sending</small>'; };
      mr.start(); var r = document.getElementById('trow');
      if (r) { r.innerHTML = '<div class="rec"><span class="dot"></span><b id="ttm">0:00</b><button class="b g" data-tstop>Stop</button></div>'; var iv = setInterval(function () { var el = document.getElementById('ttm'); if (!el || !S.rec) { clearInterval(iv); return; } var s = Math.floor((Date.now() - t0) / 1000); el.textContent = Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); if (s >= 240) S.rec.stop(); }, 500); }
    }).catch(function () { say('Allow the microphone first'); });
  }

  /* ---------- 45 I'm in for the next lab ---------- */
  var TOP = [['tough_claim', 'Tough claim'], ['feature_idea', 'Feature idea'], ['own_words', 'Own words']];
  function openIn() {
    shell('lab', '', '<p class="s">Loading</p>');
    api('GET', '/api/app/lab/in').then(function (j) {
      if (!j || !j.ok) { shell('lab', '', '<p class="s">' + hx((j && j.error) || 'Could not load') + '</p>'); return; }
      S.topic = j.topic || 'tough_claim';
      var h = '<div class="c"><b>' + (j.in ? 'You are in' : 'Not yet') + '</b><small>' + (j.count != null ? j.count + ' in' : '') + '</small>' +
        '<div class="tp" style="margin-top:8px">' + TOP.map(function (t) { return '<button data-ttop="' + t[0] + '" class="' + (S.topic === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>' +
        '<textarea id="tintxt" maxlength="1000" style="margin-top:8px" placeholder="The claim or idea, a few lines">' + hx(j.text || '') + '</textarea><div class="r"><button class="b g" data-tin>' + (j.in ? 'Update' : 'I\'m in') + '</button>' + (j.in ? '<button class="b" data-tout>Leave</button>' : '') + '</div><div id="tinst" class="s" style="margin:6px 0 0"></div></div>';
      shell('lab', 'A live session with Ezekiel and the other members. Tough claim? Bring it for a second set of eyes; names and addresses stay out, what happened is enough. Or bring a feature idea, or say it in your own words.', h);
    });
  }

  /* ---------- clicks ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null; if (!t) return;
    var g = t.closest('[data-labgo]');
    if (g && (g.dataset.labgo === 'talk' || g.dataset.labgo === 'in')) {
      if (!real()) return; e.stopImmediatePropagation(); e.preventDefault();
      var which = g.dataset.labgo, ov = g.closest('.ssh'); if (ov) { ov.classList.remove('in'); setTimeout(function () { ov.remove(); }, 250); }
      setTimeout(which === 'talk' ? openTalk : openIn, 160); return;
    }
    var q;
    if ((q = t.closest('[data-tnp]'))) { if (!real()) return; var k = q.dataset.tnp; if (k === 'pipe') openPipe(); else if (k === 'lib') openLib(); else if (k === 'rem') openRem(); else openWeb(); return; }
    var v = document.getElementById('tnpv'); if (!v || !v.contains(t)) return;
    if (t.closest('[data-thelp]')) { var hp = document.getElementById('thelp'); if (hp) hp.hidden = !hp.hidden; return; }
    if ((q = t.closest('[data-ttag]'))) { S.tag = S.tag === q.dataset.ttag ? '' : q.dataset.ttag; openPipe(S.stage); return; }
    if (t.closest('[data-trepsave]')) { var ta = document.getElementById('trep'), L = ta ? ta.value.split('\n').map(function (x) { return x.trim().slice(0, 300); }).filter(Boolean).slice(0, 8) : []; api('PUT', '/api/app/me', { settings: { saved_replies: L } }).then(function (j) { if (j && j.ok) { try { if (typeof window.__ct.hydrate === 'function') window.__ct.hydrate(j); } catch (e) {} var s2 = st(); if (s2 && s2.ME && s2.ME.settings) s2.ME.settings.saved_replies = L; say('Saved'); } else say((j && j.error) || 'Could not save'); }); return; }
    if ((q = t.closest('[data-tstage]'))) { openPipe(q.dataset.tstage); return; }
    if ((q = t.closest('[data-tsmp]'))) { SMPL.forEach(function (l) { if (l.id === q.dataset.tlead) l.stage = q.dataset.tto; }); q.parentNode.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b === q); }); say('Sample moved to ' + q.textContent + '. Nothing is saved.'); return; }
    if ((q = t.closest('[data-tlead]'))) { api('POST', '/api/app/leads/' + q.dataset.tlead + '/stage', { stage: q.dataset.tto }).then(function (j) { if (j && j.ok) { q.parentNode.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b === q); }); say('Moved to ' + q.textContent); } else say((j && j.error) || 'Could not move it'); }); return; }
    if ((q = t.closest('[data-tlesson]'))) { toggleLesson(q.dataset.tlesson); return; }
    if ((q = t.closest('[data-tcopy]'))) { copy(q.dataset.tcopy); return; }
    if ((q = t.closest('[data-tmark]'))) { api('POST', '/api/app/reminders/' + q.dataset.tmark, { status: 'done' }).then(function () { openRem(); }); return; }
    if ((q = t.closest('[data-tdone]'))) { api('POST', '/api/app/reminders/' + q.dataset.tdone, { status: 'done' }); return; }
    if (t.closest('[data-tans]')) { var a = document.getElementById('tans'), vv = a && a.value.trim(); if (!vv) { say('Write a line first'); return; } api('POST', '/api/app/library/answer', { text: vv }).then(function (j) { say(j && j.ok ? j.thanks : ((j && j.error) || 'Could not send')); if (j && j.ok) a.value = ''; }); return; }
    if (t.closest('[data-tsend]')) { var x = document.getElementById('ttxt'), tv = x && x.value.trim(); if (!tv) { say('Type a line, or record'); return; } api('POST', '/api/app/lab/talk', { text: tv }).then(sent); return; }
    if (t.closest('[data-trec]')) { startRec(); return; }
    if (t.closest('[data-tstop]')) { try { S.rec && S.rec.stop(); } catch (er) {} return; }
    if ((q = t.closest('[data-ttop]'))) { S.topic = q.dataset.ttop; v.querySelectorAll('[data-ttop]').forEach(function (b) { b.classList.toggle('on', b === q); }); return; }
    if (t.closest('[data-tin]')) { var tx2 = document.getElementById('tintxt'); api('POST', '/api/app/lab/in', { topic: S.topic || 'tough_claim', text: tx2 ? tx2.value.trim() : '' }).then(function (j) { var m = document.getElementById('tinst'); if (j && j.ok) { say('You are in'); openIn(); } else if (m) m.textContent = (j && j.error) || 'Could not save'; }); return; }
    if (t.closest('[data-tout]')) { api('POST', '/api/app/lab/out', {}).then(function () { say('You left the list'); openIn(); }); return; }
  }, true);
  document.addEventListener('change', function (e) { var f = e.target; if (f && f.id === 'tvid' && f.files && f.files[0]) { var file = f.files[0]; if (file.size > 60 * 1048576) { say('Over 60 MB, try shorter'); return; } sendMedia('video', file, file.name || 'video.mp4'); } }, true);

  /* ---------- 93 marketing code batch counts (Tools > Marketing codes) ---------- */
  var bTimer = 0;
  function batchCounts() {
    if (!real()) return; var chips = document.querySelector('.tkcs'); if (!chips) return; var card = chips.parentNode; if (card.querySelector('.tnbc')) return;
    var d = document.createElement('div'); d.className = 'tnbc'; d.textContent = 'Counting'; card.appendChild(d);
    api('GET', '/api/app/ticket-batches').then(function (j) {
      if (!j || !j.ok) { d.textContent = ''; return; }
      d.innerHTML = (j.batches || []).map(function (b) { return '<b>' + hx(b.name) + '</b>: ' + b.scans + ' scan' + (b.scans === 1 ? '' : 's') + ', ' + b.leads + ' lead' + (b.leads === 1 ? '' : 's'); }).join('<br>');
    });
  }
  new MutationObserver(function () { clearTimeout(bTimer); bTimer = setTimeout(batchCounts, 300); }).observe(document.documentElement, { childList: true, subtree: true });
  window.__ctTnp = { openLib: openLib, openRem: openRem, openWeb: openWeb, openPipe: openPipe, openTalk: openTalk, openIn: openIn };
})();
