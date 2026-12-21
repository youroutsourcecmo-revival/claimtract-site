/* captions on for every spoken video and Esther voice (Dec 11): assets/ct-captions.js */
(function(){[window,window.parent].forEach(function(w){try{var d=w.document;if(w.__ctCap||d.getElementById('ctcap-js'))return;var s=d.createElement('script');s.id='ctcap-js';s.src='/assets/ct-captions.js?v=1220c';(d.head||d.documentElement).appendChild(s)}catch(e){}})})();
/* Call and video from the top of Home (owner approved Dec 11). The phone and video icons on the black board's top row open one compact sheet:
   his people, most recent first. Tap a name and it rings her inside her claim binder, the same way "Call her" / "Video" do in the binder
   (CTOfficeCalls.dial, assets/ct-office-calls.js, on the ct-rtc.js call engine). Someone without a claim binder can't be rung yet: there is no
   in-app call link for a person without a binder, so her row says so honestly instead of pretending.
   Real: whos-looking.json (the people he has engaged, the same rule as My people) + claim-binders.json. A 403 on claim binders = not Pro:
   the same Pro line the Claim binders card shows. Demo and samples: sample people; a sample call plays on the real call screen with no
   microphone or camera (CTRTC.dial with sample:true). Nothing here sends a text, an email or a phone call. */
