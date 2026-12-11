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
  function srows() { var S = window.__lcS && window.__lcS.rows; return (S && S.length ? S : [{ i: 0, a: 0, ty: 1 }, { i: 1, a: 1 }, { i: 2, a: 3 }]).filter(function (r) { return pool()[r.i]; }); }
  function sconv(i) {
    if (D['s' + i]) return D['s' + i];
    var o = pool()[i] || {}, t = o.t || 'water', n = o.n || 'She';
    var M = [['h', 'Hi. We have ' + t + ' at our place in ' + o.c + '. Not sure if insurance covers it.'],
      ['a', 'I\'m sorry, ' + n + '. You\'re in the right place. When did you first notice it?'],
      ['h', /water|leak|pipe|ceiling|laundry/.test(t) ? 'Last night. There\'s a stain now and the floor by it feels soft.' : 'After the storm Tuesday. Some shingles are in the yard.'],
      ['a', 'That helps. Could you send a photo or two? Your adjuster reads every word of this.'],
      ['p', o.s || 'Sent 2 photos']];
    return (D['s' + i] = { id: 's' + i, sample: 1, name: n, town: o.c, topic: t, k: o.k, msgs: M, joined: false });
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
  function count() { return real() ? rlist().length : srows().length; }

  /* ---------- views ---------- */
  function listHtml() {
    var h = '<div class="ltl card">';
    if (real()) {
      var L = rlist();
      if (!L.length) return '<p class="mse">Nobody on your website this minute. When a homeowner talks with your assistant, the conversation shows here, live.</p>';
      L.forEach(function (r) { var nm = r.who || (r.topic ? cap(r.topic) : 'A homeowner'); h += '<div class="lti" data-ltopen="r' + esc(r.sid) + '"><span class="lta">' + esc(nm.charAt(0)) + '<i></i></span><div><b>' + esc(nm) + (r.town ? ' <span>· ' + esc(r.town) + '</span>' : '') + '</b><small>' + (r.asked ? 'Asked for you' : r.photos ? r.photos + ' photo' + (r.photos > 1 ? 's' : '') : 'Reading your site') + '</small></div><time>' + ago(r.mins) + '</time></div>'; });
    } else {
      srows().forEach(function (r) { var o = pool()[r.i]; h += '<div class="lti' + (r.ty ? ' lti-typ' : '') + '" data-ltopen="s' + r.i + '"><span class="lta" style="background:' + o.k + '">' + esc(o.n.charAt(0)) + '<i></i></span><div><b>' + esc(o.n) + ' <span>· ' + esc(o.c) + ' ·</span> <em>' + esc(o.t) + '</em></b><small>' + (r.ty ? '<span class="ltty"><i></i><i></i><i></i></span> is typing' : esc(o.s)) + '</small></div><time>' + ago(r.a) + '</time></div>'; });
    }
    h += '</div>';
    if (!real()) h += '<p class="ltn">Sample. These are the people on the Home card. Tap one to see the conversation and join it.</p>';
    return h;
  }
  function typing(c) { if (!c.sample) return false; var r = srows().filter(function (x) { return 's' + x.i === c.id; })[0]; return !!(r && r.ty) && !c.joined; }
  /* Dec 11 (Ezekiel): a tiny face beside each bubble: Esther's headshot on the assistant's, the homeowner's initial in their circle on theirs */
  function hav(c) { return '<span class="ltav" style="background:' + (c.k || '#2F6FE0') + '">' + esc((c.name || '?').charAt(0)) + '</span>'; }
  var AAV = '<img class="ltav" src="/assets/esther-face.png" alt="">';
  function convHtml(c) {
    var h = '<div class="ltc"><div class="lth"><button class="ltb" data-ltback aria-label="Back to Live now">&#8249;</button><span class="lta"' + (c.k ? ' style="background:' + c.k + '"' : '') + '>' + esc((c.name || '?').charAt(0)) + '<i></i></span><div><b>' + esc(c.name) + '</b><small>' + esc([c.town, c.topic].filter(Boolean).join(' · ') || 'On your website now') + (c.sample ? ' · Sample' : '') + '</small></div></div><div class="ltm" id="ltm">';
    c.msgs.forEach(function (m) {
      if (m[0] === 'n') h += '<div class="ltnote">' + esc(m[1]) + '</div>';
      else if (m[0] === 'p') h += '<div class="ltr h">' + hav(c) + '<div class="ltbub"><span class="ltph"><i></i><i></i></span>' + esc(m[1]) + '</div></div>';
      else h += '<div class="ltr ' + m[0] + '">' + (m[0] === 'a' ? AAV : m[0] === 'h' ? hav(c) : '') + '<div class="ltbub">' + (m[0] === 'a' ? '<small>Your assistant</small>' : '') + esc(m[1]) + '</div></div>';
    });
    if (typing(c)) h += '<div class="ltr h">' + hav(c) + '<div class="ltbub"><span class="ltty"><i></i><i></i><i></i></span></div></div>';
    if (c.loading) h += '<div class="ltnote">Loading the conversation…</div>';
    h += '</div><div class="ltf">';
    if (c.joined) h += '<div class="ltq"><button data-ltq="Hi, it\'s me. I\'ve been reading along. Do you have a couple of minutes?">Say hi</button><button data-ltq="Would tomorrow morning or afternoon be better for me to come take a look?">Offer a visit</button></div><div class="lts"><input type="text" id="ltin" maxlength="600" placeholder="Type to ' + esc(String(c.name).split(' ')[0]) + '…" aria-label="Type your message"><button data-ltsay aria-label="Send">Send</button></div>';
    else if (!c.sample && c.offered && !c.asked && c.answer !== 'yes') h += '<button class="ltgo" disabled>' + (c.answer === 'no' ? 'Not right now, she said' : 'Asked · waiting on her yes') + '</button>';
    else h += '<button class="ltgo" data-ltjoin>Join the chat</button><small class="ltsm">Your assistant steps back and you type to ' + esc(String(c.name).split(' ')[0]) + ' yourself.</small>';
    return h + '</div></div>';
  }
  function html() { var c = cur(); clearTimeout(poll); if (c && !c.sample && openId) poll = setTimeout(function () { if (openId === c.id) { c.t = 0; rconv(c.sid); } }, 4500); return c ? convHtml(c) : listHtml(); }
  function paint() { try { if (window.__ctMsg) window.__ctMsg.refresh(); } catch (e) {} setTimeout(function () { var m = document.getElementById('ltm'); if (m) m.scrollTop = m.scrollHeight; }, 30); }

  /* open Messages on the Live now tab, optionally with one conversation open */
  function openLive(id) { openId = id || null; if (window.__ctMsg) window.__ctMsg.filter('live'); else C.go('messages'); setTimeout(paint, 60); }
  window.ctLiveTab = { html: html, count: count, open: openLive };

  /* actions */
  function post(what, body) { var c = cur(); if (!c) return; return C.api('POST', '/api/app/live-now/' + encodeURIComponent(c.sid) + '/' + what, body || {}).then(function (j) { if (!j || !j.ok) toast('Not sent', (j && (j.why || j.error)) || 'Try again.'); c.t = 0; rconv(c.sid); }).catch(function () { toast('Not sent', 'Check your connection and try again.'); }); }
  function say(t) {
    t = String(t || '').trim(); var c = cur(); if (!t || !c) return;
    if (c.sample) { c.msgs.push(['me', t]); toast('Sample', 'Nothing was sent. On your account it goes to her for real.'); paint(); return; }
    c.msgs.push(['me', t]); paint(); post('say', { t: t });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null; if (!t) return;
    /* Home card: a person opens their conversation, the header opens the list */
    var card = t.closest('.ctlc');
    if (card) { e.preventDefault(); e.stopPropagation(); var p = t.closest('[data-lcp]'), s = t.closest('[data-lcsid]');
      if (p) return openLive('s' + p.getAttribute('data-lcp'));
      if (s && s.getAttribute('data-lcsid')) return openLive('r' + s.getAttribute('data-lcsid'));
      return openLive(null); }
    /* anything still pointing at the old Live chat screen */
    if (t.closest('[data-golive],[data-go="livechat"]')) { e.preventDefault(); e.stopPropagation(); return openLive(null); }
    var x;
    if ((x = t.closest('[data-ltopen]'))) { e.stopPropagation(); openId = x.getAttribute('data-ltopen'); return paint(); }
    if (t.closest('[data-ltback]')) { e.stopPropagation(); openId = null; return paint(); }
    if (t.closest('[data-ltjoin]')) { e.stopPropagation(); var c = cur(); if (!c) return; if (c.sample) { c.joined = true; c.msgs.push(['n', 'You joined. Your assistant stepped back.']); paint(); setTimeout(function () { var i = document.getElementById('ltin'); if (i) i.focus(); }, 80); return; } t.closest('[data-ltjoin]').disabled = true; return post(c.asked || c.answer === 'yes' ? 'join' : 'offer'); }
    if ((x = t.closest('[data-ltq]'))) { e.stopPropagation(); return say(x.getAttribute('data-ltq')); }
    if (t.closest('[data-ltsay]')) { e.stopPropagation(); var i = document.getElementById('ltin'); var v = i && i.value; if (i) i.value = ''; return say(v); }
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target && e.target.id === 'ltin') { e.preventDefault(); var v = e.target.value; e.target.value = ''; say(v); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.closest && e.target.closest('.ctlc [data-lcp],.ctlc [data-lcsid]')) { e.preventDefault(); e.target.click(); }
  });
  /* JS callers of the old screen name (help search, desktop shortcuts) */
  var g0 = C.go; C.go = function (n) { if (n === 'livechat') return openLive(null); return g0.apply(this, arguments); };
  /* the tab's count follows the sample feed / real Live now */
  window.addEventListener('ct-ln', function () { if (C.cur && C.cur() === 'messages') paint(); });

  var css = document.createElement('style');
  css.textContent = '.seg.msf{display:flex;align-items:stretch}.seg.msf>span{flex:1 1 auto;display:inline-flex;align-items:center;justify-content:center;gap:3px;white-space:nowrap;padding-left:5px!important;padding-right:5px!important;min-height:36px}@media(max-width:360px){.seg.msf>span{font-size:11.5px!important;padding-left:3px!important;padding-right:3px!important}}.msf em.g{background:#1E8E4E;color:#fff;font-style:normal;font-size:10px;border-radius:9px;padding:0 5px;margin-left:3px}' +
    '.ltl{padding:0!important;overflow:hidden}.lti{display:flex;align-items:center;gap:10px;padding:9px 11px;border-top:1px solid var(--ln);cursor:pointer;min-height:44px}.lti:first-child{border-top:0}.lti>div{flex:1;min-width:0}.lti b{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lti b span{font-weight:500;color:var(--mu)}.lti b em{font-style:normal;color:var(--go);font-weight:700}.lti small{display:block;font-size:12px;color:var(--mu);margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lti time{font-size:11px;color:var(--mu);flex:none}' +
    '.lta{position:relative;flex:none;width:34px;height:34px;border-radius:50%;background:#2D6CA8;color:#fff;display:grid;place-items:center;font:800 13px Inter,system-ui}.lta i{position:absolute;right:-1px;bottom:-1px;width:10px;height:10px;border-radius:50%;background:#22C55E;border:2px solid var(--cd)}' +
    '.ltty{display:inline-flex;gap:2px;vertical-align:middle}.ltty i{width:5px;height:5px;border-radius:50%;background:currentColor;opacity:.5;animation:ltty 1.2s infinite}.ltty i:nth-child(2){animation-delay:.2s}.ltty i:nth-child(3){animation-delay:.4s}@keyframes ltty{30%{opacity:1;transform:translateY(-2px)}}' +
    '.ltn{font-size:11.5px;color:var(--mu);margin:8px 2px 0;line-height:1.4}' +
    '.ltc{display:flex;flex-direction:column;background:var(--cd);border:1px solid var(--ln);border-radius:16px;overflow:hidden}.lth{display:flex;align-items:center;gap:9px;padding:6px 10px 6px 4px;border-bottom:1px solid var(--ln)}.lth>div{flex:1;min-width:0}.lth b{display:block;font-size:13.5px}.lth small{display:block;font-size:11.5px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ltb{flex:none;width:40px;height:40px;border:0;background:transparent;color:inherit;font-size:24px;line-height:1;cursor:pointer}' +
    '.ltav{flex:none;width:22px;height:22px;border-radius:50%;margin:0 6px 0 0;align-self:flex-end;display:grid;place-items:center;color:#fff;font:800 10px/1 Inter,system-ui;object-fit:cover}.ltm{display:flex;flex-direction:column;gap:5px;padding:10px;max-height:min(52vh,420px);overflow:auto;background:var(--bg)}.ltr{display:flex}.ltr.me{justify-content:flex-end}.ltbub{max-width:82%;padding:7px 10px;border-radius:14px;font-size:13px;line-height:1.4;background:var(--cd2);word-wrap:break-word}.ltr.h .ltbub{border-bottom-left-radius:4px}.ltr.a .ltbub{background:var(--cd);border:1px solid var(--ln)}.ltr.a small{display:block;font-size:10.5px;color:var(--mu);font-weight:700}.ltr.me .ltbub{background:#F5A524;color:#111;border-bottom-right-radius:4px}' +
    '.ltph{display:flex;gap:4px;margin-bottom:4px}.ltph i{width:54px;height:40px;border-radius:7px;background:linear-gradient(135deg,#8a7d6b,#5d5447)}.ltnote{align-self:center;font-size:11px;color:var(--mu);text-align:center;padding:2px 8px}' +
    '.ltf{padding:8px 10px 10px;border-top:1px solid var(--ln)}.ltgo{width:100%;min-height:44px;border:0;border-radius:12px;background:var(--go);color:#111;font:800 14px Inter,system-ui;cursor:pointer}.ltgo:disabled{opacity:.6}.ltsm{display:block;font-size:11px;color:var(--mu);text-align:center;margin-top:5px}' +
    '.ltq{display:flex;gap:6px;margin-bottom:6px;overflow-x:auto}.ltq button{flex:none;min-height:36px;padding:0 11px;border:1px solid var(--ln);border-radius:99px;background:transparent;color:inherit;font:700 12px Inter,system-ui;cursor:pointer}' +
    '.lts{display:flex;gap:6px}.lts input{flex:1;min-width:0;min-height:42px;border:1px solid var(--ln);border-radius:21px;background:var(--bg);color:inherit;font:15px Inter,system-ui;padding:0 14px;outline:none}.lts button{flex:none;min-height:42px;padding:0 14px;border:0;border-radius:21px;background:var(--go);color:#111;font:800 13px Inter,system-ui;cursor:pointer}' +
    '.ctlc [data-lcp],.ctlc [data-lcsid]{cursor:pointer}';
  document.head.appendChild(css);
})();
