/* Messages > Live now (owner, Dec 11): the one place for live conversations. Replaces the old Live chat screen and its chatbot.
   - Home's "N homeowners on your site right now" card: tap a person -> Messages, Live now tab, that person's conversation open.
     Tap the card header -> the Live now list.
   - Sample: the same people the Home card shows (ct-scoreboard.js pool), each with a short live conversation. The adjuster can
     join and type; it acts out, nothing is sent.
   - Real: GET /api/app/live-now.json (window.__ctLN from ct-livenow.js) for the list; GET /api/app/live-now/<sid>.json for her
     conversation; POST /api/app/live-now/<sid>/offer | join | say, the same routes the Live now sheet uses.
   - Anything that still asks for the old "livechat" screen lands here. */
(function () {
  'use strict';
  var C = window.__ct; if (!C) return;
  function real() { try { var s = C.state(); return !!(s.R && s.ME) && !/[?&]demo=/.test(location.search); } catch (e) { return false; } }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function ago(m) { m = +m || 0; return m < 1 ? 'now' : m < 60 ? m + 'm' : Math.round(m / 60) + 'h'; }
  function toast(a, b) { try { C.toast(a, b || ''); } catch (e) {} }
  var openId = null, D = {}, poll = 0;

  /* ---------- sample ---------- */
  function pool() { return window.__lcPool || []; }
  /* Dec 11: real-looking photos for each sample claim (assets/claimphotos), picked by what the claim is about */
  var PH = '/assets/claimphotos/';
  function photosFor(t, n) {
    t = String(t || '').toLowerCase();
    var L = /roof leak|ceiling/.test(t) ? ['ceiling.jpg', 'ceiling2.jpg', 'ceiling3.jpg'] : /kitchen/.test(t) ? ['ceiling3.jpg', 'kitchen-floor.jpg', 'sink-cabinet.jpg'] :
      /a\/c/.test(t) ? ['ceiling.jpg', 'wet-floor.jpg'] : /pipe|laundry|water|leak/.test(t) ? ['wet-floor.jpg', 'kitchen-floor.jpg', 'sink-cabinet.jpg'] :
      /hail/.test(t) ? ['roof4.jpg', 'roof2.jpg', 'roof7.jpg'] : ['roof1.jpg', 'roof3.jpg', 'roof7.jpg'];
    return L.slice(0, Math.max(1, Math.min(L.length, n || 2))).map(function (f) { return PH + f; });
  }
  function srows() { var S = window.__lcS && window.__lcS.rows; return (S && S.length ? S : [{ i: 0, a: 0, ty: 1 }, { i: 1, a: 1 }, { i: 2, a: 3 }]).filter(function (r) { return pool()[r.i]; }); }
  function sconv(i) {
    if (D['s' + i]) return D['s' + i];
    var o = pool()[i] || {}, t = o.t || 'water', n = o.n || 'She';
    /* o.m: a pool entry may carry its own conversation (the client hand-off viewer, /scratch/handoff/, uses it for Mary) */
    var M = o.m ? o.m.slice() : [['h', 'Hi. We have ' + t + ' at our place in ' + o.c + '. Not sure if insurance covers it.'],
      ['a', 'I\'m sorry, ' + n + '. You\'re in the right place. When did you first notice it?'],
      ['h', /water|leak|pipe|ceiling|laundry/.test(t) ? 'Last night. There\'s a stain now and the floor by it feels soft.' : 'After the storm Tuesday. Some shingles are in the yard.'],
      ['a', 'That helps. Could you send a photo or two? Your adjuster reads every word of this.'],
      ['p', /photo/i.test(o.s || '') ? o.s : 'Sent 2 photos', photosFor(t, +((/(\d+) photo/i.exec(o.s || '') || [])[1]) || 2)]];
    return (D['s' + i] = { id: 's' + i, sample: 1, name: n, town: o.c, topic: t, k: o.k, msgs: M, joined: false, asst: o.asst });
  }
  /* ---------- real ---------- */
  function rlist() { var L = window.__ctLN; return (L && L.live) || []; }
  function rconv(sid) {
    var c = D['r' + sid] || (D['r' + sid] = { id: 'r' + sid, sid: sid, name: 'Loading…', msgs: [], loading: 1 });
    if (!c.t || Date.now() - c.t > 4000) { c.t = Date.now(); C.api('GET', '/api/app/live-now/' + encodeURIComponent(sid) + '.json').then(function (j) {
      if (!j || !j.ok) { c.name = (j && j.why) || 'Not available'; c.loading = 0; return paint(); }
      var r = j.row || {}; c.loading = 0; c.name = r.who || (r.topic ? cap(r.topic) : 'Someone on your website'); c.town = r.town; c.topic = r.who && r.topic ? r.topic : ''; c.joined = !!r.joined; c.asked = !!r.asked; c.offered = !!r.offered; c.answer = r.answer;
      c.msgs = (j.timeline || []).map(function (e) { return e.d ? [e.me ? 'me' : 'h', e.d] : ['n', e.s + ' · ' + ago(e.mins)]; });
      paint();
    }).catch(function () {}); }
    return c;
  }
  function cur() { if (!openId) return null; return openId.charAt(0) === 's' ? sconv(+openId.slice(1)) : rconv(openId.slice(1)); }
  function count() { return real() ? rlist().length : named().length; }

  /* ---------- views ---------- */
  /* the two no-name group rows: live head counts from the same person record as the lock screen */
  function grpRow(k, ttl) { var n = stage(k).n; if (!n) return ''; return '<div class="lti ltgrp" role="button" tabindex="0" data-ltgrp="' + k + '"><span class="lta ltga"><i></i></span><div><b>' + esc(ttl) + '</b><small>' + (k === 'typing' ? 'Nothing to do.' : 'Your Attention video is playing.') + '</small></div><s class="ltbdg2">' + n + '</s></div>'; }
  function visSheet(k) {
    var g = stage(k), old = document.getElementById('ltcad'); if (old) old.remove();
    var sh = document.createElement('div'); sh.id = 'ltcad'; sh.className = 'ltcad'; document.body.appendChild(sh);
    function draw() {
      var m = []; Object.keys(PPL).forEach(function (pid) { var p = PPL[pid]; if (p.k === k) m.push({ pid: pid, p: p }); });
      var h = '<div class="ltcb"><div class="ltcbh"><button type="button" data-cadx class="ltbk" aria-label="Back">&#8249; Back</button><b>' + esc(k === 'typing' ? 'Typing to your assistant' : 'Visiting your website') + '</b></div><div class="ltnl">';
      if (!m.length) h += '<p class="mse">Nobody right now.</p>';
      m.forEach(function (x, ix) { var t = /^Someone in (.+)$/.exec(x.p.l), o = x.p.id ? pool()[+x.p.id.slice(1)] : null, town = t ? t[1] : (o && o.c) || '', mins = Math.floor((Date.now() - x.p.t) / 60000);
        h += '<div class="ltnr ltgr"><b class="ltdot lv-b"></b><span style="flex:1">Visitor ' + (ix + 1) + (town ? ', ' + esc(town) : '') + '<br><small>' + esc(SCHIP[x.p.s] || 'Watching') + '</small></span><time>' + ago(mins) + '</time></div>'; });
      sh.innerHTML = h + '</div></div>';
    }
    sh.onclick = function (e) { e.stopPropagation(); if (e.target === sh || e.target.closest('[data-cadx]')) sh.remove(); };
    draw(); sh._t = setInterval(function () { if (!sh.parentNode) { clearInterval(sh._t); return; } draw(); }, 1000);
  }
  function listHtml() {
    var h = '<div class="ltl card">';
    if (real()) {
      var L = rlist();
      if (!L.length) return '<p class="mse">Nobody on your website this minute. When a homeowner talks with your assistant, the conversation shows here, live.</p>';
      L.forEach(function (r) { var nm = r.who || (r.topic ? cap(r.topic) : 'A homeowner'); h += '<div class="lti" data-ltopen="r' + esc(r.sid) + '"><span class="lta">' + esc(nm.charAt(0)) + '<i></i></span><div><b>' + esc(nm) + (r.town ? ' <span>· ' + esc(r.town) + '</span>' : '') + '</b><small>' + (r.asked ? 'Asked for you' : r.photos ? r.photos + ' photo' + (r.photos > 1 ? 's' : '') : 'Reading your site') + '</small></div><time>' + ago(r.mins) + '</time></div>'; });
    } else {
      h += grpRow('watch', 'Visiting your website') + grpRow('typing', 'Typing to your assistant');
      named().forEach(function (r) { var o = pool()[r.i]; h += '<div class="lti' + (r.ty ? ' lti-typ' : '') + '" data-ltopen="s' + r.i + '"><span class="lta" style="background:' + o.k + '">' + esc(o.n.charAt(0)) + '<i></i></span><div><b>' + esc(o.n) + ' <span>· ' + esc(o.c) + ' ·</span> <em>' + esc(o.t) + '</em></b><small>' + (r.ty || typedNow(D['s' + r.i]) ? '<span class="ltty"><i></i><i></i><i></i></span> is typing' : esc(o.s)) + '</small>' + (function () { var z = stat(r.i); return '<span class="ltchip ' + z[1] + '">' + z[0] + '</span>'; })() + '</div><time>' + ago(r.a) + '</time></div>'; });
    }
    h += '</div>';
    if (!real()) h += '<div style="display:flex;justify-content:flex-end">'+(window.ctInfo?ctInfo('Sample','Sample. These are the people on the Home card. Tap one to see the conversation and join it.'):'')+'</div>';
    return h;
  }
  function typing(c) { if (!c.sample) return false; if (typedNow(c)) return true; var r = srows().filter(function (x) { return 's' + x.i === c.id; })[0]; return !!(r && r.ty) && !c.joined; }
  /* Dec 11 (Ezekiel): a tiny face beside each bubble: Esther's headshot on the assistant's, the homeowner's initial in their circle on theirs */
  function hav(c) { return '<span class="ltav" style="background:' + (c.k || '#2F6FE0') + '">' + esc((c.name || '?').charAt(0)) + '</span>'; }
  var HINT = '<div class="lthint"><svg viewBox="0 0 30 30" aria-hidden="true"><path d="M15 2 27 17h-8v11H11V17H3z" fill="#E11D2E" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg></div>', HINTD = HINT.replace('lthint', 'lthint dn');
  var AAV = '<img class="ltav" src="/assets/esther-face.png" alt="">';
  function convHtml(c) {
    var h = '<div class="ltc"><div class="lth"><button class="ltb" data-ltback aria-label="Back">&#8249;</button><span class="lta"' + (c.k ? ' style="background:' + c.k + '"' : '') + '>' + esc((c.name || '?').charAt(0)) + '<i></i></span><div><b>' + esc(c.name) + '</b><small>' + esc([c.town, c.topic].filter(Boolean).join(' · ') || 'On your website now') + (c.sample ? ' · Sample' : '') + '</small></div>' + (c.binder ? '<button class="ltbn" data-ltbinder aria-label="Open ' + esc(String(c.name).split(' ')[0]) + '\'s claim folder"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>Binder</button>' : '') + (PRO[c.id] && !PRO[c.id].cl ? '<button class="ltb" data-ltpm aria-label="More"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg></button>' : '') + '</div><div class="ltm" id="ltm">';
    var hint = c.id === marcusId || c.id === ids.p ? (!c.joined ? 'join' : c.photoNew ? 'photo' : c.calHint ? 'cal' : '') : '', lastP = -1; c.msgs.forEach(function (m, mi) { if (m[0] === 'p') lastP = mi; });
    c.msgs.forEach(function (m, mi) {
      if (m[0] === 'n') h += m[2] === 'binder' ? '<button class="ltnote ltnb" data-ltbinder>' + esc(m[1]) + ' &#8250;</button>' : '<div class="ltnote' + (m[2] === 'appt' ? ' ltna' : '') + '">' + esc(m[1]) + '</div>';
      else if (m[0] === 'times' && m[5]) h += '<div class="ltr me"><div class="ltbub"><b class="ltth">Booker' + (m[3] ? ' answered' : ' sent') + '</b><span class="ltpl">' + (m[3] ? '<i class="on">' + esc(String(c.name).split(' ')[0]) + ' chose ' + esc(slotLong(m[3])) + '</i>' : m[2] === 'none' ? '<i>' + esc(String(c.name).split(' ')[0]) + ' needs another time</i>' : '<i>' + m[1].length + ' open ' + (cad().win ? 'windows' : 'times') + ' sent. Waiting for ' + esc(String(c.name).split(' ')[0]) + '.</i>') + '</span></div></div>';
      else if (m[0] === 'times') h += '<div class="ltr ' + (m[4] ? 'a' : 'me') + '">' + (m[4] ? AAV : '') + '<div class="ltbub"><b class="ltth">' + (m[4] ? 'Your assistant offered ' + (cad().win ? 'windows' : 'times') + ' to ' + esc(String(c.name).split(' ')[0]) : (cad().win ? 'Windows' : 'Times') + ' for ' + esc(String(c.name).split(' ')[0]) + ' to choose') + '</b><span class="ltpl">' + m[1].map(function (x) { return '<i' + (m[3] && m[3].date === x.date && m[3].time === x.time ? ' class="on"' : '') + '>' + esc(slotLbl(x)) + '</i>'; }).join('') + '</span></div></div>';
      else if (m[0] === 'p') h += '<div class="ltr h">' + hav(c) + '<div class="ltbub"><span class="ltph">' + (m[2] && m[2].length ? m[2].map(function (u) { return '<img src="' + esc(u) + '" alt="Photo she sent" loading="lazy">'; }).join('') : '<i></i><i></i>') + '</span>' + esc(m[1]) + '</div></div>' + (hint === 'photo' && mi === lastP ? HINT : '');
      else h += '<div class="ltr ' + m[0] + '">' + (m[0] === 'a' ? AAV : m[0] === 'h' ? hav(c) : '') + '<div class="ltbub">' + (m[0] === 'a' ? '<small>' + esc(c.asst || 'Your assistant') + '</small>' : '') + esc(m[1]) + '</div></div>';
    });
    if (typing(c)) h += '<div class="ltr h">' + hav(c) + '<div class="ltbub"><span class="ltty"><i></i><i></i><i></i></span> <small class="lttl">' + esc(String(c.name).split(' ')[0]) + ' is typing…</small></div></div>';
    if (c.loading) h += '<div class="ltnote">Loading the conversation…</div>';
    h += '</div><div class="ltf">';
    if (c.joined) {
      /* Dec 11 (Ezekiel): a quick button that has done its job goes away. Set appointment is there from the moment the adjuster joins. */
      if (c.pick) h += pickHtml(c);
      else if (hint === 'cal') h += HINTD;
      h += '<div class="lts"><button type="button" class="ltcal' + (c.appt ? ' ok' : '') + '" data-ltappt aria-label="' + (c.appt ? 'Appointment set' : 'Set appointment') + '"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>' + (c.appt ? '<path d="M9 15.2l2.2 2.2L15.5 13"/>' : '') + '</svg></button><input type="text" id="ltin" maxlength="600" placeholder="Type to ' + esc(String(c.name).split(' ')[0]) + '…" aria-label="Type your message" value="' + esc(c.draft || '') + '"><button type="button" class="ltsd" data-ltsay aria-label="Send"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 3 10 14"/><path d="M21 3l-7 18-4-7-7-4z"/></svg></button></div>';
    }
    else if (!c.sample && c.offered && !c.asked && c.answer !== 'yes') h += '<button class="ltgo" disabled>' + (c.answer === 'no' ? 'Not right now, she said' : 'Asked · waiting on her yes') + '</button>';
    else h += (hint === 'join' ? HINTD : '') + '<button class="ltgo" data-ltjoin>Join the chat</button>';
    return h + '</div></div>';
  }
  function html() { var c = cur(); clearTimeout(poll); if (c && !c.sample && openId) poll = setTimeout(function () { if (openId === c.id) { c.t = 0; rconv(c.sid); } }, 4500); return c ? (c.mine && c.joined ? convHtml(c).replace('<div class="ltc">', '<div class="ltc"><div class="ltown">You have this conversation</div>') : convHtml(c)) : listHtml(); }
  function paint() { try { if (window.__ctMsg) window.__ctMsg.refresh(); } catch (e) {} setTimeout(function () { var m = document.getElementById('ltm'); if (m) m.scrollTop = m.scrollHeight; }, 30); }

  /* open Messages on the Live now tab, optionally with one conversation open */
  function openLive(id) { openId = id || null; seen(id); if (window.__ctMsg) window.__ctMsg.filter('live'); else C.go('messages'); setTimeout(paint, 60); }
  window.ctLiveTab = { /* Dec 21: the back office 'other side' phones read the open conversation through these two */ bookAppt: function (a) { a.label = apLine(a); a.id = 'a' + Date.now(); APPTS.push(a); APPTS.sort(function (x, y) { return (x.date + x.time) < (y.date + y.time) ? -1 : 1; }); return a.label; }, bookerAnswer: function (id, sl) { var c = id && (D[id] || (/^s\d+$/.test(id) && pool()[+id.slice(1)] && sconv(+id.slice(1)))); var t = c && lastTimes(c); if (!t || !t[5] || t[3] || !sl) return false; if (!sl.long) sl = mkSlot(sl.date, +String(sl.time).slice(0, 2), sl.end ? +String(sl.end).slice(0, 2) : 0); c.msgs.push(['h', sl.label]); timeChosen(c, sl); return true; }, bookerNone: function (id) { var c = id && (D[id] || (/^s\d+$/.test(id) && pool()[+id.slice(1)] && sconv(+id.slice(1)))); var t = c && lastTimes(c); if (!t || !t[5] || t[3] || t[2] === 'none') return false; c.msgs.push(['h', 'None of these']); timesNone(c); return true; }, openSlots: function () { return openSlots(null, 14); }, homeSent: function (id, t) { var c = id && (D[id] || (/^s\d+$/.test(id) && pool()[+id.slice(1)] && sconv(+id.slice(1)))); if (!c || !t) return false; c.msgs.push(['h', String(t)]); paint(); return true; }, openId: function () { return openId; }, hoSrc: function (id) { var c = id && (D[id] || (/^s\d+$/.test(id) && pool()[+id.slice(1)] && sconv(+id.slice(1)))); if (!c) return null; var bt = lastTimes(c); return { name: c.name, claim: c.topic || '', appt: c.appt && c.appt.label ? c.appt.label : '', bk: bt && bt[5] ? { slots: bt[1], state: bt[3] ? 'done' : bt[2] === 'none' ? 'none' : 'wait', pick: bt[3] || null } : null, msgs: (c.msgs || []).map(function (m) { return m[0] === 'me' ? ['c', m[1]] : m[0] === 'p' ? ['h', '[photo]', m[2] || []] : m[0] === 'h' || m[0] === 'a' ? [m[0], m[1]] : null; }).filter(Boolean) }; }, insurerEmail: function (i) { var c = sconv(i); drop('Insurer email', 'Filed in ' + String(c.name).split(' ')[0] + '\'s binder', c.id, 0, 'insurer', String(c.name).split(' ')[0], 2); }, escMs: function (m) { var o = nsw(); o.t = m; nSave(o); }, seen: seen, binderSaved: binderSaved, proRows: proRows, proCount: proCount, proArchN: proArchN, isPro: isPro, forget: function (i) { delete D['s' + i]; delete PPL['s' + i]; delete PRO['s' + i]; }, isContractor: function (id) { var c = id && (D[id] || (/^s\d+$/.test(id) && pool()[+id.slice(1)] && sconv(+id.slice(1)))); return !!(c && (c.contractor || c.role === 'contractor' || c.kind === 'contractor')); }, takeCase: takeCase, note: function (k, pid, l, a, b) { if (!pNote(k, pid, l, a, b)) return null; syncBanner(); var K = sk(k); return GK.indexOf(K) >= 0 ? { n: stage(K).n, lv: stage(K).n > 1 ? nLv(K) : nLv(k), k: K } : { n: 1, lv: nLv(K), k: null }; }, rename: function (from, to, l) { if (PPL[from] && !PPL[to]) { PPL[to] = PPL[from]; PPL[to].id = /^s\d+$/.test(to) ? to : null; PPL[to].l = l || PPL[to].l; delete PPL[from]; } }, stage: stage, group: function (k) { grpSheet(k); }, banner: function (a, b, id, k, who, pid, mode) { drop(a, b, id, 0, k, who, mode || 1, pid); }, typing: function (i) { var c = sconv(i), first = String(c.name).split(' ')[0]; c.typingUntil = Date.now() + 3600; if (!c.typedNote) { c.typedNote = 1; drop(first + ' is typing to your assistant', 'Nothing to do.', c.id, 0, 'typing', first); } paint(); setTimeout(paint, 3800); }, push: function (i, m) { var c = sconv(i); if (m[0] === 'h' || m[0] === 'p') c.typingUntil = 0; c.msgs.push(m); if (m[0] === 'h' && c.negot && !c.appt) negot(c, m[1]); if (openId === 's' + i) paint(); }, joined: function (i) { return !!sconv(i).joined; }, timeChosen: function (i, sl) { var c = sconv(i); if (!sl.long) sl = mkSlot(sl.date, +String(sl.time).slice(0, 2), sl.end ? +String(sl.end).slice(0, 2) : 0); c.msgs.push(['h', sl.label]); timeChosen(c, sl); }, timesNone: function (i) { var c = sconv(i); c.msgs.push(['h', 'None of these']); timesNone(c); }, html: html, count: count, cadLine: cadLine, cadSheet: cadSheet, nOn: nOn, nLine: nLine, nSheet: nSheet, nLv: nLv, snd: snd, arrive: arrive, open: openLive, appt: function (o) { return apptFor(o); }, pickIn: function (o) { return pickIn(o); }, formName: function () { return form && form.name ? String(form.name) : ''; } };

  /* ---------- pick-three scheduling (Ezekiel Dec 19) ----------
     The calendar icon in the Live thread opens a small picker: a week strip, time chips, up to three picks, one Send times.
     The homeowner gets ONE message with those times as buttons; one tap confirms and the appointment is set the usual way
     (ctApptMade: claim folder issued). Availability here is sample; Google Calendar sync is on the roadmap. */
  /* ---------- appointment cadence (Ezekiel Dec 19) ----------
     Each adjuster sets their own days, window length and hours in Settings > My appointment windows. His own: Mon to Fri, five 2-hour arrival windows, 8 AM to 6 PM.
     The picker in the Live thread reads it, and the homeowner's wording follows it. Real accounts will save it server side. */
  var CADK = 'ct_cad_demo' + (window.top !== window.self ? '_f' : '');
  var CAD0 = { days: [1, 2, 3, 4, 5], len: 2, start: 8, end: 18, win: 1 };
  function cad() { var o = null; try { o = JSON.parse(localStorage.getItem(CADK) || 'null'); } catch (e) {} if (!o || !o.days || !o.days.length) return JSON.parse(JSON.stringify(CAD0)); o.len = Math.min(3, Math.max(1, +o.len || 2)); o.start = +o.start; o.end = +o.end; if (!(o.end > o.start)) { o.start = 8; o.end = 18; } o.win = o.win === 0 ? 0 : 1; return o; }
  /* notification switches: one per event type, saved with the other sample settings */
  var NSK = 'ct_nsw_demo' + (window.top !== window.self ? '_f' : '');
  var NEV = [['watch', 'People are watching'], ['box', 'Someone chose a box'], ['name', 'Someone left a name'], ['typing', 'People are typing'], ['talking', 'Your assistant is talking with someone'], ['photos', 'Someone uploaded photos'], ['picked', 'Someone picked a time'], ['other', 'Someone needed other times'], ['saved', 'Someone saved the claim folder'], ['booked', 'Booked'], ['insurer', 'Insurer email'], ['arrive', 'A new person arrives']];
  var NPRE = { all: NEV.map(function (e) { return e[0]; }), imp: ['name', 'saved', 'photos', 'booked', 'other'], quiet: ['booked'] };
  /* one level per event: b = blue, nothing to do, silent. w = white, normal, quiet sound. g = gold, needs him now, strong sound. Change a level here and every banner, lock notice and Settings dot follows. */
  /* one colour per event, set by him in My notifications; these are the defaults. blue = needs a look, silent; gold = needs him now; white = filed, nothing to do */
  var NLV = { saved: 'b', watch: 'b', box: 'b', name: 'g', typing: 'b', talking: 'b', photos: 'g', picked: 'b', other: 'b', booked: 'b', arrive: 'b', insurer: 'w' };
  var FORCE = null;
  function nLv(k) { if (FORCE) return FORCE; var o = null; try { o = nsw().lv; } catch (e) {} return (o && o[k]) || NLV[k] || 'b'; }
  /* blue that nobody opens comes back gold after his timer (default 15 min). Visitor counts do not escalate. */
  var SEEN = {}, ESC = {};
  /* several screens, one account: opening on one clears it on every screen, and the blue-to-gold timer runs once (the screen that saw it first owns it) */
  var BC = null; try { if (window.BroadcastChannel) BC = new BroadcastChannel('ct_live_screens'); } catch (e) {}
  function clearKey(key) { SEEN[key] = 1; try { var b = document.getElementById('ltdrop'); if (b && b.getAttribute('data-k') === key) b.remove(); } catch (e) {} }
  function seen(key, fromOther) { if (!key) return; clearKey(key); if (!fromOther && BC) { try { BC.postMessage({ t: 'seen', k: key }); } catch (e) {} } }
  if (BC) BC.onmessage = function (e) { var m = e.data || {}; if (m.t === 'seen') clearKey(m.k); else if (m.t === 'gold' && !SEEN[m.k]) { ESC[m.k] = 1; FORCE = 'g'; try { drop(m.a, m.b, m.id, 0, m.kind, m.who, 2); } finally { FORCE = null; } } else if (m.t === 'own') ESC[m.k] = 1; };
  function escAfter() { var o = nsw(); return (o.t || 15) * 60000; }
  function escalate(a, b, id, kind, who, ms) {
    var key = id || kind; if (!key || SEEN[key] || ESC[key] || /^(watch|box|typing|arrive)$/.test(kind)) return; ESC[key] = 1;
    if (BC) { try { BC.postMessage({ t: 'own', k: key }); } catch (e) {} }
    setTimeout(function () { if (SEEN[key]) return; if (BC) { try { BC.postMessage({ t: 'gold', k: key, a: a, b: b, id: id, kind: kind, who: who }); } catch (e) {} } FORCE = 'g'; try { drop(a, b, id, 0, kind, who, 2); } finally { FORCE = null; } }, ms || escAfter());
  }
  function snd(lv) {
    if (lv === 'b') return;
    try { (window.ctSndLog = window.ctSndLog || []).push(lv); } catch (e) {}
    try {
      var A = window.AudioContext || window.webkitAudioContext; if (!A) return; var x = snd.x || (snd.x = new A()); if (x.resume) x.resume(); var t = x.currentTime, g = lv === 'g' ? 0.2 : 0.06;
      (lv === 'g' ? [[660, 0, 0.16], [990, 0.18, 0.24]] : [[880, 0, 0.12]]).forEach(function (n) { var o = x.createOscillator(), v = x.createGain(); o.type = 'sine'; o.frequency.value = n[0]; v.gain.setValueAtTime(g, t + n[1]); v.gain.exponentialRampToValueAtTime(0.0001, t + n[1] + n[2]); o.connect(v); v.connect(x.destination); o.start(t + n[1]); o.stop(t + n[1] + n[2] + 0.02); });
    } catch (e) {}
  }
  function nsw() { var o = null; try { o = JSON.parse(localStorage.getItem(NSK) || 'null'); } catch (e) {} if (!o || !o.on) o = { p: 'all', on: NPRE.all.slice() }; return o; }
  function nSave(o) { try { localStorage.setItem(NSK, JSON.stringify(o)); } catch (e) {} }
  function nOn(k) { return nsw().on.indexOf(k) >= 0; }
  function nLine() { var o = nsw(); return o.p === 'all' ? 'Everything' : o.p === 'imp' ? 'Important only' : o.p === 'quiet' ? 'Quiet, booked only' : o.on.length + ' of ' + NEV.length + ' on'; }
  function cadSave(o) { try { localStorage.setItem(CADK, JSON.stringify(o)); } catch (e) {} }
  function wins(o) { var r = [], s; if (o.win) { for (s = o.start; s + o.len <= o.end; s += o.len) r.push([s, s + o.len]); } else for (s = o.start; s < o.end; s++) r.push([s, 0]); return r; }
  function t2(h) { return ('0' + h).slice(-2) + ':00'; }
  function h12(h) { return (h + 11) % 12 + 1; }
  function ap(h) { return h < 12 ? 'AM' : 'PM'; }
  function slotEnd(x) { return x.end ? +String(x.end).slice(0, 2) : 0; }
  function chipLbl(s, e) { return e ? h12(s) + (ap(s) !== ap(e) ? ' ' + ap(s) : '') + '-' + h12(e) + ' ' + ap(e) : h12(s) + ' ' + ap(s); }
  function slotLbl(x) { var d = pd(x.date), s = +String(x.time).slice(0, 2); return (d ? DN[d.getDay()] : '') + ' ' + chipLbl(s, slotEnd(x)); }
  function slotLong(x) { var d = pd(x.date), s = +String(x.time).slice(0, 2), e = slotEnd(x), dn = d ? DN[d.getDay()] : ''; return e ? dn + ', between ' + h12(s) + (ap(s) !== ap(e) ? ' ' + ap(s) : '') + ' and ' + h12(e) + ' ' + ap(e) : dn + ' at ' + h12(s) + ' ' + ap(s); }
  function mkSlot(d, s, e) { var o = { date: d, time: t2(s), end: e ? t2(e) : '' }; o.label = slotLbl(o); o.long = slotLong(o); return o; }
  function cadLine() { var o = cad(), D = o.days.slice().sort(), nm = D.join() === '1,2,3,4,5' ? 'Mon to Fri' : D.map(function (d) { return DN[d]; }).join(', '); return nm + ' · ' + (o.win ? o.len + '-hour windows' : 'exact times') + ' · ' + h12(o.start) + ' ' + ap(o.start) + ' to ' + h12(o.end) + ' ' + ap(o.end); }
  function pkDays() { var o = cad(), r = [], x = new Date(), n = Math.min(o.days.length, 7); for (var i = 1; i <= 21 && r.length < n; i++) { var y = new Date(x.getFullYear(), x.getMonth(), x.getDate() + i); if (o.days.indexOf(y.getDay()) >= 0) r.push(iso(y)); } return r; }
  function takenAt(date, time) { return APPTS.some(function (a) { return a.date === date && a.time === time; }); }
  function isBusy(date, s) { var k = Math.floor(pd(date).getTime() / 864e5); return (k * 2 + s * 3) % 7 === 0 || takenAt(date, t2(s)); }
  function nextOpen(c, n) { var o = cad(), W = wins(o), out = [], x = new Date(), ref = c.refused || []; for (var i = 1; i <= 28 && out.length < n; i++) { var y = new Date(x.getFullYear(), x.getMonth(), x.getDate() + i); if (o.days.indexOf(y.getDay()) < 0) continue; var d = iso(y); for (var j = 0; j < W.length && out.length < n; j++) { if (isBusy(d, W[j][0]) || ref.indexOf(d + '|' + t2(W[j][0])) >= 0) continue; out.push(mkSlot(d, W[j][0], W[j][1])); } } return out; }
  /* Dec 22 (Ezekiel): SEND TIMES IS THE BOOKER. The adjuster keeps his calendar honest: every open time on it is a time he can keep.
     One tap sends the insured the ENTIRE open calendar (next two weeks); the insured picks one; that answer issues the claim folder and moves the person to Clients.
     Availability is the sample calendar here (his appointment windows minus what is taken). Real calendar sync is back end: window.ctCalendarOpen(from, days) is the hook; when it exists it replaces the sample list. */
  function openSlots(c, days) {
    var o = cad(), W = wins(o), out = [], x = new Date(), ref = (c && c.refused) || [];
    if (window.ctCalendarOpen) { try { var r = window.ctCalendarOpen(iso(x), days || 14); if (r && r.length) return r.map(function (z) { return mkSlot(z.date, +String(z.time).slice(0, 2), z.end ? +String(z.end).slice(0, 2) : 0); }); } catch (e) {} }
    for (var i = 1; i <= (days || 14); i++) { var y = new Date(x.getFullYear(), x.getMonth(), x.getDate() + i); if (o.days.indexOf(y.getDay()) < 0) continue; var d = iso(y); W.forEach(function (w) { if (isBusy(d, w[0]) || ref.indexOf(d + '|' + t2(w[0])) >= 0) return; out.push(mkSlot(d, w[0], w[1])); }); }
    return out;
  }
  function bkDays(sl) { var by = {}, ord = []; sl.forEach(function (z) { if (!by[z.date]) { by[z.date] = []; ord.push(z.date); } by[z.date].push(z); }); return ord.map(function (d) { return [d, by[d]]; }); }
  function bkList(sl, pick) { return bkDays(sl).map(function (g) { var d = pd(g[0]); return '<div class="ltbkd"><b>' + DN[d.getDay()] + ' ' + (d.getMonth() + 1) + '/' + d.getDate() + '</b><span>' + g[1].map(function (z) { return '<i' + (pick && pick.date === z.date && pick.time === z.time ? ' class="on"' : '') + '>' + esc(chipLbl(+z.time.slice(0, 2), slotEnd(z))) + '</i>'; }).join('') + '</span></div>'; }).join(''); }
  function pickHtml(c) {
    var first = String(c.name).split(' ')[0], sl = openSlots(c, 14);
    return '<div class="ltpk"><div class="ltpkh"><b>Send your open calendar to ' + esc(first) + '</b><button type="button" class="ltpkx" data-ltpkx aria-label="Close">&#215;</button></div>' +
      '<p class="ltbkp">' + (sl.length ? esc(first) + ' sees these ' + sl.length + ' open ' + (cad().win ? 'windows' : 'times') + ' and picks one. Keep only times you can keep.' : 'Nothing is open in the next two weeks. Open times in Settings, My appointment windows.') + '</p>' +
      '<div class="ltbk">' + bkList(sl) + '</div>' +
      '<div class="ltpkf"><span>Next 2 weeks</span><button type="button" data-ltpksend' + (sl.length ? '' : ' disabled') + '>Send booker</button></div></div>';
  }
  /* Dec 19: the same pick-three picker as a sheet over any Messages conversation (calendar icon beside the message box); Send puts the times into that conversation's message box and sends */
  var PKS = null;
  function pickIn(o) {
    o = o || {}; var host = o.host; if (!host) return; if (PKS) { PKS.el.remove(); PKS = null; }
    var el = document.createElement('div'); el.id = 'ltpks'; PKS = { c: { name: o.name || '', id: o.msgId || '', pick: { day: 0, sel: [] }, msgs: [], sample: 1 }, el: el }; host.appendChild(el); pksDraw();
  }
  function pksDraw() { if (PKS) PKS.el.innerHTML = pickHtml(PKS.c); }
  function pksClose() { if (PKS) { PKS.el.remove(); PKS = null; } }
  function pksClick(t, e) {
    var c = PKS.c, x; e.stopPropagation();
    if (t.closest('[data-ltpkx]')) return pksClose();
    if ((x = t.closest('[data-ltpkd]'))) { c.pick.day = +x.getAttribute('data-ltpkd'); return pksDraw(); }
    if ((x = t.closest('[data-ltpkt]'))) { if (x.disabled) return; var k = x.getAttribute('data-ltpkt'), ix = c.pick.sel.indexOf(k); if (ix >= 0) c.pick.sel.splice(ix, 1); else if (c.pick.sel.length < 3) c.pick.sel.push(k); return pksDraw(); }
    if (t.closest('[data-ltpksend]')) {
      var mid = c.id, sl = openSlots(c, 14); pksClose(); if (sl.length && window.__ctMsg && window.__ctMsg.bookerSend) window.__ctMsg.bookerSend(mid, sl);
    }
  }
  function lastTimes(c) { for (var i = c.msgs.length - 1; i >= 0; i--) if (c.msgs[i][0] === 'times') return c.msgs[i]; return null; }
  var arrived = 0, arrT = 0, marcusId = '';
  function offerSim(c, slots) {
    var nf = c.id === marcusId && !c.autoSent;
    setTimeout(function () { if (nf) { c.msgs.push(['h', 'None of these']); timesNone(c); paint(); } else { var pick = slots[Math.min(1, slots.length - 1)]; c.msgs.push(['h', pick.label]); timeChosen(c, pick); } }, nf ? 2200 : 1800);
  }
  function sendTimes(c) {
    var slots = openSlots(c, 14); c.pick = null; var first = String(c.name).split(' ')[0];
    if (!slots.length) { toast('Nothing open', 'Open some times in My appointment windows.'); return paint(); }
    if (!c.sample) { say('My open calendar for the next two weeks: ' + slots.slice(0, 12).map(function (x) { return x.label; }).join(', ') + '. Reply with the one that works.'); return; }
    c.msgs.push(['times', slots, 'wait', null, null, 1]); c.msgs.push(['n', 'Booker sent. Your assistant has it.']); c.calHint = 0; c.bk = 1; paint();
    /* nothing answers by itself: the insured answers it on the homeowner phone (or the site demo's sample homeowner does) */
    try { if (window.ctLiveTimes) window.ctLiveTimes(slots, c.id, '', !!cad().win, 1); } catch (e) {}
  }
  function timeChosen(c, slot) {
    if (!slot.long) slot = mkSlot(slot.date, +String(slot.time).slice(0, 2), slot.end ? +String(slot.end).slice(0, 2) : 0);
    var t = lastTimes(c); if (t) { t[2] = 'done'; t[3] = slot; }
    if (!c.appt) drop(String(c.name).split(' ')[0] + ' picked a ' + (cad().win ? 'window' : 'time'), slotLbl(slot) + ' · your assistant is confirming it', c.id, 0, 'picked');
    var first = String(c.name).split(' ')[0], a = { name: String(c.name || ''), address: c.addr || smpAddr(c.town ? c.town + ', FL' : ''), phone: c.phone || '', date: slot.date, time: slot.time, end: slot.end || '', kind: 'in_person', convId: c.id, sid: '', topic: c.topic || '', sample: true };
    a.label = apLine(a);
    var msgs = c.msgs.map(function (m) { return m[0] === 'me' ? ['c', m[1]] : m[0] === 'p' ? ['h', '[photo]', m[2] || []] : m[0] === 'times' || m[0] === 'n' ? ['n', m[0] === 'n' ? m[1] : 'Times offered'] : [m[0], m[1]]; }).concat([['n', 'Appointment set · ' + a.label]]);
    if (c.appt) { a.id = c.appt.id; var ai = APPTS.map(function (x) { return x.id; }).indexOf(a.id); if (ai >= 0) APPTS[ai] = a; c.appt = JSON.parse(JSON.stringify(a)); c.draft = ''; c.msgs.push(['n', 'Appointment changed · ' + a.label, 'appt']); toast('Appointment changed', 'It\'s updated on your calendar.'); return paint(); }
    window.ctApptMade({ sample: 1, convId: c.id, name: a.name, address: a.address, topic: a.topic, msgs: msgs, label: a.label }).then(function (r) {
      if (!r || !r.ok) { toast('Not saved', 'Try again.'); return; }
      a.id = 'a' + Date.now(); APPTS.push(a); APPTS.sort(function (x, y) { return (x.date + x.time) < (y.date + y.time) ? -1 : 1; });
      c.appt = JSON.parse(JSON.stringify(a)); c.qVisit = 1; c.binder = r.id || c.binder; c.draft = '';
      c.msgs.push(['n', 'Appointment set · ' + a.label, 'appt']); c.msgs.push(['n', 'Claim folder issued to ' + first, 'binder']);
      toast('Appointment set', first + ' is a client now, with a claim folder.'); var bkm = lastTimes(c); if (bkm && bkm[5]) takeCase(c.id, true); paint(); arriveLater(3500, 'm'); setTimeout(function () { try { window.ctLiveTab.insurerEmail(+c.id.slice(1)); } catch (e) {} }, 9000);
      var bl = slot.label.replace(' ', ', '); try { if (window.ctLiveBooked) window.ctLiveBooked(c.id, first, bl); } catch (e) {} drop(first + ' is booked: ' + bl, 'Tap to see', c.id, 0, 'booked');
    });
  }
  /* the homeowner says none of these. The adjuster may have put the phone away, so Esther does not wait on him: she offers the next three open windows, then a call or text. */
  function timesNone(c) {
    var t = lastTimes(c), first = String(c.name).split(' ')[0], o = cad(), kind = o.win ? 'windows' : 'times';
    if (t) { t[2] = 'none'; c.refused = (c.refused || []).concat(t[1].map(function (x) { return x.date + '|' + x.time; })); }
    if (t && t[5]) { c.negot = 1; c.msgs.push(['n', first + ' needs another time. Your assistant is talking with ' + first + '.']); say2(c, 'No problem, ' + first + '. Which day or time works for you?'); drop(first + ' needs another time', 'Your assistant has it.', c.id, 0, 'other'); return paint(); }
    var nx = c.autoSent ? [] : nextOpen(c, 3);
    if (nx.length) {
      c.autoSent = 1; c.msgs.push(['n', first + ' needed other times. Three more sent.']); c.msgs.push(['times', nx, 'wait', null, 'esther']);
      var ok = false; if (window.ctLiveTimes) { try { ok = window.ctLiveTimes(nx, c.id, 'esther', !!o.win); } catch (e) {} }
      if (!ok) offerSim(c, nx);
      drop(first + ' needed other times', 'Three more sent.', c.id, 0, 'other');
    } else if (c.negot) {
      say2(c, 'Which day or time?');
    } else {
      c.negot = 1; c.msgs.push(['n', 'Your assistant has it from here.']);
      var ok2 = false; if (window.ctLiveCall) { try { ok2 = window.ctLiveCall(c.id); } catch (e) {} }
      if (!ok2) setTimeout(function () { c.msgs.push(['h', 'Thursday afternoon?']); negot(c, 'Thursday afternoon?'); paint(); }, 2400);
      drop('Your assistant has ' + first, 'Nothing to do.', c.id, 0, 'talking');
    }
    paint();
  }
  var DNL = { sun: 0, sunday: 0, mon: 1, monday: 1, tue: 2, tues: 2, tuesday: 2, wed: 3, wednesday: 3, thu: 4, thur: 4, thurs: 4, thursday: 4, fri: 5, friday: 5, sat: 6, saturday: 6 };
  var DFULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function listTxt(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' or ' + a[a.length - 1]; }
  function say2(c, text, slots) {
    var ok = false; if (window.ctLiveEsther) { try { ok = window.ctLiveEsther(text, slots || [], c.id, !!cad().win); } catch (e) {} }
    if (slots && slots.length) { c.msgs.push(['times', slots, 'wait', null, 'esther']); if (!ok) offerSim(c, slots); }
    return ok;
  }
  /* the assistant negotiates the time in plain chat from the open windows (sample: simple keyword matching) */
  function negot(c, text) {
    var q = String(text || '').toLowerCase(), o = cad(), W = wins(o), first = String(c.name).split(' ')[0], ref = c.refused || [];
    var dm = /\b(monday|mon|tuesday|tues|tue|wednesday|wed|thursday|thurs|thur|thu|friday|fri|saturday|sat|sunday|sun)\b/.exec(q), dow = dm ? DNL[dm[1]] : -1, wk = /weekend/.test(q), tom = /tomorrow/.test(q), nxt = /next week/.test(q), am = /morning/.test(q), pm = /afternoon|evening|after lunch/.test(q);
    var x = new Date(), out = [], offDay = false, mon0 = new Date(x.getFullYear(), x.getMonth(), x.getDate() + ((8 - x.getDay()) % 7 || 7));
    for (var i = 1; i <= 28 && out.length < 3; i++) {
      var y = new Date(x.getFullYear(), x.getMonth(), x.getDate() + i), dd = y.getDay();
      if (dow >= 0 && dd !== dow) continue; if (wk && dd !== 6 && dd !== 0) continue; if (tom && i !== 1) continue; if (nxt && y < mon0) continue;
      if (o.days.indexOf(dd) < 0) { if (dow >= 0 || wk || tom) offDay = true; continue; }
      var d = iso(y);
      W.forEach(function (w) { if (out.length >= 3) return; if (am && w[0] >= 12) return; if (pm && w[0] < 12) return; if (isBusy(d, w[0]) || ref.indexOf(d + '|' + t2(w[0])) >= 0) return; out.push(mkSlot(d, w[0], w[1])); });
      if (out.length && (dow >= 0 || tom)) break;
    }
    if (!out.length) { out = nextOpen(c, 3); say2(c, 'Three more ' + (cad().win ? 'windows' : 'times') + ':', out); return; }
    var same = out.every(function (z) { return z.date === out[0].date; });
    var line = same ? DFULL[pd(out[0].date).getDay()] + ' I have ' + listTxt(out.map(function (z) { return chipLbl(+z.time.slice(0, 2), slotEnd(z)); })) + '.' : 'Here is what is open: ' + listTxt(out.map(function (z) { return z.label; })) + '.';
    say2(c, 'Three more ' + (cad().win ? 'windows' : 'times') + ':', out);
  }
  /* drop-down banner inside the app: new person, new times, tap to open that thread */
  /* one person model: every homeowner is in exactly one stage; the badges are live head counts per stage */
  var STAGES = ['watch', 'box', 'typing', 'name', 'saved', 'photos', 'picked', 'booked']; /* the one stage order table */
  var SORD = { watch: 0, arrive: 0, box: 1, typing: 2, name: 3, saved: 4, photos: 5, picked: 6, booked: 7 };
  var GK = ['watch', 'typing', 'photos']; /* stages that group; name, picked and booked stay per person */
  var GT = { watch: ['People are watching', 'Your Attention video is playing.'], typing: ['People are typing', 'Nothing to do.'], photos: ['People sent photos', 'Tap to look.'] };
  var SCHIP = { watch: 'Watching', box: 'Chose a box', typing: 'Typing', photos: 'Photos', picked: 'Time picked', saved: 'Binder saved', booked: 'Booked' };
  var PPL = {};
  function sk(kind) { return kind === 'arrive' || kind === 'box' ? 'watch' : kind; }
  function pNote(kind, pid, label, a, b) {
    var o = SORD[kind]; if (o == null || !pid) return false;
    var p = PPL[pid]; if (p && o <= p.o) return false;
    PPL[pid] = { l: label || 'Someone', o: o, s: STAGES[o], k: o <= 1 ? 'watch' : STAGES[o], t: Date.now(), a: a || '', b: b || '', id: /^s\d+$/.test(pid) ? pid : null };
    return true;
  }
  function stage(k) { var m = []; Object.keys(PPL).forEach(function (pid) { var p = PPL[pid]; if (p.k === k) m.push({ l: p.l, a: p.a, b: p.b, id: p.id }); }); return { n: m.length, mem: m, lv: nLv(k) }; }
  function chipOf(pid) { var p = PPL[pid]; return p && SCHIP[p.s] ? SCHIP[p.s] : ''; }
  /* named rows hide while the person is still anonymous (watching, chose a box, typing) */
  /* prospects: the binder is saved on the phone. They stay prospects through photos, time and the booking until the adjuster decides. */
  var PRO = {};
  function isPro(id) { var q = PRO[id]; return !!(q && !q.cl && !q.gone); }
  function proChip(id) { var c = D[id], p = PPL[id]; if (PRO[id] && PRO[id].vis) return 'Visited'; if (c && c.appt) return 'Booked'; return p && SCHIP[p.s] && p.o >= 4 ? SCHIP[p.s] : 'Binder saved'; }
  function proList(arch) { return Object.keys(PRO).filter(function (id) { var q = PRO[id]; return !q.cl && !q.gone && !!q.arch === !!arch && D[id]; }); }
  function proCount() { return proList(0).length; }
  function proRows(arch) {
    return proList(arch).map(function (id) { var c = D[id], o = pool()[+id.slice(1)] || {};
      return '<div class="msi" data-ltpro="' + id + '"><span class="msa">' + esc(String(c.name).charAt(0)) + '</span><div class="msb"><div><b>' + esc(c.name) + '</b><em class="mlat w">' + (arch ? 'Archived' : proChip(id)) + '</em></div><p>' + esc((c.topic || o.t || '')) + '</p><small>' + esc((c.town || o.c || '') + ' · Prospect') + '</small></div></div>'; }).join('');
  }
  function archSheet() {
    var old = document.getElementById('ltcad'); if (old) old.remove();
    var sh = document.createElement('div'); sh.id = 'ltcad'; sh.className = 'ltcad'; document.body.appendChild(sh);
    sh.innerHTML = '<div class="ltcb"><div class="ltcbh"><button type="button" data-cadx class="ltbk" aria-label="Back">&#8249; Back</button><b>Archived</b></div><div class="ltnl">' + (proRows(1) || '<p class="mse">Nobody archived.</p>') + '</div></div>';
    sh.onclick = function (e) { e.stopPropagation(); var x = e.target.closest('[data-ltpro]'); if (e.target === sh || e.target.closest('[data-cadx]')) { sh.remove(); return; } if (x) { var id = x.getAttribute('data-ltpro'); delete PRO[id].arch; sh.remove(); openId = id; if (window.__ctMsg) window.__ctMsg.filter('live'); setTimeout(paint, 60); } };
  }
  function proArchN() { return proList(1).length; }
  function binderSaved(id) {
    var c = D[id] || (/^s\d+$/.test(id) && pool()[+id.slice(1)] && sconv(+id.slice(1))); if (!c || PRO[id]) return; PRO[id] = {}; var f = String(c.name).split(' ')[0];
    pNote('saved', id, f, f + ' saved the claim folder', 'Now a prospect');
    drop(f + ' saved the claim folder', 'Now a prospect', id, 0, 'saved', f, 2); paint(); try { if (window.__ctMsg) window.__ctMsg.refresh(); } catch (e) {}
  }
  function takeCase(id, silent) {
    var c = D[id]; if (!c || !PRO[id]) return; PRO[id].cl = 1; var o = pool()[+id.slice(1)] || {};
    var msgs = c.msgs.map(function (m) { return m[0] === 'me' ? ['c', m[1]] : m[0] === 'p' ? ['h', '[photo]', m[2] || []] : m[0] === 'times' || m[0] === 'n' ? ['n', m[0] === 'n' ? m[1] : 'Times offered'] : [m[0], m[1]]; });
    try { window.__ctMsg.client({ id: 'ap-' + id, name: c.name, city: c.town || o.c || '', topic: c.topic, msgs: msgs, appt: c.appt ? apLine(c.appt) : '' }); } catch (e) {}
    if (silent) { try { window.__ctMsg.refresh(); } catch (e) {} return; }
    toast('Case taken', String(c.name).split(' ')[0] + ' is in Clients now.'); openId = null; if (window.__ctMsg) window.__ctMsg.filter('clients'); 
  }
  function proMenu(id, step) {
    var c = D[id]; if (!c) return; var old = document.getElementById('ltcad'); if (old) old.remove();
    var sh = document.createElement('div'); sh.id = 'ltcad'; sh.className = 'ltcad'; document.body.appendChild(sh); var f = String(c.name).split(' ')[0];
    var ck = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
    var h = '<div class="ltcb"><div class="ltcbh">' + (step ? '<button type="button" class="ltbk" data-pmx="m" aria-label="Back">&#8249; Back</button>' : '') + '<b>' + (step === 'fit' ? 'Not a fit' : step === 'del' ? 'Delete ' + esc(f) + '?' : esc(c.name)) + '</b>' + (step ? '' : '<button type="button" data-cadx aria-label="Close">&#215;</button>') + '</div><div class="ltnl">';
    if (!step) h += '<button type="button" class="ltnr" data-pmx="vis"><b class="ltdot lv-w"></b><span style="flex:1">Mark visited</span><span>&#8250;</span></button><button type="button" class="ltnr" data-pmx="take"><b class="ltdot lv-g"></b><span style="flex:1">Take the case</span><span>&#8250;</span></button><button type="button" class="ltnr" data-pmx="fit"><b class="ltdot lv-b"></b><span style="flex:1">Not a fit</span><span>&#8250;</span></button>';
    if (step === 'fit') h += '<button type="button" class="ltnr" data-pmx="arch"><b class="ltdot lv-b"></b><span style="flex:1">Archive<br><small>Hidden from lists. Kept.</small></span><span>&#8250;</span></button><button type="button" class="ltnr" data-pmx="del"><b class="ltdot lv-g"></b><span style="flex:1">Delete</span><span>&#8250;</span></button>';
    if (step === 'del') h += '<p class="mse" style="margin:8px 0">This removes ' + esc(f) + ' for good. It cannot be undone.</p><button type="button" class="ltgo" data-pmx="delyes">Delete for good</button><button type="button" class="ltgo" style="background:transparent;color:inherit;border:1px solid currentColor" data-pmx="m">Cancel</button>';
    sh.innerHTML = h + '</div></div>';
    sh.onclick = function (e) { e.stopPropagation(); var t = e.target, x = t.closest('[data-pmx]');
      if (t === sh || t.closest('[data-cadx]')) { sh.remove(); return; } if (!x) return; var a = x.getAttribute('data-pmx'); sh.remove();
      if (a === 'm') return proMenu(id); if (a === 'fit') return proMenu(id, 'fit'); if (a === 'del') return proMenu(id, 'del'); if (a === 'take') return takeCase(id);
      if (a === 'vis') { PRO[id].vis = 1; toast('Visited', f + ' is marked visited.'); paint(); try { window.__ctMsg.refresh(); } catch (e) {} return; }
      if (a === 'arch') { PRO[id].arch = 1; toast('Archived', f + ' is hidden from your lists.'); }
      if (a === 'delyes') { PRO[id].gone = 1; toast('Deleted', f + ' is gone.'); }
      openId = null; if (window.__ctMsg) window.__ctMsg.filter('people'); paint(); };
  }
  function anon(r) { var p = PPL['s' + r.i]; return !!(p && p.o < 3) || !!PRO['s' + r.i]; }
  function named() { return srows().filter(function (r) { return !anon(r); }); }
  /* after any move, the banner on screen follows the counts */
  function syncBanner() {
    var d = document.getElementById('ltdrop'); if (!d) return; var k = d.getAttribute('data-g'); if (!k) return;
    var s = stage(k); if (!s.n) { d.remove(); return; }
    var bg = d.querySelector('.ltbdg');
    if (s.n === 1) { d.querySelector('b').textContent = s.mem[0].a; d.querySelector('em').textContent = s.mem[0].b; if (bg) bg.remove(); }
    else { d.querySelector('b').textContent = GT[k][0]; d.querySelector('em').textContent = GT[k][1]; if (!bg) { bg = document.createElement('s'); bg.className = 'ltbdg'; d.appendChild(bg); } bg.textContent = s.n; }
    try { paint(); } catch (e) {}
  }
  function grpSheet(kind) {
    var g = stage(kind); if (!g.n) return;
    var old = document.getElementById('ltcad'); if (old) old.remove();
    var sh = document.createElement('div'); sh.id = 'ltcad'; sh.className = 'ltcad'; document.body.appendChild(sh);
    var h = '<div class="ltcb"><div class="ltcbh"><button type="button" data-cadx class="ltbk" aria-label="Back">&#8249; Back</button><b>' + esc(GT[kind][0]) + '</b></div><div class="ltnl">';
    g.mem.forEach(function (m, ix) { h += '<button type="button" class="ltnr ltgr" data-ltg="' + ix + '"><b class="ltdot lv-' + g.lv + '"></b><span style="flex:1">' + esc(m.l) + '</span><span>&#8250;</span></button>'; });
    sh.innerHTML = h + '</div></div>';
    sh.onclick = function (e) {
      e.stopPropagation(); var t = e.target; if (t === sh || t.closest('[data-cadx]')) { sh.remove(); return; }
      var x = t.closest('[data-ltg]'); if (x) { var m = g.mem[+x.getAttribute('data-ltg')]; sh.remove(); var dd = document.getElementById('ltdrop'); if (dd) dd.remove(); if (m && m.id) openLive(m.id); }
    };
  }
  /* drop-down banner inside the app: new person, new times, tap to open that thread */
  /* desktop Full view: a toast slides in, stays about 3 s, slides off, and waits in the tray; phones keep 25 s */
  function dk() { return window.top === window.self && document.documentElement.classList.contains('ctfull') && window.innerWidth >= 760; }
  function dkOff(d) { if (!dk()) return setTimeout(function () { if (d.parentNode) d.remove(); }, 25000); return setTimeout(function () { d.classList.remove('on'); setTimeout(function () { if (d.parentNode && !d.classList.contains('on')) d.remove(); }, 450); }, d.classList.contains('lv-g') ? 8000 : 3000); }
  function thumbs(id, kind) { try { if (kind !== 'photos' || !dk()) return []; var c = sconv(+String(id).slice(1)), m = c && c.msgs || [], u = []; for (var i = m.length - 1; i >= 0 && !u.length; i--) if (m[i][0] === 'p' && m[i][2]) u = m[i][2].map(function (x) { return typeof x === 'string' ? x : x.url; }); return u.slice(0, 3); } catch (e) { return []; } }
  function trayAdd(a, b, id, lv, n, key, im) { try { if (dk() && window.ctTray) window.ctTray.add({ a: a, b: b, id: id, lv: lv, n: n, key: key, im: im }); } catch (e) {} }
  function drop(a, b, id, arrow, kind, who, noreg, pid) {
    var d = null, g = null, K = sk(kind), moved = false;
    if (kind && !nOn(kind)) return null;
    if (SORD[kind] != null) {
      pid = pid || id || ('x' + (who || a));
      moved = noreg === 1 ? true : noreg ? false : pNote(kind, pid, who || String(a).split(' ')[0], a, b);
      if (moved) { syncBanner(); try { paint(); } catch (e) {} }
      if (moved && GK.indexOf(K) >= 0) g = stage(K); if (g && g.n < 2) g.lv = nLv(kind);
    }
    if (!FORCE && nLv(kind) === 'b' && nOn(kind)) escalate(a, b, id, kind, who);
    try { if (noreg !== 1 && window.ctLockNotify && window.ctLockNotify(a, b, id, kind, g && { n: g.n, lv: g.lv, k: K })) return null; } catch (e) {}
    if (!arrow && openId === id && !(g && g.n > 1)) return null;
    try {
      var n = g ? g.n : 1, lv = g ? g.lv : nLv(kind), grp = n > 1 && GT[K], ttl = grp ? GT[K][0] : a, bd = grp ? GT[K][1] : b;
      var old = document.getElementById('ltdrop'); snd(nLv(kind));
      if (old && g && old.getAttribute('data-g') === K) {
        d = old; d.className = 'ltdrop on lv-' + lv; d.querySelector('b').textContent = ttl; d.querySelector('em').textContent = bd;
        var bg = d.querySelector('.ltbdg'); if (grp) { if (!bg) { bg = document.createElement('s'); bg.className = 'ltbdg'; d.appendChild(bg); } bg.textContent = n; } else if (bg) bg.remove();
        clearTimeout(d._rm); d._rm = dkOff(d); trayAdd(ttl, bd, id, lv, n, grp ? K : a + '|' + b, thumbs(id, kind)); return d;
      }
      if (old) old.remove();
      d = document.createElement('button'); d.type = 'button'; d.id = 'ltdrop'; d.setAttribute('data-k', id || kind || ''); d.className = 'ltdrop lv-' + lv; if (g) d.setAttribute('data-g', K);
      d.innerHTML = '<img src="/assets/app-192.png" alt=""><span><b>' + esc(ttl) + '</b><em>' + esc(bd) + '</em></span>' + thumbs(id, kind).map(function (u) { return '<img class="ltth" alt="" src="' + esc(u) + '">'; }).join('') + (arrow ? '<svg class="ltarr" viewBox="0 0 30 30" aria-hidden="true"><path d="M15 2 27 17h-8v11H11V17H3z" fill="#E11D2E" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>' : '') + (grp ? '<s class="ltbdg">' + n + '</s>' : '');
      d.onclick = function (e) { e.stopPropagation(); if (g && stage(K).n > 1) { d.remove(); grpSheet(K); return; } d.remove(); if (id) openLive(id); };
      document.body.appendChild(d); setTimeout(function () { d.classList.add('on'); }, 30); d._rm = dkOff(d); trayAdd(ttl, bd, id, lv, n, grp ? K : a + '|' + b, thumbs(id, kind));
    } catch (e) {}
    return d;
  }
  /* more homeowners arrive while he is busy: the point of the section is that many of these run at once */
  var arrAt = 0, ids = { m: '', p: '' }, got = { m: 0, p: 0 };
  function arriveLater(ms, who) {
    who = who || 'm'; if (got[who] || real() || (who === 'p' && !got.m)) return;
    var at = Date.now() + ms; if (arrT && arrAt <= at) return; clearTimeout(arrT); arrAt = at; arrT = setTimeout(function () { arrT = 0; arrive(who); }, ms);
  }
  var PH = ['/assets/claimphotos/roof3.jpg', '/assets/claimphotos/house.jpg'];
  var LEADS = {
    m: { n: 'Marcus', t: 'roof leak', k: '#2F6FE0', m: [['h', 'Hi. Our roof is leaking in the back bedroom since the storm.'], ['a', 'I\'m sorry, Marcus. You\'re in the right place. When did you first notice it?'], ['h', 'Yesterday morning.'], ['a', 'That helps. Could you send a photo or two? Your adjuster reads every word of this.']], photo: PH },
    p: { n: 'Priya', t: 'ceiling stain', k: '#8B5CF6', m: [['h', 'Hello. There is a brown stain spreading on our kitchen ceiling.'], ['a', 'I\'m sorry, Priya. You\'re in the right place. When did you first notice it?'], ['h', 'This morning.'], ['a', 'That helps. Could you send a photo or two? Your adjuster reads every word of this.']], photo: ['/assets/claimphotos/house.jpg'] }
  };
  /* Dec 26 (Ezekiel): TAKEOVER STRIP. On duty, a visitor moving toward the adjuster, nobody answering for about 30 s: Esther says please hold and a bright green strip with Take it runs across the top. One tap opens that conversation. Sample waits 12 s. */
  var TAKE_MS = 12000, TW = {};
  function dutyOn() { try { return !!(window.__ctDuty && window.__ctDuty()); } catch (e) { return false; } }
  function takeOff() { var o = document.getElementById('lttake'); if (o) o.remove(); }
  function takeGone(c) { return !c || c.joined || c.left || c.answered; }
  function takeShow(id, first) {
    if (document.getElementById('lttake')) return;
    var c = sconv(+id.slice(1)); c.tkShown = 1;
    if (!c.holdSaid) { c.holdSaid = 1; c.msgs.push(['a', 'Please hold. Your adjuster will be right with you.']); if (openId === id) paint(); }
    var d = document.createElement('div'); d.id = 'lttake'; d.className = 'lttake'; d.setAttribute('role', 'alert'); d.setAttribute('data-k', id);
    d.innerHTML = '<span class="lttk-t">' + esc(first) + ' is waiting</span><button type="button" class="lttk-go" data-lttake>Take it</button><button type="button" class="lttk-x" data-lttakex aria-label="Dismiss"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    document.body.appendChild(d);
  }
  function takeIt(id) {
    var c = sconv(+id.slice(1)); takeOff(); if (!c) return;
    if (!c.joined) { c.joined = true; c.mine = 1; c.msgs.push(['n', 'You took this conversation. Your assistant stepped back.']); arriveLater(14000, 'm'); }
    c.mine = 1; openLive(id);
  }
  function watchTake(id, first) {
    if (TW[id]) return; var t0 = Date.now();
    TW[id] = setInterval(function () {
      var c = sconv(+id.slice(1)), on = !!document.getElementById('lttake');
      if (takeGone(c)) { clearInterval(TW[id]); takeOff(); return; }
      if (!dutyOn()) { if (on) takeOff(); return; }
      if (c.tkX || openId === id) { if (on) takeOff(); return; }
      if (!on && Date.now() - t0 >= TAKE_MS) takeShow(id, first);
    }, 1000);
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-lttake],[data-lttakex]'); if (!t) return; e.stopPropagation(); e.preventDefault();
    var o = document.getElementById('lttake'), id = o && o.getAttribute('data-k');
    if (t.hasAttribute('data-lttakex')) { if (id) sconv(+id.slice(1)).tkX = 1; return takeOff(); }
    if (id) takeIt(id);
  }, true);
  function arrive(who) {
    var L = LEADS[who]; if (!L || got[who] || !window.__lcPool) return; got[who] = 1; var P = window.__lcPool, first = L.n;
    P.push({ n: L.n, c: 'Jacksonville', t: L.t, s: 'Sent ' + L.photo.length + ' photo' + (L.photo.length > 1 ? 's' : ''), k: L.k, asst: 'Your assistant', m: L.m.slice() });
    var i = P.length - 1, id = 's' + i; ids[who] = id; if (who === 'm') marcusId = id;
    try { if (window.__lcS && window.__lcS.rows) window.__lcS.rows.unshift({ i: i, a: 0 }); else window.__lcS = { rows: [{ i: i, a: 0 }, { i: 0, a: 1 }, { i: 1, a: 2 }, { i: 2, a: 3 }] }; } catch (e) {}
    drop(who === 'm' ? 'Someone is watching' : 'Someone is watching', 'Your Attention video is playing.', id, true, 'arrive', first);
    setTimeout(function () { window.ctLiveTab.typing(i); }, 1800);
    watchTake(id, first);
    setTimeout(function () { drop('Name: ' + first, 'Tap to open', id, 0, 'name', first); }, 3800);
    setTimeout(function () { binderSaved(id); }, 4800);
    setTimeout(function () { var c = sconv(i); c.typingUntil = 0; c.msgs.push(['p', 'Sent ' + L.photo.length + ' photo' + (L.photo.length > 1 ? 's' : ''), L.photo]); c.photoNew = 1; drop(first + ' sent ' + L.photo.length + ' photo' + (L.photo.length > 1 ? 's' : ''), 'Tap to look', id, 0, 'photos', first); paint(); }, 5800);
    setTimeout(function () { try { window.ctLiveTab.push(i, ['a', 'Got them, ' + first + '. Your adjuster will see this and reach out. You can keep typing here.']); } catch (e) {} paint(); }, 7000);
    if (who === 'm') crowd();
    paint();
  }
  /* the compounding picture: people arrive from other pages and move on; the badges are live head counts */
  function crowd() {
    var P = ['Tampa', 'Ocala', 'Miami', 'Orlando', 'Naples', 'Destin'], T = 9500;
    function go(ms, f) { setTimeout(f, T + ms); }
    function watch(k) { var l = 'Someone in ' + P[k]; drop('Someone is watching', 'Your Attention video is playing.', null, 0, 'watch', l, 0, 'w' + k); }
    function mv(k, kind) { var l = 'Someone in ' + P[k]; if (kind === 'typing') drop(l + ' is typing', 'Nothing to do.', null, 0, 'typing', l, 0, 'w' + k); else drop('Someone chose a box', 'Tap to see who.', null, 0, 'box', l, 0, 'w' + k); }
    go(0, function () { watch(0); }); go(1700, function () { watch(1); }); go(3400, function () { watch(2); }); go(5100, function () { watch(3); });
    go(8500, function () { mv(1, 'typing'); });
    go(11500, function () { watch(4); }); go(13000, function () { watch(5); });
    go(16500, function () { mv(0, 'box'); }); go(18000, function () { mv(2, 'box'); }); go(19500, function () { mv(3, 'box'); }); go(21000, function () { mv(4, 'box'); });
  }
  /* someone is typing: a dot row in the list, a line in the thread, one notice per person */
  function typedNow(c) { return !!(c && c.typingUntil && c.typingUntil > Date.now()); }
  function stat(i) {
    var c = D['s' + i]; if (!c) return ['New', 'n']; if (c.appt) return ['Booked', 'b'];
    var t = lastTimes(c); if (c.negot || c.autoSent || (t && t[2] === 'wait')) return ['Assistant lining up a time', 'w'];
    if (!c.joined && chipOf(c.id)) return [chipOf(c.id), 'n'];
    return c.joined ? ['You are talking', 't'] : ['New', 'n'];
  }
  /* Settings > My appointment windows */
  function cadSheet() {
    var old = document.getElementById('ltcad'); if (old) old.remove();
    var sh = document.createElement('div'); sh.id = 'ltcad'; sh.className = 'ltcad'; document.body.appendChild(sh);
    function draw() {
      var o = cad(), h = '<div class="ltcb"><div class="ltcbh"><b>My appointment windows</b><button type="button" data-cadx aria-label="Close">&#215;</button></div><div class="ltcdays">';
      [1, 2, 3, 4, 5, 6, 0].forEach(function (d) { h += '<button type="button" data-cadd="' + d + '" class="' + (o.days.indexOf(d) >= 0 ? 'on' : '') + '">' + DN[d] + '</button>'; });
      h += '</div><div class="ltcseg"><button type="button" data-cadm="1" class="' + (o.win ? 'on' : '') + '">Arrival windows</button><button type="button" data-cadm="0" class="' + (o.win ? '' : 'on') + '">Exact times</button></div>';
      if (o.win) { h += '<div class="ltcseg">'; [1, 2, 3].forEach(function (n) { h += '<button type="button" data-cadl="' + n + '" class="' + (o.len === n ? 'on' : '') + '">' + n + ' hour' + (n > 1 ? 's' : '') + '</button>'; }); h += '</div>'; }
      h += '<div class="ltcsel"><label>First start<select data-cads>'; for (var a = 5; a <= 12; a++) h += '<option value="' + a + '"' + (o.start === a ? ' selected' : '') + '>' + h12(a) + ' ' + ap(a) + '</option>'; h += '</select></label><label>Last end<select data-cade>'; for (var b = 12; b <= 22; b++) h += '<option value="' + b + '"' + (o.end === b ? ' selected' : '') + '>' + h12(b) + ' ' + ap(b) + '</option>'; h += '</select></label></div>';
      h += '<p class="ltcpv">' + wins(o).map(function (w) { return chipLbl(w[0], w[1]); }).join(' · ') + '</p>' + '' + '<button type="button" class="ltgo" data-cadx>Done</button></div>';
      sh.innerHTML = h;
    }
    sh.onclick = function (e) {
      var t = e.target, o = cad(), x; e.stopPropagation();
      if (t === sh || t.closest('[data-cadx]')) { sh.remove(); var rw = document.querySelector('[data-ltcad] small'); if (rw) rw.textContent = cadLine(); return; }
      if ((x = t.closest('[data-cadd]'))) { var d = +x.getAttribute('data-cadd'), ix = o.days.indexOf(d); if (ix >= 0) { if (o.days.length > 1) o.days.splice(ix, 1); } else o.days.push(d); }
      else if ((x = t.closest('[data-cadm]'))) o.win = +x.getAttribute('data-cadm');
      else if ((x = t.closest('[data-cadl]'))) o.len = +x.getAttribute('data-cadl');
      else return;
      cadSave(o); draw();
    };
    sh.onchange = function (e) { var o = cad(), t = e.target; if (t.matches('[data-cads]')) o.start = +t.value; if (t.matches('[data-cade]')) o.end = +t.value; if (!(o.end > o.start)) { if (t.matches('[data-cads]')) o.end = Math.min(22, o.start + 1); else o.start = Math.max(5, o.end - 1); } cadSave(o); draw(); };
    draw();
  }

  /* Settings > My notifications: three presets on top, then one switch per event */
  function nSheet() {
    var old = document.getElementById('ltcad'); if (old) old.remove();
    var sh = document.createElement('div'); sh.id = 'ltcad'; sh.className = 'ltcad'; document.body.appendChild(sh);
    function draw() {
      var o = nsw(), h = '<div class="ltcb"><div class="ltcbh"><b>My notifications</b><button type="button" data-cadx aria-label="Close">&#215;</button></div><div class="ltcseg">';
      [['all', 'Everything'], ['imp', 'Important only'], ['quiet', 'Quiet']].forEach(function (x) { h += '<button type="button" data-ltnp="' + x[0] + '" class="' + (o.p === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; });
      h += '</div><div class="ltnl">';
      NEV.forEach(function (e) { var on = o.on.indexOf(e[0]) >= 0; h += '<div class="ltnw"><button type="button" class="ltnc" data-ltnl="' + e[0] + '" aria-label="Color"><b class="ltdot lv-' + nLv(e[0]) + '"></b></button><button type="button" class="ltnr" role="switch" aria-checked="' + on + '" data-ltne="' + e[0] + '"><span style="flex:1">' + e[1] + '</span><i class="' + (on ? 'on' : '') + '"></i></button></div>'; });
      h += '</div><div class="ltcseg"><span class="ltnt">Blue turns gold after</span>'; [5, 15, 30].forEach(function (m) { h += '<button type="button" data-ltnt="' + m + '" class="' + ((o.t || 15) === m ? 'on' : '') + '">' + m + ' min</button>'; }); h += '</div><div>';
      sh.innerHTML = h + '</div><button type="button" class="ltgo" data-cadx>Done</button></div>';
    }
    sh.onclick = function (e) {
      var t = e.target, o = nsw(), x; e.stopPropagation();
      if (t === sh || t.closest('[data-cadx]')) { sh.remove(); var rw = document.querySelector('[data-ltnot] small'); if (rw) rw.textContent = nLine(); return; }
      if ((x = t.closest('[data-ltnp]'))) { o.p = x.getAttribute('data-ltnp'); o.on = NPRE[o.p].slice(); }
      else if ((x = t.closest('[data-ltnl]'))) { var kk = x.getAttribute('data-ltnl'), cy = { b: 'g', g: 'w', w: 'b' }; o.lv = o.lv || {}; o.lv[kk] = cy[nLv(kk)]; if (o.p !== 'custom') o.p = 'custom'; }
      else if ((x = t.closest('[data-ltnt]'))) { o.t = +x.getAttribute('data-ltnt'); }
      else if ((x = t.closest('[data-ltne]'))) { var k = x.getAttribute('data-ltne'), ix = o.on.indexOf(k); if (ix >= 0) o.on.splice(ix, 1); else o.on.push(k); o.p = 'custom'; for (var q in NPRE) if (NPRE[q].length === o.on.length && NPRE[q].every(function (z) { return o.on.indexOf(z) >= 0; })) o.p = q; }
      else return;
      nSave(o); draw();
    };
    draw();
  }

  /* actions */
  function post(what, body) { var c = cur(); if (!c) return; return C.api('POST', '/api/app/live-now/' + encodeURIComponent(c.sid) + '/' + what, body || {}).then(function (j) { if (!j || !j.ok) toast('Not sent', (j && (j.why || j.error)) || 'Try again.'); c.t = 0; rconv(c.sid); }).catch(function () { toast('Not sent', 'Check your connection and try again.'); }); }
  var QT = { hi: 'Hi, it\'s me. I\'ve been reading along. Do you have a couple of minutes?', visit: 'Would tomorrow morning or afternoon be better for me to come take a look?' };
  function say(t) {
    t = String(t || '').trim(); var c = cur(); if (!t || !c) return; c.draft = '';
    if (c.sample) { c.msgs.push(['me', t]); if (window.ctLiveSay) { try { window.ctLiveSay(t, c.id); } catch (e) {} } else toast('Sample', 'Nothing was sent. On your account it goes to her for real.'); paint(); return; }
    c.msgs.push(['me', t]); paint(); post('say', { t: t });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null; if (!t) return;
    /* Home card: a person opens their conversation, the header opens the list */
    var card = t.closest('.ctlc');
    if (card) { e.preventDefault(); e.stopPropagation(); var p = t.closest('[data-lcp]'), s = t.closest('[data-lcsid]');
      var mo = t.closest('[data-msopen]'); if (mo && window.__ctMsg && window.__ctMsg.openThread) return window.__ctMsg.openThread(mo.getAttribute('data-msopen'));
      if (p) return openLive('s' + p.getAttribute('data-lcp'));
      if (s && s.getAttribute('data-lcsid')) return openLive('r' + s.getAttribute('data-lcsid'));
      return openLive(null); }
    /* anything still pointing at the old Live chat screen */
    if (t.closest('[data-golive],[data-go="livechat"]')) { e.preventDefault(); e.stopPropagation(); return openLive(null); }
    var x;
    if (t.closest('.ltph img')) { var cph = cur(); if (cph && cph.photoNew) { cph.photoNew = 0; cph.calHint = 1; setTimeout(paint, 500); } }
    if ((x = t.closest('[data-ltgrp]'))) { e.preventDefault(); e.stopPropagation(); return visSheet(x.getAttribute('data-ltgrp')); }
    if (t.closest('[data-ltnot]')) { e.preventDefault(); e.stopPropagation(); return nSheet(); }
    if (t.closest('[data-ltcad]')) { e.preventDefault(); e.stopPropagation(); return cadSheet(); }
    if ((x = t.closest('[data-ltopen]'))) { e.stopPropagation(); openId = x.getAttribute('data-ltopen'); seen(openId); return paint(); }
    if (t.closest('[data-ltarch]')) { e.stopPropagation(); e.preventDefault(); return archSheet(); }
    if (t.closest('[data-ltpm]')) { e.stopPropagation(); return proMenu(openId); }
    if ((x = t.closest('[data-ltpro]'))) { e.stopPropagation(); e.preventDefault(); openId = x.getAttribute('data-ltpro'); seen(openId); if (window.__ctMsg) window.__ctMsg.filter('live'); return setTimeout(paint, 60); }
    if (t.closest('[data-ltback]')) { e.stopPropagation(); var wasPro = openId && PRO[openId] && !PRO[openId].cl; openId = null; if (wasPro && window.__ctMsg) { window.__ctMsg.filter('people'); return; } return paint(); }
    if (t.closest('[data-ltjoin]')) { e.stopPropagation(); var c = cur(); if (!c) return; if (c.sample) { c.joined = true; c.msgs.push(['n', 'You joined. Your assistant stepped back.']); paint(); arriveLater(14000, 'm'); setTimeout(function () { var i = document.getElementById('ltin'); if (i && window.top === window.self) i.focus(); }, 80); return; } t.closest('[data-ltjoin]').disabled = true; return post(c.asked || c.answer === 'yes' ? 'join' : 'offer'); }
    if ((x = t.closest('[data-ltq]'))) { e.stopPropagation(); var k = x.getAttribute('data-ltq'), cq = cur(); if (!cq) return; if (k === 'hi') cq.qHi = 1; if (k === 'visit') { cq.qVisit = 1; if (cq.sample) setTimeout(function () { if (!cq.appt) { cq.msgs.push(['h', 'Tomorrow morning works. Around 10?']); paint(); } }, 1400); } return say(QT[k]); }
    if (PKS && t.closest('#ltpks')) return pksClick(t, e);
    if (t.closest('[data-ltappt]')) { e.stopPropagation(); var ca = cur(); if (ca && t.closest('.ltc')) { ca.calHint = 0; ca.pick = ca.pick ? null : { day: 0, sel: [] }; return paint(); } return apptJump(ca); }
    if (t.closest('[data-ltpkx]')) { e.stopPropagation(); var cx = cur(); if (cx) { cx.pick = null; paint(); } return; }
    if ((x = t.closest('[data-ltpkd]'))) { e.stopPropagation(); var cd = cur(); if (cd && cd.pick) { cd.pick.day = +x.getAttribute('data-ltpkd'); paint(); } return; }
    if ((x = t.closest('[data-ltpkt]'))) { e.stopPropagation(); var cp = cur(); if (cp && cp.pick && !x.disabled) { var k = x.getAttribute('data-ltpkt'), ix = cp.pick.sel.indexOf(k); if (ix >= 0) cp.pick.sel.splice(ix, 1); else if (cp.pick.sel.length < 3) cp.pick.sel.push(k); paint(); } return; }
    if (t.closest('[data-ltpksend]')) { e.stopPropagation(); var cs = cur(); if (cs && cs.pick) sendTimes(cs); return; }
    if (t.closest('[data-ltbinder]')) { e.stopPropagation(); return binderOpen(cur()); }
    if (t.closest('[data-ltsay]')) { e.stopPropagation(); var i = document.getElementById('ltin'); var v = i && i.value; if (i) i.value = ''; return say(v); }
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target && e.target.id === 'ltin') { e.preventDefault(); var v = e.target.value; e.target.value = ''; say(v); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.closest && e.target.closest('.ctlc [data-lcp],.ctlc [data-lcsid],.ctlc [data-msopen],.ctlc .ctlc-all')) { e.preventDefault(); e.target.click(); }
  });
  /* JS callers of the old screen name (help search, desktop shortcuts) */
  var g0 = C.go; C.go = function (n) { if (n === 'livechat') return openLive(null); return g0.apply(this, arguments); };
  /* the tab's count follows the sample feed / real Live now */
  window.addEventListener('ct-ln', function () { if (C.cur && C.cur() === 'messages') paint(); });

  /* ---------- appointments (Ezekiel Dec 11) ----------
     Set appointment hot-jumps to Bookings, the app's one place for appointments, with a New appointment card prefilled for this person.
     Saving it comes back to this conversation with the "Appointment set" note.
     THE RULE, everywhere: a claim folder is issued only when an appointment is created. window.ctApptMade(o) is that one path:
     it issues the binder and moves the person to Clients. Callers: this chat, the New appointment card on Bookings, and
     Who's looking > Schedule a new business inspection (ct-whos.js).
     Sample: everything acts out locally (the appointment shows in Bookings > Coming up, the person shows in Messages > Clients
     with a claim folder); nothing is sent to anyone.
     Real: POST /api/app/whos-looking/<key>/inspection {at} (the existing inspection save, found by her live sid) and
     POST /api/app/claim-binders/take {sid,title} (the existing Assign claim folder call). */
  var DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function pd(d) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function dLbl(d) { var x = pd(d); return x ? DN[x.getDay()] + ', ' + MN[x.getMonth()] + ' ' + x.getDate() : ''; }
  function tLbl(t) { var m = /^(\d\d):(\d\d)$/.exec(t || ''); if (!m) return ''; var h = +m[1]; return ((h + 11) % 12 + 1) + ':' + m[2] + (h < 12 ? ' AM' : ' PM'); }
  function iso(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
  function tomorrow() { var x = new Date(); x.setDate(x.getDate() + 1); if (x.getDay() === 0) x.setDate(x.getDate() + 1); return iso(x); }
  function kLbl(k) { return k === 'video' ? 'video call' : 'in person'; }
  function tS(t) { return tLbl(t).replace(':00 ', ' '); }
  function wLbl(a) { return a.end && a.end > a.time ? tS(a.time) + ' to ' + tS(a.end) : tLbl(a.time); }
  function dirU(ad) { return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(ad || ''); }
  function apLine(a) { return dLbl(a.date) + ' · ' + wLbl(a) + ' · ' + kLbl(a.kind); }
  function tOpts(sel) { if (typeof window.hrOpts === 'function') return window.hrOpts(sel); var o = ''; for (var h = 8; h <= 20; h++) ['00', '30'].forEach(function (m) { if (h === 20 && m === '30') return; var v = ('0' + h).slice(-2) + ':' + m; o += '<option value="' + v + '"' + (v === sel ? ' selected' : '') + '>' + tLbl(v) + '</option>'; }); return o; }
  var APPTS = [], form = null, fromConv = null;
  function gcal(a) { var d = (a.date || '').replace(/-/g, ''), t = (a.time || '10:00').replace(':', ''), e = a.end && a.end > a.time ? a.end.replace(':', '') : ('0' + Math.min(23, +t.slice(0, 2) + 1)).slice(-2) + t.slice(2);
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent((a.kind === 'video' ? 'Video call with ' : 'Inspection with ') + a.name) + '&dates=' + d + 'T' + t + '00/' + d + 'T' + e + '00&location=' + encodeURIComponent(a.address || '') + '&details=' + encodeURIComponent(a.phone ? 'Phone: ' + a.phone : ''); }
  function apptJump(c) {
    if (!c) return; fromConv = c.id;
    var a = c.appt;
    form = a ? JSON.parse(JSON.stringify(a)) : { name: String(c.name || ''), address: c.addr || smpAddr(c.town ? c.town + ', FL' : ''), phone: c.phone || '', date: tomorrow(), time: '10:00', end: '14:00', kind: 'in_person', convId: c.id, sid: c.sid || '', topic: c.topic || '', sample: !!c.sample };
    lapHand(); C.go('book'); setTimeout(function () { var f = document.getElementById('lap'), sc = f && f.closest('.scr'); if (sc) sc.scrollTop += f.getBoundingClientRect().top - sc.getBoundingClientRect().top - 8; }, 80);
  }
  /* Set appointment from anywhere else (Messages conversation, Who's looking): the same New appointment card on Bookings, prefilled.
     o = { name, address, phone, sid, topic, sample, msgId (Messages conversation), whoKey (Who's looking person) } */
  /* Ezeke Dec 13: a sample person who only gave a town still gets a full (made-up) street address, so the booking says where to go */
  function smpAddr(t) { t = String(t || ''); if (!t || /^\d/.test(t) || real()) return t; var S = { 'Kissimmee': '2716 Michigan Ave', 'Orlando': '845 Delaney Ave', 'Winter Park': '1310 Aloma Ave', 'St. Cloud': '1408 Indiana Ave', 'Orange Park': '1562 Park Ave', 'Jacksonville': '4815 Ortega Blvd', 'Jacksonville Beach': '1108 3rd Ave N', 'Ponte Vedra Beach': '214 Sawgrass Point Dr' }, c = t.replace(/,\s*FL$/, '').trim(); return (S[c] || '1200 Main St') + ', ' + c + ', FL'; }
  function apptFor(o) {
    o = o || {}; fromConv = null;
    form = { name: String(o.name || ''), address: smpAddr(o.address || ''), phone: o.phone || '', date: tomorrow(), time: '10:00', end: '14:00', kind: 'in_person', sid: o.sid || '', topic: o.topic || '', sample: !!o.sample, msgId: o.msgId || '', whoKey: o.whoKey || '' };
    lapHand(); C.go('book'); setTimeout(function () { var f = document.getElementById('lap'), sc = f && f.closest('.scr'); if (sc) sc.scrollTop += f.getBoundingClientRect().top - sc.getBoundingClientRect().top - 8; }, 80);
  }
  function binderOpen(c) {
    if (!c || !c.binder) return;
    if (c.sample) { if (window.__ctMsg && window.__ctMsg.openBinder) window.__ctMsg.openBinder(c.binder); return; }
    try { C.go('binders'); } catch (x) {} var id = c.binder; setTimeout(function () { window.dispatchEvent(new CustomEvent('ct-claim-open', { detail: { id: id } })); }, 300);
  }
  /* the one path: an appointment was created -> claim folder issued, person moves to Clients */
  window.ctApptMade = function (o) {
    o = o || {}; var first = String(o.name || 'them').split(' ')[0];
    if (o.sample || !real()) {
      var id = o.msgId || 'ap-' + String(o.convId || o.name || Date.now()).replace(/\W/g, '');
      if (/^s\d+$/.test(String(o.convId || '')) && D[o.convId]) { if (!PRO[o.convId]) PRO[o.convId] = {}; return Promise.resolve({ ok: true, id: id, first: first }); }
      if (window.__ctMsg && window.__ctMsg.client) window.__ctMsg.client({ id: id, name: o.name || 'Homeowner', city: (o.address || '').replace(/,\s*FL$/, ''), topic: o.topic, msgs: o.msgs || [], appt: o.label || '' });
      return Promise.resolve({ ok: true, id: id, first: first });
    }
    var at = o.date + 'T' + o.time;
    /* Who's looking: someone who never chatted has no conversation to hold a binder; the appointment still saves to her trail */
    if (!o.sid && o.whoKey) return C.api('POST', '/api/app/whos-looking/' + o.whoKey + '/inspection', { at: at }).then(function (j) { return { ok: !!(j && j.ok), noBinder: true, first: first, why: j && (j.why || j.error) }; }, function () { return { ok: false, why: 'Check your connection and try again.' }; });
    if (!o.sid) return Promise.resolve({ ok: false, why: 'No conversation to attach the binder to.' });
    var insp = o.skipInsp ? Promise.resolve() : o.whoKey ? C.api('POST', '/api/app/whos-looking/' + o.whoKey + '/inspection', { at: at }).catch(function () {}) : C.api('GET', '/api/app/whos-looking.json').then(function (j) { var p = ((j && j.people) || []).filter(function (x) { return String(x.sid) === String(o.sid); })[0]; if (p && p.key) return C.api('POST', '/api/app/whos-looking/' + p.key + '/inspection', { at: at }); }).catch(function () {});
    var take = o.skipTake ? Promise.resolve({ ok: true }) : C.api('POST', '/api/app/claim-binders/take', { sid: o.sid, title: o.topic ? cap(o.topic) : 'Inspection', carrier: '', claim_no: '' });
    return Promise.all([insp, take]).then(function (r) { var j = r[1] || {}, ok = !!(j.ok || j.__s === 409);
      /* a Messages conversation moves to Clients with its binder */
      if (ok && o.msgId) C.api('POST', '/api/app/messages/' + encodeURIComponent(o.msgId) + '/client', { signed: true }).then(function () { try { if (window.__ctMsg && window.__ctMsg.reload) window.__ctMsg.reload(); } catch (e) {} }).catch(function () {});
      return { ok: ok, id: j.id, first: first, why: j.why || j.error }; }, function () { return { ok: false, why: 'Check your connection and try again.' }; });
  };
  function backTo(id) { if (C.cur && C.cur() === 'book') { try { C.back(); } catch (x) {} } openId = id; if (C.cur && C.cur() === 'messages') paint(); else openLive(id); }
  function readForm() { var f = document.getElementById('lap'); if (!f || !form) return; [].forEach.call(f.querySelectorAll('[data-lapf]'), function (i) { form[i.getAttribute('data-lapf')] = i.value; }); }
  function saveForm(btn) {
    readForm(); var a = form; if (!a) return;
    if (!a.name.trim() || !a.date || !a.time) { toast('Almost', 'Add a name, a day and a time.'); return; }
    var c = a.convId ? D[a.convId] : null, again = !!(c && c.appt), first = a.name.split(' ')[0];
    a.label = apLine(a);
    if (btn) btn.disabled = true;
    var done = function (r) {
      if (btn) btn.disabled = false;
      if (!r || !r.ok) { toast('Not saved', (r && r.why) || 'Try again.'); return; }
      a.id = a.id || 'a' + Date.now();
      var i = APPTS.map(function (x) { return x.id; }).indexOf(a.id); if (i >= 0) APPTS[i] = a; else APPTS.push(a);
      APPTS.sort(function (x, y) { return (x.date + x.time) < (y.date + y.time) ? -1 : 1; });
      form = null;
      if (c) {
        c.appt = JSON.parse(JSON.stringify(a)); c.qVisit = 1;
        c.msgs.push(['n', (again ? 'Appointment changed · ' : 'Appointment set · ') + a.label, 'appt']);
        if (!again) { c.binder = r.id || c.binder; c.msgs.push(['n', 'Claim folder issued to ' + first, 'binder']); }
        c.draft = 'You\'re all set: ' + dLbl(a.date) + (a.end && a.end > a.time ? ', between ' + tS(a.time) + ' and ' + tS(a.end) : ' at ' + tLbl(a.time)) + (a.kind === 'video' ? ', on a video call. I\'ll send you the link.' : '. I\'ll come to the house.');
        toast(again ? 'Appointment changed' : 'Appointment set', again ? 'It\'s updated on your calendar.' : first + ' is in Clients now, with a claim folder.');
        var back = fromConv; fromConv = null;
        return backTo(back || c.id);
      }
      toast('Appointment set', again ? 'It\'s updated on your calendar.' : r.noBinder ? 'It\'s on your calendar.' : first + ' is in Clients now, with a claim folder.');
      /* from a Messages conversation: back to it, the claim folder open; from Who's looking: back where he was */
      if (a.msgId && window.__ctMsg && window.__ctMsg.openBinder && (a.sample || !real())) return window.__ctMsg.openBinder(a.msgId);
      if (a.msgId || a.whoKey) { try { C.back(); } catch (x) {} return; }
      if (C.cur && C.cur() === 'book') C.render('book');
    };
    if (again) return done({ ok: true, id: c.binder });
    if (!a.sample && real()) { var msgs0 = c ? c.msgs : []; return window.ctApptMade({ sid: a.sid, name: a.name, date: a.date, time: a.time, topic: a.topic, msgs: msgs0, msgId: a.msgId, whoKey: a.whoKey }).then(done); }
    var msgs = (c ? c.msgs : []).map(function (m) { return m[0] === 'me' ? ['c', m[1]] : m[0] === 'p' ? ['h', '[photo]', m[2] || []] : [m[0], m[1]]; }).concat([['n', 'Appointment set · ' + a.label]]);
    window.ctApptMade({ sample: 1, convId: a.convId || a.name, msgId: a.msgId, name: a.name, address: a.address, topic: a.topic, msgs: msgs, label: a.label }).then(done);
  }
  /* Bookings: the New appointment card and (sample) the appointments made here, at the top of Coming up */
  function formHtml() {
    var a = form, c = a.convId ? D[a.convId] : null, again = !!(c && c.appt), f1 = (a.name || '').split(' ')[0] || 'them';
    return '<div class="card lap" id="lap"><div class="laph"><b>' + (again ? 'Appointment with ' + esc(f1) : a.convId ? 'New appointment · ' + esc(f1) : 'New appointment') + '</b><button class="lapx" data-lapx aria-label="Close">&times;</button></div>' +
      '<div class="lapg"><label>Name<input data-lapf="name" value="' + esc(a.name) + '" autocomplete="off"></label><label>Phone<input data-lapf="phone" type="tel" value="' + esc(a.phone) + '" placeholder="Their cell number"></label>' +
      '<label class="w">Address<input data-lapf="address" value="' + esc(a.address) + '" placeholder="Street, town"></label>' +
      '<label class="w">Day<input type="date" data-lapf="date" value="' + esc(a.date) + '"></label><label>Arrive from<select data-lapf="time">' + tOpts(a.time) + '</select></label><label>To<select data-lapf="end">' + tOpts(a.end || '') + '</select></label></div>' +
      '<div class="lapk"><button type="button" data-lapk="in_person"' + (a.kind !== 'video' ? ' class="on"' : '') + '>In person</button><button type="button" data-lapk="video"' + (a.kind === 'video' ? ' class="on"' : '') + '>Video call</button></div>' +
      '<button class="lapgo" data-lapsave>' + (again ? 'Save changes' : 'Set appointment') + '</button>' +
      (again ? '<a class="lapcal" href="' + esc(gcal(a)) + '" target="_blank" rel="noopener">Add to Google Calendar</a>' : '<small class="lapn">Setting it issues ' + esc(f1) + '\'s claim folder and moves ' + esc(f1) + ' to Clients.</small>') + '</div>';
  }
  function rowsHtml() {
    if (real()) return '';
    return APPTS.map(function (a) { var x = pd(a.date) || new Date(); return '<div class="ap" data-lapedit="' + esc(a.id) + '"><div class="dt"><small>' + DN[x.getDay()].toUpperCase() + '</small><b>' + x.getDate() + '</b></div><div><b>' + esc(a.name) + '</b><small>' + wLbl(a) + ' · ' + (a.kind === 'video' ? 'Video call' : 'In person') + '</small>' + (a.address && a.kind !== 'video' ? '<small class="lapad">' + esc(a.address) + ' <a href="' + esc(dirU(a.address)) + '" target="_blank" rel="noopener" data-lapdir="1">Directions</a></small>' : '') + '<div class="mini ok">&#10003; Claim folder issued</div></div><span class="lapch">&#8250;</span></div>'; }).join('');
  }
  function hookBook() {
    var vb = C.V && C.V.book; if (!vb || vb.__lap) return;
    var w = function () {
      var h = vb.apply(this, arguments), re = /(<!--cu-->)(<div class="card">)/;
      if (!re.test(h)) return h;
      var top = form ? formHtml() : (real() ? '' : '<button type="button" class="lapnew" data-lapnew aria-label="New appointment" style="display:flex;align-items:center;justify-content:center;width:100%;min-height:44px;margin:0 0 4px;border:0;background:none;color:#F2A600;cursor:pointer"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>');
      return h.replace(re, function (m, p1, p2) { return top + p1 + p2 + rowsHtml(); });
    };
    w.__lap = 1; C.V.book = w;
  }
  hookBook(); setTimeout(hookBook, 0);
  /* Ezeke Dec 13: on the laptop, Set appointment also opens Bookings as a workspace. The workspace is its own page, so the
     New appointment card (address, day, arrive-from/to window) is handed to it; Bookings re-renders once the card is wrapped. */
  function lapHand() { try { if (!document.documentElement.classList.contains('ctstage')) localStorage.setItem('ct_lapf', JSON.stringify({ f: form, fc: fromConv, at: Date.now() })); } catch (e) {} }
  function lapTake() {
    if (!document.documentElement.classList.contains('ctstage')) return;
    try { var j = JSON.parse(localStorage.getItem('ct_lapf') || 'null'); if (!j || !j.f || Date.now() - j.at > 20000) return; form = j.f; fromConv = j.fc || null; localStorage.removeItem('ct_lapf'); } catch (e) { return; }
    if (C.cur && C.cur() === 'book') C.render('book');
  }
  setTimeout(function () { hookBook(); lapTake(); if (C.cur && C.cur() === 'book') C.render('book'); }, 30);
  window.addEventListener('storage', function (e) { if (e.key === 'ct_lapf' && e.newValue) setTimeout(lapTake, 60); });
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null; if (!t) return; var x;
    if (t.closest('[data-lapx]')) { e.stopPropagation(); var back = form && form.convId && fromConv, away = form && (form.msgId || form.whoKey); form = null; if (back) { fromConv = null; return backTo(back); } if (away) { try { C.back(); } catch (x) {} return; } return C.render('book'); }
    if ((x = t.closest('[data-lapk]'))) { e.stopPropagation(); readForm(); form.kind = x.getAttribute('data-lapk'); [].forEach.call(x.parentNode.children, function (b) { b.classList.toggle('on', b === x); }); return; }
    if ((x = t.closest('[data-lapsave]'))) { e.stopPropagation(); return saveForm(x); }
    if (t.closest('[data-lapnew]')) { e.stopPropagation(); fromConv = null; form = { name: '', address: '', phone: '', date: tomorrow(), time: '10:00', end: '14:00', kind: 'in_person', sample: !real() }; C.render('book'); setTimeout(function () { var i = document.querySelector('#lap [data-lapf=name]'); if (i) i.focus(); }, 60); return; }
    if (t.closest('[data-lapdir]')) { e.stopPropagation(); return; }
    if ((x = t.closest('[data-lapedit]'))) { e.stopPropagation(); var a = APPTS.filter(function (y) { return y.id === x.getAttribute('data-lapedit'); })[0]; if (!a) return; if (a.convId && D[a.convId]) return openLive(a.convId); if (a.msgId && window.__ctMsg) return window.__ctMsg.openBinder(a.msgId); fromConv = null; form = JSON.parse(JSON.stringify(a)); return C.render('book'); }
  }, true);
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'ltin') { var c = cur(); if (c) c.draft = e.target.value; } });

  /* full screen like every other chat (WhatsApp): the input sits flush at the bottom, the bottom bar steps away while a conversation is open */
  var appEl = document.getElementById('app') || document.querySelector('.app'), syncQ = 0;
  function sync() { syncQ = 0; if (!appEl) return; var el = C.curEl && C.curEl(), on = !!(el && el.dataset.v === 'messages' && el.querySelector('.ltc')); appEl.classList.toggle('ltfull', on); }
  if (appEl && window.MutationObserver) new MutationObserver(function () { if (!syncQ) syncQ = requestAnimationFrame(sync); }).observe(appEl, { childList: true, subtree: true });

  var css = document.createElement('style');
  css.textContent = '.seg.msf{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:2px;padding:2px!important;align-items:stretch}.seg.msf>span{display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-width:0;min-height:44px;padding:0!important;margin:0;line-height:16px;white-space:nowrap;text-align:center;font-size:13px!important}.seg.msf>span em{display:block;margin:0!important;font-size:13px!important;line-height:16px;min-width:20px;padding:0 5px!important;border-radius:9px;text-align:center}@media(max-width:360px){.seg.msf>span{font-size:13px!important}}.msf em.g{background:#1E8E4E;color:#fff;font-style:normal;font-size:13px;border-radius:9px;padding:0 4px;margin-left:1px}' +
    '.ltl{padding:0!important;overflow:hidden}.lti{display:flex;align-items:center;gap:10px;padding:9px 11px;border-top:1px solid var(--ln);cursor:pointer;min-height:44px}.lti:first-child{border-top:0}.lti>div{flex:1;min-width:0}.lti b{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lti b span{font-weight:500;color:var(--mu)}.lti b em{font-style:normal;color:var(--go);font-weight:700}.lti small{display:block;font-size:12px;color:var(--mu);margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lti time{font-size:11px;color:var(--mu);flex:none}' +
    '.lta{position:relative;flex:none;width:34px;height:34px;border-radius:50%;background:#2D6CA8;color:#fff;display:grid;place-items:center;font:800 13px Inter,system-ui}.lta i{position:absolute;right:-1px;bottom:-1px;width:10px;height:10px;border-radius:50%;background:#22C55E;border:2px solid var(--cd)}' +
    '.ltty{display:inline-flex;gap:2px;vertical-align:middle}.ltty i{width:5px;height:5px;border-radius:50%;background:currentColor;opacity:.5;animation:ltty 1.2s infinite}.ltty i:nth-child(2){animation-delay:.2s}.ltty i:nth-child(3){animation-delay:.4s}@keyframes ltty{30%{opacity:1;transform:translateY(-2px)}}' +
    '.ltn{font-size:11.5px;color:var(--mu);margin:8px 2px 0;line-height:1.4}' +
    '.ltc{display:flex;flex-direction:column;background:var(--cd);border:1px solid var(--ln);border-radius:16px;overflow:hidden}.lth{display:flex;align-items:center;gap:9px;padding:6px 10px 6px 4px;border-bottom:1px solid var(--ln)}.lth>div{flex:1;min-width:0}.lth b{display:block;font-size:13.5px}.lth small{display:block;font-size:11.5px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ltb{flex:none;width:40px;height:40px;border:0;background:transparent;color:inherit;font-size:24px;line-height:1;cursor:pointer}' +
    '.ltav{flex:none;width:22px;height:22px;border-radius:50%;margin:0 6px 0 0;align-self:flex-end;display:grid;place-items:center;color:#fff;font:800 10px/1 Inter,system-ui;object-fit:cover}.ltm{display:flex;flex-direction:column;gap:5px;padding:10px;max-height:min(52vh,420px);overflow:auto;background:var(--bg)}.ltr{display:flex}.ltr.me{justify-content:flex-end}.ltbub{max-width:82%;padding:7px 10px;border-radius:14px;font-size:13px;line-height:1.4;background:var(--cd2);word-wrap:break-word}.ltr.h .ltbub{border-bottom-left-radius:4px}.ltr.a .ltbub{background:var(--cd);border:1px solid var(--ln)}.ltr.a small{display:block;font-size:10.5px;color:var(--mu);font-weight:700}.ltr.me .ltbub{background:#F5A524;color:#111;border-bottom-right-radius:4px}' +
    '.ltph{display:flex;gap:4px;margin-bottom:4px}.ltph i,.ltph img{width:72px;height:54px;border-radius:7px;background:linear-gradient(135deg,#8a7d6b,#5d5447);object-fit:cover;display:block;flex:none}.ltnote{align-self:center;font-size:11px;color:var(--mu);text-align:center;padding:2px 8px}' +
    '.ltf{padding:8px 10px 10px;border-top:1px solid var(--ln)}.ltgo{width:100%;min-height:44px;border:0;border-radius:12px;background:var(--go);color:#111;font:800 14px Inter,system-ui;cursor:pointer}.ltgo:disabled{opacity:.6}.ltsm{display:block;font-size:11px;color:var(--mu);text-align:center;margin-top:5px}' +
    '.ltq{display:flex;gap:6px;margin-bottom:6px;overflow-x:auto}.ltq button{flex:none;min-height:36px;padding:0 11px;border:1px solid var(--ln);border-radius:99px;background:transparent;color:inherit;font:700 12px Inter,system-ui;cursor:pointer}' +
    '.lts{display:flex;gap:6px;align-items:center}.lts .ltcal{width:42px;padding:0;display:flex;align-items:center;justify-content:center;background:transparent;border:1px solid var(--ln);color:var(--go)}.lts .ltcal.ok{background:var(--go);color:#111;border-color:var(--go)}.lts input{flex:1;min-width:0;min-height:42px;border:1px solid var(--ln);border-radius:21px;background:var(--bg);color:inherit;font:15px Inter,system-ui;padding:0 14px;outline:none}.lts button{flex:none;min-height:42px;padding:0 14px;border:0;border-radius:21px;background:var(--go);color:#111;font:800 13px Inter,system-ui;cursor:pointer}' +
    '.ctlc [data-lcp],.ctlc [data-lcsid]{cursor:pointer}' +
    '.ltq button.ltap{background:var(--go);color:#111;border-color:var(--go);font-weight:800}.ltq button.ltap.ok{background:transparent;color:var(--go)}' +
    '.ltbn{flex:none;display:inline-flex;align-items:center;gap:5px;min-height:36px;padding:0 10px;border:1px solid var(--go);border-radius:99px;background:transparent;color:var(--go);font:700 12px Inter,system-ui;cursor:pointer}' +
    '.ltnote.ltna{color:inherit;font-weight:700;background:var(--cd);border:1px solid var(--ln);border-radius:99px;padding:3px 10px}button.ltnote.ltnb{border:0;background:transparent;color:var(--go);font:700 11.5px Inter,system-ui;min-height:32px;cursor:pointer}' +
    /* full screen chat */
    '.app.ltfull #gnav,.app.ltfull .view[data-v=messages] .nav{display:none!important}.app.ltfull .view[data-v=messages] .tsub,.app.ltfull .view[data-v=messages] .msq,.app.ltfull .view[data-v=messages] .seg.msf,.app.ltfull .view[data-v=messages] .ltn{display:none!important}' +
    '.app.ltfull .view[data-v=messages] .scr{padding:0!important;display:flex;flex-direction:column;overflow:hidden}.app.ltfull .ltc{flex:1 1 0;min-height:0;border:0;border-radius:0}' +
    '.app.ltfull .lth{padding-top:max(30px,env(safe-area-inset-top))}.app.ltfull .ltm{flex:1 1 0;min-height:0;max-height:none}' +
    '.app.ltfull .ltf{padding:6px 8px max(7px,calc(env(safe-area-inset-bottom) - 16px)) 56px}' +
    '.app.ltfull #wr{left:8px!important;right:auto!important;top:auto!important;bottom:var(--ctwrb,max(7px,calc(env(safe-area-inset-bottom) - 16px)))!important;opacity:1}' +
    /* New appointment card on Bookings */
    '.lap{padding:10px 12px!important;margin-bottom:10px;border-color:var(--go)!important}.laph{display:flex;align-items:center;gap:8px;margin:-4px -6px 4px 0}.laph b{flex:1;font-size:14px}.lapx{flex:none;width:40px;height:40px;border:0;background:transparent;color:inherit;font:400 26px/1 Inter,system-ui;cursor:pointer;opacity:.8}' +
    '.lapad{display:block;font-size:11px!important;margin-top:2px}.lapad a{color:var(--go);font-weight:700;text-decoration:none;margin-left:4px}.lapg{display:grid;grid-template-columns:1fr 1fr;gap:6px 8px}.lapg label{display:flex;flex-direction:column;gap:2px;font:600 11.5px Inter,system-ui;color:var(--mu);min-width:0}.lapg label.w{grid-column:1/-1}' +
    '.lapg input,.lapg select{width:100%;box-sizing:border-box;min-height:40px;border:1px solid var(--ln);background:transparent;color:var(--tx,inherit);border-radius:10px;padding:0 9px;font:15px Inter,system-ui;color-scheme:light dark}' +
    '.lapk{display:flex;gap:6px;margin:8px 0}.lapk button{flex:1;min-height:38px;border:1px solid var(--ln);border-radius:99px;background:transparent;color:inherit;font:700 13px Inter,system-ui;cursor:pointer}.lapk button.on{background:var(--go);border-color:var(--go);color:#111}' +
    '.lapgo{width:100%;min-height:44px;border:0;border-radius:12px;background:var(--go);color:#111;font:800 14px Inter,system-ui;cursor:pointer}.lapgo:disabled{opacity:.6}.lapn{display:block;font-size:11.5px;color:var(--mu);text-align:center;margin-top:5px}' +
    '.lapcal{display:block;text-align:center;margin-top:8px;font:700 13px Inter,system-ui;color:var(--go);min-height:32px;line-height:32px}.lapnew{width:100%;min-height:42px;margin:0 0 8px}.lapch{margin-left:auto;color:var(--mu);font-size:18px}';
  var css2 = document.createElement('style');
  css2.textContent = '.ltbkp{margin:4px 2px 6px;font:500 14px/1.3 Inter,system-ui;opacity:.85}.ltbk{max-height:min(34vh,230px);overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;border-top:1px solid var(--ln);border-bottom:1px solid var(--ln);padding:4px 0}.ltbkd{display:flex;gap:8px;align-items:flex-start;padding:5px 2px;font:500 14px/1.3 Inter,system-ui}.ltbkd b{flex:none;width:76px;white-space:nowrap}.ltbkd span{display:flex;flex-wrap:wrap;gap:4px;min-width:0}.ltbkd i{font-style:normal;border:1px solid var(--ln);border-radius:8px;padding:2px 7px;white-space:nowrap}.ltbkd i.on{background:var(--go);border-color:var(--go);color:#111}.ltpkf{display:flex;align-items:center;gap:8px;margin-top:6px;font:500 14px Inter,system-ui}'+
    '.ltpk{border:1px solid var(--ln);border-radius:14px;padding:8px;margin-bottom:8px;background:var(--cd)}.ltpkh{display:flex;align-items:center;gap:6px}.ltpkh b{flex:1;font-size:13.5px;line-height:1.25}.ltpkx{flex:none;width:40px;height:40px;border:0;background:transparent;color:inherit;font-size:24px;cursor:pointer;border-radius:50%}' +
    '.ltpkd{display:flex;gap:3px;margin:4px 0 6px;overflow-x:auto;scrollbar-width:none}.ltpkd button{position:relative;flex:1 0 42px;min-width:42px;min-height:44px;border:1px solid var(--ln);border-radius:10px;background:transparent;color:inherit;font:800 14px Inter,system-ui;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.15;padding:0}.ltpkd small{font:600 13px Inter,system-ui;opacity:.75}.ltpkd button.on{border-color:var(--go);box-shadow:inset 0 0 0 1px var(--go)}.ltpkd u{position:absolute;top:1px;right:1px;min-width:17px;height:17px;border-radius:9px;background:var(--go);color:#111;font:800 13px/17px Inter,system-ui;text-decoration:none;text-align:center}' +
    '.ltpkt{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}.ltpkt button{min-height:42px;min-width:0;border:1px solid var(--ln);border-radius:10px;background:transparent;color:inherit;font:700 14px Inter,system-ui;cursor:pointer;padding:0}.ltpkt button:disabled{opacity:.3;text-decoration:line-through;cursor:default}.ltpkt button.on{background:var(--go);border-color:var(--go);color:#111}' +
    '.ltpkf{display:flex;align-items:center;gap:8px;margin-top:8px}.ltpkf span{flex:1;font-size:13px;opacity:.8}.ltpkf button{flex:none;min-height:44px;padding:0 18px;border:0;border-radius:22px;background:var(--go);color:#111;font:800 14px Inter,system-ui;cursor:pointer}.ltpkf button:disabled{opacity:.4;cursor:default}' +
    '.ltth{display:block;font-size:13px;margin-bottom:4px}.ltpl{display:flex;flex-wrap:wrap;gap:4px}.ltpl i{font-style:normal;font:700 13px Inter,system-ui;border:1px solid rgba(17,17,17,.45);border-radius:99px;padding:3px 9px}.ltpl i.on{background:#111;color:#fff;border-color:#111}' +
    '.lthint{display:flex;justify-content:center;height:34px;margin:2px 0}.lthint svg{width:30px;height:30px;animation:ltbob 1s ease-in-out infinite}.lthint.dn{justify-content:flex-start;padding-left:6px}.lthint.dn svg{transform:rotate(180deg);animation:ltbobd 1s ease-in-out infinite}@keyframes ltbobd{50%{transform:rotate(180deg) translateY(7px)}}.ltchip{display:inline-block;margin-top:3px;padding:1px 9px;border-radius:99px;font:700 13px Inter,system-ui;border:1px solid var(--ln)}.ltchip.b{background:#16A34A;color:#fff;border-color:#16A34A}.ltchip.w{background:var(--go);color:#111;border-color:var(--go)}.ltchip.t{color:var(--go);border-color:var(--go)}.lttl{font-size:13px;opacity:.75}.ltpkw{margin:2px 2px 4px;font-size:13px;line-height:1.35;opacity:.8}.ltpkt.w{grid-template-columns:repeat(2,1fr)}.ltpkh b{padding-left:2px}' +
    '.lts .ltcal,.lts .ltsd{background:transparent!important;border:0!important;border-radius:0!important;width:40px;min-width:40px;padding:0;color:var(--go)!important;display:flex;align-items:center;justify-content:center}.lts .ltsd{min-height:42px}' +
    '.lttake{position:fixed;top:0;left:0;right:0;z-index:2147483001;display:flex;align-items:center;gap:8px;height:56px;box-sizing:border-box;padding:0 4px 0 14px;background:#15803D;color:#fff;font-family:Inter,system-ui;box-shadow:0 6px 22px rgba(0,0,0,.4)}.lttk-t{flex:1;min-width:0;font:800 16px Inter,system-ui;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lttk-go{flex:none;min-height:44px;min-width:84px;padding:0 16px;border:0;border-radius:22px;background:#fff;color:#14532D;font:800 16px Inter,system-ui;cursor:pointer;animation:lttkp 1.4s ease-in-out infinite}.lttk-x{flex:none;width:40px;height:44px;border:0;background:transparent;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}@keyframes lttkp{50%{transform:scale(1.07)}}.ltown{flex:none;background:#15803D;color:#fff;font:800 14px Inter,system-ui;text-align:center;padding:8px 10px}' +
    '.ltdrop{position:fixed;top:8px;left:8px;right:8px;z-index:2147483000;display:flex;gap:10px;align-items:center;text-align:left;min-height:56px;padding:10px 12px;border:0;border-radius:16px;background:#14161A;color:#fff;box-shadow:0 12px 36px rgba(0,0,0,.45);font-family:Inter,system-ui;cursor:pointer;transform:translateY(-130%);transition:transform .35s cubic-bezier(.2,.9,.3,1)}.ltdrop.on{transform:none}.ltdrop img{flex:none;width:34px;height:34px;border-radius:8px}.ltdrop span{flex:1;min-width:0}.ltdrop b{display:block;font-size:14px}.ltdrop em{display:block;font-style:normal;font-size:13px;opacity:.8}.ltarr{position:absolute;left:50%;bottom:-38px;width:32px;height:32px;margin-left:-16px;animation:ltbob 1s ease-in-out infinite;pointer-events:none}@keyframes ltbob{50%{transform:translateY(7px)}}' +
    '.ltcad{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center}.ltcb{width:100%;max-width:520px;max-height:92%;overflow:auto;background:var(--cd);color:inherit;border-radius:18px 18px 0 0;padding:12px 14px 16px;font-family:Inter,system-ui}.ltcb p{font-size:13px;line-height:1.4;margin:6px 0;opacity:.85}.ltcbh{display:flex;align-items:center}.ltcbh b{flex:1;font-size:16px}.ltcbh button{width:40px;height:40px;border:0;background:transparent;color:inherit;font-size:26px;cursor:pointer}' +
    '.ltcdays,.ltcseg{display:flex;gap:5px;margin:8px 0}.ltcdays button,.ltcseg button{flex:1;min-width:0;min-height:44px;border:1px solid var(--ln);border-radius:10px;background:transparent;color:inherit;font:700 13px Inter,system-ui;cursor:pointer;padding:0 2px}.ltcdays button.on,.ltcseg button.on{background:var(--go);border-color:var(--go);color:#111}' +
    '.lts small,.ltm small,.ltbub small{font-size:13px!important}.ltav{font-size:13px!important}.ltnote,.ltnote.ltnb,.ltsm{font-size:13px!important}.seg.msf span,.seg.msf button{font-size:13px!important}' +
    '@media(max-width:360px){.seg.msf>span{font-size:13px!important;padding-left:2px!important;padding-right:2px!important}}.view .scr input[type=text],.view .scr input[type=search],.view .scr input:not([type]){min-height:40px}' +
    '@media(max-width:360px){.ltcb{padding-left:8px;padding-right:8px}.ltcdays{gap:3px}.ltcdays button{min-width:40px}}' +
    '.ltdrop:has(.ltbdg){padding-right:48px}.ltbdg{position:absolute;right:12px;bottom:8px;min-width:24px;height:24px;line-height:24px;padding:0 7px;border-radius:12px;background:#fff;color:#111;font:800 13px/24px Inter,system-ui,sans-serif;text-align:center;text-decoration:none}.ltcbh .ltbk{width:auto!important;padding:0 14px;border-radius:20px;font-size:15px}.ltgr{min-height:44px}.ltdrop.lv-b{border-left:6px solid #3B82F6;background:linear-gradient(90deg,rgba(59,130,246,.32),#14161A 75%)}.ltdrop.lv-w{border-left:6px solid #fff}.ltdrop.lv-g{border-left:6px solid #F5A524;background:linear-gradient(90deg,rgba(245,165,36,.34),#14161A 75%)}' +
    '.ltgrp{min-height:56px}.ltga{background:#3B82F6!important;position:relative}.ltga i{display:none}.ltbdg2{flex:none;min-width:28px;height:28px;line-height:28px;padding:0 8px;border-radius:14px;background:#3B82F6;color:#fff;font:700 14px/28px system-ui;text-align:center;text-decoration:none}.ltgr small{font-size:13px;opacity:.7}.ltgr time{font-size:13px;opacity:.7}' +
    '.ltnw{display:flex;align-items:center;border-bottom:1px solid var(--ln)}.ltnw .ltnr{border-bottom:0;flex:1}.ltnc{flex:none;width:44px;min-height:48px;border:0;background:transparent;display:flex;align-items:center;justify-content:center;cursor:pointer}.ltnc .ltdot{margin:0;width:16px;height:16px}.ltnt{font:600 13px Inter,system-ui;padding:0 6px;align-self:center}' +
    '.ltdot{flex:none;width:12px;height:12px;border-radius:50%;margin-right:10px}.ltdot.lv-b{background:#3B82F6}.ltdot.lv-w{background:#fff;border:1px solid #8a8f9a}.ltdot.lv-g{background:#F5A524}' +
    '.ltnl{margin:6px 0}.ltnr{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:48px;border:0;border-bottom:1px solid var(--ln);background:transparent;color:inherit;font:600 14px Inter,system-ui;text-align:left;cursor:pointer;padding:0 2px}.ltnr i{flex:0 0 46px;height:28px;border-radius:14px;background:#4a4f5a;position:relative;transition:background .15s}.ltnr i:after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:left .15s}.ltnr i.on{background:var(--go)}.ltnr i.on:after{left:21px}' +
    '.ltcsel{display:flex;gap:8px;margin:8px 0}.ltcsel label{flex:1;font:700 13px Inter,system-ui;display:flex;flex-direction:column;gap:4px}.ltcsel select{min-height:44px;border:1px solid var(--ln);border-radius:10px;background:var(--bg);color:inherit;font:15px Inter,system-ui;padding:0 8px}.ltcpv{font-weight:700}.ltcb .ltgo{margin-top:8px}.ltgr>span{font-size:14px}.ltgr small{font-size:13px}.lth small{font-size:13px}';
  document.head.appendChild(css2);
  document.head.appendChild(css);
})();

(function(){var st=document.createElement('style');st.textContent='#ltpks{position:absolute;left:0;right:0;bottom:0;z-index:70;padding:8px 8px max(8px,env(safe-area-inset-bottom));background:var(--bg,#0B0C0E);box-shadow:0 -12px 30px rgba(0,0,0,.35)}#ltpks .ltpk{margin:0}#ltpks .ltpkf button{min-height:44px;padding:0 16px;border:0;border-radius:22px;background:var(--go,#F5A524);color:#111;font:800 14px Inter,system-ui;cursor:pointer;margin-left:auto}#ltpks .ltpkf button:disabled{opacity:.4}';document.head.appendChild(st)})();
