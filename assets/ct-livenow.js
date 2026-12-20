/* 0157 Build 1: "Live now" at the top of Today in the adjuster's Back office (free/app). Real mode only (signed in).
   Reads GET /api/app/live-now.json every 8 seconds while Today is on screen. Pro: tap a homeowner for her timeline in plain English,
   the temperature bar, Offer to talk, Join now, and your own lines in her chat (POST /api/app/live-now/<sid>/offer|join|say).
   Freemium: sees that someone is in the widget and how warm, and every lead that converted. Sends nothing to anyone. */
(function () {
  'use strict';
  function real() { try { return !!(window.__ct && window.__ct.api) && !/[?&]demo=/.test(location.search) && window.top === window.self; } catch (e) { return false; } }
  function api(m, u, b) { return window.__ct.api(m, u, b); }
  function upgrade() { try { if (typeof window.__ctUpgrade === 'function') window.__ctUpgrade(); else window.__ct.go('plans'); } catch (e) {} }
  function tell(msg) { var n = sheet && sheet.querySelector('.lnft .lnnote'); if (n) n.textContent = msg; }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ago(m) { return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : Math.round(m / 60) + ' h ago'; }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  var css = document.createElement('style');
  css.textContent = '.lnw{margin:0 0 10px}.lnw .lnc{background:var(--cd);border:1px solid var(--ln);border-radius:16px;padding:10px 11px}' +
    '.lnw .lnh{display:flex;align-items:center;gap:8px;margin-bottom:6px}.lnw .lnh b{font-size:13px}.lnw .lnh .lnd{width:8px;height:8px;border-radius:50%;background:#E5484D;box-shadow:0 0 0 3px rgba(229,72,77,.18)}' +
    '.lnw .lnh .lnd.off{background:var(--mu);box-shadow:none}.lnw .lnh small{margin-left:auto;color:var(--mu);font-size:13px}' +
    '.lnw .lnr{display:grid;grid-template-columns:auto 1fr;grid-template-areas:"t x" "m x";align-items:center;column-gap:8px;row-gap:2px;padding:6px 0;border-top:1px solid var(--ln);cursor:pointer}.lnw .lnr:first-of-type{border-top:0}' +
    '.lnw .lnr .lnt{flex:none;font:800 13px/1 Inter,system-ui;letter-spacing:.02em;padding:3px 6px;border-radius:6px;color:#fff;background:#4C7DD8}' +
    '.lnw .lnt.h3{background:#E5484D}.lnw .lnt.h2{background:#E58A00}.lnw .lnr .lntx{flex:1;min-width:0}.lnw .lnr .lntx b{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-height:1.2;font-size:13px;white-space:normal;overflow:hidden;overflow-wrap:anywhere}' +
    '.lnw .lnr .lntx small{display:block;font-size:13px;line-height:1.25;color:var(--mu);white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere}.lnw .lnask{color:#E5484D;font-weight:700}' +
    '.lnw .lnr .lnt{grid-area:t;justify-self:center}.lnw .lnr .lntx{grid-area:x}.lnw .lnr time{grid-area:m;justify-self:center;font-size:13px;line-height:1.1;color:var(--mu)}.lnw .lne{font-size:13px;color:var(--mu);padding:2px 0 4px}' +
    '.lnw .lnp{margin-top:8px;font-size:13px;color:var(--mu);display:flex;gap:8px;align-items:center}.lnw .lnp button{margin-left:auto;white-space:nowrap;border:0;border-radius:9px;min-width:40px;min-height:40px;padding:0;background:none;color:inherit;font:400 18px/1 sans-serif;cursor:pointer}' +
    '.lnw .lnl{display:flex;align-items:center;gap:8px;padding:7px 0;border-top:1px solid var(--ln);font-size:13px}.lnw .lncf{font-size:13px;color:var(--mu);white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere}.lnw div.lncf{padding:0 0 6px}.lnw .lnh small,.lnw .lnr .lntx b,.lnw .lnr .lntx small,.lnw .lnr time,.lnw .lnl,.lnw .lne,.lnw .lncb,.lnw .lncb .lntx small,.lnw .lncb a,.lnw .lncb button,.lnw .lnp{font-size:13px}.lnw .lnp button{font-size:18px}.lnw .lnr .lnt{font-size:13px;letter-spacing:.02em;padding:3px 6px}.lnw .lnl a{margin-left:auto;color:inherit;font-weight:800;text-decoration:none;border:1px solid var(--ln);border-radius:9px;padding:5px 9px}' +
    '.lnsh{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center}' +
    '.lnsh .lnbx{background:var(--bg,#F6F5F1);color:inherit;width:100%;max-width:560px;max-height:88vh;border-radius:18px 18px 0 0;display:flex;flex-direction:column;overflow:hidden}' +
    '@media (min-width:700px){.lnsh{align-items:center}.lnsh .lnbx{border-radius:18px;max-height:80vh}}' +
    '.lnsh .lnhd{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid var(--ln)}.lnsh .lnhd b{font-size:14px;flex:1;min-width:0}.lnsh .lnhd button{border:0;background:none;font-size:20px;color:inherit;cursor:pointer}' +
    '.lnsh .lnmeta{padding:8px 14px 0;font-size:11px;color:var(--mu)}.lnsh .lnbar{display:flex;gap:4px;padding:8px 14px}.lnsh .lnbar i{flex:1;height:6px;border-radius:9px;background:var(--ln)}' +
    '.lnsh .lnbar i.on1{background:#4C7DD8}.lnsh .lnbar i.on2{background:#E58A00}.lnsh .lnbar i.on3{background:#E5484D}.lnsh .lnbl{display:flex;justify-content:space-between;padding:0 14px 4px;font-size:9.5px;color:var(--mu)}' +
    '.lnsh ol{list-style:none;margin:0;padding:8px 14px;overflow:auto;flex:1}.lnsh li{padding:6px 0;border-bottom:1px solid var(--ln);font-size:12px}.lnsh li small{display:block;color:var(--mu);font-size:10.5px;margin-top:2px}' +
    '.lnsh li q{display:block;margin-top:3px;font-style:italic}.lnsh .lnft{padding:10px 14px 14px;border-top:1px solid var(--ln);display:flex;flex-direction:column;gap:7px}' +
    '.lnsh .lngo{border:0;border-radius:12px;padding:11px;background:#111;color:#fff;font:800 13px Inter,system-ui;cursor:pointer}.lnsh .lngo.hot{background:#E5484D}.lnsh .lngo[disabled]{opacity:.45}' +
    '.lnsh .lnqk{display:flex;gap:6px;flex-wrap:wrap}.lnsh .lnqk button{border:1px solid var(--ln);background:var(--cd);color:inherit;border-radius:99px;padding:6px 10px;font:600 11px Inter,system-ui;cursor:pointer}' +
    '.lnsh .lnsay{display:flex;gap:6px}.lnsh .lnsay input{flex:1;min-width:0;border:1px solid var(--ln);border-radius:10px;padding:9px;font:14px Inter,system-ui;background:var(--cd);color:inherit}.lnsh .lnnote{font-size:10.5px;color:var(--mu)}';
  css.textContent += '.lnw .lncb{display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--ln);font-size:13px}.lnw .lncb .lntx b{color:#E5484D}' +
    '.lnw .lncb a,.lnw .lncb button{flex:none;border:1px solid var(--ln);background:var(--cd);color:inherit;border-radius:9px;padding:5px 9px;font:800 13px Inter,system-ui;text-decoration:none;cursor:pointer}.lnw .lncb a{background:#E5484D;border-color:#E5484D;color:#fff}' +
    '.lnw .lncb .lntx{flex:1;min-width:0}.lnw .lncb .lntx b,.lnw .lncb .lntx small{display:block}.lnw .lncb .lntx small{color:var(--mu);font-size:13px}' +
    '.hd .lnbadge{position:absolute;z-index:3;font-style:normal;min-width:16px;height:16px;padding:0 4px;border-radius:99px;background:#E5484D;color:#fff;font:800 9px/16px Inter,system-ui;text-align:center;box-shadow:0 0 0 2px var(--bg,#fff)}' +
    'img.lnalarm{filter:sepia(1) saturate(7) hue-rotate(-45deg) brightness(.95);animation:lnpulse 1.6s ease-in-out infinite}@keyframes lnpulse{50%{filter:sepia(1) saturate(7) hue-rotate(-45deg) brightness(1.25)}}';
  document.head.appendChild(css);

  var LN = null, timer = null, sheet = null;
  function cf(t) { var w = String(t || '').trim().split(/\s+/); return w.length > 4 ? w.slice(0, 4).join(' ') + '\u2026' : w.join(' '); } // Dec 2 0400: the card keeps to 6 words (density law); the full headline is in Chats and on tap
  function rowHtml(r, pro) {
    var head = pro ? (r.who ? esc(r.who) : r.topic ? esc(cap(r.topic)) : 'Someone at your front desk') : (r.lead ? esc(r.who || 'New lead') + ' left her number' : 'Someone walked up to your front desk');
    var bits = [];
    if (r.asked) bits.push('<span class="lnask">Asked for you</span>');
    if (pro && r.who && r.topic) bits.push(esc(cap(r.topic)));
    if (pro && r.town) bits.push(esc(r.town));
    if (pro && r.photos) bits.push(r.photos + ' photo' + (r.photos > 1 ? 's' : ''));
    if (pro && r.came_back) bits.push('came back');
    if (!pro && !bits.length) bits.push(r.heat >= 3 ? 'She tapped a box or wrote' : r.heat === 2 ? 'She opened your front desk' : 'She is reading');
    return '<div class="lnr" role="button" tabindex="0" data-lns="' + esc(r.sid) + '"><span class="lnt h' + r.heat + '">' + esc(r.tag || 'NEW') + '</span><div class="lntx"><b>' + head + '</b><small>' + bits.join(' · ') + '</small>' + (r.came_from ? '<small class="lncf" title="came from: ' + esc(r.came_from) + '">came from: ' + esc(cf(r.came_from)) + '</small>' : '') + '</div><time>' + ago(r.mins) + '</time></div>';
  }
  /* Ezekiel Dec 9: an empty account shows a SAMPLE homeowner at the front desk and a SAMPLE lead. Her timeline opens; nothing on a sample is sent. */
  function smpOn() { return !!(window.ctSample && window.ctSample.on(true)); }
  var SMP = {
    live: [{ sid: 'smp-live1', sample: 1, who: 'Linda Perez', topic: 'water through the kitchen ceiling', town: 'Winter Park', photos: 2, came_back: true, heat: 3, tag: 'HOT', mins: 2, came_from: 'Your main article' }],
    leads: [{ sid: 'smp-lead1', sample: 1, who: 'Maria Lopez', phone: '(407) 555-0141', mins: 40, came_from: 'Your marketing code' }],
    tl: [{ s: 'Opened your main article', mins: 9 }, { s: 'Read for 3 minutes', mins: 6 }, { s: 'Opened your front desk', mins: 4 }, { s: 'Wrote to your assistant', d: 'Water came through the kitchen ceiling last night. There is a brown ring now.', mins: 3 }, { s: 'Sent 2 photos', mins: 2 }]
  };
  function draw() {
    var el = document.getElementById('lnow'); if (!el || !LN) return;
    var pro = !!LN.pro, M = window.CTMine, hers = function (x) { return !!M && M.mineSid(x.sid); };
    var live = (LN.live || []).filter(function (x) { return !hers(x); }), leads = (LN.leads || []).filter(function (x) { return !hers(x); });
    var smp = !live.length && !leads.length && !(LN.callbacks || []).length && smpOn(), sg = window.ctSample ? window.ctSample.tag : '';
    if (smp) { live = SMP.live; leads = SMP.leads; }
    var h = '<div class="lnc"><div class="lnh"><span class="lnd' + (live.length ? '' : ' off') + '"></span><b>Live now</b><small>' + (live.length ? live.length + ' at your front desk now' : 'Last ' + (LN.window_minutes || 30) + ' min') + '</small></div>';
    h += live.length ? live.slice(0, 6).map(function (r) { var x = rowHtml(r, pro || smp); return r.sample ? x.replace('<b>', '<b>' + sg) : x; }).join('') : '<div class="lne">Waiting for someone to walk up to your front desk.</div>';
    if (leads.length) h += leads.slice(0, 3).map(function (l) { return '<div class="lnl"' + (l.sample ? ' data-smprow' : '') + '><b>' + (l.sample ? sg : '') + esc(l.who || 'New lead') + '</b><span style="color:var(--mu)">' + esc(l.phone) + ' · ' + ago(l.mins) + '</span><a href="tel:' + esc(String(l.phone).replace(/[^0-9+]/g, '')) + '">Call</a></div>' + (l.came_from ? '<div class="lncf" title="came from: ' + esc(l.came_from) + '">came from: ' + esc(cf(l.came_from)) + '</div>' : ''); }).join('');
    var cb = LN.callbacks || [];
    if (cb.length) h += cb.map(function (c) { return '<div class="lncb"><div class="lntx"><b>Call back' + (c.who ? ': ' + esc(c.who) : '') + '</b><small>' + esc(c.phone || 'She asked for you; her number comes when she leaves it') + ' · asked ' + ago(c.mins) + (c.reminded ? ' · reminded at 8 a.m.' : '') + '</small></div>' + (c.phone ? '<a href="tel:' + esc(String(c.phone).replace(/[^0-9+]/g, '')) + '">Call</a>' : '') + '<button data-lncb="' + esc(c.sid) + '">Called back</button></div>'; }).join('');
    if (smp && window.ctSample) h += '<div class="lne">' + sg + 'A sample homeowner so you can see how it works. ' + window.ctSample.what() + '</div>';
    
    el.innerHTML = h + '</div>';
  }
  function load() {
    if (!real()) return;
    api('GET', '/api/app/live-now.json').then(function (j) { if (j && j.ok) { LN = j; window.__ctLN = j; try { window.dispatchEvent(new Event('ct-ln')); } catch (x) {} draw(); alarm(); } }).catch(function () {});
  }
  // ---- her timeline (Pro)
  function openSheet(sid) {
    closeSheet(); var host = document.getElementById('app') || document.body;
    sheet = document.createElement('div'); sheet.className = 'lnsh'; sheet.dataset.sid = sid;
    sheet.innerHTML = '<div class="lnbx"><div class="lnhd"><b>Loading…</b><button data-lnx aria-label="Close">&times;</button></div></div>';
    host.appendChild(sheet); refreshSheet(); sheet.t = setInterval(refreshSheet, 4000);
  }
  function closeSheet() { if (sheet) { clearInterval(sheet.t); sheet.remove(); sheet = null; } }
  function refreshSheet() {
    if (!sheet) return; var sid = sheet.dataset.sid, keep = sheet.querySelector('.lnsay input'), typed = keep ? keep.value : '', focus = keep && document.activeElement === keep;
    (/^smp-/.test(sid) ? Promise.resolve({ ok: true, row: SMP.live[0], timeline: SMP.tl, sample: 1 }) : api('GET', '/api/app/live-now/' + sid + '.json')).then(function (j) {
      if (!sheet || sheet.dataset.sid !== sid) return;
      if (!j || !j.ok) { sheet.querySelector('.lnbx').innerHTML = '<div class="lnhd"><b>' + esc(j && j.why || 'Not available') + '</b><button data-lnx aria-label="Close">&times;</button></div>'; return; }
      var r = j.row, title = r.who || (r.topic ? cap(r.topic) : 'Someone at your front desk');
      var meta = [r.tag, r.town, r.photos ? r.photos + ' photo' + (r.photos > 1 ? 's' : '') : '', r.came_back ? 'came back' : '', r.phone || ''].filter(Boolean).map(esc).join(' · ');
      var bar = '<div class="lnbar">' + [1, 2, 3].map(function (i) { return '<i class="' + (r.heat >= i ? 'on' + r.heat : '') + '"></i>'; }).join('') + '</div><div class="lnbl"><span>Lukewarm</span><span>Warm</span><span>Hot</span></div>';
      var tl = '<ol>' + j.timeline.map(function (e) { return '<li>' + esc(e.s) + (e.d ? '<q>' + esc(e.d) + '</q>' : '') + '<small>' + ago(e.mins) + '</small></li>'; }).join('') + '</ol>';
      var ft = '';
      if (r.joined) ft = '<div class="lnnote">You\'re in the chat. Your assistant stepped back.</div><div class="lnqk"><button data-lnq="Hi, it\'s me. I\'ve been reading along. Do you have a couple of minutes for a few questions?">Say hi</button><button data-lnq="Would tomorrow morning or afternoon be better for me to come take a look?">Offer a visit</button></div><div class="lnsay"><input type="text" maxlength="600" placeholder="Type to her…" aria-label="Type to her"><button class="lngo" data-lnsay>Send</button></div>';
      else if (r.asked || r.answer === 'yes') ft = '<button class="lngo hot" data-lnj>Join now</button><div class="lnnote">' + (r.asked ? 'She asked for you. If you don\'t join, your assistant takes her name and number for a callback.' : 'She said yes. Join her chat now.') + '</div>';
      else if (r.offered) ft = '<button class="lngo" disabled>' + (r.answer === 'no' ? 'She said not right now' : 'Asked · waiting on her yes') + '</button><div class="lnnote">Your assistant asks only once.</div>';
      else ft = '<button class="lngo" data-lno>Offer to talk</button><div class="lnnote">Your assistant asks her at the next pause if she\'d like to talk with you now.</div>';
      sheet.querySelector('.lnbx').innerHTML = '<div class="lnhd"><b>' + (j.sample && window.ctSample ? window.ctSample.tag : '') + esc(title) + '</b><button data-lnx aria-label="Close">&times;</button></div><div class="lnmeta">' + meta + '</div>' + (r.came_from ? '<div class="lnmeta">came from: ' + esc(r.came_from) + '</div>' : '') + bar + tl + '<div class="lnft">' + ft + '</div>';
      var ol = sheet.querySelector('ol'); if (ol) ol.scrollTop = ol.scrollHeight;
      var inp = sheet.querySelector('.lnsay input'); if (inp) { inp.value = typed; if (focus) inp.focus(); }
    }).catch(function () {});
  }
  function act(what, body) {
    if (!sheet) return; var sid = sheet.dataset.sid;
    if (/^smp-/.test(sid)) { if (window.ctSample) window.ctSample.toast(); return; }
    return api('POST', '/api/app/live-now/' + sid + '/' + what, body || {}).then(function (j) {
      refreshSheet(); load(); if (!j || !j.ok) setTimeout(function () { tell('Not sent: ' + ((j && (j.why || j.error)) || 'try again.')); }, 600); return j;
    }).catch(function () { tell('Not sent. Check your connection and try again.'); });
  }
  function say(t) { t = String(t || '').trim(); if (!t) return; var inp = sheet && sheet.querySelector('.lnsay input'); if (inp) inp.value = ''; act('say', { t: t }); }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null; if (!t) return;
    var row = t.closest('[data-lns]');
    if (row && row.closest('#lnow')) { if (LN && LN.pro || /^smp-/.test(row.getAttribute('data-lns'))) openSheet(row.getAttribute('data-lns')); else upgrade(); return; }
    if (t.closest('[data-lnup]')) return upgrade();
    var cbb = t.closest('[data-lncb]'); if (cbb) { cbb.disabled = true; api('POST', '/api/app/live-now/' + cbb.getAttribute('data-lncb') + '/called', {}).then(load); return; }
    if (!sheet || !sheet.contains(t)) return;
    if (t.closest('[data-lnx]') || t === sheet) return closeSheet();
    if (t.closest('[data-lno]')) { t.closest('[data-lno]').disabled = true; return act('offer'); }
    if (t.closest('[data-lnj]')) { t.closest('[data-lnj]').disabled = true; return act('join'); }
    if (t.closest('[data-lnq]')) return say(t.closest('[data-lnq]').getAttribute('data-lnq'));
    if (t.closest('[data-lnsay]')) { var i = sheet.querySelector('.lnsay input'); return say(i && i.value); }
  });
  document.addEventListener('keydown', function (e) { if (sheet && e.key === 'Enter' && e.target && e.target.matches && e.target.matches('.lnsh .lnsay input')) { e.preventDefault(); say(e.target.value); } if (sheet && e.key === 'Escape') closeSheet(); });
  // ---- alerts: a sound when she asks for you, the shield turns red, and a red badge on it until you mark the callback done.
  var AC = null; document.addEventListener('pointerdown', function () { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) {} }, true);
  function chime() { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); [0, 0.22, 0.44].forEach(function (d, i) { var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + d; o.type = 'sine'; o.frequency.value = [880, 1175, 1568][i]; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.4); }); window.__lnChimes = (window.__lnChimes || 0) + 1; } catch (e) {} }
  function heard() { try { return JSON.parse(localStorage.getItem('ct_ln_heard') || '{}'); } catch (e) { return {}; } }
  function alarm() {
    if (!LN) return; var want = {}; (LN.callbacks || []).forEach(function (c) { want[c.sid] = 1; }); (LN.live || []).forEach(function (r) { if (r.asked) want[r.sid] = 1; });
    var h = heard(), fresh = Object.keys(want).filter(function (k) { return !h[k]; });
    if (fresh.length) { fresh.forEach(function (k) { h[k] = Date.now(); }); try { localStorage.setItem('ct_ln_heard', JSON.stringify(h)); } catch (e) {} chime(); }
    shield();
  }
  function shield() {
    var n = LN ? (LN.callbacks || []).length : 0;
    [].forEach.call(document.querySelectorAll('.hd.hdc > img'), function (img) {
      img.classList.toggle('lnalarm', n > 0);
      var b = img.nextElementSibling && img.nextElementSibling.classList.contains('lnbadge') ? img.nextElementSibling : null;
      if (n > 0) { if (!b) { b = document.createElement('i'); b.className = 'lnbadge'; img.parentNode.insertBefore(b, img.nextSibling); } b.textContent = n; b.setAttribute('aria-label', n + ' to call back'); var hd = img.parentNode; if (getComputedStyle(hd).position === 'static') hd.style.position = 'relative'; b.style.left = (img.offsetLeft + img.offsetWidth - 9) + 'px'; b.style.top = Math.max(0, img.offsetTop - 5) + 'px'; } else if (b) b.remove();
    });
  }
  setInterval(shield, 700);
  // Today is re-rendered often: fill #lnow as soon as it appears, from the last answer, and ask the server again every 8 seconds.
  var seen = null;
  window.addEventListener('ct-mine', draw);
  setInterval(function () { var el = document.getElementById('lnow'); if (el && el !== seen) { seen = el; if (LN) draw(); load(); } }, 500);
  timer = setInterval(function () { if (!document.hidden) load(); }, 8000);
  // Photos the moment a homeowner sends them: listen for the server's photo signal while Home is on screen; the 8-second poll above stays as the fallback.
  var es = null, esFails = 0;
  function stream() {
    var want = !document.hidden && (document.getElementById('lnow') || document.querySelector('[data-rlc]')) && esFails < 3 && window.EventSource;
    if (!want) { if (es) { try { es.close(); } catch (x) {} es = null; } return; }
    if (es) return;
    try {
      es = new EventSource('/api/app/live-now/stream');
      es.addEventListener('photos', function () { esFails = 0; load(); });
      es.onerror = function () { esFails++; if (es && (es.readyState === 2 || esFails >= 3)) { try { es.close(); } catch (x) {} es = null; } };
    } catch (x) { esFails = 3; es = null; }
  }
  setInterval(stream, 2000);
  document.addEventListener('visibilitychange', stream);
})();
