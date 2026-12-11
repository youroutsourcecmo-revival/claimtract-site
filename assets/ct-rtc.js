/* ClaimTract calls (note 0350): voice and video between a homeowner's claim binder and her adjuster's back office, browser to browser (WebRTC).
   No phone numbers, no carrier minutes. This file is the call engine and the call screen; each page gives it an adapter that talks to the server's signaling mailbox:
   adapter = { ice(): Promise<[iceServers]>, start(offer, video): Promise<{ok, call}>, answer(call, answer): Promise<{ok}>, sendIce(call, cand), end(call), poll(call, since): Promise<{ok, state, answer, ice, since}> }
   CTRTC.dial(adapter, {name, video, info})            she or he calls
   CTRTC.ring(adapter, {call, kind, offer, name, info}) somebody is calling: shows Answer / Decline, rings with sound
   info (optional, an object or a function returning a promise of one): the claim facts shown around the call:
     { rows: [[label, value] x6], trail: [short lines], chat: [short lines], photos: [urls], saveNote: function(text) -> Promise  (adjuster only: shows the notes box) }
   The first time on a device, a small "Allow call?" box asks before the microphone or camera is started.
   CTRTC.sound.ready() / CTRTC.sound.unlock()    iOS and Chrome only allow sound after a tap, so the back office shows "tap to turn on call sound" until then
   Nothing in here calls a phone, sends a text or an email. */
