/* North Star 27: "Live" / "My people" in the Back office (free/app), Pro. Real mode only (signed in).
   Live = strangers. My people = homeowners he has engaged: inspection scheduled, asked to join (or joined), claim binder issued (with an appointment), or sent something.
   Needs the patched ct-whos.js (draws both lists) and ct-livenow.js (leaves My people out of Live now). Reads only existing routes:
   whos-looking.json, claim-binders.json, live-now/<sid>.json, claim-binders/<id>.json. Pop-ups: Live activity is light, a message from
   someone on My people is dark with a gold edge; tapping it opens her conversation on My people. Sends nothing unless he taps Send. */
(function () {
  'use strict';
  function real() { try { return !!(window.__ct && window.__ct.api) && !/[?&]demo=/.test(location.search) && window.top === window.self; } catch (e) { return false; } }
  function api(m, u, b) { return window.__ct.api(m, u, b); }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var POLL = window.__ctMinePoll || 8000, SHOW = window.__ctMineShow || 7000;
  var mode = 'live', D = null, clients = {} /* binder-story */, claims = [], busy = false, primed = false;
  var seen = {}, claimSeen = {}, threads = {}, draft = {}, note = {};
  var queue = [], showing = null, hideT = null;

  // ---- who is hers
  var DID = /^(You sent her|You offered to talk|You joined the chat|You wrote|New business inspection scheduled)/;
  function engaged(p) { return !!(p && (p.claimOnly || p.claim || p.signed || p.inspection || p.offered || p.joined || (p.trail || []).some(function (t) { return DID.test(t.s); }))); }
  function everyone() { return (D && D.pro && D.people) || []; }
  function mine() { return all().filter(function (p) { return !!(p.claim && clients[p.claim]) === (mode === 'clients'); }); }
  function count(m) { return all().filter(function (p) { return !!(p.claim && clients[p.claim]) === (m === 'clients'); }).length; }
  function all() {
    var out = everyone().filter(engaged), have = {};
    out.forEach(function (p) { if (p.claim) have[p.claim] = 1; });
    claims.forEach(function (c) { if (!have[c.id]) out.push({ key: c.id, claim: c.id, claimOnly: true, name: c.name, topic: c.title, live: false, heat: 0, tag: '', trail: [], mins: Math.max(0, Math.round((Date.now() - Date.parse(c.last_at)) / 60e3)) }); });
    return out;
  }
  function strangers() { return everyone().filter(function (p) { return !engaged(p); }); }
  function mineSid(sid) { return everyone().some(function (p) { return p.sid === sid && engaged(p); }); }
  function next(p) {
    if (p.claim || p.signed) return 'Claim binder issued';
    if (p.inspection) return 'Inspection ' + p.inspection;
    if (p.joined) return "You're in her chat";
    if (p.offered) return 'Asked to join';
    return 'You sent something';
  }
  function who(p) { return p.name || ('Someone' + (p.town ? ' in ' + p.town : '')); }

  // ---- her conversation
  function loadThread(p) {
    var url = p.claim ? '/api/app/claim-binders/' + p.claim + '.json' : '/api/app/live-now/' + p.sid + '.json';
    api('GET', url).then(function (j) {
      if (!j || !j.ok) return;
      var rows = (j.timeline || []).map(function (m) {
        if (p.claim) return { who: m.who === 'homeowner' ? who(p) : m.who === 'adjuster' ? 'You' : m.who === 'system' ? '' : 'Assistant', t: m.kind === 'photo' ? '[a photo or letter]' : m.text, a: window.CTBecame ? window.CTBecame.attr(m) : '' };
        return { who: '', t: m.s + (m.d ? ': ' + m.d : '') };
      });
      var next_ = { claim: p.claim || null, sid: p.sid || null, rows: rows, row: j.row || null }, was = JSON.stringify(threads[p.key] || null);
      threads[p.key] = next_;
      if (JSON.stringify(next_) !== was) repaint();
    }).catch(function () {});
  }
  function thread(p) {
    var t = threads[p.key];
    if (!t || t.claim !== (p.claim || null)) { loadThread(p); return '<div class="mpth"><div>Loading…</div></div>'; }
    var h = '<div class="mpth">' + (t.rows.length ? t.rows.slice(-30).map(function (m) { return '<div' + (m.a || '') + '>' + (m.who ? '<b>' + esc(m.who) + ':</b> ' : '') + esc(m.t) + '</div>'; }).join('') : '<div>Nothing said yet.</div>') + '</div>';
    var r = t.row;
    if (p.claim || (r && r.joined && p.live)) h += '<div class="mpsay"><input type="text" data-mpin="' + p.key + '" maxlength="600" placeholder="Type to her…" aria-label="Type to her" value="' + esc(draft[p.key] || '') + '"><button type="button" data-mpsend="' + p.key + '">Send</button></div>';
    else if (r && p.live && (r.asked || r.answer === 'yes')) h += '<div class="mpsay"><button type="button" data-mpjoin="' + p.key + '">Join now</button></div>';
    if (note[p.key]) h += '<div class="mpnote">' + esc(note[p.key]) + '</div>';
    return h;
  }
  function post(p, url, body, ok) {
    return api('POST', url, body).then(function (j) { note[p.key] = j && j.ok ? '' : 'Not sent. Try again.'; if (j && j.ok && ok) ok(); loadThread(p); repaint(); })
      .catch(function () { note[p.key] = 'Not sent. Try again.'; repaint(); });
  }

  // ---- the tabs
  var css = document.createElement('style');
  css.textContent = '.mpt{display:flex;gap:4px;background:#111827;border-radius:12px;padding:3px;margin:0 0 10px}.mpt button{flex:1;min-height:40px;border:0;border-radius:9px;background:none;color:#C3C9D4;font:700 14px Inter,system-ui;cursor:pointer}.mpt button.on{background:#F5A524;color:#111}.mpt button{min-width:0;padding:0 2px;font-size:13px}' +
    '.mp-mine #lnow{display:none}.mpth{max-height:230px;overflow:auto;border:1px solid var(--ln);border-radius:10px;padding:6px 8px;margin:8px 0 0;font-size:13px}.mpth div{margin:3px 0;overflow-wrap:anywhere}' +
    '.mpsay{display:flex;gap:6px;margin-top:6px}.mpsay input{flex:1;min-width:0;min-height:40px;box-sizing:border-box;border:1px solid var(--ln);border-radius:9px;padding:8px;font:16px Inter,system-ui;background:var(--cd);color:inherit}.mpsay button{min-height:40px;min-width:64px;border:0;border-radius:9px;background:#F5A524;color:#111;font:800 13px Inter,system-ui;cursor:pointer}.mpnote{font-size:13px;color:#E58A00;margin-top:4px}' +
    '.mppop{position:fixed;left:10px;right:10px;top:calc(10px + env(safe-area-inset-top,0px));max-width:520px;margin:0 auto;z-index:9500;display:block;text-align:left;box-sizing:border-box;min-height:56px;padding:10px 14px;border-radius:18px;border:1.5px solid #D7DAE0;background:#F7F7F9;color:#111;box-shadow:0 12px 30px rgba(0,0,0,.4);font:14px/1.35 Inter,system-ui;cursor:pointer}' +
    '.mppop b,.mppop span{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.mppop span{font-size:13px;color:#4B5563}.mppop.dk{background:#111827;color:#fff;border:2px solid #F5A524}.mppop.dk b{color:#F5A524}.mppop.dk span{color:#E5E7EB}';
  document.head.appendChild(css);
  function bar() {
    var ln = document.getElementById('lnow'), b = document.getElementById('mpbar');
    /* Ezekiel Dec 9: Live / My people / My clients live on the Messages tab, not on Home */
    if (b) { b.remove(); } ln && ln.parentNode && ln.parentNode.classList.remove('mp-mine');
    return;
    if (!ln || !D || !D.pro) return;
    if (!b) {
      b = document.createElement('div'); b.id = 'mpbar'; b.className = 'mpt'; b.setAttribute('role', 'tablist');
      b.innerHTML = '<button type="button" role="tab" data-mp="live"></button><button type="button" role="tab" data-mp="mine"></button><button type="button" role="tab" data-mp="clients"></button>';
      ln.parentNode.insertBefore(b, ln);
    }
    var n = { live: strangers().filter(function (p) { return p.live; }).length, mine: count('mine'), clients: count('clients') };
    [].forEach.call(b.children, function (c) { var m = c.getAttribute('data-mp'), label = (m === 'live' ? 'Live ' : m === 'mine' ? 'My people ' : 'My clients ') + n[m]; c.classList.toggle('on', m === mode); c.setAttribute('aria-selected', m === mode); if (c.textContent !== label) c.textContent = label; });
    ln.parentNode.classList.toggle('mp-mine', mode !== 'live');
  }
  function repaint() { bar(); window.dispatchEvent(new CustomEvent('ct-mine')); }
  function setMode(m) { mode = m; repaint(); }

  // ---- pop-ups
  function pop(x) {
    if (x.dark) queue = [x].concat(queue.filter(function (q) { return q.key !== x.key; })); else queue.push(x);
    queue = queue.slice(0, 4);
    if (showing && x.dark && !showing.dark) drop();
    show();
  }
  function drop() { clearTimeout(hideT); var el = document.getElementById('mppop'); if (el) el.remove(); showing = null; }
  function show() {
    if (showing || !queue.length) return;
    showing = queue.shift();
    var el = document.createElement('button'); el.type = 'button'; el.id = 'mppop'; el.className = 'mppop' + (showing.dark ? ' dk' : ''); el.setAttribute('aria-live', 'polite');
    el.innerHTML = '<b>' + esc(showing.title) + '</b><span>' + esc(showing.body) + '</span>';
    document.body.appendChild(el);
    hideT = setTimeout(function () { drop(); show(); }, SHOW);
  }
  function go(x) {
    mode = !x.dark ? 'live' : all().some(function (p) { return p.key === x.key && p.claim && clients[p.claim]; }) ? 'clients' : 'mine';
    if (!document.getElementById('lnow')) { try { window.__ct.go('home'); } catch (e) {} }
    var tries = 0;
    (function land() {
      if (!document.getElementById('wlook')) { if (++tries < 30) setTimeout(land, 200); return; }
      bar(); delete threads[x.key];
      window.dispatchEvent(new CustomEvent('ct-mine', { detail: { open: x.key } }));
      var r = document.querySelector('#wlook [data-wl="' + x.key + '"]'); if (r) r.scrollIntoView({ block: 'start', behavior: 'smooth' });
    })();
  }
  var HERS = /^(She wrote|Sent a photo)/;
  function notice() {
    var ownClaim = {};
    everyone().forEach(function (p) {
      if (p.claim) ownClaim[p.claim] = p.key;
      var msgs = (p.trail || []).filter(function (t) { return HERS.test(t.s); }), last = msgs.length ? msgs[msgs.length - 1] : null;
      var was = seen[p.key], now = { at: last ? last.at : '', heat: p.heat, live: p.live };
      seen[p.key] = now;
      if (!primed) return;
      if (engaged(p)) {
        if (last && last.at > (was ? was.at : '')) pop({ dark: true, key: p.key, title: who(p) + ' wrote you', body: last.d || 'Sent a photo' });
      } else if (p.live && (!was || !was.live || p.heat > was.heat)) {
        pop({ dark: false, key: p.key, title: who(p) + (p.heat >= 3 ? ' is hot' : ' is looking'), body: p.topic || 'At your front desk' });
      }
    });
    claims.forEach(function (c) {
      var was = claimSeen[c.id] || 0; claimSeen[c.id] = c.unseen || 0;
      if (primed && c.unseen > was) pop({ dark: true, key: ownClaim[c.id] || c.id, title: c.name + ' wrote you', body: 'In her claim binder' });
    });
    primed = true;
  }
  function load() {
    if (!real() || busy) return; busy = true;
    Promise.all([api('GET', '/api/app/whos-looking.json'), api('GET', '/api/app/claim-binders.json').catch(function () { return null; }), api('GET', '/api/app/binder-story/clients.json').catch(function () { return null; })]).then(function (a) {
      busy = false; var w = a[0], c = a[1];
      if (a[2] && a[2].ok) { clients = {}; a[2].ids.forEach(function (i) { clients[i] = 1; }); }
      if (!w || !w.ok || !w.pro) return;
      D = w; if (c && c.ok) claims = c.claims || [];
      notice(); repaint();
      var open = window.__ctMineOpen && window.__ctMineOpen();
      if (open && mode !== 'live' && document.getElementById('wlook')) mine().forEach(function (p) { if (p.key === open) loadThread(p); });
    }).catch(function () { busy = false; });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('#mpbar [data-mp],#mppop,#wlook [data-mpsend],#wlook [data-mpjoin]'); if (!t) return;
    e.preventDefault();
    if (t.id === 'mppop') { var x = showing; drop(); if (x) go(x); return; }
    if (t.hasAttribute('data-mp')) return setMode(t.getAttribute('data-mp'));
    var k = t.getAttribute('data-mpsend') || t.getAttribute('data-mpjoin'), p = mine().filter(function (q) { return q.key === k; })[0]; if (!p) return;
    t.blur();
    if (t.hasAttribute('data-mpjoin')) return post(p, '/api/app/live-now/' + p.sid + '/join', {});
    var text = String(draft[k] || '').trim(); if (!text) return;
    post(p, p.claim ? '/api/app/claim-binders/' + p.claim + '/say' : '/api/app/live-now/' + p.sid + '/say', { t: text }, function () { delete draft[k]; });
  }, true);
  document.addEventListener('input', function (e) { var k = e.target && e.target.getAttribute && e.target.getAttribute('data-mpin'); if (k) draft[k] = e.target.value; }, true);
  window.CTMine = { mode: function () { return mode === 'live' ? 'live' : 'mine'; }, title: function () { return mode === 'clients' ? 'My clients' : 'My people'; }, ready: function () { return !!(D && D.pro); }, engaged: engaged, mine: mine, mineSid: mineSid, next: next, thread: thread };
  setInterval(function () { if (real()) bar(); }, 500);
  setInterval(function () { if (!document.hidden) load(); }, POLL);
  setTimeout(load, 300);
})();
