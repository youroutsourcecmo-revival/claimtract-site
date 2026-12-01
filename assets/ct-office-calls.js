/* ClaimTract calls, back office side (note 0350, Pro). Polls for a homeowner calling from her claim binder, rings with sound and shows Answer / Decline,
   and gives the Claim binders card a "Call her" button (voice or video). Needs /assets/ct-rtc.js. In-app only: nothing here dials a phone, sends a text or an email. */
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
  function poll() {
    if (!real() || !pro || document.hidden || !window.CTRTC || window.CTRTC.busy()) return;
    api('GET', P + 'calls.json').then(function (j) {
      if (j && (j.__s === 403 || j.__s === 401)) { pro = false; return; }
      if (!j || !j.ok) return; iceCache = j.ice || iceCache;
      var c = (j.calls || [])[0]; if (!c || window.CTRTC.busy()) return;
      window.CTRTC.ring(adapter(c.claim), { call: c.call, kind: c.kind, offer: c.offer, name: c.name });
    }).catch(function () { /* next tick */ });
  }
  window.CTOfficeCalls = {
    dial: function (claimId, name, video) { if (!window.CTRTC) return false; window.CTRTC.sound.unlock(); return window.CTRTC.dial(adapter(claimId), { video: !!video, name: name || 'Her' }); },
    poll: poll
  };
  function boot() { if (!document.body) return setTimeout(boot, 200); setInterval(poll, 3000); }
  boot();
})();
