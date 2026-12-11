/* Lane C (Dec 2): "Who's looking" in the Back office (free/app), under Live now on Today. Real mode only (signed in). Reads GET /api/app/whos-looking.json.
   Freemium: that someone is there, how warm, how long ago, whether it is a return visit. Pro: who (name and number when she gave them), town, what it is about,
   her visits, the referral chain, her trail in plain English, the row actions (Schedule a new business inspection, Assign claim binder, Alert me about her, Ask to join, Send her something) and the Hot buttons.
   Views are silent. A chime plays only for the alerts the server says ring (a person you turned on, a HOT one, a Hot button match). Nothing is texted or emailed; what you send goes into her front desk chat. */
(function () {
  'use strict';
  function real() { try { return !!(window.__ct && window.__ct.api) && !/[?&]demo=/.test(location.search) && window.top === window.self; } catch (e) { return false; } }
  function api(m, u, b) { return window.__ct.api(m, u, b); }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ago(m) { return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; }
  function upgrade() { try { if (typeof window.__ctUpgrade === 'function') window.__ctUpgrade(); else window.__ct.go('plans'); } catch (e) {} }
  var D = null, open = null, hotOpen = false, busy = false, msg = '', insp = '', inspAt = '', last = 0, timer = null;
  var css = document.createElement('style');
  css.textContent = '.wlw{margin:0 0 10px}.wlw .wlc{background:var(--cd);border:1px solid var(--ln);border-radius:16px;padding:10px 11px}' +
    '.wlw .wlh{display:flex;align-items:center;gap:8px;margin-bottom:4px}.wlw .wlh b{font-size:13px}.wlw .wlh small{margin-left:auto;color:var(--mu);font-size:13px}' +
    '.wlw .wlr{display:grid;grid-template-columns:auto 1fr;grid-template-areas:"t x" "m x";align-items:center;column-gap:8px;row-gap:2px;padding:6px 0;border-top:1px solid var(--ln);cursor:pointer}.wlw .wlr:first-of-type{border-top:0}' +
    '.wlw .wlt{flex:none;font:800 13px/1 Inter,system-ui;letter-spacing:.02em;padding:3px 6px;border-radius:6px;color:#fff;background:#4C7DD8}.wlw .wlt.h3{background:#E5484D}.wlw .wlt.h2{background:#E58A00}' +
    '.wlw .wlx{flex:1;min-width:0}.wlw .wlx b{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-height:1.2;font-size:13px;white-space:normal;overflow:hidden;overflow-wrap:anywhere}.wlw .wlx small{display:block;font-size:13px;line-height:1.25;color:var(--mu);white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere}' +
    '.wlw .wlr .wlt{grid-area:t;justify-self:center}.wlw .wlr .wlx{grid-area:x}.wlw time{grid-area:m;justify-self:center;font-size:13px;line-height:1.1;color:var(--mu)}.wlw .wld{padding:2px 0 10px;font-size:13px}.wlw .wld p{margin:3px 0}.wlw .wld .wlk{color:var(--mu)}' +
    '.wlw .wltr{margin:6px 0 0;padding:0;list-style:none;border-left:2px solid var(--ln)}.wlw .wltr li{padding:2px 0 2px 8px;font-size:13px}.wlw .wltr li small{color:var(--mu)}' +
    '.wlw .wlb{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.wlw .wlb button,.wlw .wlb a,.wlw .wlb select{min-height:40px;box-sizing:border-box;border:1px solid var(--ln);background:var(--cd);color:inherit;border-radius:9px;padding:8px 10px;font:700 13px Inter,system-ui;cursor:pointer;text-decoration:none}.wlw .wlb select{max-width:100%}.wlw .wlb input{min-height:40px;box-sizing:border-box;flex:1 1 180px;min-width:0;border:1px solid var(--ln);border-radius:9px;padding:6px 8px;font:16px Inter,system-ui;background:var(--cd);color:inherit}.wlw .wlr{min-height:40px}' +
    '.wlw .wlb .on{background:#F5A524;color:#111;border-color:#F5A524}' +
    '.wlw .wln{margin-top:8px;font-size:13px;color:var(--mu)}.wlw .wlm{margin-top:6px;font-size:13px;color:#E58A00}.wlw .wle{font-size:13px;color:var(--mu);padding:2px 0 4px}' +
    '.wlw .wlhot{margin-top:8px;border-top:1px solid var(--ln);padding-top:8px}.wlw .wlhot input{width:100%;box-sizing:border-box;border:1px solid var(--ln);border-radius:9px;padding:8px;font:16px Inter,system-ui;background:var(--cd);color:inherit;margin-top:6px}';
  document.head.appendChild(css);

  function chime() { try { var A = window.AudioContext || window.webkitAudioContext, c = new A(), t = c.currentTime; [660, 880, 1100].forEach(function (f, i) { var o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + i * 0.16); g.gain.exponentialRampToValueAtTime(0.25, t + i * 0.16 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.16 + 0.15); o.connect(g); g.connect(c.destination); o.start(t + i * 0.16); o.stop(t + i * 0.16 + 0.16); }); } catch (e) {} }
  function rings(list) {
    var top = 0; (list || []).forEach(function (r) { if (r.id > top) top = r.id; });
    var seen = 0; try { seen = +localStorage.getItem('ct_wl_ring') || 0; } catch (e) {}
    if (!seen) { try { localStorage.setItem('ct_wl_ring', String(top)); } catch (e) {} return; }
    if (top > seen) { chime(); try { localStorage.setItem('ct_wl_ring', String(top)); } catch (e) {} }
  }
  /* Ezekiel Dec 9: an empty account shows SAMPLE people at the front desk. Opening one works; every action on a sample is a toast, nothing is sent. */
  function smpOn() { return !!(window.ctSample && window.ctSample.on(true)); }
  function smpPeople() {
    var n = Date.now(), iso = function (h) { return new Date(n - h * 36e5).toISOString(); };
    return [
      { key: 'smp1', sample: 1, name: 'Linda Perez', town: 'Winter Park', topic: 'Water through the kitchen ceiling', tag: 'HOT', heat: 3, mins: 2, live: true, visits: 2, came_back: true, photos: 2, phone: '(407) 555-0142', referral: 'A past client shared your website', first_at: iso(26),
        trail: [{ s: 'Opened your main article', visit: 1 }, { s: 'Read for 3 minutes', visit: 1 }, { s: 'Came back the next day', visit: 2 }, { s: 'Sent 2 photos to your assistant', d: 'Brown ring on the ceiling, paint bubbling', visit: 2 }] },
      { key: 'smp2', sample: 1, name: '', town: 'Kissimmee', topic: 'Shingles off after the storm', tag: 'WARM', heat: 2, mins: 14, live: false, visits: 1, photos: 0, first_at: iso(0.3),
        trail: [{ s: 'Scanned your marketing code', visit: 1 }, { s: 'Watched the video', visit: 1 }, { s: 'Opened your front desk', visit: 1 }] },
      { key: 'smp3', sample: 1, name: 'Robert Hayes', town: 'Orlando', topic: 'Claim denied, wants a second look', tag: 'SEEN', heat: 1, mins: 95, live: false, visits: 3, came_back: true, photos: 0, phone: '(321) 555-0177', first_at: iso(70),
        trail: [{ s: 'Searched "denied claim"', visit: 1 }, { s: 'Read "My claim was denied. What now?"', visit: 2 }, { s: 'Saved your contact', visit: 3 }] }
    ];
  }
  function who(p) { return p.name || ('Someone' + (p.town ? ' in ' + p.town : '')); }
  var M = function () { return window.CTMine && window.CTMine.ready() ? window.CTMine : null; };
  function mineTab() { return !!M() && M().mode() === 'mine'; }
  function head() { if (mineTab()) return '<div class="wlh"><b>' + (M().title ? M().title() : 'My people') /* binder-story */ + '</b></div>'; var n = M() ? (D.people || []).filter(function (p) { return p.live && !M().engaged(p); }).length : D.live; return '<div class="wlh"><b>Who\'s looking</b><small>' + (n ? n + (n === 1 ? ' person' : ' people') + ' at your front desk now' : 'nobody at your front desk right now') + '</small></div>'; }
  function row(p) {
    var t = p.tag ? '<span class="wlt h' + p.heat + '">' + p.tag + '</span>' : '<span class="wlt">SEEN</span>';
    var sg = p.sample && window.ctSample ? window.ctSample.tag : '';
    if (!D.pro) return '<div class="wlr" data-wl="up">' + t + '<div class="wlx"><b>' + sg + 'Someone ' + (p.live ? 'walked up to your front desk' : 'was at your front desk') + (p.came_back ? ' (came back)' : '') + '</b><small>Pro shows who it is</small></div><time>' + ago(p.mins) + '</time></div>';
    var sub = [p.topic, p.visits > 1 ? p.visits + ' visits' : '', p.photos ? p.photos + (p.photos === 1 ? ' photo' : ' photos') : ''].filter(Boolean).join(' · ');
    var h = '<div class="wlr" data-wl="' + p.key + '">' + t + '<div class="wlx"><b>' + sg + esc(who(p)) + (p.alert ? ' &#128276;' : '') + (p.signed ? ' (hired you)' : '') + '</b><small>' + esc(sub || 'At your front desk now') + '</small></div><time>' + ago(p.mins) + '</time></div>';
    if (mineTab()) {
      h = '<div class="wlr" data-wl="' + p.key + '">' + (p.claimOnly ? '<span class="wlt">BINDER</span>' : t) + '<div class="wlx"><b>' + sg + esc(who(p)) + '</b><small>' + esc(p.topic || 'No concern yet') + '</small><small style="color:#E58A00">' + esc(M().next(p)) + '</small></div><time>' + ago(p.mins) + '</time></div>';
      if (open === p.key) h += '<div class="wld"' + (p.sample ? ' data-smprow' : '') + '>' + (p.phone ? '<p><span class="wlk">Number:</span> <a href="tel:' + esc(p.phone.replace(/\D/g, '')) + '">' + esc(p.phone) + '</a></p>' : '') + M().thread(p) + (p.claimOnly ? '' : (p.inspection ? '<p><span class="wlk">Inspection:</span> ' + esc(p.inspection) + '</p>' : '') + actions(p)) + '</div>';
      return h;
    }
    if (open === p.key) {
      h += '<div class="wld"' + (p.sample ? ' data-smprow' : '') + '>' + (p.phone ? '<p><span class="wlk">Number:</span> <a href="tel:' + esc(p.phone.replace(/\D/g, '')) + '">' + esc(p.phone) + '</a></p>' : '') +
        (p.referral ? '<p><span class="wlk">Came from:</span> ' + esc(p.referral) + '</p>' : '') +
        '<p><span class="wlk">Visits:</span> ' + p.visits + (p.came_back ? ' (a return visit)' : '') + ' · first ' + esc(ago(Math.max(0, Math.round((Date.now() - Date.parse(p.first_at)) / 60e3)))) + '</p>' +
        '<ul class="wltr">' + (p.trail.length ? p.trail.slice(-14).map(function (e) { return '<li>' + esc(e.s) + (e.d ? ': ' + esc(String(e.d).slice(0, 90)) : '') + ' <small>visit ' + e.visit + '</small></li>'; }).join('') : '<li>No taps yet.</li>') + '</ul>' +
        (p.inspection ? '<p><span class="wlk">Inspection:</span> ' + esc(p.inspection) + '</p>' : '') + actions(p) + '</div>';
    }
    return h;
  }
  function actions(p) {
    var bind = p.claim ? '<button type="button" class="on" data-wlclaim-open="' + p.claim + '">Open her claim binder</button>' : (p.sid && !p.signed ? '<button type="button" data-wltake="' + p.sid + '" data-wlname="' + esc(p.name || '') + '">Assign claim binder</button>' : '');
    if (p.signed) return '<div class="wlb">' + bind + '</div>';
    var h = '<div class="wlb"><button type="button" class="' + (p.inspection ? 'on' : '') + '" data-wlinsp="' + p.key + '"' + (p.sample ? ' data-smpok' : '') + '>' + (p.inspection ? 'Inspection scheduled' : 'Schedule a new business inspection') + '</button>' + bind +
      '<button type="button" class="' + (p.alert ? 'on' : '') + '" data-wlalert="' + p.key + '" aria-pressed="' + p.alert + '">' + (p.alert ? 'Alert on for her' : 'Alert me about her') + '</button>';
    if (p.live && !p.joined && !p.asked) h += p.offered ? '<button type="button" class="on" disabled>Asked to join</button>' : '<button type="button" data-wlask="' + p.sid + '">Ask to join</button>';
    if (p.live) h += '<select data-wlsend="' + p.key + '" aria-label="Send her something"><option value="">Send her something</option>' + (D.sendable || []).map(function (s) { return '<option value="' + s.id + '">' + esc(s.label) + '</option>'; }).join('') + '</select>';
    h += '</div>';
    if (insp === p.key) h += '<div class="wlb"><input type="datetime-local" data-wlwhen aria-label="Inspection day and time" value="' + esc(inspAt) + '"><button type="button" class="on" data-wlinspsave="' + p.key + '">Save</button></div><div class="wln">' + (p.live ? 'She sees the time in her chat.' : 'She is not at the front desk now, so tell her the time yourself.') + '</div>';
    if (!p.live) h += '<div class="wln">Ask to join and Send her something open while she is at your front desk.</div>';
    return h;
  }
  function hotHtml() {
    var hb = D.hot_buttons, h = '<div class="wlhot"><div class="wlb" style="margin-top:0"><button type="button" data-wlhottoggle>Hot buttons' + (hb.claims.length + hb.words.length ? ' (' + (hb.claims.length + hb.words.length) + ')' : '') + '</button></div>';
    if (hotOpen) {
      h += '<div class="wln" style="margin-top:6px">Ring me, even in quiet hours, when someone at your front desk touches one of these:</div><div class="wlb">' +
        hb.claim_types.map(function (c) { var on = hb.claims.indexOf(c.id) >= 0; return '<button type="button" class="' + (on ? 'on' : '') + '" data-wlclaim="' + c.id + '" aria-pressed="' + on + '">' + esc(c.label) + '</button>'; }).join('') + '</div>' +
        '<input type="text" data-wlwords placeholder="Your own words, separated by commas (e.g. denied, tarp)" value="' + esc(hb.words.join(', ')) + '" maxlength="200" aria-label="Your own hot words">' +
        '<div class="wlb"><button type="button" data-wlwordsave>Save my words</button></div>';
    }
    return h + '</div>';
  }
  function paint() {
    var host = document.getElementById('wlook'); if (!host) return;
    if (!D || !D.ok) { host.innerHTML = ''; return; }
    var h = '<div class="wlc">' + head(), list = D.people || [], smp = false;
    if (!list.length && !mineTab() && smpOn()) { list = D._smp || (D._smp = smpPeople()); smp = true; }
    if (M() && !smp) list = mineTab() ? M().mine() : list.filter(function (p) { return !M().engaged(p); });
    h += list.length ? list.slice(0, mineTab() ? 100 : D.pro ? 12 : 5).map(row).join('') : mineTab() ? '<div class="wle">Nobody here yet.</div>' : '<div class="wle">No one yet. When a homeowner walks up to your front desk she shows up here, with how warm she is.</div>';
    if (mineTab()) { host.innerHTML = h + (msg ? '<div class="wlm">' + esc(msg) + '</div>' : '') + '</div>'; return; }
    if (smp && window.ctSample) h += '<div class="wln">' + window.ctSample.tag + 'Sample people so you can see how it works. Yours replace them. ' + window.ctSample.what() + '</div>';
    if (D.pro && D.hot_buttons) h += hotHtml();
    else h += '<div class="wlp"><div class="wln">You see who it is, their trail, return visits and who sent them, as soon as your people start coming in.</div></div>';
    h += '<div class="wln">Views are silent. You hear only the people you turn an alert on for, anyone who goes HOT, a Hot button, and anyone asking for you' + (D.pro && D.quiet ? '. Quiet hours (' + esc(D.quiet.label) + ') hold everything but a Hot button.' : '.') + '</div>';
    if (msg) h += '<div class="wlm">' + esc(msg) + '</div>';
    host.innerHTML = h + '</div>';
  }
  function load(force) {
    if (!real() || busy) return; if (!force && Date.now() - last < 8000) return; busy = true; last = Date.now();
    api('GET', '/api/app/whos-looking.json').then(function (j) { busy = false; if (!j || !j.ok) return; D = j; if (j.rings) rings(j.rings); var a = document.activeElement; if (!(a && a.closest && a.closest('#wlook') && /^(INPUT|SELECT)$/.test(a.tagName))) paint(); }).catch(function () { busy = false; });
  }
  function place() {
    var ln = document.getElementById('lnow'), host = document.getElementById('wlook');
    if (!ln) return; if (!host) { host = document.createElement('div'); host.id = 'wlook'; host.className = 'wlw'; ln.parentNode.insertBefore(host, ln.nextSibling); paint(); load(true); }
  }
  document.addEventListener('click', function (e) {
    var tk = e.target.closest && e.target.closest('#wlook [data-wltake],#wlook [data-wlclaim-open]');
    if (tk) { e.preventDefault(); if (tk.getAttribute('data-wltake')) window.dispatchEvent(new CustomEvent('ct-claim-take', { detail: { sid: tk.getAttribute('data-wltake'), name: tk.getAttribute('data-wlname') } })); else window.dispatchEvent(new CustomEvent('ct-claim-open', { detail: { id: tk.getAttribute('data-wlclaim-open') } })); return; }
    var t = e.target.closest && e.target.closest('#wlook [data-wl],#wlook [data-wlalert],#wlook [data-wlinsp],#wlook [data-wlinspsave],#wlook [data-wlask],#wlook [data-wlhottoggle],#wlook [data-wlclaim],#wlook [data-wlwordsave]'); if (!t) return;
    e.preventDefault();
    var k;
    if (/^smp/.test(t.getAttribute('data-wlalert') || t.getAttribute('data-wlinspsave') || '') || (t.hasAttribute('data-wlask') && /^smp/.test(open || ''))) { if (window.ctSample) window.ctSample.toast(); return; }
    if ((k = t.getAttribute('data-wl'))) { if (k === 'up') return upgrade(); open = open === k ? null : k; insp = ''; inspAt = ''; msg = ''; return paint(); }
    if ((k = t.getAttribute('data-wlalert'))) { var cur = (D.people.filter(function (p) { return p.key === k; })[0] || {}).alert; return api('POST', '/api/app/whos-looking/' + k + '/alert', { on: !cur }).then(function (j) { msg = j.ok ? '' : (j.error || 'Could not change that.'); load(true); }); }
    if ((k = t.getAttribute('data-wlinsp'))) { insp = insp === k ? '' : k; msg = ''; return paint(); }
    if ((k = t.getAttribute('data-wlinspsave'))) { if (!inspAt) { msg = 'Pick a day and time first.'; return paint(); } var ip = (D.people || []).filter(function (p) { return p.key === k; })[0] || {}, ia = inspAt; return act('/api/app/whos-looking/' + k + '/inspection', { at: inspAt }, function (j) { insp = ''; inspAt = '';
      /* Dec 11 rule: an appointment issues the claim binder (ct-livetab.js window.ctApptMade, the one path) */
      if (ip.sid && !ip.claim && !ip.signed && window.ctApptMade) window.ctApptMade({ sid: ip.sid, name: ip.name, date: ia.slice(0, 10), time: ia.slice(11, 16), skipInsp: 1, topic: ip.topic }).then(function (r) { if (r && r.ok) { msg = 'Saved. ' + (ip.name ? ip.name.split(' ')[0] + '\'s' : 'Her') + ' claim binder is issued.'; paint(); last = 0; load(true); } });
      return j.in_her_chat ? 'Saved. It is in her chat.' : 'Saved to her trail.'; }); }
    if ((k = t.getAttribute('data-wlask'))) return act('/api/app/live-now/' + k + '/offer', {}, function () { return 'Your assistant asks her at the next pause.'; });
    if (t.hasAttribute('data-wlhottoggle')) { hotOpen = !hotOpen; return paint(); }
    var hb = D.hot_buttons;
    if ((k = t.getAttribute('data-wlclaim'))) { var cl = hb.claims.slice(), i = cl.indexOf(k); if (i >= 0) cl.splice(i, 1); else cl.push(k); return api('POST', '/api/app/whos-looking/hot', { claims: cl, words: hb.words }).then(function (j) { if (j.ok) D.hot_buttons = j.hot_buttons; msg = j.ok ? '' : (j.error || ''); paint(); }); }
    if (t.hasAttribute('data-wlwordsave')) { var inp = document.querySelector('#wlook [data-wlwords]'), ws = (inp ? inp.value : '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); return api('POST', '/api/app/whos-looking/hot', { claims: hb.claims, words: ws }).then(function (j) { if (j.ok) D.hot_buttons = j.hot_buttons; msg = j.ok ? 'Saved.' : (j.error || ''); paint(); }); }
  }, true);
  function act(url, body, done) {
    var fail = function (j) { msg = (j && (j.why || j.error)) || 'That did not go through. Try again.'; load(true); paint(); };
    return api('POST', url, body).then(function (j) { if (!j || !j.ok) return fail(j); msg = done(j); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); paint(); last = 0; load(true); }).catch(function (e) { fail(e && (e.body || e)); });
  }
  document.addEventListener('change', function (e) {
    var t = e.target; if (!t || !t.closest || !t.closest('#wlook')) return;
    var k = t.getAttribute('data-wlsend'), item = t.value;
    if (k && item) { t.value = ''; act('/api/app/whos-looking/' + k + '/send', { item: item }, function () { return 'Sent. It shows when her chat is open.'; }); }
  }, true);
  document.addEventListener('input', function (e) { if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-wlwhen')) inspAt = e.target.value; }, true);
  window.__ctMineOpen = function () { return open; };
  window.addEventListener('ct-mine', function (e) {
    var k = e.detail && e.detail.open; if (k) { open = k; insp = ''; msg = ''; if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); last = 0; load(true); }
    var a = document.activeElement; if (D && !(a && a.closest && a.closest('#wlook') && /^(INPUT|SELECT)$/.test(a.tagName))) paint();
  });
  function boot() { if (!document.body) return setTimeout(boot, 200); new MutationObserver(function () { if (real()) place(); }).observe(document.body, { childList: true, subtree: true }); setInterval(function () { if (real()) { place(); load(false); } }, 10000); if (real()) place(); }
  boot();
})();
