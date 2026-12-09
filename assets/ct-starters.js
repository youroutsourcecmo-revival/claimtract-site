/* ct-starters.js: conversation starters on adjuster pages (Pro feature, launches Dec 11 2026).
   Loaded by ct-home.js. A slim gold tab sits on the right edge of the page; its label follows the page's topic
   (roof, water, a letter from the insurance company, or claims the homeowner didn't know they had).
   Tap it: a 3-step check slides out (bottom sheet on phones, right panel on desktop). Questions only, no opinions.
   The last step shows the assistant's opening question built from the answers and "Answer <name>'s question",
   which closes the check and opens the front-desk chat with that question as the assistant's first message.
   Handoff: ct-home.js appends &starter=<json> to the chat iframe (window.__ctStarterQ) and we also postMessage
   {ct:1, ev:'starter', starter:{...}} to the iframe once it loads; the card de-dupes by starter.id.
   Shown on the sample site always; on real adjuster pages only when Pro (data-plan="pro"), data-starters="1",
   or window.__ctSite.starters / window.__ctSite.plan === 'pro'. */
(function () {
  'use strict';
  if (window.__ctStarters) return; window.__ctStarters = 1;
  var H = document.querySelector('script[src*="ct-home.js"]'); if (!H) return;
  var D = H.dataset || {}, SAMPLE = D.sample === '1', SLUG = D.slug || location.pathname.split('/')[1] || '';
  var FIRST = (D.first && !/your adjuster/i.test(D.first)) ? D.first : 'your adjuster';
  if (/^\/free\//.test(location.pathname)) return;
  var site = window.__ctSite || {};
  /* TODO(server): the live page renderer passes data-starters="1" (ct-page.js / ct-answer.js read D.starters, D.plan or O.starters)
     once the server sends the adjuster's plan. Until then real pages stay off unless one of these is set. */
  var PRO = SAMPLE || D.plan === 'pro' || D.starters === '1' || site.starters === true || site.plan === 'pro';
  if (!PRO) return;

  /* ---------- the four checks (questions only; no opinions; never the word for dark spots that come back) ---------- */
  var SETS = {
    roof: {
      label: '30-second roof check', title: 'Roof check',
      steps: [
        { q: 'About how old is your roof?', k: 'age', o: ['Under 5 years', '5 to 10 years', '10 to 15 years', 'Over 15 years', 'Not sure'] },
        { q: 'What is it made of?', k: 'material', o: ['Shingle', 'Tile', 'Metal', 'Flat roof', 'Not sure'] },
        { q: 'Have you noticed any of these?', k: 'notice', multi: true, o: ['Missing or lifted pieces', 'A stain on a ceiling or wall', 'The insurance company offered a small patch or said no', 'A recent storm, and I want a second look'] }
      ]
    },
    water: {
      label: 'Water check', title: 'Water check',
      steps: [
        { q: 'Where did you notice the water?', k: 'where', o: ['Ceiling', 'Wall', 'Floor', 'Under a sink', 'Water heater', 'AC unit'] },
        { q: 'How long has it been going on?', k: 'how_long', o: ['Just found it', 'A few weeks', 'Months or longer', 'It comes and goes'] },
        { q: 'Have you noticed any of these?', k: 'signs', multi: true, o: ['A stain came back after painting', 'Paint bubbling', 'Dark spots that came back after cleaning (bleach, for example)', 'A musty smell', 'A floor that feels soft'] }
      ]
    },
    letter: {
      label: 'Got a letter?', title: 'Letter check',
      steps: [
        { q: 'What did you get from the insurance company?', k: 'got', o: ['A denial', 'A check smaller than I expected', 'A reservation of rights letter', 'A request for more documents', 'Nothing yet'] },
        { q: 'When did it come?', k: 'when', o: ['This week', 'This month', 'Longer ago'] },
        { q: 'Which of these are true?', k: 'so_far', multi: true, o: ['I talked to the insurance company\'s adjuster', 'Their adjuster came out to the house', 'I have their estimate in writing', 'I kept every letter and email', 'I\'m not sure what the letter means'] }
      ]
    },
    hidden: {
      label: 'Claims you didn\'t know you had', title: 'Claims you didn\'t know you had',
      steps: [
        { q: 'Has a storm or a power outage hit your home in the last few years?', k: 'storm', o: ['Yes, this year', 'Yes, a while back', 'Not that I remember'] },
        { q: 'Have you ever filed an insurance claim on this home?', k: 'filed', o: ['Never', 'Once', 'More than once'] },
        { q: 'Did any of these happen at your home?', k: 'things', multi: true, o: ['Food spoiled after a power outage', 'A fence or screen enclosure got damaged', 'AC or pool equipment acted up after a storm', 'Water stains I\'ve been ignoring', 'Something I wasn\'t sure counted'] }
      ]
    }
  };

  /* opening question from the answers: one memory-jog question, keyed to the first box ticked */
  function opener(kind, a) {
    var L = (a[SETS[kind].steps[2].k] || []), f = L[0] || '';
    if (kind === 'roof') {
      var age = { 'Under 5 years': 'under 5 years old', '5 to 10 years': '5 to 10 years old', '10 to 15 years': '10 to 15 years old', 'Over 15 years': 'over 15 years old' }[a.age];
      var mat = { 'Shingle': 'shingle roof', 'Tile': 'tile roof', 'Metal': 'metal roof', 'Flat roof': 'flat roof' }[a.material] || 'roof';
      var pre = age ? 'Your ' + mat + ' is ' + age + '. ' : '';
      var Q = {
        'Missing or lifted pieces': 'When did you first see the missing or lifted pieces, and do you remember a storm around then?',
        'A stain on a ceiling or wall': 'When did you first notice the stain on your ceiling or wall, and has it changed since?',
        'The insurance company offered a small patch or said no': 'What did the insurance company tell you about your roof, and did anyone go up and look at the whole thing?',
        'A recent storm, and I want a second look': 'What do you remember about that storm, and what did you notice around the house afterward?'
      };
      return pre + (Q[f] || 'Since the last big storm, have you noticed anything new inside, like a stain or a drip?');
    }
    if (kind === 'water') {
      var wh = { 'Ceiling': 'on the ceiling', 'Wall': 'on a wall', 'Floor': 'on the floor', 'Under a sink': 'under a sink', 'Water heater': 'at the water heater', 'AC unit': 'by the AC' }[a.where];
      var Q2 = {
        'A stain came back after painting': 'When you painted over the stain, how long before it showed up again?',
        'Paint bubbling': 'Where is the paint bubbling, and is it near a bathroom, the kitchen or the AC?',
        'Dark spots that came back after cleaning (bleach, for example)': 'How many times have you cleaned those dark spots, and how soon did they come back?',
        'A musty smell': 'Which room smells musty, and is it stronger on humid days?',
        'A floor that feels soft': 'Where does the floor feel soft, and is it near a sink, tub or toilet?'
      };
      return (wh ? 'You noticed water ' + wh + '. ' : '') + (Q2[f] || 'When did you first notice it, and has it changed since?');
    }
    if (kind === 'letter') {
      var Q3 = {
        'A denial': 'What reason did the letter give for saying no?',
        'A check smaller than I expected': 'Did an estimate come with the check showing how they got that number?',
        'A reservation of rights letter': 'What does the letter say they are still looking into?',
        'A request for more documents': 'What are they asking you to send, and does the letter give a date?',
        'Nothing yet': 'How long ago did you report it, and when did you last hear from them?'
      };
      return Q3[a.got] || 'What did the insurance company send you, and when?';
    }
    var Q4 = {
      'Food spoiled after a power outage': 'When the power went out, how long were you without it, and what did you have to throw away?',
      'A fence or screen enclosure got damaged': 'What happened to the fence or screen enclosure, and was it after a storm?',
      'AC or pool equipment acted up after a storm': 'When did the AC or pool equipment start acting up, and was there a storm or a power surge around then?',
      'Water stains I\'ve been ignoring': 'Where are the water stains, and about how long have they been there?',
      'Something I wasn\'t sure counted': 'What is the thing you weren\'t sure counted? Tell me about it.'
    };
    return Q4[f] || 'What is one thing at your home that hasn\'t been the same since the last storm?';
  }

  /* ---------- which check fits this page ---------- */
  function kindFrom(text) {
    var t = String(text || '').toLowerCase();
    if (/roof|shingle|wind|hail/.test(t)) return 'roof';
    if (/leak|water|ceiling|stain|plumb/.test(t)) return 'water';
    if (/denial|denied|letter|reservation|offer|depreciation|check/.test(t)) return 'letter';
    return '';
  }
  function pageKind(tp) {
    var path = location.pathname, h1 = document.querySelector('h1'), title = (document.title || '').split('|')[0];
    /* the page's own words first (slug, title, heading), then its topic line */
    var k = kindFrom(path.split('/').slice(2).join(' ')) || kindFrom(title) || kindFrom(h1 && h1.textContent) || (tp ? kindFrom(tp.topic + ' ' + (tp.q || '')) : '');
    if (path.replace(/\/+$/, '') === '/' + SLUG) k = ''; /* the home page: claims you didn't know you had */
    return k || 'hidden';
  }

  /* ---------- assistant name + photo (same source as ct-asst.js) ---------- */
  var API = /(^|\.)claimtract\.app$/.test(location.hostname) ? '' : 'https://claimtract.app';
  function asst() { var A = window.__ASST || {}; return { name: String(A.name || 'Esther').slice(0, 12), photo: A.photo ? API + A.photo : '/assets/assistant.webp' }; }

  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var CSS =
    '.cts-tab{position:fixed;right:0;top:50%;z-index:2147481500;transform:translateY(-50%) rotate(180deg);width:calc(38px + env(safe-area-inset-right,0px));min-height:44px;max-height:calc(100vh - 170px);box-sizing:border-box;padding:12px 0 12px env(safe-area-inset-right,0px);margin:0;border:0;border-radius:0 12px 12px 0;background:#F5A524;color:#14161A;font:800 13px/1 Inter,system-ui,sans-serif;letter-spacing:.01em;cursor:pointer;writing-mode:vertical-rl;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:3px -4px 14px rgba(0,0,0,.18);opacity:.62;transition:opacity .25s,box-shadow .25s;-webkit-tap-highlight-color:transparent}' +
    '.cts-tab:hover,.cts-tab:focus-visible,.cts-tab.cts-near,.cts-tab.cts-hi{opacity:1;box-shadow:4px -6px 20px rgba(0,0,0,.28)}.cts-tab:focus-visible{outline:3px solid #14161A;outline-offset:-5px}' +
    '.cts-tab[hidden]{display:none!important}.cts-tab.cts-hi{animation:ctsNudge 1.6s ease-in-out 2}@keyframes ctsNudge{50%{transform:translate(-5px,-50%) rotate(180deg)}}' +
    '.cts-bk{position:fixed;inset:0;z-index:2147482800;background:rgba(10,11,13,.45);opacity:0;transition:opacity .25s}.cts-bk.on{opacity:1}' +
    '.cts-p{position:fixed;z-index:2147482900;box-sizing:border-box;background:#fff;color:#14161A;font-family:Inter,system-ui,sans-serif;display:flex;flex-direction:column;box-shadow:0 20px 60px rgba(0,0,0,.35);transition:transform .3s cubic-bezier(.2,.8,.2,1)}' +
    '.cts-p *{box-sizing:border-box}' +
    '@media(max-width:640px){.cts-p{left:0;right:0;bottom:0;max-height:calc(100dvh - 40px - env(safe-area-inset-top,0px));border-radius:18px 18px 0 0;transform:translateY(105%);padding:0 0 env(safe-area-inset-bottom,0px)}.cts-p.on{transform:none}}' +
    '@media(min-width:641px){.cts-p{top:50%;right:16px;width:380px;max-height:calc(100vh - 32px);border-radius:18px;transform:translate(420px,-50%)}.cts-p.on{transform:translate(0,-50%)}}' +
    '.cts-hd{display:flex;align-items:center;gap:8px;padding:12px 10px 6px 16px;padding-left:max(16px,env(safe-area-inset-left,0px))}.cts-hd b{flex:1;font:800 15px Inter,sans-serif}' +
    '.cts-x{flex:none;width:40px;height:40px;border:0;border-radius:50%;background:#F1EDE4;color:#14161A;font:400 24px/40px Inter,sans-serif;cursor:pointer;padding:0;text-align:center}.cts-x:hover{background:#e6e0d2}' +
    '.cts-pg{display:flex;gap:5px;padding:0 16px 10px}.cts-pg i{flex:1;height:5px;border-radius:3px;background:#ECE7DC}.cts-pg i.on{background:#F5A524}' +
    '.cts-bd{flex:1;overflow:auto;padding:2px 16px 14px;-webkit-overflow-scrolling:touch}' +
    '.cts-n{font:700 13px Inter,sans-serif;color:#8F5400;margin:0 0 3px}' +
    '.cts-q{margin:0 0 10px;font:800 17px/1.3 Inter,sans-serif}' +
    '.cts-o{display:grid;grid-template-columns:1fr 1fr;gap:7px}.cts-o.one{grid-template-columns:1fr}' +
    '.cts-o button{min-height:44px;padding:8px 10px;border:1.5px solid #E2DCCF;border-radius:12px;background:#FBFAF6;color:#14161A;font:700 14px/1.25 Inter,sans-serif;text-align:left;cursor:pointer;transition:border-color .15s,background .15s}' +
    '.cts-o button:hover{border-color:#F5A524;background:#FFF8E8}.cts-o button.on{border-color:#F5A524;background:#FFF1D4}' +
    '.cts-ck{display:flex;align-items:center;gap:10px;min-height:44px;padding:6px 10px;margin:0 0 6px;border:1.5px solid #E2DCCF;border-radius:12px;background:#FBFAF6;font:600 14px/1.3 Inter,sans-serif;cursor:pointer}' +
    '.cts-ck input{flex:none;width:22px;height:22px;margin:0;accent-color:#14161A}.cts-ck:has(input:checked){border-color:#F5A524;background:#FFF1D4}' +
    '.cts-go{display:block;width:100%;min-height:46px;margin-top:8px;border:0;border-radius:12px;background:#14161A;color:#fff;font:800 15px Inter,sans-serif;cursor:pointer}' +
    '.cts-ft{display:flex;align-items:center;justify-content:space-between;padding:0 10px 8px 6px}.cts-ft:empty{display:none}' +
    '.cts-bkl{min-height:40px;padding:0 10px;border:0;background:none;color:#7a5a12;font:700 13.5px Inter,sans-serif;cursor:pointer}.cts-bkl:hover{text-decoration:underline}' +
    '.cts-sum{display:flex;flex-wrap:wrap;gap:5px;margin:0 0 12px}.cts-sum span{padding:5px 9px;border-radius:999px;background:#F1EDE4;font:600 12.5px/1.25 Inter,sans-serif;color:#3b3f45}' +
    '.cts-as{display:flex;gap:10px;align-items:flex-start;padding:12px;border-radius:14px;background:#14161A;color:#fff}' +
    '.cts-as img{flex:none;width:46px;height:46px;border-radius:50%;object-fit:cover;border:2px solid #F5A524;background:#333}' +
    '.cts-as small{display:block;color:#F5A524;font:800 12px Inter,sans-serif;margin:2px 0 4px}.cts-as p{margin:0;font:600 15px/1.4 Inter,sans-serif}' +
    '.cts-ans{display:block;width:100%;min-height:48px;margin-top:10px;border:0;border-radius:12px;background:#F5A524;color:#14161A;font:800 15.5px Inter,sans-serif;cursor:pointer;box-shadow:0 8px 20px rgba(245,165,36,.35)}.cts-ans:hover{filter:brightness(1.04)}' +
    '.cts-note{margin:8px 2px 0;font:500 12.5px/1.4 Inter,sans-serif;color:#6b6f76}' +
    '@media(max-width:360px){.cts-o{grid-template-columns:1fr}}' +
    'html.cts-lock,html.cts-lock body{overflow:hidden!important}';

  function boot(TP) {
    if (document.querySelector('.cts-tab')) return;
    var kind = pageKind(TP), set = SETS[kind];
    var st = document.createElement('style'); st.textContent = CSS; (document.head || document.documentElement).appendChild(st);
    var tab = document.createElement('button'); tab.type = 'button'; tab.className = 'cts-tab'; tab.setAttribute('aria-label', set.label + ': answer 3 questions');
    tab.textContent = set.label;
    document.body.appendChild(tab);
    /* say hello once, then stay translucent so it never sits heavy on the reading text */
    setTimeout(function () { tab.classList.add('cts-hi'); setTimeout(function () { tab.classList.remove('cts-hi'); }, 3400); }, 1800);
    /* desktop: full strength when the mouse comes near the right edge */
    document.addEventListener('mousemove', function (e) { var near = (window.innerWidth - e.clientX) < 110 && Math.abs(e.clientY - window.innerHeight / 2) < 240; tab.classList.toggle('cts-near', near); }, { passive: true });

    var panel = null, back = null, step = 0, ans = {}, adv = 0;
    /* hide while the chat panel or any sheet is open */
    function covered() {
      if (panel) return true;
      var fp = document.getElementById('ctwFp'); if (fp && !fp.hidden && fp.getClientRects().length) return true;
      if (document.documentElement.classList.contains('cth-lock')) return true;
      if (document.querySelector('.cth-ov,.cth-wp,.cth-mod,.ctl-take,.ctl-back.on,.ctl-sheet.on')) return true;
      return false;
    }
    setInterval(function () { var h = covered(); if (tab.hidden !== h) tab.hidden = h; }, 400);

    function close() {
      if (!panel) return; var p = panel, b = back; panel = null; back = null;
      p.classList.remove('on'); b.classList.remove('on'); document.documentElement.classList.remove('cts-lock');
      setTimeout(function () { p.remove(); b.remove(); }, 320);
      try { tab.focus({ preventScroll: true }); } catch (e) {}
    }
    function open() {
      if (panel) return; step = 0; ans = {};
      back = document.createElement('div'); back.className = 'cts-bk'; back.addEventListener('click', close);
      panel = document.createElement('div'); panel.className = 'cts-p'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', set.title);
      document.body.appendChild(back); document.body.appendChild(panel);
      if (window.matchMedia('(max-width:640px)').matches) document.documentElement.classList.add('cts-lock');
      draw();
      requestAnimationFrame(function () { requestAnimationFrame(function () { if (panel) { panel.classList.add('on'); back.classList.add('on'); } }); });
      tab.hidden = true;
    }
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel) close(); });

    function chips() {
      var out = [];
      set.steps.forEach(function (s) { var v = ans[s.k]; if (Array.isArray(v)) v.forEach(function (x) { out.push(x); }); else if (v) out.push(v); });
      return out;
    }
    function draw() {
      if (!panel) return;
      var done = step >= 3, s = set.steps[Math.min(step, 2)], A = asst(), h = '';
      h += '<div class="cts-hd"><b>' + esc(set.title) + '</b><button type="button" class="cts-x" data-x aria-label="Close">&times;</button></div>';
      h += '<div class="cts-pg" aria-hidden="true">' + [0, 1, 2].map(function (i) { return '<i' + (i <= step ? ' class="on"' : '') + '></i>'; }).join('') + '</div><div class="cts-bd">';
      if (!done) {
        h += '<p class="cts-n">Question ' + (step + 1) + ' of 3</p><p class="cts-q">' + esc(s.q) + '</p>';
        if (s.multi) {
          var cur = ans[s.k] || [];
          h += s.o.map(function (o, i) { return '<label class="cts-ck"><input type="checkbox" data-c="' + i + '"' + (cur.indexOf(o) > -1 ? ' checked' : '') + '><span>' + esc(o) + '</span></label>'; }).join('');
          h += '<button type="button" class="cts-go" data-next>Continue</button>';
        } else {
          var long = s.o.some(function (o) { return o.length > 18; });
          h += '<div class="cts-o' + (long ? ' one' : '') + '">' + s.o.map(function (o, i) { return '<button type="button" data-o="' + i + '"' + (ans[s.k] === o ? ' class="on"' : '') + '>' + esc(o) + '</button>'; }).join('') + '</div>';
        }
      } else {
        var q = opener(kind, ans);
        h += '<div class="cts-sum">' + chips().map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div>';
        h += '<div class="cts-as"><img src="' + esc(A.photo) + '" alt="" onerror="this.onerror=null;this.src=\'/assets/assistant.webp\'"><div><small>' + esc(A.name) + ' has a question for you</small><p>' + esc(q) + '</p></div></div>';
        h += '<button type="button" class="cts-ans" data-ans>Answer ' + esc(A.name) + '\'s question</button>';
        h += '<p class="cts-note">' + esc(A.name) + ' is ' + esc(FIRST === 'your adjuster' ? 'your adjuster' : FIRST) + '\'s assistant. Your answers go with you into the chat.</p>';
      }
      h += '</div>';
      h += '<div class="cts-ft">' + (step > 0 ? '<button type="button" class="cts-bkl" data-back>&#8249; Back</button>' : '') + '</div>';
      panel.innerHTML = h;
    }
    function handle(e) {
      if (!panel || !panel.contains(e.target)) return;
      var t = e.target.closest('button,input'); if (!t) return;
      var s = set.steps[Math.min(step, 2)];
      if (t.hasAttribute('data-x')) { close(); return; }
      if (t.hasAttribute('data-back')) { step = Math.max(0, step - 1); draw(); return; }
      if (t.dataset.o != null) { if (adv) return; adv = 1; ans[s.k] = s.o[+t.dataset.o]; t.classList.add('on'); setTimeout(function () { adv = 0; step++; draw(); }, 140); return; }
      if (t.dataset.c != null) { var L = []; panel.querySelectorAll('[data-c]').forEach(function (c) { if (c.checked) L.push(s.o[+c.dataset.c]); }); ans[s.k] = L; return; }
      if (t.hasAttribute('data-next')) { if (!ans[s.k]) ans[s.k] = []; step = 3; draw(); return; }
      if (t.hasAttribute('data-ans')) { handoff(); return; }
    }
    document.addEventListener('click', handle);
    document.addEventListener('change', handle);

    function handoff() {
      var a = {}; set.steps.forEach(function (s) { a[s.k] = ans[s.k] || (s.multi ? [] : ''); });
      var A = asst(), starter = { id: 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), kind: kind, answers: a, page: location.pathname, title: ((document.querySelector('h1') || {}).textContent || document.title || '').trim().slice(0, 140), q: opener(kind, ans), asst: A.name };
      close();
      window.__ctStarterQ = '&starter=' + encodeURIComponent(JSON.stringify(starter));
      var fab = document.getElementById('ctwFab');
      if (typeof window.ctOpenFloat === 'function') window.ctOpenFloat(); else if (fab) fab.click();
      window.__ctStarterQ = '';
      /* find the chat frame that opened (floating panel, or the inline widget if that was open) and tell it once it is ready */
      var tries = 0;
      (function send() {
        var fr = document.querySelector('#ctwFp iframe') || document.querySelector('.ctw-o iframe');
        if (!fr) { if (tries++ < 40) setTimeout(send, 150); return; }
        var post = function () { try { fr.contentWindow.postMessage({ ct: 1, ev: 'starter', starter: starter }, '*'); } catch (e) {} };
        var ready = false; try { ready = fr.contentDocument && fr.contentDocument.readyState === 'complete' && fr.contentWindow.location.href !== 'about:blank'; } catch (e) { ready = false; }
        if (ready) post();
        fr.addEventListener('load', function onl() { fr.removeEventListener('load', onl); setTimeout(post, 300); });
        setTimeout(post, 1500); /* the card ignores repeats (same id) */
      })();
      try { if (!SAMPLE) fetch('/api/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'starter_done', page: SLUG, path: location.pathname, kind: kind }), keepalive: true }).catch(function () {}); } catch (e) {}
    }
    tab.addEventListener('click', open);
    window.__ctStartersOpen = open; /* for tests and other page parts */
  }

  /* wait for the front-desk chat button (the check hands off to it); read the page topic the same way ct-home.js does */
  function topics(cb) {
    var WS = /^(preview|sample)$/.test(SLUG) ? 'cedric-moore' : SLUG, k = location.pathname.replace(/\/?$/, '/');
    try {
      fetch('/' + WS + '/topics.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { cb(j && j[k] || null); }).catch(function () { cb(null); });
    } catch (e) { cb(null); }
  }
  var waited = 0;
  (function wait() {
    if (document.body && document.getElementById('ctwFab')) { topics(boot); return; }
    if (waited++ < 60) setTimeout(wait, 250);
  })();
})();
