/* 0338 part 2, second half: the tabs Pages (city pages, damage-type pages, partner pages), Videos (your YouTube channel on your site), Clients (past-client check-ins after a storm)
   and Follow-up (follow-up that keeps you booked). They plug into the Numbers screen (assets/ct-soon.js). Pro. Real mode only (signed in).
   Nothing is sent from here: texts open in your own messages app and you press send. A page is public only after you press Approve.
   Built to the density law: labels two words, help behind a ?, text 13px and up, controls 40px at most. His own data carries data-user. */
(function () {
  'use strict';
  var boot = 0;
  function start() {
    var S = window.__ctSoonS, R = window.__ctSoonR, H = window.__ctSoonH;
    if (!S || !R || !H) { if (boot++ < 100) return setTimeout(start, 100); return; }
    var esc = window.__ctSoonEsc, ago = window.__ctSoonAgo, TABS = window.__ctSoonTabs, URLS = window.__ctSoonUrls;
    [['pages', 'Pages'], ['videos', 'Videos'], ['clients', 'Clients'], ['follow', 'Follow-up']].forEach(function (t) { if (!TABS.some(function (x) { return x[0] === t[0]; })) TABS.splice(TABS.length - 1, 0, t); });
    var head = H.head, row = H.row, lockCard = H.lockCard, noData = H.noData, tile = H.tile;
    S.pg = { open: null, mode: '', text: '', note: '' }; S.fu = { open: null }; S.ck = null; S.cform = {};
    URLS.pages = function () { return '/api/app/soon/pages.json'; };
    URLS.videos = function () { return '/api/app/soon/youtube.json'; };
    URLS.clients = function () { return '/api/app/soon/clients.json'; };
    URLS.follow = function () { return '/api/app/soon/followups.json'; };
    var F = S.form; F.town = F.town || ''; F.pname = F.pname || ''; F.ptrade = F.ptrade || ''; F.yturl = F.yturl || ''; F.cname = F.cname || ''; F.cphone = F.cphone || ''; F.ctown = F.ctown || ''; F.storm = F.storm || '';
    function inp(key, ph, extra) { return '<input data-sx-f="' + key + '" placeholder="' + esc(ph) + '" aria-label="' + esc(ph) + '" maxlength="80" value="' + esc(F[key]) + '"' + (extra || '') + '>'; }
    var STAT = { new: 'Not written', waiting: 'Waiting for you', approved: 'Live' };

    // ---------- Pages
    function pageRow(p, kind) {
      var st = STAT[p.status] || p.status, btn = p.status === 'new' ? '<button class="go" data-sx="pg-write" data-kind="' + kind + '" data-key="' + esc(p.key) + '"' + (S.busy ? ' disabled' : '') + '>Write</button>' : '<button data-sx="pg-open" data-id="' + p.id + '">' + (S.pg.open === p.id ? 'Close' : p.status === 'approved' ? 'Open' : 'Review') + '</button>';
      var h = '<div class="r"><div><b data-user>' + esc(p.label) + '</b><small data-user>' + esc(st) + (p.needs_look ? ', check it' : '') + '</small></div>' + btn + '</div>';
      if (S.pg.open === p.id && p.id) {
        h += '<div class="card" style="margin:4px 0"><h2 data-user>' + esc(p.title || p.label) + '</h2>';
        if (S.pg.mode === 'edit') h += '<textarea data-sx-f="pgtext" aria-label="Page text">' + esc(S.pg.text) + '</textarea><div class="row2"><button class="go" data-sx="pg-save" data-id="' + p.id + '">Save</button><button data-sx="pg-open" data-id="' + p.id + '">Cancel</button></div>';
        else if (S.pg.mode === 'send') h += '<input data-sx-f="pgnote" placeholder="What to change" aria-label="What to change" maxlength="300" value="' + esc(S.pg.note) + '"><div class="row2"><button class="go" data-sx="pg-send" data-id="' + p.id + '">Send back</button><button data-sx="pg-open" data-id="' + p.id + '">Cancel</button></div>';
        else {
          h += '<div style="max-height:220px;overflow:auto" data-user>' + String(p.text || '').split(/\n\s*\n/).map(function (x) { return '<p>' + esc(x.replace(/^##\s+/, '')) + '</p>'; }).join('') + '</div><div class="row2">' +
            (p.status === 'approved' ? '<a class="bt" href="' + esc(p.url) + '" target="_blank" rel="noopener">View</a><a class="bt" href="/api/app/soon/pages/' + p.id + '/qr.svg" target="_blank" rel="noopener">QR</a><button data-sx="pg-down" data-id="' + p.id + '">Take down</button>' :
              '<button class="go" data-sx="pg-approve" data-id="' + p.id + '">Approve</button><button data-sx="pg-edit" data-id="' + p.id + '" data-text="1">Edit</button>' + (p.kind !== 'partner' ? '<button data-sx="pg-sendmode" data-id="' + p.id + '">Send back</button>' : '')) + '</div>';
        }
        h += '</div>';
      }
      return h;
    }
    var pagesById = {};
    R.pages = function (j) {
      if (!j || !j.ok) return noData(j); if (!j.pro) return lockCard(j.locked);
      pagesById = {}; [].concat(j.cities, j.damage, j.partners).forEach(function (p) { if (p.id) pagesById[p.id] = p; });
      var h = '<div class="g">' + tile(j.live, 'live') + tile(j.waiting, 'waiting') + '</div>';
      h += '<div class="card">' + head('Towns', 'towns', 'A page for each town you serve. Sophia writes it in your voice. It goes live only when you press Approve.') + inp('town', 'Town name') + '<div class="row2"><button class="go" data-sx="pg-town">Add town</button>' + (j.suggest_town ? '<button data-sx="pg-town" data-town="' + esc(j.suggest_town) + '" data-user>Add ' + esc(j.suggest_town) + '</button>' : '') + '</div>' + (S.msg ? '<p class="warn" data-user>' + esc(S.msg) + '</p>' : '') + (j.cities.length ? j.cities.map(function (p) { return pageRow(p, 'city'); }).join('') : '<p class="mu">No towns yet</p>') + '</div>';
      h += '<div class="card">' + head('Damage types', 'dmg', 'One page for each kind of damage. Same rule: nothing is public until you approve it.') + j.damage.map(function (p) { return pageRow(p, 'damage'); }).join('') + '</div>';
      h += '<div class="card">' + head('Partners', 'part', 'A page for a roofer or plumber who sends you work. Add the company and what they do. No writer needed.') + inp('pname', 'Company name') + inp('ptrade', 'What they do') + '<div class="row2"><button class="go" data-sx="pg-partner">Add partner</button></div>' + (j.partners.length ? j.partners.map(function (p) { return pageRow(p, 'partner'); }).join('') : '<p class="mu">No partners yet</p>') + '</div>';
      return h;
    };
    // ---------- Videos
    R.videos = function (j) {
      if (!j || !j.ok) return noData(j); if (!j.pro) return lockCard(j.locked);
      var h = '<div class="card">' + head('Channel', 'chan', 'Paste your YouTube channel address. New videos show on your site by themselves. We read your public channel only.');
      if (j.connected) h += row(j.channel || 'Your channel', (j.count + ' videos, ' + (j.on_site ? 'on your site' : 'off')) + (j.checked_at ? ', checked ' + ago(j.checked_at) : ''), '<button data-sx="yt-toggle" data-off="' + (j.on_site ? '1' : '0') + '">' + (j.on_site ? 'Turn off' : 'Turn on') + '</button>') + (j.error ? '<p class="warn" data-user>' + esc(j.error) + '</p>' : '') + (j.on_site && j.url ? '<div class="row2"><a class="bt" href="' + esc(j.url) + '" target="_blank" rel="noopener">Open page</a></div>' : '');
      h += inp('yturl', j.connected ? 'Another channel' : 'youtube.com/@name') + '<div class="row2"><button class="go" data-sx="yt-connect"' + (S.busy ? ' disabled' : '') + '>' + (j.connected ? 'Switch' : 'Connect') + '</button></div>' + (S.msg ? '<p class="warn" data-user>' + esc(S.msg) + '</p>' : '') + '</div>';
      if (j.connected) h += '<div class="card">' + head('Latest', 'onsite', 'The newest videos from your channel, newest first.') + j.videos.map(function (v) { return row(v.title, (v.published || '').slice(0, 10)); }).join('') + '</div>';
      return h;
    };
    // ---------- Clients
    function smsHref(phone, text) { return 'sms:' + (phone ? '+1' + phone : '') + '?&body=' + encodeURIComponent(text); }
    R.clients = function (j) {
      if (!j || !j.ok) return noData(j); if (!j.pro) return lockCard(j.locked);
      var h = '<div class="g">' + tile(j.clients.length, 'clients') + tile(j.due, 'due') + '</div>';
      if (j.storms && j.storms.length) h += '<div class="card">' + head('Storms', 'storm', 'Active warnings in Florida from the National Weather Service. Pick a storm name for your check-in.') + j.storms.slice(0, 4).map(function (s) { return row(s.event, s.areas.slice(0, 70)); }).join('') + '</div>';
      else if (j.storms_error) h += '<div class="card">' + head('Storms', 'storm', j.storms_error) + '<p class="mu">Not available now</p></div>';
      h += '<div class="card">' + head('Check in', 'ci', 'Opens a ready text for each past client who is due, in your own messages. You press send. Nothing goes out from here.') + inp('storm', 'Storm name (optional)') + '<div class="row2"><button class="go" data-sx="ck-load" data-due="1">Due clients</button><button data-sx="ck-load" data-due="0">Everyone</button></div>';
      if (S.ck) h += (S.ck.items.length ? S.ck.items.map(function (c) { return '<div class="r"><div><b data-user>' + esc(c.name) + '</b><small data-user>' + (c.days_since >= 90 ? c.days_since + ' days since' : c.days_since + ' days ago') + '</small></div>' + (c.phone ? '<a class="bt go" href="' + esc(smsHref(c.phone, c.text)) + '">Text</a>' : c.email ? '<a class="bt go" href="mailto:' + esc(c.email) + '?subject=' + encodeURIComponent('Checking in') + '&body=' + encodeURIComponent(c.text) + '">Email</a>' : '') + '<button data-sx="ck-sent" data-id="' + c.id + '">Sent</button></div>'; }).join('') : '<p class="mu">Nobody is due</p>');
      h += '</div><div class="card">' + head('Add client', 'add', 'Past clients you want to look after. Phone or email.') + inp('cname', 'Name') + inp('cphone', 'Phone', ' inputmode="tel"') + inp('ctown', 'Town') + '<div class="row2"><button class="go" data-sx="cl-add">Add</button>' + (j.can_import ? '<button data-sx="cl-import">Import ' + j.can_import + '</button>' : '') + '</div>' + (S.msg ? '<p class="warn" data-user>' + esc(S.msg) + '</p>' : '') + '</div>';
      h += '<div class="card">' + head('Everyone', 'cl', 'Everyone you look after. Due means 90 days since the last check-in.') + (j.clients.length ? j.clients.map(function (c) { return row(c.name, (c.town ? c.town + ', ' : '') + (c.last_checkin_at ? 'checked ' + ago(c.last_checkin_at) : 'not checked in'), c.due ? '<em class="warn">Due</em>' : ''); }).join('') : '<p class="mu">None yet</p>') + '</div>';
      return h;
    };
    // ---------- Follow-up
    R.follow = function (j) {
      if (!j || !j.ok) return noData(j); if (!j.pro) return lockCard(j.locked);
      var h = '<div class="g">' + tile(j.due, 'due') + tile(j.items.length, 'open') + '</div><div class="card">' + head('Waiting', 'fu', 'Everyone who reached out on your pages starts here by itself. Open one, tap Text, press send in your messages, then tap Sent. ' + j.note) + (j.items.length ? j.items.map(function (i) {
        var h2 = '<div class="r"><div><b data-user>' + esc(i.name || 'A homeowner') + '</b><small data-user>' + esc(i.step) + (i.due ? ', due' : ', later') + ', ' + esc(i.source || '') + '</small></div><button data-sx="fu-open" data-key="' + esc(i.key) + '" class="' + (i.due ? 'go' : '') + '">' + (S.fu.open === i.key ? 'Close' : 'Open') + '</button></div>';
        if (S.fu.open === i.key) h2 += '<div class="card" style="margin:4px 0"><p data-user>' + esc(i.text) + '</p><div class="row2">' + (i.phone ? '<a class="bt go" href="' + esc(smsHref(i.phone, i.text)) + '">Text</a>' : '') + '<button data-sx="fu-act" data-key="' + esc(i.key) + '" data-act="sent">Sent</button><button data-sx="fu-act" data-key="' + esc(i.key) + '" data-act="booked">Booked</button><button data-sx="fu-act" data-key="' + esc(i.key) + '" data-act="hired">Hired me</button><button data-sx="fu-act" data-key="' + esc(i.key) + '" data-act="snooze">Later</button><button data-sx="fu-act" data-key="' + esc(i.key) + '" data-act="stop">Stop</button></div></div>';
        return h2;
      }).join('') : '<p class="mu">Caught up</p>') + '</div>';
      return h;
    };

    // ---------- SAMPLE data for a new real account (Ezekiel Dec 9): used only when the real answer is empty; see ct-soon.js
    var SMP = window.__ctSoonSmp = window.__ctSoonSmp || {}, iso = window.__ctSoonIso || function (h) { return new Date(Date.now() - h * 36e5).toISOString(); }, proOf = window.__ctSoonPro || function (j) { return !!j.pro; };
    var PG_TXT = 'A storm, a leak or a fire turns your week upside down. Your insurance company has an adjuster working for them.\n\nA public adjuster works for you. We document the damage, read your policy and handle the claim from the first conversation to the last check.\n\nSend a message, and we can come take a look this week.';
    SMP.pages = function (j) {
      if (j.live || j.waiting || (j.cities || []).length || (j.partners || []).length) return null;
      var dmg = (j.damage || []).length ? j.damage.slice() : [{ key: 'roof', label: 'Roof and wind', status: 'new' }];
      dmg.unshift({ id: -3, key: 'smp-water', label: 'Water damage', status: 'approved', title: 'Water damage claims', text: PG_TXT, url: '#' });
      return { pro: proOf(j), locked: j.locked, live: 3, waiting: 1, suggest_town: '', damage: dmg,
        cities: [{ id: -1, key: 'smp-wp', label: 'Winter Park', status: 'approved', title: 'Public adjuster in Winter Park', text: PG_TXT, url: '#' }, { id: -2, key: 'smp-ks', label: 'Kissimmee', status: 'waiting', title: 'Public adjuster in Kissimmee', text: PG_TXT, needs_look: true }],
        partners: [{ id: -4, key: 'smp-roof', label: 'Sample Roofing Co.', kind: 'partner', status: 'approved', title: 'Sample Roofing Co.', text: 'Roofing in Central Florida. When a roof claim needs a second look, they send homeowners here.', url: '#' }] };
    };
    SMP.clients = function (j) {
      if ((j.clients || []).length) return null;
      return { pro: proOf(j), locked: j.locked, storms: j.storms, storms_error: j.storms_error, can_import: 0, due: 2,
        clients: [{ id: 'smp1', name: 'Tom and Rita Vance', town: 'Orlando', last_checkin_at: iso(24 * 120), due: 1 }, { id: 'smp2', name: 'Marcus Bell', town: 'Sanford', due: 1 }, { id: 'smp3', name: 'Angela Brooks', town: 'Winter Park', last_checkin_at: iso(24 * 30) }] };
    };
    SMP.follow = function (j) {
      if ((j.items || []).length) return null;
      return { pro: proOf(j), locked: j.locked, due: 1, note: j.note || '',
        items: [{ key: 'smp-f1', name: 'James Carter', step: 'Second note', due: 1, source: 'Your website', phone: '4075550188', text: 'Hi James, checking in on the leak under your sink. Did your insurance company get back to you?' },
          { key: 'smp-f2', name: 'Maria Lopez', step: 'First note', due: 0, source: 'Marketing code', phone: '4075550141', text: 'Hi Maria, thanks for reaching out about your roof. I can come take a look this week. What day works?' }] };
    };

    // ---------- actions
    window.__ctSoonInput = function (e) { var f = e.target.getAttribute && e.target.getAttribute('data-sx-f'); if (f === 'pgtext') S.pg.text = e.target.value; if (f === 'pgnote') S.pg.note = e.target.value; };
    function post(url, body, tab) { S.busy = true; S.msg = ''; return window.__ct.api('POST', url, body || {}).then(function (j) { S.busy = false; if (!j || !j.ok) S.msg = (j && j.error) || 'That did not work'; return j; }).then(function (j) { return reload(tab, j); }); }
    var ctxo = null;
    function reload(tab, j) { return ctxo.load(tab, true).then(function () { ctxo.paint(); return j; }); }
    window.__ctSoonAct = function (k, t, S2, c) {
      ctxo = c; var d = t.dataset || {}, id = d.id;
      switch (k) {
        case 'pg-town': S.busy = false; { var town = d.town || F.town; F.town = ''; post('/api/app/soon/pages/town', { town: town }, 'pages'); } return true;
        case 'pg-write': S.msg = 'Writing. This takes about 20 seconds.'; c.paint(); S.busy = true; window.__ct.api('POST', '/api/app/soon/pages/write', { kind: d.kind, key: d.key }).then(function (j) { S.busy = false; S.msg = j && j.ok ? '' : ((j && j.error) || 'The writer did not answer'); if (j && j.ok && j.page) S.pg.open = j.page.id; reload('pages'); }); return true;
        case 'pg-open': S.pg.open = S.pg.open === +id ? null : +id; S.pg.mode = ''; c.paint(); return true;
        case 'pg-edit': S.pg.mode = 'edit'; S.pg.text = (pagesById[id] || {}).text || ''; c.paint(); return true;
        case 'pg-sendmode': S.pg.mode = 'send'; S.pg.note = ''; c.paint(); return true;
        case 'pg-save': post('/api/app/soon/pages/' + id, { action: 'edit', text: S.pg.text }, 'pages').then(function (j) { if (j && j.ok) S.pg.mode = ''; c.paint(); }); return true;
        case 'pg-send': S.msg = 'Rewriting. About 20 seconds.'; c.paint(); post('/api/app/soon/pages/' + id, { action: 'send_back', note: S.pg.note }, 'pages').then(function (j) { if (j && j.ok) S.pg.mode = ''; c.paint(); }); return true;
        case 'pg-approve': post('/api/app/soon/pages/' + id, { action: 'approve' }, 'pages'); return true;
        case 'pg-down': post('/api/app/soon/pages/' + id, { action: 'take_down' }, 'pages'); return true;
        case 'pg-partner': { var b = { name: F.pname, trade: F.ptrade }; post('/api/app/soon/pages/partner', b, 'pages').then(function (j) { if (j && j.ok) { F.pname = ''; F.ptrade = ''; S.pg.open = j.page.id; c.paint(); } }); } return true;
        case 'yt-connect': post('/api/app/soon/youtube', { url: F.yturl }, 'videos').then(function (j) { if (j && j.ok) F.yturl = ''; c.paint(); }); return true;
        case 'yt-toggle': post('/api/app/soon/youtube', { off: d.off === '1' }, 'videos'); return true;
        case 'cl-add': post('/api/app/soon/clients', { name: F.cname, phone: F.cphone, town: F.ctown }, 'clients').then(function (j) { if (j && j.ok) { F.cname = ''; F.cphone = ''; F.ctown = ''; c.paint(); } }); return true;
        case 'cl-import': post('/api/app/soon/clients/import', {}, 'clients'); return true;
        case 'ck-load': window.__ct.api('GET', '/api/app/soon/checkin.json?due=' + d.due + '&storm=' + encodeURIComponent(F.storm || '')).then(function (j) { S.ck = j && j.ok ? j : null; c.paint(); }); return true;
        case 'ck-sent': window.__ct.api('POST', '/api/app/soon/clients/' + id + '/checked', { storm: F.storm }).then(function () { if (S.ck) S.ck.items = S.ck.items.filter(function (x) { return String(x.id) !== String(id); }); reload('clients'); }); return true;
        case 'fu-open': S.fu.open = S.fu.open === d.key ? null : d.key; c.paint(); return true;
        case 'fu-act': post('/api/app/soon/followups/' + d.key + '/' + d.act, {}, 'follow').then(function () { S.fu.open = null; c.paint(); }); return true;
      }
      return false;
    };
  }
  start();
})();
