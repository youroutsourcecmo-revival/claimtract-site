/* note 20261124-2030 (Ezekiel): Pro team logins in the Back office. ClaimTract Pro and Founders Lab: "Your crew" card on Home.
   Owner: every login side by side (his own QR code and short link, scans, leads), invite links, a lead list filtered by person,
   neighborhood and video, reassign, and remove (open leads come back to him). Team member: "Your leads" with his own QR code and inbox.
   Invite links (?join=<code>) are joined here after he signs in with Google. Server: ct-pages lib/seats.js (/api/app/team...). */
(function(){
  var TEAM = { pro: 1, founder: 1, plus: 1 }, T = null, busy = false, F = {}, joined = false, tries = 0;
  function st(){ try { return window.__ct && window.__ct.state ? window.__ct.state() : null; } catch (e) { return null; } }
  function api(m, u, b){ var h = { 'Accept': 'application/json' }; if (m !== 'GET') { h['X-CT-App'] = '1'; h['Content-Type'] = 'application/json'; }
    return fetch(u, { method: m, credentials: 'same-origin', headers: h, body: b ? JSON.stringify(b) : undefined }).then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ j = j || {}; j.__s = r.status; if (!r.ok) j.ok = false; return j; }); }).catch(function(){ return { ok: false, error: 'No connection. Try again.' }; }); }
  function hx(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function say(t){ try { var x = document.createElement('div'); x.className = 'crt'; x.textContent = t; document.body.appendChild(x); setTimeout(function(){ x.remove(); }, 3200); } catch (e) {} }
  var css = document.createElement('style');
  css.textContent = '#crw{position:fixed;inset:0;z-index:300;background:var(--bg,#0F1115);color:var(--tx,inherit);overflow:auto;padding:14px 16px calc(90px + env(safe-area-inset-bottom,0px));font:14px/1.45 Inter,system-ui,sans-serif}' +
    '#crw h2{font:800 19px Inter,system-ui,sans-serif;margin:0}#crw .hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:4px}#crw .x{width:40px;height:40px;border-radius:10px;border:1px solid var(--ln,#2A2D33);background:transparent;color:inherit;font-size:18px;cursor:pointer}' +
    '#crw .s{color:var(--mu,#A9AEB7);font-size:13px;margin:0 0 12px}#crw .lb{font:800 11px Inter;letter-spacing:.08em;color:var(--go,#F5A524);margin:16px 0 6px;text-transform:uppercase}' +
    '#crw .lg{display:grid;grid-template-columns:1fr;gap:8px}#crw .c{border:1px solid var(--ln,#2A2D33);background:var(--cd,#16181D);border-radius:14px;padding:10px 12px}' +
    '#crw .c b{font-size:15px}#crw .c small{display:block;color:var(--mu,#A9AEB7);font-size:13px}#crw .r{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}' +
    '#crw button.b{min-height:32px;max-height:40px;padding:0 12px;border-radius:10px;border:1px solid var(--ln,#2A2D33);background:transparent;color:inherit;font:700 13px Inter;cursor:pointer}#crw button.g{background:#F5A524;color:#111;border:0}' +
    '#crw .q{margin-top:8px;display:flex;gap:10px;align-items:center}#crw .q img{width:120px;height:120px;background:#fff;border-radius:8px}#crw .q a{color:var(--go,#F5A524);font-size:13px;word-break:break-all}' +
    '#crw input,#crw select{min-height:36px;border-radius:10px;border:1px solid var(--ln,#2A2D33);background:transparent;color:inherit;font:14px Inter;padding:0 10px;width:100%;box-sizing:border-box}#crw select option{color:#111}' +
    '#crw .f{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px}#crw .ld{display:flex;gap:8px;align-items:flex-start}#crw .ld>div{flex:1;min-width:0}#crw .crg{display:inline-block;font:800 10px Inter;letter-spacing:.04em;padding:2px 6px;border-radius:6px;background:rgba(245,165,36,.15);color:var(--go,#F5A524);margin-right:4px}' +
    '#crw .ld select{width:auto;max-width:130px;min-height:32px;font-size:13px}#crw .iv{display:grid;gap:6px}.crt{position:fixed;left:16px;right:16px;bottom:80px;z-index:400;background:#111;color:#fff;border-radius:12px;padding:10px 12px;font:600 14px Inter;text-align:center}' +
    '#crewc{cursor:pointer}';
  document.head.appendChild(css);

  /* Ezekiel Dec 9: an empty crew shows SAMPLE leads and a SAMPLE crew login, tagged. Reassigning, removing or copying a sample is a toast; nothing is saved. */
  function sg(x){ return x && x.sample && window.ctSample ? window.ctSample.tag : ''; }
  function norm(j){
    if (!j.login && !j.logins) j.logins = [];
    j.leads = j.leads || []; j.filters = j.filters || {}; ['people', 'areas', 'videos'].forEach(function(k){ j.filters[k] = j.filters[k] || []; });
    j.limit = j.limit || 9; j.scans = j.scans || 0;
    if (!j.login && !j.leads.length && window.ctSample && window.ctSample.on(true)) {
      j._smp = 1;
      j.logins = j.logins.concat([{ id: 'smp-l1', sample: 1, name: 'Jordan Reyes', role: 'member', state: 'active', area: 'Kissimmee', scans: 14, leads: 3, open: 2 }]);
      j.leads = [
        { id: 's1', sample: 1, kind: 'inquiry', name: 'Maria Lopez', area: 'Kissimmee', video: 'Roof after a storm', what: 'Shingles came off and the back bedroom ceiling has a brown ring.', login: 'Jordan Reyes', login_id: 'smp-l1' },
        { id: 's2', sample: 1, kind: 'ask', name: 'James Carter', area: 'Orlando', video: 'Water under the sink', what: 'They called the leak wear and tear. Is that right?', login: 'Jordan Reyes', login_id: 'smp-l1' },
        { id: 's3', sample: 1, kind: 'jogger', name: 'Angela Brooks', area: 'Winter Park', video: 'Paint that bubbled', what: 'Paint bubbling by the window, spots that came back after bleach.', login: 'You', login_id: 0 }
      ];
    }
    return j;
  }
  function leadRow(x, people){ return '<div class="c ld"' + (x.sample ? ' data-smprow' : '') + '><div><b>' + sg(x) + hx(x.name || 'A homeowner') + '</b><small><span class="crg">' + hx(x.kind === 'inquiry' ? 'REQUEST' : x.kind === 'ask' ? 'QUESTION' : 'JOGGER') + '</span>' + hx([x.area, x.video].filter(Boolean).join(' · ')) + (x.what ? ' · ' + hx(String(x.what).slice(0, 60)) : '') + '</small>' +
    '<small>' + (people ? 'With ' + hx(x.login) + (x.returned ? ' (came back to you)' : x.reassigned ? ' (reassigned)' : '') : 'Follow-up in your name') + '</small></div>' +
    (people ? '<select data-as="' + x.kind + '|' + x.id + '" aria-label="Reassign">' + people.map(function(p){ return '<option value="' + p.id + '"' + (p.id === x.login_id ? ' selected' : '') + '>' + hx(p.name) + '</option>'; }).join('') + '</select>' : '') + '</div>'; }
  function draw(){
    var o = document.getElementById('crw'); if (!o || !T) return;
    if (T.login && !T.logins) { // team member
      o.innerHTML = '<div class="hd"><h2>Leads assigned to you</h2><button class="x" data-x aria-label="Close">&times;</button></div><p class="s">Every scan of your code and every homeowner who comes through it lands here and on your phone.</p>' +
        '<div class="c"><b>' + hx(T.login.name) + '</b><small>' + T.scans + ' scan' + (T.scans === 1 ? '' : 's') + ' · ' + T.leads.length + ' lead' + (T.leads.length === 1 ? '' : 's') + '</small><div class="q"><img alt="Your QR code" src="/api/app/share/qr.svg"><a href="' + hx(T.login.short_url) + '" target="_blank" rel="noopener">' + hx(T.login.short_url.replace('https://', '')) + '</a></div></div>' +
        '<p class="lb">Your inbox</p><div class="lg">' + (T.leads.length ? T.leads.map(function(x){ return leadRow(x, null); }).join('') : '<p class="s">Nothing yet. Hand out your QR code.</p>') + '</div>';
      return;
    }
    var act = T.logins.filter(function(l){ return l.state !== 'removed' && !l.sample; }), people = T.filters.people, left = T.limit - act.length;
    if (T._smp && !people.length) people = [{ id: 0, name: 'You' }, { id: 'smp-l1', name: 'Jordan Reyes' }];
    o.innerHTML = '<div class="hd"><h2>Your crew</h2><button class="x" data-x aria-label="Close">&times;</button></div><p class="s">Add crew for $49 a month per seat, up to 9. Each seat gets its own login and QR code. Every lead and page stays yours.</p>' +
      '<div class="lg">' + T.logins.slice().sort(function(a, b){ return (a.state === 'removed') - (b.state === 'removed'); }).map(function(l){ return '<div class="c"' + (l.sample ? ' data-smprow' : '') + '><b>' + sg(l) + hx(l.name) + '</b><small>' + (l.role === 'owner' ? 'Owner' : l.state === 'invited' ? 'Invited, not signed in yet' : l.state === 'removed' ? 'Removed' : 'Team member') + (l.area ? ' · ' + hx(l.area) : '') + '</small>' +
        (l.state === 'removed' ? '' : '<small>' + l.scans + ' scan' + (l.scans === 1 ? '' : 's') + ' · ' + l.leads + ' lead' + (l.leads === 1 ? '' : 's') + (l.open ? ' · ' + l.open + ' open' : '') + '</small><div class="r"><button class="b" data-qr="' + l.id + '">QR code</button>' +
        (l.join_url ? '<button class="b" data-cp="' + hx(l.join_url) + '">Copy invite link</button>' : '') + (l.role === 'member' ? '<button class="b" data-rm="' + l.id + '" data-nm="' + hx(l.name) + '">Remove</button>' : '') + '</div><div class="q" data-qv="' + l.id + '" hidden></div>') + '</div>'; }).join('') + '</div>' +
      (left > 0 ? '<p class="lb">Add a seat, $49 a month (' + left + ' left)</p><div class="c iv"><input id="crn" placeholder="Name" maxlength="80"><input id="cre" type="email" placeholder="The Google email they sign in with" maxlength="160"><input id="cra" placeholder="Neighborhood (optional)" maxlength="60"><button class="b g" id="cri">Make the invite link</button></div>'
        : '<p class="s" style="margin-top:12px">All ' + T.limit + ' seats are in use. Need 10 or more? That\'s a firm. Contact Ezekiel.</p>') +
      '<p class="lb">Every lead</p><div class="f"><select data-f="login"><option value="">Everyone</option>' + people.map(function(p){ return '<option value="' + p.id + '"' + (String(F.login) === String(p.id) ? ' selected' : '') + '>' + hx(p.name) + '</option>'; }).join('') + '</select>' +
      '<select data-f="area"><option value="">Any area</option>' + T.filters.areas.map(function(a){ return '<option' + (F.area === a ? ' selected' : '') + '>' + hx(a) + '</option>'; }).join('') + '</select>' +
      '<select data-f="video"><option value="">Any video</option>' + T.filters.videos.map(function(a){ return '<option' + (F.video === a ? ' selected' : '') + '>' + hx(a) + '</option>'; }).join('') + '</select></div>' +
      '<div class="lg" style="margin-top:8px">' + (T.leads.length ? T.leads.map(function(x){ return leadRow(x, people); }).join('') : '<p class="s">No leads here yet.</p>') + '</div>';
  }
  function load(cb){ var q = Object.keys(F).filter(function(k){ return F[k]; }).map(function(k){ return k + '=' + encodeURIComponent(F[k]); }).join('&');
    api('GET', '/api/app/team' + (q ? '?' + q : '')).then(function(j){ if (j.ok) { T = norm(j); draw(); card(); } else if (document.getElementById('crw')) say(j.error || 'Try again.'); if (cb) cb(j); }); }
  function open(){ if (document.getElementById('crw')) return; var o = document.createElement('div'); o.id = 'crw'; o.setAttribute('role', 'dialog'); document.body.appendChild(o); o.innerHTML = '<p class="s">Loading your crew...</p>'; load();
    o.addEventListener('click', function(e){ var t = e.target;
      if (t.closest('[data-x]')) { o.remove(); return; }
      if (t.dataset.qr) { var v = o.querySelector('[data-qv="' + t.dataset.qr + '"]'), l = T.logins.filter(function(x){ return String(x.id) === t.dataset.qr; })[0]; if (v.hidden) v.innerHTML = '<img alt="QR code for ' + hx(l.name) + '" src="/api/app/team/qr/' + l.id + '.svg"><a href="' + hx(l.short_url) + '" target="_blank" rel="noopener">' + hx(l.short_url.replace('https://', '')) + '</a>'; v.hidden = !v.hidden; return; }
      if (t.dataset.cp) { try { navigator.clipboard.writeText(t.dataset.cp).then(function(){ say('Invite link copied. Send it over.'); }); } catch (x) { prompt('Copy this invite link', t.dataset.cp); } return; }
      if (t.dataset.rm) { if (!confirm('Remove ' + t.dataset.nm + '? Their open leads come back to you.')) return; api('POST', '/api/app/team/logins/' + t.dataset.rm + '/remove', {}).then(function(j){ if (!j.ok) { say(j.error || 'Not removed.'); return; } say(t.dataset.nm + ' removed. ' + j.returned + ' open lead' + (j.returned === 1 ? '' : 's') + ' came back to you.'); load(); }); return; }
      if (t.id === 'cri') { var n = o.querySelector('#crn').value.trim(), em = o.querySelector('#cre').value.trim(), ar = o.querySelector('#cra').value.trim(); t.disabled = true;
        api('POST', '/api/app/team/invite', { name: n, email: em, area: ar }).then(function(j){ t.disabled = false; if (!j.ok) { say(j.error || 'Not added.'); return; } say('Invite link ready. Tap Copy invite link and send it over.'); load(); }); }
    });
    o.addEventListener('change', function(e){ var t = e.target;
      if (t.dataset.f) { F[t.dataset.f] = t.value; load(); return; }
      if (t.dataset.as) { var k = t.dataset.as.split('|'); api('POST', '/api/app/team/leads/' + k[0] + '/' + k[1] + '/assign', { login_id: +t.value }).then(function(j){ if (!j.ok) { say(j.error || 'Not moved.'); return; } say('Now with ' + j.login + '.'); load(); }); }
    });
  }
  window.__ctCrew = { open: open, reload: load };
  function card(){
    var s = st(); if (!s || !s.R || !s.ME || !T) return;
    var pg = document.querySelector('[data-act="pages"]'); if (!pg) return;
    var c = document.getElementById('crewc'), mem = !!(T.login && !T.logins);
    var txt = mem ? T.leads.length + ' lead' + (T.leads.length === 1 ? '' : 's') + ' · ' + T.scans + ' scan' + (T.scans === 1 ? '' : 's') + ' of your code'
      : T.logins.filter(function(l){ return l.state !== 'removed' && !l.sample; }).length + ' of ' + T.limit + ' logins in use · ' + (T._smp ? '3 sample leads' : T.leads.length + ' lead' + (T.leads.length === 1 ? '' : 's'));
    var html = '<div><b>' + (mem ? 'Your leads' : 'Your crew') + '</b><small>' + txt + '</small></div>';
    if (!c) { c = document.createElement('div'); c.id = 'crewc'; c.className = pg.className; c.setAttribute('style', pg.getAttribute('style') || ''); c.setAttribute('role', 'button'); c.onclick = function(e){ e.stopPropagation(); open(); }; pg.insertAdjacentElement('afterend', c); }
    if (c.dataset.h !== html) { c.innerHTML = html; c.dataset.h = html; }
  }
  function tick(){
    var s = st(); if (!s || !s.R || !s.ME) return;
    var q = new URLSearchParams(location.search), jc = q.get('join');
    if (jc && !joined) { joined = true; api('POST', '/api/app/team/join', { code: jc }).then(function(j){ say(j.ok ? 'You are on the team. Opening your Back office...' : (j.error || 'That invite did not work.')); if (j.ok) setTimeout(function(){ location.replace('/free/app/'); }, 1400); }); return; }
    if (!TEAM[s.plan]) return;
    if (!T && !busy) { if (++tries > 5) return; busy = true; load(function(){ busy = false; }); return; }
    card();
  }
  setInterval(tick, 1200); tick();
})();