(function () {
  'use strict';
  if (window.CTCallSheet) return;
  function st() { try { return (window.__ct && window.__ct.state()) || {}; } catch (e) { return {}; } }
  function real() { try { var s = st(); return !!(window.__ct && window.__ct.api && s.R && s.ME) && !/[?&]demo=/.test(location.search) && window.top === window.self; } catch (e) { return false; } }
  function api(m, u, b) { return window.__ct.api(m, u, b); }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ago(m) { m = Math.max(0, Math.round(+m || 0)); return m < 1 ? 'now' : m < 60 ? m + ' min' : m < 1440 ? Math.round(m / 60) + ' h' : Math.round(m / 1440) + ' d'; }
  function ini(n) { return String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase() || '?'; }
  function first(n) { return String(n || '').trim().split(/\s+/)[0] || 'her'; }
  function smpDemo() { try { return !window.ctSmpOn || !!window.ctSmpOn(); } catch (e) { return true; } }
  function smpReal() { try { return !!(window.ctSample && window.ctSample.want(true)); } catch (e) { return false; } }
  var TAG = function () { return window.ctSample ? window.ctSample.tag : '<span class="ctsmp">SAMPLE</span>'; };

  /* The same sample people the app already shows: Linda and Robert have the sample claim binders, Mary is a new lead with no binder yet */
  function samples() {
    return [
      { key: 'smp-c1', name: 'Linda Perez', topic: 'Kitchen water', town: 'Winter Park', mins: 2, claim: 'smp-c1', sample: 1,
        info: { sub: 'Kitchen water · Winter Park', rows: [['Claim', 'Kitchen water'], ['Insurance', 'Citizens'], ['Town', 'Winter Park'], ['Temp', 'Hot'], ['Visits', '2'], ['Stands', 'Estimate sent']], chat: ['Linda: Water came through the kitchen ceiling last night.', 'You: Your claim binder is ready.'] } },
      { key: 'smp-m1', name: 'Mary Collins', topic: 'Water through the kitchen ceiling', town: 'Ponte Vedra', mins: 18, claim: null, sample: 1 },
      { key: 'smp-c2', name: 'Robert Hayes', topic: 'Roof after the storm', town: 'Orlando', mins: 95, claim: 'smp-c2', sample: 1,
        info: { sub: 'Roof after the storm · Orlando', rows: [['Claim', 'Roof after the storm'], ['Insurance', 'Citizens'], ['Town', 'Orlando'], ['Temp', 'Seen'], ['Visits', '3'], ['Stands', 'Inspection Thursday at 10']], chat: ['Robert: A few shingles came off after the storm.', 'You: I will be there Thursday at 10.'] } }
    ];
  }
  var L = null, pro = true, loading = false;
  function engaged(p) { if (window.CTMine && window.CTMine.engaged) return window.CTMine.engaged(p); return !!(p && (p.claim || p.signed || p.inspection || p.offered || p.joined)); }
  function load(done) {
    if (!real()) { L = smpDemo() ? samples() : []; pro = true; return done(); }
    if (loading) return; loading = true;
    Promise.all([api('GET', '/api/app/whos-looking.json').catch(function () { return null; }), api('GET', '/api/app/claim-binders.json').catch(function () { return null; })]).then(function (a) {
      loading = false; var w = a[0], c = a[1], out = [], have = {};
      pro = !(c && (c.__s === 403 || c.__s === 401));
      var claims = (c && c.ok && c.claims) || [];
      ((w && w.ok && w.pro && w.people) || []).filter(engaged).forEach(function (p) {
        if (p.claim) have[p.claim] = 1;
        out.push({ key: p.key || p.sid || p.claim, name: p.name || ('Someone' + (p.town ? ' in ' + p.town : '')), topic: p.topic || '', town: p.town || '', mins: +p.mins || 0, claim: p.claim || null });
      });
      claims.forEach(function (x) { if (have[x.id]) return; out.push({ key: x.id, name: x.name || 'Homeowner', topic: x.title || '', town: '', mins: Math.max(0, Math.round((Date.now() - Date.parse(x.last_at || x.updated_at || 0)) / 60e3)) || 0, claim: x.id }); });
      out.sort(function (x, y) { return x.mins - y.mins; });
      if (!out.length && smpReal()) out = samples();
      L = out; done();
    }, function () { loading = false; L = []; done(); });
  }

  var css = document.createElement('style');
  css.textContent = '.ssh.ctcs{z-index:1500}.ctcs .b{padding-bottom:calc(10px + env(safe-area-inset-bottom))}.ctcs .t{font-size:15px}.ctcs .t svg{flex:none}' +
    '.ctcs .cs-s{display:block;margin:1px 0 6px;color:#5C6170;font:500 12.5px/1.35 Inter,system-ui}' +
    '.ctcs .cs-r{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:6px 2px;border:0;border-top:1px solid #ECEAE4;background:transparent;color:#111;text-align:left;cursor:pointer;font-family:Inter,system-ui;box-sizing:border-box}.ctcs .cs-r:first-child{border-top:0}' +
    '.ctcs .cs-a{flex:none;width:38px;height:38px;border-radius:50%;background:#0F766E;color:#fff;display:grid;place-items:center;font:700 14px Inter,system-ui}.ctcs .cs-r.cs-nb .cs-a{background:#C9CDD3}' +
    '.ctcs .cs-x{flex:1;min-width:0}.ctcs .cs-x b{display:block;font:700 14px/1.25 Inter,system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ctcs .cs-x small{display:block;font:500 12.5px/1.3 Inter,system-ui;color:#5C6170;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.ctcs .cs-t{flex:none;font:500 12px Inter,system-ui;color:#8A8F99}.ctcs .cs-g{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:#E7F6EE;color:#16A34A}.ctcs .cs-r.cs-nb .cs-g{display:none}' +
    '.ctcs .cs-n{margin:0 0 6px 48px;padding:8px 10px;border-radius:10px;background:#F6F4F0;font:500 12.5px/1.45 Inter,system-ui;color:#3A3F4A}' +
    '.ctcs .cs-e{padding:14px 4px;font:500 13px/1.5 Inter,system-ui;color:#3A3F4A}.ctcs .cs-up{margin:2px 0 8px;padding:9px 11px;border-radius:12px;background:#FFF8EA;border:1px solid #F0D49A;font:500 12.5px/1.45 Inter,system-ui;color:#2A2E36}' +
    '.ctcs .cs-up button{display:block;width:100%;height:40px;margin-top:8px;border:0;border-radius:10px;background:#F5A524;color:#111;font:800 13px Inter,system-ui;cursor:pointer}' +
    '.ctcs .cs-sw{display:block;min-height:40px;margin:0 0 4px;padding:0;border:0;background:transparent;color:#0F766E;font:700 13px Inter,system-ui;cursor:pointer;text-align:left}' +
    '.ctcs .cs-l{max-height:min(52vh,420px);overflow:auto;overscroll-behavior:contain;margin:0 -2px}';
  document.head.appendChild(css);

  var PH = '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>';
  var VD = '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="M16 10l6-4v12l-6-4z"/>';
  function svg(p, s) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
  var O = null, kind = 'voice', openNote = null;
  function rowsHtml() {
    if (L === null) return '<div class="cs-e">Loading your people&hellip;</div>';
    if (!L.length) return '<div class="cs-e">No one to call yet. When a homeowner gets a claim binder from you, she shows up here and you can ring her from this button.</div>';
    return L.map(function (p) {
      var nb = !p.claim, sub = [p.topic, p.town].filter(Boolean).join(' · ');
      var h = '<button type="button" class="cs-r' + (nb ? ' cs-nb' : '') + '" data-csp="' + esc(p.key) + '" aria-label="' + esc((nb ? '' : (kind === 'video' ? 'Video call ' : 'Call ')) + p.name) + '"><span class="cs-a">' + esc(ini(p.name)) + '</span><span class="cs-x"><b>' + (p.sample ? TAG() : '') + esc(p.name) + '</b><small>' + esc(nb ? 'No claim binder yet' + (sub ? ' · ' + sub : '') : (sub || 'Her claim binder')) + '</small></span><span class="cs-t">' + ago(p.mins) + '</span><span class="cs-g">' + svg(kind === 'video' ? VD : PH, 18) + '</span></button>';
      if (nb && openNote === p.key) h += '<div class="cs-n">Calls ring inside her claim binder, and ' + esc(first(p.name)) + ' doesn\'t have one yet. Open her in Who\'s looking and tap Set appointment. Her claim binder comes with the appointment, then ring her from here.</div>';
      return h;
    }).join('');
  }
  function upHtml() { return '<div class="cs-up">Calls inside the claim binder are part of your system: you ring her, she answers on her phone, no phone number needed.<button type="button" data-go="plans" data-cspro="1">See my price</button></div>'; }
  function paint() {
    if (!O) return; var b = O.querySelector('[data-csb]'); if (!b) return;
    var showUp = real() && !pro;
    b.innerHTML = (showUp ? upHtml() : '') + '<div class="cs-l">' + rowsHtml() + '</div>';
  }
  function close() { if (!O) return; var o = O; O = null; openNote = null; o.classList.remove('in'); setTimeout(function () { o.remove(); }, 250); }
  function open(k) {
    if (O) close();
    kind = k === 'video' ? 'video' : 'voice'; openNote = null;
    var o = document.createElement('div'); o.className = 'ssh ctcs'; O = o;
    o.innerHTML = '<div class="b" role="dialog" aria-label="' + (kind === 'video' ? 'Video call' : 'Call') + '"><i class="g"></i><button class="ssx" aria-label="Close">&times;</button><b class="t">' + svg(kind === 'video' ? VD : PH, 17) + (kind === 'video' ? 'Video call' : 'Call') + '</b><small class="cs-s">Tap a name. It rings her inside her claim binder.</small><button type="button" class="cs-sw" data-cssw="' + (kind === 'video' ? 'voice' : 'video') + '">' + (kind === 'video' ? 'Phone call instead' : 'Video call instead') + '</button><div data-csb></div></div>';
    var app = document.getElementById('app'); (app || document.body).appendChild(o);
    /* the app frame can be nudged sideways by a wide splash video; a sheet always sits square in it */
    function sq() { if (app && app.scrollLeft) app.scrollLeft = 0; } sq();
    requestAnimationFrame(function () { sq(); o.classList.add('in'); }); setTimeout(sq, 300);
    o.addEventListener('click', function (e) {
      if (e.target === o) return close();
      var sw = e.target.closest('[data-cssw]'); if (sw) { e.stopPropagation(); return open(sw.getAttribute('data-cssw')); }
      if (e.target.closest('[data-cspro]')) { close(); return; } /* data-go="plans" carries on to the Plans screen */
      var r = e.target.closest('[data-csp]'); if (!r) return;
      e.preventDefault(); e.stopPropagation();
      var p = (L || []).filter(function (x) { return String(x.key) === r.getAttribute('data-csp'); })[0]; if (!p) return;
      if (!p.claim) { openNote = openNote === p.key ? null : p.key; return paint(); }
      dial(p);
    });
    swipe(o);
    L = null; paint(); load(paint);
  }
  function dial(p) {
    var video = kind === 'video';
    if (p.sample || /^smp-/.test(String(p.claim))) {
      if (!window.CTRTC) return; close(); window.CTRTC.dial(null, { sample: true, video: video, name: p.name, info: p.info || { sub: [p.topic, p.town].filter(Boolean).join(' · ') } }); return;
    }
    if (real() && !pro) return paint();
    if (!window.CTOfficeCalls) return;
    close(); window.CTOfficeCalls.dial(p.claim, p.name || 'Her', video);
  }
  /* swipe the sheet down to close it (from its top, or anywhere once the list is scrolled to the top) */
  function swipe(o) {
    var b = o.querySelector('.b'), y0 = null, dy = 0;
    b.addEventListener('touchstart', function (e) { var l = b.querySelector('.cs-l'); if (l && l.contains(e.target) && l.scrollTop > 0) { y0 = null; return; } y0 = e.touches[0].clientY; dy = 0; b.style.transition = 'none'; }, { passive: true });
    b.addEventListener('touchmove', function (e) { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); b.style.transform = dy ? 'translateY(' + dy + 'px)' : ''; }, { passive: true });
    b.addEventListener('touchend', function () { if (y0 === null) return; y0 = null; b.style.transition = ''; if (dy > 70) { b.style.transform = ''; close(); } else b.style.transform = ''; dy = 0; });
  }

  /* Same first-tap rule as the call buttons in Messages (Dec 9): the first tap on a call button, on this phone, plays ToonBee Esther's Pro calls explainer once */
  var CALLS = ['/assets/esther/calls-1.mp4', '/assets/esther/calls-2.mp4', '/assets/esther/calls-3.mp4'], CALLS_VO = '/assets/esther/calls-voice-v5-sp.mp3', callsOk = null;
  try { fetch(CALLS[0], { method: 'HEAD' }).then(function (r) { callsOk = r.ok; return r.ok && fetch(CALLS_VO, { method: 'HEAD' }); }).then(function (r) { if (r && !r.ok) callsOk = false; }, function () { callsOk = false; }); } catch (e) { callsOk = false; }
  function callsSeen() { if (callsOk !== true) return true; try { return !!localStorage.getItem('ct_calls_esther'); } catch (e) { return true; } }
  function callsExplain() {
    try { localStorage.setItem('ct_calls_esther', String(Date.now())); } catch (e) {}
    function go() {
      var h = window.ctToonEsther({ clips: CALLS, voice: CALLS_VO, side: 'left', label: 'Calls' });
      if (h && h.el && window.ctTelnyx) { var b = document.createElement('button'); b.type = 'button'; b.innerHTML = 'Your own business number'; b.style.cssText = 'position:absolute;right:4px;bottom:60px;z-index:3;min-height:42px;border:0;border-radius:99px;background:#F5A524;color:#111;font:800 13px Inter,system-ui,sans-serif;padding:0 16px;white-space:nowrap;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35)'; b.addEventListener('click', function (e) { e.stopPropagation(); try { h.stop(); } catch (_) {} window.ctTelnyx.open(); }); h.el.appendChild(b); }
    }
    if (window.ctToonEsther) go(); else { var sc = document.createElement('script'); sc.src = '/assets/ct-toonesther.js?v=4'; sc.onload = go; document.head.appendChild(sc); }
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-ctcs]'); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    if (!callsSeen()) return callsExplain();
    open(t.getAttribute('data-ctcs'));
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && O) close(); });

  window.CTCallSheet = { open: open, close: close };
})();
