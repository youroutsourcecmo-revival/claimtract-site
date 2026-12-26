/* 0338 part 2: "Your numbers" in the Back office (free/app). One tile on Home opens a full page with tabs. Real mode only (signed in).
   Today (your dashboard in one view), Visitors (views, calls and bookings by page, people who came back, where they are from), Links (tracked links for cards, door hangers
   and partners), Weekly (the weekly report), Earn (get paid to share). More tabs register themselves in window.__ctSoonTabs (pages, videos, clients, follow-up, course).
   Also puts "who you shared with, and did they open it" inside Who's looking on Today. Reads only, plus the buttons you press. Sends nothing: no email, no text, no payout.
   Built to the density law: labels two words, help behind a ?, text 13px and up, controls 40px at most. His own data (names, towns, numbers, page titles) carries data-user. */
(function () {
  'use strict';
  function real() { try { return !!(window.__ct && window.__ct.api) && !/[?&]demo=/.test(location.search) && window.top === window.self; } catch (e) { return false; } }
  function api(m, u, b) { return window.__ct.api(m, u, b); }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ago(iso) { var m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60e3)); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; }
  function when(iso) { try { return new Date(iso).toLocaleString('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } }
  function money(c) { return '$' + (c / 100).toFixed(c % 100 ? 2 : 0); }
  function upgrade() { try { close(); if (typeof window.__ctUpgrade === 'function') window.__ctUpgrade(); else window.__ct.go('plans'); } catch (e) { /* */ } }
  var TABS = window.__ctSoonTabs = window.__ctSoonTabs || [['today', 'Today'], ['visitors', 'Visitors'], ['links', 'Links'], ['weekly', 'Weekly'], ['earn', 'Earn']];
  var S = { tab: 'today', data: {}, days: 7, week: '', busy: false, msg: '', form: { label: '', kind: 'card' }, qr: null, copied: '', q: '' };
  window.__ctSoonS = S;
  var root = null;
  var css = document.createElement('style');
  css.id = 'ctsoon-css';
  css.textContent = 'body.ctsoon-on>*:not(#ctsoon):not(.ctfz):not(script):not(style):not(link){display:none!important}' +
    '#ctsoon{min-height:100vh;background:var(--bg,#0F1115);color:var(--tx,#E8EAED);font:14px/1.4 Inter,system-ui,-apple-system,sans-serif}' +
    '#ctsoon *{box-sizing:border-box}#ctsoon .sw{max-width:560px;margin:0 auto;padding:calc(10px + env(safe-area-inset-top,0px)) calc(12px + env(safe-area-inset-right,0px)) 40px calc(12px + env(safe-area-inset-left,0px))}' +
    '#ctsoon .sh{display:flex;align-items:center;gap:8px;margin:0 0 8px}#ctsoon h1{font:800 18px/1.2 Inter,system-ui,sans-serif;margin:0;flex:1}' +
    '#ctsoon button,#ctsoon .bt{font:700 14px/1.2 Inter,system-ui,sans-serif;min-height:34px;max-height:40px;padding:0 12px;border-radius:10px;border:1px solid var(--ln,#2A2E36);background:var(--cd,#1A1C21);color:inherit;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}' +
    '#ctsoon .go{background:var(--go,#F5A524);border-color:var(--go,#F5A524);color:#111}#ctsoon .q{min-width:28px;min-height:28px;padding:0;border-radius:99px;font-size:14px}' +
    '#ctsoon .tabs{display:flex;gap:6px;overflow-x:auto;padding:0 12px 8px;margin:0 -12px;scrollbar-width:none}#ctsoon .tabs::-webkit-scrollbar{display:none}' +
    '#ctsoon .tabs button{flex:none;min-height:34px;padding:0 11px}#ctsoon .tabs .on{background:var(--go,#F5A524);color:#111;border-color:var(--go,#F5A524)}' +
    '#ctsoon .card{background:var(--cd,#1A1C21);border:1px solid var(--ln,#2A2E36);border-radius:14px;padding:8px 12px;margin:0 0 8px}' +
    '#ctsoon .hd{display:flex;align-items:center;gap:8px;margin:0 0 4px}#ctsoon h2{font:800 15px/1.2 Inter,system-ui,sans-serif;margin:0;flex:1}' +
    '#ctsoon .mu{color:var(--mu,#A9AEB7);font-size:13px}#ctsoon p{margin:4px 0;font-size:14px}' +
    '#ctsoon .g{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 8px}#ctsoon .g .card{margin:0;padding:6px 10px}#ctsoon .g b{display:block;font:800 16px/1.2 Inter,system-ui,sans-serif}#ctsoon .g span{font-size:13px;color:var(--mu,#A9AEB7)}' +
    '#ctsoon .r{display:flex;align-items:center;gap:8px;min-height:36px;padding:4px 0;border-top:1px solid var(--ln,#2A2E36)}#ctsoon .r.f{border-top:0}#ctsoon .r>div{flex:1;min-width:0}' +
    '#ctsoon .r b{display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ctsoon .r small{display:block;font-size:13px;color:var(--mu,#A9AEB7);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#ctsoon .r em{font-style:normal;font-weight:800;font-size:14px;flex:none}#ctsoon .bar{display:flex;align-items:flex-end;gap:2px;height:40px;margin:4px 0 2px}#ctsoon .bar i{flex:1;background:var(--go,#F5A524);border-radius:2px 2px 0 0;min-height:2px}' +
    '#ctsoon input,#ctsoon select{width:100%;font:16px Inter,system-ui,sans-serif;min-height:38px;max-height:40px;padding:0 10px;border-radius:10px;border:1px solid var(--ln,#2A2E36);background:var(--bg,#0F1115);color:inherit;margin:4px 0}' +
    '#ctsoon textarea{width:100%;font:16px Inter,system-ui,sans-serif;max-height:80px;min-height:60px;padding:6px 10px;border-radius:10px;border:1px solid var(--ln,#2A2E36);background:var(--bg,#0F1115);color:inherit;margin:4px 0}' +
    '#ctsoon .row2{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 0}#ctsoon .ok{color:var(--gr,#5BD48A)}#ctsoon .warn{color:#F59E0B}#ctsoon .lock{border-color:var(--go,#F5A524)}' +
    '#ctsoon .qr{text-align:center}#ctsoon .qr img{width:180px;height:180px;background:#fff;border-radius:8px}' +
    '.sxt{text-decoration:none;color:inherit;display:block}.sxt .sxb{position:absolute;top:4px;right:4px;min-width:16px;height:16px;border-radius:99px;background:#E5484D;color:#fff;font:800 10px/16px Inter,system-ui;padding:0 4px;text-align:center}' +
    '.sxrd{margin:8px 0 0;padding:8px 0 0;border-top:1px solid var(--ln)}.sxrd h3{display:inline;font:800 13px Inter,system-ui,sans-serif;margin:0}.sxrd div{display:flex;gap:8px;font-size:13px;min-height:24px;align-items:center;justify-content:space-between}.sxrd small{font-size:13px;color:var(--mu)}';
  document.head.appendChild(css);
  window.__ctSoonEsc = esc; window.__ctSoonAgo = ago; window.__ctSoonWhen = when; window.__ctSoonMoney = money;

  // ---------- data
  var URLS = window.__ctSoonUrls = window.__ctSoonUrls || {};
  URLS.today = function () { return '/api/app/soon/overview.json'; };
  URLS.visitors = function () { return '/api/app/soon/dashboard.json?days=' + S.days; };
  URLS.links = function () { return '/api/app/soon/links.json'; };
  URLS.weekly = function () { return '/api/app/soon/report.json' + (S.week ? '?week=' + S.week : ''); };
  URLS.earn = function () { return '/api/app/soon/earn.json'; };
  /* Ezekiel Dec 9: a tab with no numbers yet shows SAMPLE numbers in a new real account, tagged. Tabs (and ct-soon2.js / ct-course.js) add a
     maker to window.__ctSoonSmp[tab]: it returns sample data when the real answer is empty, or nothing. Buttons on a sample tab save and send nothing. */
  var SMP = window.__ctSoonSmp = window.__ctSoonSmp || {};
  function smpOn() { return !!(window.ctSample && window.ctSample.on(true)); }
  function isPro() { try { var p = window.__ct.state().plan; return !!p && p !== 'free'; } catch (e) { return false; } }
  function iso(h) { return new Date(Date.now() - h * 36e5).toISOString(); }
  window.__ctSoonIso = iso;
  function proOf(j) { return j.pro != null ? j.pro : isPro(); }
  window.__ctSoonPro = proOf;
  function load(tab, force) {
    var d = S.data[tab]; if (d && !force && Date.now() - d.at < 15000) return Promise.resolve();
    var url = URLS[tab] && URLS[tab](S); if (!url) return Promise.resolve();
    return api('GET', url).then(function (j) {
      j = j || { ok: false };
      if (j.ok && SMP[tab] && smpOn()) { try { var x = SMP[tab](j, S); if (x) { x.ok = true; x._smp = 1; j = x; } } catch (e) { /* keep the real answer */ } }
      S.data[tab] = { at: Date.now(), j: j };
    });
  }
  SMP.today = function (j) {
    var w = j.week || {}, t = j.today || {};
    if (t.views || w.views || w.leads || w.calls || w.bookings || j.next_booking) return null;
    return { pro: proOf(j), today: { views: 6 }, week: { views: 41, calls: 4, bookings: 2, leads: 3, chats: 5 }, looking: { live: 1, hot: 1 }, callbacks_open: 1,
      next_booking: { name: 'Robert Hayes', at: new Date(Date.now() + 864e5).toISOString() }, followups_due: 2, checkins_due: 1, pages_live: 13, pages_waiting: 2,
      top_page: { label: 'Water through the ceiling', views: 18 }, top_town: { town: 'Winter Park', visits: 9 }, came_back: 4, links: { n: 2, c: 23 },
      last_report: { headline: '41 views, 4 calls, 2 bookings' }, unseen_alerts: 3 };
  };
  SMP.visitors = function (j, S2) {
    var t = j.totals || {}; if (t.views || t.visitors || t.calls || t.bookings) return null;
    var n = S2.days === 30 ? 30 : 7, k = n === 30 ? 4 : 1, ser = [], dn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (var i = n - 1; i >= 0; i--) { var dt = new Date(Date.now() - i * 864e5); ser.push({ label: dn[dt.getDay()], n: [3, 5, 4, 8, 6, 9, 6][i % 7] }); }
    return { pro: proOf(j), locked: j.locked, totals: { views: 41 * k, visitors: 23 * k, calls: 4 * k, texts: 3 * k, bookings: 2 * k, contacts: 5 * k }, series: ser,
      pages: [{ label: 'Water through the ceiling', views: 18 * k, calls: 2 * k, texts: 1 * k, bookings: 1 * k }, { label: 'My claim was denied. What now?', views: 11 * k, calls: 1 * k, texts: 1 * k }, { label: 'Roof after the storm', views: 8 * k, calls: 1 * k, texts: 1 * k, bookings: 1 * k }],
      from_towns: [{ town: 'Winter Park', people: 7 * k, visits: 9 * k, calls: 2 * k }, { town: 'Orlando', people: 6 * k, visits: 8 * k, calls: 1 * k }, { town: 'Kissimmee', people: 4 * k, visits: 5 * k }],
      returning: { visitors: 23 * k, came_back: 4 * k, pct: 17, list: [{ name: 'Linda Perez', visits: 3, days: 2, last_at: iso(2) }, { town: 'Sanford', visits: 2, days: 2, last_at: iso(20) }] } };
  };
  SMP.links = function (j) {
    if ((j.links || []).length) return null;
    return { pro: proOf(j), locked: j.locked, kinds: j.kinds || { card: 'Cards', door: 'Marketing codes', partner: 'Partner' },
      links: [{ code: 'smp1', label: 'Winter Park door run', kind_label: 'Marketing codes', clicks: 14, views: 19, calls: 2, towns: ['Winter Park'], url: 'https://claimtract.app/l/sample1' },
        { code: 'smp2', label: 'Roofer partner', kind_label: 'Partner', clicks: 9, views: 12, calls: 1, towns: ['Orlando', 'Kissimmee'], url: 'https://claimtract.app/l/sample2' }] };
  };
  SMP.weekly = function (j) {
    var r = j.report; if (r && r.totals && (r.totals.views || r.totals.calls)) return null;
    return { pro: proOf(j), locked: j.locked, weeks: [], report: { label: 'Last 7 days', email: { note: 'This report also comes to your email on Monday morning.' },
      lines: ['41 people opened your website this week, 23 of them for the first time.', '4 called you and 2 booked an inspection.', 'Your water page was read most. Winter Park sent the most visitors.'],
      totals: { views: 41, calls: 4, texts: 3, bookings: 2 }, came_back: 4, pages: [{ label: 'Water through the ceiling', views: 18 }, { label: 'My claim was denied. What now?', views: 11 }] } };
  };
  /* a sample tab: tag line on top; opening, closing and switching tabs stay live, every other button is a sample */
  function smpWrap(body) {
    var ok = body.replace(/(data-sx-(?:tab|q|days|week|f)=)/g, 'data-smpok $1').replace(/data-sx="(back|up|retry|qrx|pg-open|pg-edit|pg-sendmode|fu-open|c-back|c-open[^"]*)"/g, 'data-smpok $&');
    return (window.ctInfo ? '<div style="display:flex;justify-content:flex-end">' + window.ctInfo('Sample numbers', 'Sample numbers so you can see how it works. Yours replace them. ' + String(window.ctSample.what()).replace(/<[^>]*>/g, '')) + '</div>' : '<p class="mu">' + window.ctSample.tag + 'Sample numbers so you can see how it works. Yours replace them. ' + window.ctSample.what() + '</p>') + '<div data-smprow>' + ok + '</div>';
  }
  // helpers every tab uses
  function head(title, helpKey, helpText) { return '<div class="hd"><h2>' + esc(title) + '</h2>' + (helpText ? (window.ctInfo ? window.ctInfo(title, helpText) : '<button class="q" data-sx-q="' + helpKey + '" aria-label="Help: ' + esc(title) + '">?</button>') : '') + '</div>' + (helpText && !window.ctInfo && S.q === helpKey ? '<p class="mu">' + esc(helpText) + '</p>' : ''); }
  function lockCard(txt) { return '<div class="card lock">' + head('Switching on', 'lock', txt) + '<div class="row2"><button class="go" data-sx="up">See my price</button></div></div>'; }
  function tile(n, l) { return '<div class="card"><b data-user>' + esc(n) + '</b><span>' + esc(l) + '</span></div>'; }
  function noData(j) { return '<div class="card"><p class="warn" data-user>' + esc((j && j.error) || 'Could not load') + '</p><div class="row2"><button data-sx="retry">Retry</button></div></div>'; }
  function row(b, small, extra, go) { return '<div class="r"' + (go ? ' data-sx="' + go + '" style="cursor:pointer"' : '') + '><div><b data-user>' + esc(b) + '</b>' + (small ? '<small data-user>' + esc(small) + '</small>' : '') + '</div>' + (extra || '') + '</div>'; }
  function rowL(b, small, go) { return '<div class="r"' + (go ? ' data-sx="' + go + '" style="cursor:pointer"' : '') + '><div><b>' + esc(b) + '</b><small data-user>' + esc(small) + '</small></div></div>'; }
  window.__ctSoonH = { head: head, lockCard: lockCard, tile: tile, noData: noData, row: row, rowL: rowL };

  var R = window.__ctSoonR = {};
  R.today = function (j) {
    if (!j || !j.ok) return noData(j);
    var w = j.week || {}, t = j.today || {}, h = '<div class="g">' + tile(t.views || 0, 'today') + tile(w.views || 0, 'this week') + tile(w.calls || 0, 'calls') + tile(w.bookings || 0, 'bookings') + '</div>';
    var rows = [];
    if (j.looking) rows.push(['Looking now', j.looking.live ? j.looking.live + ' at your front desk' + (j.looking.hot ? ', ' + j.looking.hot + ' hot' : '') : 'Nobody now', '']);
    if (j.callbacks_open) rows.push(['Call back', j.callbacks_open + ' waiting', '']);
    rows.push(['Next booking', j.next_booking ? j.next_booking.name + ', ' + when(j.next_booking.at) : 'None yet', '']);
    rows.push(['Leads', (w.leads || 0) + ' numbers, ' + (w.chats || 0) + ' chats', '']);
    if (j.pro) {
      if (j.followups_due != null) rows.push(['Follow-ups', j.followups_due ? j.followups_due + ' due' : 'Caught up', 'follow']);
      if (j.checkins_due != null) rows.push(['Check-ins', j.checkins_due ? j.checkins_due + ' due' : 'None due', 'clients']);
      rows.push(['Pages', (j.pages_live || 0) + ' live, ' + (j.pages_waiting || 0) + ' waiting', 'pages']);
      rows.push(['Top page', j.top_page ? j.top_page.label + ' (' + j.top_page.views + ')' : 'No views yet', 'visitors']);
      rows.push(['Top town', j.top_town ? j.top_town.town + ' (' + j.top_town.visits + ')' : 'No visits yet', 'visitors']);
      rows.push(['Came back', (j.came_back || 0) + ' this week', 'visitors']);
      rows.push(['Links', (j.links && j.links.n || 0) + ' links, ' + (j.links && j.links.c || 0) + ' opens', 'links']);
      rows.push(['Report', j.last_report ? j.last_report.headline : 'Monday morning', 'weekly']);
      rows.push(['Course', 'Lessons and progress', 'course']);
    } else rows.push(['Your system', 'Pages, towns, follow-ups', 'up']);
    h += '<div class="card">' + head('Overview', 'glance', 'Everything in one view. Tap a row to open it. Views never ring your phone.') + rows.filter(function (r) { return r[2] !== 'follow' && r[2] !== 'clients' && r[2] !== 'pages' && r[2] !== 'course' || TABS.some(function (x) { return x[0] === r[2]; }); }).map(function (r) { return rowL(r[0], r[1], r[2]); }).join('') + '</div>';
    return h + '<p class="mu" data-user>Alerts waiting: ' + (j.unseen_alerts || 0) + '</p>';
  };
  R.visitors = function (j) {
    if (!j || !j.ok) return noData(j);
    var t = j.totals || {}, h = '<div class="row2" style="margin:0 0 8px">' + [7, 30].map(function (n) { return '<button data-sx-days="' + n + '" class="' + (S.days === n ? 'go' : '') + '">' + n + ' days</button>'; }).join('') + '</div>';
    h += '<div class="g">' + tile(t.views || 0, 'views') + tile(t.visitors || 0, 'people') + tile(t.calls || 0, 'calls') + tile(t.texts || 0, 'texts') + tile(t.bookings || 0, 'bookings') + tile(t.contacts || 0, 'saved you') + '</div>';
    if (!j.pro) return h + lockCard(j.locked);
    var mx = 1; (j.series || []).forEach(function (s) { if (s.n > mx) mx = s.n; });
    h += '<div class="card">' + head('By day', 'day', 'Page views for each day.') + '<div class="bar">' + (j.series || []).map(function (s) { return '<i title="' + esc(s.label) + ': ' + s.n + '" style="height:' + Math.max(4, Math.round(s.n / mx * 100)) + '%"></i>'; }).join('') + '</div></div>';
    h += '<div class="card">' + head('By page', 'page', 'Views, calls and bookings for each page of your site.') + ((j.pages || []).length ? j.pages.map(function (p) { return row(p.label, p.views + ' views, ' + p.calls + ' calls, ' + p.texts + ' texts' + (p.bookings ? ', ' + p.bookings + ' booked' : '')); }).join('') : '<p class="mu">No visits yet</p>') + '</div>';
    h += '<div class="card">' + head('From', 'from', 'The town comes from where the phone is connected. We never keep the address.') + ((j.from_towns || []).length ? j.from_towns.map(function (t2) { return row(t2.town, t2.people + ' people' + (t2.calls ? ', ' + t2.calls + ' calls' : ''), '<em data-user>' + t2.visits + '</em>'); }).join('') : '<p class="mu">No visits yet</p>') + '</div>';
    var rt = j.returning || { list: [] };
    h += '<div class="card">' + head('Came back', 'back', 'People who opened your site on more than one day.') + '<p class="mu" data-user>' + (rt.visitors ? rt.came_back + ' of ' + rt.visitors + ' (' + rt.pct + '%)' : 'Nobody yet') + '</p>' + (rt.list || []).map(function (p) { return row(p.name || ('Someone' + (p.town ? ' in ' + p.town : '')), p.visits + ' visits on ' + p.days + ' days, last ' + ago(p.last_at)); }).join('') + '</div>';
    return h;
  };
  R.links = function (j) {
    if (!j || !j.ok) return noData(j);
    if (!j.pro) return lockCard(j.locked);
    var h = '<div class="card">' + head('New link', 'new', 'One link or QR code for each card batch, door hanger run or partner. You see who opened it and from where.') +
      '<input data-sx-f="label" placeholder="Name it" maxlength="60" aria-label="Link name" value="' + esc(S.form.label) + '">' +
      '<select data-sx-f="kind" aria-label="Link kind">' + Object.keys(j.kinds).map(function (k) { return '<option value="' + k + '"' + (S.form.kind === k ? ' selected' : '') + '>' + esc(j.kinds[k]) + '</option>'; }).join('') + '</select>' +
      '<div class="row2"><button class="go" data-sx="mklink"' + (S.busy ? ' disabled' : '') + '>Make link</button></div>' + (S.msg ? '<p class="warn" data-user>' + esc(S.msg) + '</p>' : '') + '</div>';
    if (S.qr) h += '<div class="card qr"><div class="hd"><h2 data-user>' + esc(S.qr.label) + '</h2></div><img alt="QR code" src="/api/app/soon/links/' + S.qr.code + '/qr.svg"><p class="mu" data-user>' + esc(S.qr.url) + '</p><div class="row2" style="justify-content:center"><a class="bt" href="/api/app/soon/links/' + S.qr.code + '/qr.svg" target="_blank" rel="noopener">Print</a><button data-sx="qrx">Close</button></div></div>';
    h += '<div class="card">' + head('Your links', 'mine', 'Each link counts opens, views and calls, and the towns they come from.') + (j.links.length ? j.links.map(function (l) {
      return row(l.label, l.kind_label + ', ' + l.clicks + ' opens, ' + l.views + ' views, ' + l.calls + ' calls' + (l.towns.length ? ', ' + l.towns.join(', ') : ''), '<button data-sx-copy="' + l.code + '" data-url="' + esc(l.url) + '">' + (S.copied === l.code ? 'Copied' : 'Copy') + '</button><button data-sx-qr="' + l.code + '" data-label="' + esc(l.label) + '" data-url="' + esc(l.url) + '">QR</button>');
    }).join('') : '<p class="mu">None yet</p>') + '</div>';
    return h;
  };
  R.weekly = function (j) {
    if (!j || !j.ok) return noData(j);
    if (!j.pro) return lockCard(j.locked);
    var r = j.report, h = '<div class="row2" style="margin:0 0 8px"><button data-sx-week="" class="' + (!S.week ? 'go' : '') + '">This week</button>' + (j.weeks || []).slice(0, 4).map(function (w) { return '<button data-sx-week="' + w.week + '" class="' + (S.week === w.week ? 'go' : '') + '" data-user>' + esc(w.label.split(' to ')[0]) + '</button>'; }).join('') + '</div>';
    h += '<div class="card"><div class="hd"><h2 data-user>' + esc(r.label.replace(/ \(.*$/, '')) + '</h2>' + (window.ctInfo ? window.ctInfo('Email', r.email.note) : '<button class="q" data-sx-q="mail" aria-label="Help: email">?</button>') + '</div>' + (!window.ctInfo && S.q === 'mail' ? '<p class="mu">' + esc(r.email.note) + '</p>' : '') + r.lines.map(function (l) { return '<p data-user>' + esc(l) + '</p>'; }).join('') + '</div>';
    h += '<div class="g">' + tile(r.totals.views, 'views') + tile(r.totals.calls + r.totals.texts, 'contacts') + tile(r.totals.bookings, 'bookings') + tile(r.came_back, 'came back') + '</div>';
    if (r.pages.length) h += '<div class="card">' + head('Most read', 'most', 'The pages read most in this report.') + r.pages.map(function (p) { return row(p.label, '', '<em data-user>' + p.views + '</em>'); }).join('') + '</div>';
    return h;
  };
  R.earn = function (j) {
    if (!j || !j.ok) return noData(j);
    j.payouts = j.payouts || {}; j.people = j.people || []; ['clicks', 'signups', 'paying', 'held_cents', 'available_cents', 'paid_cents', 'per_month_cents', 'hold_days'].forEach(function (k) { j[k] = j[k] || 0; });
    var h = '<div class="card">' + head('Your link', 'link', 'Every paying adjuster who signs up from your link pays you ' + money(j.per_month_cents) + ' a month while they stay. Each payment is held ' + j.hold_days + ' days first.') +
      (j.link ? row(j.link.replace('https://', ''), '', '<button data-sx-copy="earn" data-url="' + esc(j.link) + '">' + (S.copied === 'earn' ? 'Copied' : 'Copy') + '</button>') : '<p class="warn" data-user>' + esc(j.why_no_link || 'Page not live yet') + '</p>') + '</div>';
    h += '<div class="g">' + tile(j.clicks, 'opens') + tile(j.signups, 'signed up') + tile(j.paying, 'paying') + tile(money(j.held_cents + j.available_cents), 'earned') + '</div>';
    h += '<div class="card">' + head('Money', 'money', j.payouts.note) + row('Held ' + j.hold_days + ' days', '', '<em data-user>' + money(j.held_cents) + '</em>') + row('Ready', '', '<em data-user>' + money(j.available_cents) + '</em>') + row('Paid out', '', '<em data-user>' + money(j.paid_cents) + '</em>') + '<p class="warn">Payouts off</p></div>';
    h += '<div class="card">' + head('Signed up', 'who', 'Adjusters who joined from your link.') + (j.people.length ? j.people.map(function (p) { return row(p.who, p.status + ', ' + ago(p.at), p.earned_cents ? '<em class="ok" data-user>' + money(p.earned_cents) + '</em>' : ''); }).join('') : '<p class="mu">Nobody yet</p>') + '</div>';
    if (j.share_text) h += '<div class="card">' + head('Share it', 'share', 'Words to send to a roofer, a plumber or another adjuster.') + '<p class="mu" data-user>' + esc(j.share_text) + '</p><div class="row2"><button data-sx-copy="earntxt" data-url="' + esc(j.share_text) + '">' + (S.copied === 'earntxt' ? 'Copied' : 'Copy') + '</button><a class="bt" href="sms:?&body=' + encodeURIComponent(j.share_text) + '">Text it</a></div></div>';
    return h;
  };

  // ---------- the page
  function themeVars(o) {
    try { var a = document.querySelector('.app') || document.body, cs = getComputedStyle(a); ['--bg', '--cd', '--ln', '--mu', '--go', '--gr', '--gd'].forEach(function (v) { var x = cs.getPropertyValue(v); if (x) o.style.setProperty(v, x.trim()); }); o.style.setProperty('--tx', cs.color || '#E8EAED'); } catch (e) { /* defaults */ }
  }
  function frame() {
    var d = S.data[S.tab], j = d && d.j, cur = TABS.filter(function (t) { return t[0] === S.tab; })[0] || ['', 'Numbers'];
    var body = d ? (R[S.tab] ? R[S.tab](j) : '') : '<div class="card"><p class="mu">Loading</p></div>';
    if (j && j._smp && window.ctSample) body = smpWrap(body);
    return '<div class="sw"><div class="sh"><h1>' + (S.tab === 'today' ? 'Numbers' : esc(cur[1])) + '</h1><button data-sx="back" aria-label="Back to the Back office">Done</button></div>' +
      '<div class="tabs" role="tablist">' + TABS.map(function (t) { return '<button role="tab" data-sx-tab="' + t[0] + '" class="' + (S.tab === t[0] ? 'on' : '') + '" aria-selected="' + (S.tab === t[0]) + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>' + body + '</div>';
  }
  function paint() { if (!root) return; var sc = window.scrollY; root.innerHTML = frame(); window.scrollTo(0, sc); }
  function show(tab) {
    if (!real()) return;
    if (!root) { root = document.createElement('div'); root.id = 'ctsoon'; root.setAttribute('role', 'region'); root.setAttribute('aria-label', 'Your numbers'); document.body.appendChild(root); themeVars(root); root.addEventListener('click', onClick, true); root.addEventListener('input', onInput, true); root.addEventListener('change', onInput, true); }
    S.tab = tab || S.tab; S.msg = ''; S.q = ''; document.body.classList.add('ctsoon-on'); window.scrollTo(0, 0); paint(); load(S.tab, true).then(paint);
  }
  function close() { document.body.classList.remove('ctsoon-on'); if (root) { root.remove(); root = null; } }
  function go(tab) { S.tab = tab; S.msg = ''; S.q = ''; paint(); load(tab, true).then(paint); }
  function onInput(e) { var f = e.target.getAttribute && e.target.getAttribute('data-sx-f'); if (f) S.form[f] = e.target.value; if (window.__ctSoonInput) window.__ctSoonInput(e, S); }
  function onClick(e) {
    var t = e.target.closest && e.target.closest('[data-sx],[data-sx-tab],[data-sx-days],[data-sx-week],[data-sx-copy],[data-sx-qr],[data-sx-q]'); if (!t) return;
    var k;
    if ((k = t.getAttribute('data-sx-tab'))) { e.preventDefault(); return go(k); }
    if (t.hasAttribute('data-sx-q')) { e.preventDefault(); k = t.getAttribute('data-sx-q'); S.q = S.q === k ? '' : k; return paint(); }
    if (t.hasAttribute('data-sx-days')) { e.preventDefault(); S.days = +t.getAttribute('data-sx-days'); return load('visitors', true).then(paint); }
    if (t.hasAttribute('data-sx-week')) { e.preventDefault(); S.week = t.getAttribute('data-sx-week'); return load('weekly', true).then(paint); }
    if (t.hasAttribute('data-sx-copy')) { e.preventDefault(); var u = t.getAttribute('data-url'), key = t.getAttribute('data-sx-copy'); try { navigator.clipboard.writeText(u); } catch (x) { /* */ } S.copied = key; paint(); setTimeout(function () { S.copied = ''; paint(); }, 1500); return; }
    if (t.hasAttribute('data-sx-qr')) { e.preventDefault(); S.qr = { code: t.getAttribute('data-sx-qr'), label: t.getAttribute('data-label'), url: t.getAttribute('data-url') }; return paint(); }
    k = t.getAttribute('data-sx'); if (!k) return; e.preventDefault();
    if (k === 'back') return close();
    if (k === 'up') return upgrade();
    if (k === 'retry') return load(S.tab, true).then(paint);
    if (k === 'qrx') { S.qr = null; return paint(); }
    if (TABS.some(function (x) { return x[0] === k; })) return go(k);
    if (k === 'mklink') { if (S.busy) return; S.busy = true; S.msg = ''; paint(); return api('POST', '/api/app/soon/links', S.form).then(function (j) { S.busy = false; if (j && j.ok) { S.form.label = ''; S.qr = { code: j.code, label: j.label, url: j.url }; S.msg = ''; } else S.msg = (j && j.error) || 'Could not make that link'; return load('links', true).then(paint); }); }
    if (window.__ctSoonAct && window.__ctSoonAct(k, t, S, { paint: paint, load: load, api: api, go: go })) return;
  }
  window.__ctSoonOpen = show;

  // ---------- the tile on Home
  var ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><path d="M7 15l4-5 3 3 5-7"/></svg>';
  var badge = 0, lastBadge = 0;
  function tileHome() {
    var gr = document.querySelector('.view .gr'), t = gr && gr.querySelector('.sxt');
    if (gr && !t) { t = document.createElement('a'); t.className = 'tl sxt'; t.href = '#'; t.setAttribute('data-soon', 'numbers'); t.addEventListener('click', function (e) { e.preventDefault(); show('today'); }); gr.insertBefore(t, gr.firstChild.nextSibling || null); }
    var th = '<span class="ic">' + ICON + '</span>Numbers' + (badge ? '<i class="sxb">' + badge + '</i>' : '');
    if (t && t.getAttribute('data-h') !== th) { t.setAttribute('data-h', th); t.innerHTML = th; }
  }
  function pollBadge() {
    if (!real() || Date.now() - lastBadge < 60000) return; lastBadge = Date.now();
    api('GET', '/api/app/soon/overview.json').then(function (j) { if (j && j.ok) { badge = (j.followups_due || 0) + (j.checkins_due || 0); tileHome(); } });
  }
  // ---------- who you shared with, inside Who's looking
  var RD = null, rdAt = 0;
  function readersHtml() {
    if (!RD || !RD.ok) return '';
    var l = RD.list.slice(0, 4);
    return '<div class="sxrd" data-sx-readers><h3>Shared</h3> <small data-user>' + (RD.sent ? RD.sent + ' sent, ' + RD.opened + ' opened' : 'none yet') + '</small>' +
      l.map(function (x) { return '<div><span data-user>' + esc(x.name || (x.channel === 'text' ? 'Text link' : 'Link')) + (x.town ? ' (' + esc(x.town) + ')' : '') + '</span><small data-user>' + (x.opened ? 'opened ' + esc(ago(x.last_open_at)) + (x.opens > 1 ? ', ' + x.opens + 'x' : '') + (x.read_secs ? ', read ' + Math.floor(x.read_secs / 60) + ':' + ('0' + (x.read_secs % 60)).slice(-2) : '') : 'not opened') + '</small></div>'; }).join('') + '</div>';
  }
  function placeReaders() {
    var c = document.querySelector('#wlook .wlc'); if (!c) return;
    var ex = c.querySelector('[data-sx-readers]'), html = readersHtml(); if (!html) return;
    if (ex && ex.getAttribute('data-h') === html) return; var tmp = document.createElement('div'); tmp.innerHTML = html; tmp.firstChild.setAttribute('data-h', html);
    if (ex) ex.replaceWith(tmp.firstChild); else c.appendChild(tmp.firstChild);
  }
  function loadReaders() {
    if (!real() || Date.now() - rdAt < 15000 || !document.getElementById('wlook')) return; rdAt = Date.now();
    api('GET', '/api/app/soon/readers.json').then(function (j) { if (j && j.ok) { RD = j; placeReaders(); } });
  }
  window.addEventListener('ct-soon-open', function (e) { show((e.detail && e.detail.tab) || 'today'); });
  function tick() { if (!real()) return; tileHome(); placeReaders(); loadReaders(); pollBadge(); }
  function boot() { if (!document.body) return setTimeout(boot, 200); new MutationObserver(function () { if (real()) { tileHome(); placeReaders(); } }).observe(document.body, { childList: true, subtree: true }); tick(); setInterval(tick, 8000); }
  boot();
})();
