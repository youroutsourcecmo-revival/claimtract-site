/* captions on for every spoken video and Esther voice (Dec 11): assets/ct-captions.js */
(function(){[window,window.parent].forEach(function(w){try{var d=w.document;if(w.__ctCap||d.getElementById('ctcap-js'))return;var s=d.createElement('script');s.id='ctcap-js';s.src='/assets/ct-captions.js?v=1220c';(d.head||d.documentElement).appendChild(s)}catch(e){}})})();
/* ClaimTract: samples in a new real account (owner-approved Dec 7).
   Empty sections show the demo samples, each tagged SAMPLE. Nothing done with a sample is sent or saved.
   Esther explains it once (localStorage ct_samples_seen); "What's SAMPLE?" reopens her line. */
(function () {
  'use strict';
  if (window.ctSample) return;
  var SEEN = 'ct_samples_seen', MP3 = '/assets/esther/samples-intro.mp3';
  var LINE = 'Welcome to your back office. Right now it\'s filled with sample clients, messages and articles, so you can see what it looks like when it\'s busy. Anything tagged SAMPLE steps aside as your own come in. Tap around all you like. Nothing you do with the samples goes anywhere.';
  var st = document.createElement('style');
  st.textContent = '.ctsmp{display:inline-block;flex:none;border:1px solid #F5A524;color:#F5A524;background:transparent;border-radius:999px;font:800 9px/1 Inter,system-ui,sans-serif;letter-spacing:.06em;padding:2px 5px;margin:0 4px;vertical-align:middle;white-space:nowrap}' +
    '.ctsmq{display:inline-block;border:0;background:none;padding:4px 2px;margin:0 0 4px;color:#F5A524;font:700 11px Inter,system-ui,sans-serif;cursor:pointer;text-decoration:underline;text-underline-offset:2px}' +
    '#ctsmi{position:absolute;inset:0;z-index:430;background:rgba(10,11,13,.86);display:flex;align-items:flex-end}#ctsmi .b{width:100%;max-height:92%;overflow:auto;background:#16181c;color:#fff;border-radius:20px 20px 0 0;padding:18px 16px calc(16px + env(safe-area-inset-bottom));font-family:Inter,system-ui,sans-serif;box-sizing:border-box}' +
    '#ctsmi .h{display:flex;gap:12px;align-items:flex-start;margin-bottom:12px}#ctsmi img{width:48px;height:48px;border-radius:50%;object-fit:cover;flex:none;background:#2a2d33}#ctsmi b{display:block;font-size:13px;color:#F5A524;margin:2px 0 4px}#ctsmi p{margin:0;color:#E6E8EB;font-size:14px;line-height:1.5}' +
    '.ctsmt{position:fixed;left:50%;bottom:calc(86px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483400;background:#111;color:#fff;border:1px solid #F5A524;border-radius:12px;padding:9px 14px;font:600 13px/1.35 Inter,system-ui,sans-serif;max-width:86vw;box-sizing:border-box;text-align:center}' +
    '#ctsmi .r{display:flex;gap:8px}#ctsmi button{flex:1;min-height:44px;border:0;border-radius:12px;font:800 14px Inter,sans-serif;cursor:pointer}#ctsmi .y{background:#F5A524;color:#111}#ctsmi .n{background:#2a2d33;color:#fff}';
  document.head.appendChild(st);

  function seen() { try { return !!localStorage.getItem(SEEN); } catch (e) { return true; } }
  function mark() { try { localStorage.setItem(SEEN, String(Date.now())); } catch (e) {} }
  function state() { try { return (window.__ct && window.__ct.state()) || {}; } catch (e) { return {}; } }
  /* a signed-in account, not the demo */
  function realAcct() { var s = state(); return !!(s.R && s.ME) && !/[?&]demo=/.test(location.search); }
  /* sample rows show when ME.samples is true or the section's own list is empty; ME.samples===false turns them off */
  /* Dec 11: the wrench's "Sample data" switch wins (window.ctSmpState: true on, false off, null no choice yet) */
  function want(empty) { var u = null; try { u = window.ctSmpState ? window.ctSmpState() : null; } catch (e) {} if (u === false) return false; if (u === true) return true; var s = state(), f = s.ME && s.ME.samples; if (f === false) return false; return f === true || !!empty; }

  /* Floating ToonBee Esther replaces the sheet once her clips are on the site (Ezekiel Dec 9). Falls back to the sheet. */
  var TOON = ['/assets/esther/welcome-1.mp4', '/assets/esther/welcome-2.mp4', '/assets/esther/welcome-3.mp4'];
  function toon(done) {
    fetch(TOON[0], { method: 'HEAD' }).then(function (r) {
      if (!r.ok) return done(false);
      function go() { mark(); window.ctToonEsther({ clips: TOON, voice: MP3, side: 'right', label: 'Welcome to your back office' }); done(true); }
      if (window.ctToonEsther) go(); else { var sc = document.createElement('script'); sc.src = '/assets/ct-toonesther.js?v=4'; sc.onload = go; sc.onerror = function () { done(false); }; document.head.appendChild(sc); }
    }, function () { done(false); });
  }
  function intro(force) {
    if (!force && seen()) return;
    if (!intro._sheet) { toon(function (ok) { if (!ok) { intro._sheet = 1; intro(force); } }); return; }
    var o = document.getElementById('ctsmi'); if (o) o.remove();
    o = document.createElement('div'); o.id = 'ctsmi'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'What SAMPLE means');
    o.innerHTML = '<div class="b"><div class="h"><img src="/assets/esther-face.png" alt="Esther"><div><b>Esther</b><p>' + LINE + '</p></div></div><div class="r"><button class="n" data-smp="1" style="display:none">&#9654; Play</button><button class="y" data-smx="1">Got it</button></div></div>';
    (document.getElementById('app') || document.body).appendChild(o);
    mark();
    var au = new Audio(), pb = o.querySelector('[data-smp]');
    au.preload = 'auto';
    au.addEventListener('canplay', function () { pb.style.display = ''; });
    au.addEventListener('ended', function () { pb.innerHTML = '&#9654; Play'; });
    au.addEventListener('error', function () { pb.style.display = 'none'; });
    au.src = MP3;
    /* never a layer that can stay up: backdrop tap, Got it, Escape, going back, or 90 seconds closes it */
    var fs = setTimeout(close, 90000);
    function close() { clearTimeout(fs); try { au.pause(); au.removeAttribute('src'); } catch (x) {} if (o.parentNode) o.remove(); document.removeEventListener('keydown', key, true); window.removeEventListener('popstate', close); }
    function key(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', key, true); window.addEventListener('popstate', close);
    o.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.target.closest('[data-smp]')) { if (au.paused) { au.currentTime = 0; au.play().catch(function () {}); pb.innerHTML = '&#10073;&#10073; Pause'; } else { au.pause(); pb.innerHTML = '&#9654; Play'; } return; }
      if (e.target.closest('[data-smx]') || !e.target.closest('.b')) close();
    });
  }
  /* the app's own toast bar (#toast); its toast() isn't global */
  function toastS(t1, t2) {
    t1 = t1 || 'Sample, nothing is saved.'; t2 = t2 == null ? 'Your real ones work for real.' : t2;
    var T = document.getElementById('toast'), a = document.getElementById('tt'), b = document.getElementById('ts');
    /* full-screen pages (Numbers, Crew) hide the app's toast bar: float our own on top */
    if (!T || !a || !b || !T.offsetParent && getComputedStyle(T).position !== 'fixed' || document.body.classList.contains('ctsoon-on') || document.getElementById('crw') || document.querySelector('#cex.on')) {
      var x = document.createElement('div'); x.className = 'ctsmt'; x.textContent = t1 + (t2 ? ' ' + t2 : '');
      (document.getElementById('ctsoon') || document.getElementById('crw') || document.body).appendChild(x); setTimeout(function () { x.remove(); }, 3000); return;
    }
    a.textContent = t1; b.textContent = t2;
    T.classList.add('on'); clearTimeout(T._t); T._t = setTimeout(function () { T.classList.remove('on'); }, 3600);
  }
  /* his own first name for sample text; demo data written for the Cedric demo gets his name instead */
  function first() { var m = state().ME || {}, p = m.profile || {}, u = m.user || {}; return (p.first_name || String(p.name || m.name || u.name || '').split(' ')[0]) || 'your adjuster'; }
  function full() { var m = state().ME || {}, p = m.profile || {}, u = m.user || {}; return p.name || m.name || u.name || first(); }
  /* deep copy of demo data with internal names swapped out: Cedric -> his name */
  function scrub(x) {
    if (typeof x === 'string') return x.replace(/Cedric Moore/g, full()).replace(/Cedric/g, first()).replace(/cedric-moore/g, 'your-name').replace(/\bAtlas\b/g, 'the team');
    if (Array.isArray(x)) return x.map(scrub);
    if (x && typeof x === 'object') { var o = {}; for (var k in x) o[k] = scrub(x[k]); return o; }
    return x;
  }

  window.ctSample = {
    realAcct: realAcct, want: want, intro: intro, toast: toastS, scrub: scrub, first: first,
    /* the switch every screen uses: a signed-in account (not the demo) whose own list is empty */
    on: function (empty) { return realAcct() && want(empty === undefined ? true : empty); },
    tag: '<span class="ctsmp">SAMPLE</span>',
    what: function () { return '<button type="button" class="ctsmq ctinfo" data-ctsmq="1" aria-label="What is sample data" style="min-width:44px;min-height:44px;color:#F2A600;text-decoration:none"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 10.5v7M12 6h.01" stroke-width="3"/></svg></button>'; }
  };
  document.addEventListener('click', function (e) { var q = e.target.closest && e.target.closest('[data-ctsmq]'); if (!q) return; e.preventDefault(); e.stopPropagation(); intro(true); }, true);
  /* Inside a sample row ([data-smprow]) every button and link is a sample: it never reaches the server or sends anything.
     Runs on window, before any screen's own handler. Opening, closing and switching tabs stay live: those carry data-smpok. */
  function guard(e) {
    var t = e.target; if (!t || !t.closest) return;
    var r = t.closest('[data-smprow]'); if (!r) return;
    var a = t.closest('a[href],button,[data-smpact]' + (e.type === 'change' ? ',select,input[type=checkbox],input[type=file]' : ''));
    if (!a || !r.contains(a) || a.hasAttribute('data-smpok') || a.hasAttribute('data-ctsmq')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.type === 'change' && a.tagName === 'SELECT') a.selectedIndex = 0;
    toastS();
  }
  window.addEventListener('click', guard, true); window.addEventListener('change', guard, true);
  window.addEventListener('keydown', function (e) { if (e.key !== 'Enter' || !e.target || !e.target.closest) return; var r = e.target.closest('[data-smprow]'); if (r && /^(INPUT|TEXTAREA)$/.test(e.target.tagName) && !e.target.hasAttribute('data-smpok')) { e.preventDefault(); e.stopImmediatePropagation(); toastS(); } }, true);

  /* another sheet or pop-up is up (token meter, explainer, intro gate...): wait, never stack on top of it */
  function busy() {
    if (document.querySelector('#igate,#ctsmi,#wlk,.tks,#fns.on,.hbx.on,#art.on')) return true;
    try { var el = document.elementFromPoint(innerWidth / 2, innerHeight * 0.3); return !!(el && !el.closest('.view')); } catch (e) { return false; }
  }
  /* first visit to Home in a real account: Esther once, when nothing else is on screen */
  var tries = 0, iv;
  function wait() { tries = 0; clearInterval(iv); iv = setInterval(tick, 1500); }
  function tick() {
    if (++tries > 90 || seen()) { clearInterval(iv); return; }
    if (!realAcct() || !want(true)) return;
    var c = window.__ct && window.__ct.cur && window.__ct.cur(); if (c !== 'home' && c !== 'setup') return;
    var spl = document.getElementById('spl'); if (spl && !spl.classList.contains('off')) return;
    if (busy()) return;
    clearInterval(iv); setTimeout(function () { if (!seen() && !busy()) intro(false); else if (!seen()) wait(); }, 1200);
  }
  wait();
})();