(function () {
  'use strict';
  if (window.CTRTC) return;
  var S = null, UI = null, T = { beeps: 0, started: 0, connected: 0 };
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pv(s, n) { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); var w = s.split(' '); if (w.length > (n || 6)) return w.slice(0, n || 6).join(' ') + '…'; return s.replace(/[.!?]+$/, ''); }
  function short(name) { var w = String(name || '').trim().split(/\s+/).slice(0, 2).join(' '); return w.length > 14 ? w.slice(0, 13) + '…' : w; }
  function firstName(name) { return String(name || '').trim().split(/\s+/)[0] || 'She'; }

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

  /* ---------- consent: asked once per device, before the first tap that starts the microphone or camera */
  function needConsent() { try { return localStorage.getItem('ct_call_ok') !== '1'; } catch (e) { return true; } }
  function giveConsent() { try { localStorage.setItem('ct_call_ok', '1'); } catch (e) { /* asked again next time */ } }

  /* ---------- the call screen: one screen (absolute inside the app frame, never fixed) with the claim facts around the call, so it is useful and dense */
  var CSS = '#ctrtc{position:absolute;left:0;right:0;top:0;height:100vh;height:100dvh;z-index:2000;background:#0B1218;color:#E8EEF3;display:none;flex-direction:column;font:14px Inter,system-ui,-apple-system,sans-serif}#ctrtc.on{display:flex}' +
    '#ctrtc .rt-hd{flex:none;display:flex;flex-direction:column;align-items:center;gap:1px;padding:8px 10px 6px;background:#17212B;text-align:center}' +
    '#ctrtc .rt-av{width:56px;height:56px;border-radius:28px;background:#0F766E;color:#fff;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:700;flex:none;overflow:hidden}#ctrtc .rt-av img{width:100%;height:100%;object-fit:cover;display:block}' +
    '#ctrtc .rt-nm{max-width:100%;font-size:16px;font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#ctrtc .rt-sub{font-size:13px;color:#9FB0BF;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#ctrtc .rt-st{font-size:14px;color:#5EEAD4}#ctrtc .rt-tm{font-size:14px;color:#fff;font-weight:600}' +
    '#ctrtc .rt-vb{flex:none;position:relative;background:#000;display:none;height:140px}#ctrtc.video .rt-vb{display:block}' +
    '#ctrtc.voice .rt-vb{display:block;position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;overflow:hidden}' +
    '#ctrtc .rt-rv{width:100%;height:100%;object-fit:cover;display:block;background:#000}' +
    '#ctrtc .rt-lv{position:absolute;right:6px;bottom:6px;width:52px;height:68px;object-fit:cover;border-radius:8px;background:#1E2A36;border:1px solid #2D3B4A;display:none}#ctrtc.video .rt-lv{display:block}' +
    '#ctrtc .rt-body{flex:1;min-height:0;overflow-y:auto;padding:6px 10px;display:flex;flex-direction:column;gap:3px}#ctrtc .rt-body>*{flex:none}' +
    '#ctrtc .rt-cn{background:#0F2E2B;border:1px solid #14524C;border-radius:10px;padding:6px 10px;display:flex;flex-direction:column;gap:2px}#ctrtc .rt-cn b{font-size:15px;color:#fff}#ctrtc .rt-cn div{font-size:14px}' +
    '#ctrtc dl{display:grid;grid-template-columns:1fr 1fr;gap:1px 10px}#ctrtc dt{color:#9FB0BF;font-size:13px}#ctrtc dd{color:#fff;font-weight:600;font-size:13px;margin-bottom:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#ctrtc .rt-sh{font-size:13px;font-weight:700;color:#9FB0BF;margin-top:3px}' +
    '#ctrtc .rt-ln{background:#17212B;border-radius:8px;padding:3px 8px;font-size:13px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#ctrtc .rt-ph{display:flex;gap:4px}#ctrtc .rt-ph button{width:40px;height:40px;padding:0;border:0;border-radius:6px;background:#243140;cursor:pointer;overflow:hidden}#ctrtc .rt-ph img{width:40px;height:40px;object-fit:cover;display:block}' +
    '#ctrtc img.rt-big{width:100%;max-height:130px;object-fit:contain;background:#000;border-radius:8px}' +
    '#ctrtc textarea{width:100%;height:56px;resize:none;border:1px solid #2D3B4A;border-radius:10px;background:#fff;color:#17212B;padding:6px 10px;font:16px Inter,system-ui,sans-serif}' +
    '#ctrtc .rt-sv{height:36px;border:0;border-radius:10px;background:#1E2A36;color:#fff;font:700 14px Inter,system-ui,sans-serif;cursor:pointer}' +
    '#ctrtc .rt-bar{flex:none;display:flex;gap:8px;padding:6px 10px calc(6px + env(safe-area-inset-bottom));background:#17212B}' +
    '#ctrtc .rt-bar button{flex:1;height:40px;min-width:0;padding:0 8px;border:0;border-radius:20px;background:#1E2A36;color:#fff;font:700 14px Inter,system-ui,sans-serif;cursor:pointer}' +
    '#ctrtc .rt-smp{position:absolute;inset:0;display:grid;place-items:center;padding:0 70px 0 10px;text-align:center;color:#9FB0BF;font:600 13px Inter,system-ui,sans-serif}#ctrtc .rt-bar .red{background:#E5484D}#ctrtc .rt-bar .grn{background:#16A34A}#ctrtc .rt-bar button.off{background:#fff;color:#0B1218}';
  function buildUI() {
    if (UI) return UI;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var d = document.createElement('div'); d.id = 'ctrtc'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Call');
    d.innerHTML = '<div class="rt-hd"><div class="rt-av" data-av></div><b class="rt-nm" data-nm></b><div class="rt-sub" data-sub></div><div class="rt-st" data-st></div><div class="rt-tm" data-tm></div></div>' +
      '<div class="rt-vb"><video class="rt-rv" data-rv autoplay playsinline></video><video class="rt-lv" data-lv autoplay playsinline muted></video></div>' +
      '<div class="rt-body" data-body></div><div class="rt-bar" data-bar></div>';
    var host = document.querySelector('.app') || document.body; try { if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; } catch (e) { /* */ }
    host.appendChild(d);
    UI = { d: d, rv: d.querySelector('[data-rv]'), lv: d.querySelector('[data-lv]'), bar: d.querySelector('[data-bar]'), body: d.querySelector('[data-body]') };
    UI.bar.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || !S) return; var a = b.getAttribute('data-a'); if (S[a]) S[a](b); });
    UI.body.addEventListener('click', function (e) { if (!S) return; var b = e.target.closest('[data-note]'); if (b) return saveNote(S, b); var p = e.target.closest('[data-ph]'); if (p) { var u2 = p.getAttribute('data-ph'); S.big = S.big === u2 ? '' : u2; paintBody(S); } });
    return UI;
  }
  function show(name, video) { var u = buildUI(), sx = u.d.querySelector('.rt-smp'); if (sx) sx.remove(); try { window.scrollTo(0, 0); document.documentElement.style.overflow = 'hidden'; u.d.style.top = '0px'; var hr = u.d.parentNode.getBoundingClientRect(); u.d.style.top = (-hr.top) + 'px'; } catch (e) { /* */ } u.d.className = 'on ' + (video ? 'video' : 'voice'); u.d.querySelector('[data-nm]').textContent = firstName(name).slice(0, 14); u.d.querySelector('[data-av]').textContent = (name || '?').trim().charAt(0).toUpperCase(); u.d.querySelector('[data-sub]').textContent = ''; u.d.querySelector('[data-tm]').textContent = '0:00'; }
  function status(t, shown) { var u = buildUI(); u.d.querySelector('[data-st]').textContent = shown || t; u.d.setAttribute('data-status', t); }
  function bar(html) { buildUI().bar.innerHTML = html; }
  function hide() { if (!UI) return; try { document.documentElement.style.overflow = ''; } catch (e) { /* */ } UI.d.className = ''; try { UI.rv.srcObject = null; UI.lv.srcObject = null; } catch (e) { /* */ } UI.body.innerHTML = ''; }

  /* the claim facts around the call */
  function paintBody(s) {
    var u = buildUI(), i = s.info || {}, old = u.body.querySelector('textarea'), keep = old ? old.value : (s.noteText || ''), h = '';
    if (s.consent) h += '<div class="rt-cn"><b>Allow call?</b><div>' + esc(firstName(s.name) + ' will ' + (s.video ? 'see and hear you' : 'hear you')) + '</div></div>';
    var filled = (i.rows || []).length ? i.rows.slice(0, 6) : [['Claim', ''], ['Insurance', ''], ['Town', ''], ['Stands', ''], ['Visits', ''], ['Photos', '']];
    h += '<dl>' + filled.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1] ? pv(r[1], 4) : '—') + '</dd></div>'; }).join('') + '</dl>';
    if ((i.trail || []).length) h += '<div class="rt-sh">Visits</div>' + i.trail.slice(-3).map(function (t) { return '<div class="rt-ln">' + esc(pv(t, 6)) + '</div>'; }).join('');
    if ((i.chat || []).length) h += '<div class="rt-sh">Chat</div>' + i.chat.slice(-3).map(function (t) { return '<div class="rt-ln">' + esc(pv(t, 6)) + '</div>'; }).join('');
    if ((i.photos || []).length) h += '<div class="rt-sh">Photos</div>' + (s.big ? '<img class="rt-big" src="' + esc(s.big) + '" alt="Photo">' : '') + '<div class="rt-ph">' + i.photos.slice(-6).map(function (p) { return '<button data-ph="' + esc(p) + '" aria-label="Photo"><img src="' + esc(p) + '" alt="" loading="lazy"></button>'; }).join('') + '</div>';
    if (i.saveNote) h += '<div class="rt-sh">Notes</div><textarea maxlength="1000" placeholder="Notes" aria-label="Notes"></textarea><button class="rt-sv" data-note>Save note</button>';
    var av = u.d.querySelector('[data-av]'), sb = u.d.querySelector('[data-sub]');
    if (i.photo && !av.querySelector('img')) { var im = document.createElement('img'); im.alt = ''; im.src = i.photo; im.onerror = function () { try { im.remove(); } catch (e) { /* initials stay */ } }; av.appendChild(im); }
    sb.textContent = i.sub ? pv(i.sub, 5) : '';
    u.body.innerHTML = h; var ta = u.body.querySelector('textarea'); if (ta && keep) ta.value = keep;
  }
  function setInfo(s, o) {
    s.info = {}; paintBody(s);
    var src = typeof o.info === 'function' ? o.info : function () { return o.info; };
    Promise.resolve().then(src).then(function (i) { if (!i || S !== s || s.over) return; s.info = i; paintBody(s); }).catch(function () { /* the screen works without the facts */ });
  }
  function saveNote(s, b) {
    var u = buildUI(), ta = u.body.querySelector('textarea'); if (!ta || !s.info || !s.info.saveNote) return Promise.resolve();
    var t = ta.value.trim(); if (!t) return Promise.resolve();
    return Promise.resolve(s.info.saveNote(t)).then(function () { ta.value = ''; s.noteText = ''; if (b) { b.textContent = 'Saved'; setTimeout(function () { if (b) b.textContent = 'Save note'; }, 1500); } }).catch(function () { if (b) b.textContent = 'Try again'; });
  }

  /* ---------- one call at a time */
  function leave(s, msg, delay) {
    if (s.over) return; s.over = true; ringStop(); clearTimeout(s.pt); clearInterval(s.tm); clearInterval(s.tk);
    try { saveNote(s, null); } catch (e) { /* */ } // a note typed during the call is never lost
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
    var s = { ad: ad, call: incoming ? o.call : null, incoming: !!incoming, video: o.kind === 'video' || !!o.video, since: 0, queued: [], pend: [], remote: false, over: false, pc: null, stream: null, name: o.name || 'Call', tm: null, pt: null, t0: 0, fails: 0, consent: false, info: null, noteText: '' };
    s.mute = function (b) { var on = !(s.muted); s.muted = on; if (s.stream) s.stream.getAudioTracks().forEach(function (t) { t.enabled = !on; }); if (b) { b.textContent = on ? 'Unmute' : 'Mute'; b.className = on ? 'off' : ''; } };
    s.cam = function (b) { var on = !(s.camoff); s.camoff = on; if (s.stream) s.stream.getVideoTracks().forEach(function (t) { t.enabled = !on; }); if (b) { b.textContent = on ? 'Camera on' : 'Camera off'; b.className = on ? 'off' : ''; } };
    s.speaker = function (b) { var on = !s.quiet; s.quiet = on; var v = buildUI().rv; try { v.volume = on ? 0.35 : 1; if (v.setSinkId) v.setSinkId('default'); } catch (e) { /* the browser decides the route */ } if (b) { b.textContent = on ? 'Speaker off' : 'Speaker'; b.className = on ? 'off' : ''; } };
    s.reply = function () { var fn = s.info && s.info.replyChat; s.decline(); try { if (fn) fn(); } catch (e) { /* */ } };
    s.t1 = Date.now(); s.tk = setInterval(function () { var n = Math.max(0, Math.floor((Date.now() - (s.t0 || s.t1)) / 1000)); var el = UI && UI.d.querySelector('[data-tm]'); if (el) el.textContent = Math.floor(n / 60) + ':' + ('0' + (n % 60)).slice(-2); }, 1000);
    s.hang = function () { if (s.call) { try { s.ad.end(s.call); } catch (e) { /* */ } } leave(s, 'Call ended', 600); };
    s.decline = function () { if (s.call) { try { s.ad.end(s.call); } catch (e) { /* */ } } leave(s, 'Declined', 300); };
    // the consent box: first time on this device, before the microphone or camera starts
    s.ask = function () { s.consent = true; status('Allow call?'); paintBody(s); bar('<button data-a="allow" class="grn">Allow</button><button data-a="deny" class="red">Not now</button>'); };
    s.allow = function () { giveConsent(); s.consent = false; paintBody(s); go(s, o); };
    s.deny = function () { if (s.incoming) s.decline(); else leave(s, 'Call ended', 300); };
    s.answerTap = function () { ringStop(); if (needConsent()) s.ask(); else go(s, o); };
    return s;
  }
  function inCallBar(s) { bar('<button data-a="mute">Mute</button><button data-a="speaker">Speaker</button>' + (s.video ? '<button data-a="cam">Camera off</button>' : '') + '<button data-a="hang" class="red">End</button>'); }
  function peer(s, iceServers) {
    var pc = new RTCPeerConnection({ iceServers: iceServers || [{ urls: 'stun:stun.l.google.com:19302' }] }); s.pc = pc;
    s.stream.getTracks().forEach(function (t) { pc.addTrack(t, s.stream); });
    pc.ontrack = function (e) { var u = buildUI(); u.rv.srcObject = e.streams && e.streams[0] ? e.streams[0] : new MediaStream([e.track]); var p = u.rv.play && u.rv.play(); if (p && p.catch) p.catch(function () { /* the tap that answered already unlocked it */ }); };
    pc.onicecandidate = function (e) { if (!e.candidate) return; var c = e.candidate.toJSON ? e.candidate.toJSON() : e.candidate; if (s.call) s.ad.sendIce(s.call, c); else s.queued.push(c); };
    pc.onconnectionstatechange = function () {
      if (s.over) return;
      if (pc.connectionState === 'connected') { T.connected++; s.t0 = s.t0 || Date.now(); status('Connected 0:00', 'Connected'); s.tm = s.tm || setInterval(function () { var n = Math.floor((Date.now() - s.t0) / 1000); status('Connected ' + Math.floor(n / 60) + ':' + ('0' + (n % 60)).slice(-2), 'Connected'); }, 1000); }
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
    status(s.incoming ? 'Connecting\u2026' : 'Calling\u2026', s.incoming ? null : 'Calling ' + firstName(s.name).slice(0, 14) + '\u2026'); inCallBar(s); buildUI().d.classList.toggle('video', s.video); T.started++;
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
      leave(s, e && e.message === 'unsupported' ? 'Not supported' : (e && e.name === 'NotAllowedError') ? 'Allow ' + (s.video ? 'camera' : 'mic') : (e && e.name === 'NotFoundError') ? 'No microphone' : 'Call failed', 3200);
    });
  }
  /* SAMPLE (Dec 11): a sample person on the real call screen. No microphone, no camera, no server: it rings, connects, and End closes it. */
  function sampleGo(s) {
    var u = buildUI(), vb = u.d.querySelector('.rt-vb'), x = vb.querySelector('.rt-smp');
    if (!x) { x = document.createElement('div'); x.className = 'rt-smp'; vb.appendChild(x); }
    x.textContent = 'SAMPLE · ' + firstName(s.name) + '\u2019s camera shows here';
    status('Calling\u2026', 'Calling ' + firstName(s.name).slice(0, 14) + '\u2026'); inCallBar(s); u.d.classList.toggle('video', s.video);
    s.pt = setTimeout(function () { if (s.over) return; s.t0 = Date.now(); status('Connected', 'SAMPLE · Connected'); }, 2400);
  }
  window.CTRTC = {
    sound: sound, stats: T,
    busy: function () { return !!S; },
    dial: function (ad, o) { if (S) return false; var s = S = sess(ad, o, false); show(s.name, s.video); setInfo(s, o); if (o.sample) sampleGo(s); else if (needConsent()) s.ask(); else go(s, o); return true; },
    ring: function (ad, o) { // somebody is calling
      if (S) return false; var s = S = sess(ad, o, true); show(s.name, s.video); setInfo(s, o); status(s.video ? 'Video call' : 'Voice call');
      bar('<button data-a="answerTap" class="grn">Answer</button><button data-a="decline" class="red">Decline</button><button data-a="reply" aria-label="Reply in chat" title="Reply in chat">Reply</button>'); ringStart();
      (function watch() { if (s.over || s.pc) return; ad.poll(s.call, 0).then(function (r) { if (s.over || s.pc) return; if (r && r.ok && r.state !== 'ringing') return leave(s, why(r.state, s), 2500); if (r && r.__s === 404) return leave(s, 'Call ended', 600); setTimeout(watch, 1500); }).catch(function () { setTimeout(watch, 2500); }); })();
      return true;
    }
  };
})();
