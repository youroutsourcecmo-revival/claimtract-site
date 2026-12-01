/* ClaimTract calls, back office side (note 0350, Pro). Polls for a homeowner calling from her claim binder, rings with sound and shows Answer / Decline,
   and gives the Claim binders card a "Call her" button (voice or video). Needs /assets/ct-rtc.js. In-app only: nothing here dials a phone, sends a text or an email.
   The call screen shows her claim around the call: her name and town, what it is about, her temperature and visit trail, her photos and recent chat lines,
   and a private notes box for the adjuster (saved to the claim; she never sees it). */
(function () {
  'use strict';
  function real() { try { return !!(window.__ct && window.__ct.api) && !/[?&]demo=/.test(location.search) && window.top === window.self; } catch (e) { return false; } }
  function api(m, u, b) { return window.__ct.api(m, u, b); }
  var P = '/api/app/claim-binders/', pro = true, iceCache = null;
  function adapter(id) {
    return {
      ice: function () { return api('GET', P + 'calls.json').then(function (j) { return (j && j.ice) || iceCache || undefined; }); },
      start: function (o, v) { return api('POST', P + id + '/call/start', { offer: o, video: !!v }); },
      answer: function (c, a) { return api('POST', P + id + '/call/answer', { call: c, answer: a }); },
      sendIce: function (c, x) { return api('POST', P + id + '/call/ice', { call: c, cand: x }); },
      end: function (c) { return api('POST', P + id + '/call/end', { call: c }); },
      poll: function (c, s) { return api('GET', P + id + '/call?call=' + encodeURIComponent(c) + '&since=' + (s || 0)); }
    };
  }
  function cap(s) { s = String(s || '').toLowerCase(); return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
  function info(id) { // the claim facts around the call, from her claim in his Claim binders
    return function () {
      return api('GET', P + id + '.json').then(function (d) {
        if (!d || !d.ok) return {};
        var v = d.visitor || {}, f = d.claim || {}, nm = String(d.name || 'She').split(' ')[0];
        var chat = (d.timeline || []).filter(function (m) { return m.kind === 'msg' || (!m.kind && m.text); }).slice(-3).map(function (m) { return (m.who === 'homeowner' ? nm : m.who === 'adjuster' ? 'You' : 'Helper') + ': ' + m.text; });
        return {
          sub: [f.title, v.town].filter(Boolean).join(' · '),
          replyChat: function () { window.dispatchEvent(new CustomEvent('ct-claim-open', { detail: { id: id } })); var n = 0, iv = setInterval(function () { var ta = document.querySelector('#cbind [data-cbsay]'); if (ta || ++n > 20) { clearInterval(iv); if (ta) { ta.value = "Can't talk now, I'll call you back"; try { ta.focus(); } catch (e) { /* */ } } } }, 250); },
          rows: [['Claim', f.title], ['Insurance', f.carrier], ['Town', v.town], ['Temp', cap(v.tag)], ['Visits', v.visits ? String(v.visits) : ''], ['Stands', f.stands]],
          trail: (v.trail || []).map(function (t) { return t.s; }), chat: chat, photos: (d.photos || []).map(function (p) { return p.url; }),
          saveNote: function (t) { return api('POST', P + id + '/note', { t: t }).then(function (j) { if (!j || !j.ok) throw new Error('not saved'); }); }
        };
      });
    };
  }
  function poll() {
    if (!real() || !pro || document.hidden || !window.CTRTC || window.CTRTC.busy()) return;
    api('GET', P + 'calls.json').then(function (j) {
      if (j && (j.__s === 403 || j.__s === 401)) { pro = false; return; }
      if (!j || !j.ok) return; iceCache = j.ice || iceCache;
      var c = (j.calls || [])[0]; if (!c || window.CTRTC.busy()) return;
      window.CTRTC.ring(adapter(c.claim), { call: c.call, kind: c.kind, offer: c.offer, name: c.name, info: info(c.claim) });
    }).catch(function () { /* next tick */ });
  }
  window.CTOfficeCalls = {
    dial: function (claimId, name, video) { if (!window.CTRTC) return false; window.CTRTC.sound.unlock(); return window.CTRTC.dial(adapter(claimId), { video: !!video, name: name || 'Her', info: info(claimId) }); },
    poll: poll
  };
  function boot() { if (!document.body) return setTimeout(boot, 200); setInterval(poll, 3000); }
  boot();
})();
