/* ClaimTract calls (note 0350): voice and video between a homeowner's claim binder and her adjuster's back office, browser to browser (WebRTC).
   No phone numbers, no carrier minutes. This file is the call engine and the call screen; each page gives it an adapter that talks to the server's signaling mailbox:
   adapter = { ice(): Promise<[iceServers]>, start(offer, video): Promise<{ok, call}>, answer(call, answer): Promise<{ok}>, sendIce(call, cand), end(call), poll(call, since): Promise<{ok, state, answer, ice, since}> }
   CTRTC.dial(adapter, {name, video})            she or he calls
   CTRTC.ring(adapter, {call, kind, offer, name}) somebody is calling: shows Answer / Decline, rings with sound
   CTRTC.sound.ready() / CTRTC.sound.unlock()    iOS and Chrome only allow sound after a tap, so the back office shows "tap to turn on call sound" until then
   Nothing in here calls a phone, sends a text or an email. */
(function () {
  'use strict';
  if (window.CTRTC) return;
  var S = null, UI = null, T = { beeps: 0, started: 0, connected: 0 };
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- sound: a two-note ring that loops until answered. Browsers keep sound off until the page has had a tap. */
  var R = { ctx: null, timer: null };
  function actx() { try { if (!R.ctx) { var C = window.AudioContext || window.webkitAudioContext; if (C) R.ctx = new C(); } } catch (e) { /* no audio */ } return R.ctx; }
  function unlock() { var c = actx(); if (c && c.state === 'suspended') { try { c.resume(); } catch (e) { /* */ } } return !!c && c.state === 'running'; }
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(function (n) { document.addEventListener(n, unlock, true); });
  function tone(freq, at, len) {
    var c = R.ctx; if (!c || c.state !== 'running') return;
    var o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = freq; o.connect(g); g.connect(c.destination);
    var t = c.currentTime + at; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.start(t); o.stop(t + len + 0.05);
  }
  function beep() { actx(); unlock(); if (R.ctx && R.ctx.state === 'running') { tone(784, 0, 0.35); tone(988, 0.42, 0.45); T.beeps++; } try { if (navigator.vibrate) navigator.vibrate([300, 150, 300]); } catch (e) { /* */ } }
  function ringStart() { if (R.timer) return; beep(); R.timer = setInterval(beep, 2200); }
  function ringStop() { if (R.timer) { clearInterval(R.timer); R.timer = null; } }
  var sound = { ready: function () { return !!R.ctx && R.ctx.state === 'running'; }, unlock: unlock, start: ringStart, stop: ringStop };

  /* ---------- the call screen (absolute inside the app frame, never fixed, so it is one screen and not an overlay) */
  var CSS = '#ctrtc{position:absolute;inset:0;z-index:2000;background:#0B1218;color:#fff;display:none;flex-direction:column;font-family:Inter,system-ui,-apple-system,sans-serif}' +
    '#ctrtc.on{display:flex}#ctrtc .rv{flex:1;min-height:0;width:100%;object-fit:cover;background:#0B1218;display:block}#ctrtc.voice .rv{height:1px;flex:none;opacity:0}' +
    '#ctrtc .mid{flex:1;display:none;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:0 16px;text-align:center}#ctrtc.voice .mid{display:flex}' +
    '#ctrtc .av{width:56px;height:56px;border-radius:28px;background:#0F766E;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:700}' +
    '#ctrtc .nm{font-size:16px;font-weight:700}#ctrtc .st{font-size:14px;color:#9FB0BF}' +
    '#ctrtc .top{position:absolute;left:0;right:0;top:0;padding:10px 14px;display:flex;flex-direction:column;gap:2px;background:linear-gradient(#0B1218cc,transparent);z-index:2}#ctrtc.voice .top{display:none}' +
    '#ctrtc .lv{position:absolute;right:10px;top:54px;width:84px;height:112px;object-fit:cover;border-radius:10px;background:#1E2A36;border:1px solid #2D3B4A;z-index:3;display:none}#ctrtc.video .lv{display:block}' +
    '#ctrtc .bar{flex:none;display:flex;gap:8px;justify-content:center;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:#0B1218;z-index:3}' +
    '#ctrtc .bar button{height:40px;min-width:84px;padding:0 14px;border:0;border-radius:20px;background:#1E2A36;color:#fff;font:700 14px Inter,system-ui,sans-serif;cursor:pointer}' +
    '#ctrtc .bar .red{background:#E5484D}#ctrtc .bar .grn{background:#16A34A}#ctrtc .bar button.off{background:#fff;color:#0B1218}';
  function buildUI() {
    if (UI) return UI;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var d = document.createElement('div'); d.id = 'ctrtc'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Call');
    d.innerHTML = '<div class="top"><span class="nm" data-nm></span><span class="st" data-st></span></div><video class="rv" data-rv autoplay playsinline></video><div class="mid"><div class="av" data-av></div><span class="nm" data-nm2></span><span class="st" data-st2></span></div><video class="lv" data-lv autoplay playsinline muted></video>' +
      '<div class="bar" data-bar></div>';
    var host = document.querySelector('.app') || document.body; try { if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; } catch (e) { /* */ }
    host.appendChild(d);
    UI = { d: d, rv: d.querySelector('[data-rv]'), lv: d.querySelector('[data-lv]'), bar: d.querySelector('[data-bar]') };
    UI.bar.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || !S) return; var a = b.getAttribute('data-a'); if (S[a]) S[a](b); });
    return UI;
  }
  function show(name, video) { var u = buildUI(); u.d.className = 'on ' + (video ? 'video' : 'voice'); u.d.querySelector('[data-nm]').textContent = name; u.d.querySelector('[data-nm2]').textContent = name; u.d.querySelector('[data-av]').textContent = (name || '?').trim().charAt(0).toUpperCase(); }
  function status(t) { var u = buildUI(); u.d.querySelector('[data-st]').textContent = t; u.d.querySelector('[data-st2]').textContent = t; u.d.setAttribute('data-status', t); }
  function bar(html) { buildUI().bar.innerHTML = html; }
  function hide() { if (!UI) return; UI.d.className = ''; try { UI.rv.srcObject = null; UI.lv.srcObject = null; } catch (e) { /* */ } }

  /* ---------- one call at a time */
  function leave(s, msg, delay) {
    if (s.over) return; s.over = true; ringStop(); clearTimeout(s.pt); clearInterval(s.tm);
    try { if (s.pc) s.pc.close(); } catch (e) { /* */ } try { if (s.stream) s.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* */ }
    status(msg || 'Call ended'); bar('');
    setTimeout(function () { if (S === s) { S = null; hide(); } }, delay == null ? 1800 : delay);
  }
  function why(state, s) {
    if (state === 'declined') return s.incoming ? 'Call ended' : 'Not available';
    if (state === 'missed') return s.incoming ? 'Missed call' : 'No answer';
    if (state === 'cancelled') return s.incoming ? 'Missed call' : 'Call ended';
    if (state === 'dropped') return 'Call dropped';
    return 'Call ended';
  }
  function media(video) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.RTCPeerConnection) return Promise.reject(new Error('unsupported'));
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true }, video: video ? { facingMode: 'user' } : false });
  }
  function sess(ad, o, incoming) {
    var s = { ad: ad, call: incoming ? o.call : null, incoming: !!incoming, video: o.kind === 'video' || !!o.video, since: 0, queued: [], pend: [], remote: false, over: false, pc: null, stream: null, name: o.name || 'Call', tm: null, pt: null, t0: 0, fails: 0 };
    s.mute = function (b) { var on = !(s.muted); s.muted = on; if (s.stream) s.stream.getAudioTracks().forEach(function (t) { t.enabled = !on; }); if (b) { b.textContent = on ? 'Unmute' : 'Mute'; b.className = on ? 'off' : ''; } };
    s.cam = function (b) { var on = !(s.camoff); s.camoff = on; if (s.stream) s.stream.getVideoTracks().forEach(function (t) { t.enabled = !on; }); if (b) { b.textContent = on ? 'Camera on' : 'Camera off'; b.className = on ? 'off' : ''; } };
    s.hang = function () { if (s.call) { try { s.ad.end(s.call); } catch (e) { /* */ } } leave(s, 'Call ended', 600); };
    s.decline = function () { if (s.call) { try { s.ad.end(s.call); } catch (e) { /* */ } } leave(s, 'Declined', 300); };
    s.answerTap = function () { ringStop(); go(s, o); };
    return s;
  }
  function inCallBar(s) { bar('<button data-a="mute">Mute</button>' + (s.video ? '<button data-a="cam">Camera off</button>' : '') + '<button data-a="hang" class="red">Hang up</button>'); }
  function peer(s, iceServers) {
    var pc = new RTCPeerConnection({ iceServers: iceServers || [{ urls: 'stun:stun.l.google.com:19302' }] }); s.pc = pc;
    s.stream.getTracks().forEach(function (t) { pc.addTrack(t, s.stream); });
    pc.ontrack = function (e) { var u = buildUI(); u.rv.srcObject = e.streams && e.streams[0] ? e.streams[0] : new MediaStream([e.track]); var p = u.rv.play && u.rv.play(); if (p && p.catch) p.catch(function () { /* the tap that answered already unlocked it */ }); };
    pc.onicecandidate = function (e) { if (!e.candidate) return; var c = e.candidate.toJSON ? e.candidate.toJSON() : e.candidate; if (s.call) s.ad.sendIce(s.call, c); else s.queued.push(c); };
    pc.onconnectionstatechange = function () {
      if (s.over) return;
      if (pc.connectionState === 'connected') { T.connected++; s.t0 = s.t0 || Date.now(); status('Connected 0:00'); s.tm = s.tm || setInterval(function () { var n = Math.floor((Date.now() - s.t0) / 1000); status('Connected ' + Math.floor(n / 60) + ':' + ('0' + (n % 60)).slice(-2)); }, 1000); }
      else if (pc.connectionState === 'failed') { try { if (s.call) s.ad.end(s.call); } catch (e2) { /* */ } leave(s, 'Call failed'); }
    };
    return pc;
  }
  function loop(s) {
    if (s.over) return;
    s.ad.poll(s.call, s.since).then(function (r) {
      if (s.over) return;
      if (!r || !r.ok) { if (r && r.__s === 404) return leave(s, 'Call ended'); if (++s.fails >= 6) return leave(s, 'Call lost'); return; }
      s.fails = 0;
      if (r.state !== 'ringing' && r.state !== 'active') return leave(s, why(r.state, s));
      var p = Promise.resolve();
      if (!s.remote && r.answer && s.pc) { p = s.pc.setRemoteDescription(r.answer).then(function () { s.remote = true; status('Connecting…'); var q = s.pend; s.pend = []; return Promise.all(q.map(function (c) { return s.pc.addIceCandidate(c).catch(function () { /* */ }); })); }); }
      return p.then(function () {
        (r.ice || []).forEach(function (x) { if (!x.cand) return; if (s.remote) s.pc.addIceCandidate(x.cand).catch(function () { /* */ }); else s.pend.push(x.cand); });
        s.since = r.since || s.since;
      });
    }).catch(function () { s.fails++; }).then(function () { if (!s.over) s.pt = setTimeout(function () { loop(s); }, 1000); });
  }
  function go(s, o) { // outgoing: dial; incoming: she or he has tapped Answer
    status(s.incoming ? 'Connecting…' : 'Calling…'); inCallBar(s); buildUI().d.classList.toggle('video', s.video); T.started++;
    media(s.video).then(function (stream) {
      if (s.over) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      s.stream = stream; var u = buildUI(); if (s.video) { u.lv.srcObject = stream; }
      return s.ad.ice().then(function (ice) {
        var pc = peer(s, ice);
        if (s.incoming) {
          return pc.setRemoteDescription(o.offer).then(function () { return pc.createAnswer(); }).then(function (a) { return pc.setLocalDescription(a).then(function () { return s.ad.answer(s.call, { type: a.type, sdp: a.sdp }); }); }).then(function (r) {
            if (!r || !r.ok) return leave(s, r && r.state ? 'Call ended' : 'Call failed'); s.remote = true; loop(s);
          });
        }
        return pc.createOffer().then(function (of) { return pc.setLocalDescription(of).then(function () { return s.ad.start({ type: of.type, sdp: of.sdp }, s.video); }); }).then(function (r) {
          if (!r || !r.ok) return leave(s, r && r.busy ? 'Line busy' : 'Call failed', 2600);
          s.call = r.call; s.queued.splice(0).forEach(function (c) { s.ad.sendIce(s.call, c); }); loop(s);
        });
      });
    }).catch(function (e) {
      leave(s, e && e.message === 'unsupported' ? 'Not supported' : (e && e.name === 'NotAllowedError') ? 'Allow mic' + (s.video ? ', camera' : '') : (e && e.name === 'NotFoundError') ? 'No microphone' : 'Call failed', 3200);
    });
  }
  window.CTRTC = {
    sound: sound, stats: T,
    busy: function () { return !!S; },
    dial: function (ad, o) { if (S) return false; var s = S = sess(ad, o, false); show(s.name, s.video); go(s, o); return true; },
    ring: function (ad, o) { // somebody is calling
      if (S) return false; var s = S = sess(ad, o, true); show(s.name, s.video); status(s.video ? 'Video call' : 'Voice call');
      bar('<button data-a="answerTap" class="grn">Answer</button><button data-a="decline" class="red">Decline</button>'); ringStart();
      (function watch() { if (s.over || s.pc) return; ad.poll(s.call, 0).then(function (r) { if (s.over || s.pc) return; if (r && r.ok && r.state !== 'ringing') return leave(s, why(r.state, s), 2500); if (r && r.__s === 404) return leave(s, 'Call ended', 600); setTimeout(watch, 1500); }).catch(function () { setTimeout(watch, 2500); }); })();
      return true;
    }
  };
})();
