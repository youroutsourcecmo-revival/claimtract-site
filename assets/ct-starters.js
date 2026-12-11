/* ct-starters.js: conversation starters on adjuster pages (Pro feature, launches Dec 11 2026).
   Loaded by ct-home.js. A slim gold tab sits on the right edge of the page; its label follows the page's topic
   (roof, water, a letter from the insurance company, or claims the homeowner didn't know they had).
   Tap it: a 3-step check slides out (bottom sheet on phones, right panel on desktop). Questions only, no opinions.
   The last step shows the assistant's opening question built from the answers and "Answer <name>'s question",
   which closes the check and opens the front-desk chat with that question as the assistant's first message.
   Handoff: ct-home.js appends &starter=<json> to the chat iframe (window.__ctStarterQ) and we also postMessage
   {ct:1, ev:'starter', starter:{...}} to the iframe once it loads; the card de-dupes by starter.id.
   Shown on the sample site always; on real adjuster pages only when Pro (data-plan="pro"), data-starters="1",
   or window.__ctSite.starters / window.__ctSite.plan === 'pro'.
   Dec 11: the lip runs alongside the in-article check cards (never both on screen at once). The lip, a yes/no question that slides up from the bottom matched to the section being read (see lips() below). */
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
  var PRO = SAMPLE || (!!D.plan && D.plan !== 'free') || D.starters === '1' || site.starters === true || site.plan === 'pro';
  if (!PRO) return;

  /* ---------- the four checks (questions only; no opinions; "mold" is allowed in the checks since Dec 9) ---------- */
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
        { q: 'Have you noticed any of these?', k: 'signs', multi: true, o: ['A stain came back after painting', 'Paint bubbling', 'Mold or dark spots that came back after bleach', 'A musty smell', 'A floor that feels soft'] }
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

  /* sample pages (Ezekiel Dec 11): the reader is an adjuster previewing ClaimTract, so the same check UI asks the adjuster about getting
     found, and the last step opens Alex, whose one job is the freemium site. Unisex, short, "freemium", never "quick question". */
  var WANT = { q: 'Which of these would you want working for you?', k: 'want', multi: true, o: ['Pages that answer homeowners\' questions', 'An assistant that takes their story and photos', 'Seeing who is reading about you', 'Posts written from your own claims'] };
  var FOUND = ['Rarely', 'Sometimes', 'Often', 'I don\'t know'];
  var ADJ_SETS = {
    hidden: { label: 'Are homeowners finding you?', title: 'Are homeowners finding you?', hero: ['Are homeowners finding you?', 'Three answers. 30 seconds.'], steps: [
      { q: 'Do homeowners in your city find you when they Google their claim?', k: 'found', o: FOUND },
      { q: 'Where do most of your claims come from today?', k: 'from', o: ['Referrals', 'Roofers and contractors', 'Door knocking', 'Online', 'Not enough of them'] }, WANT] },
    roof: { label: 'After the storm, who gets the call?', title: 'Who gets the call?', hero: ['After the next storm, who gets the call?', 'Three answers. 30 seconds.'], steps: [
      { q: 'When a roof claim is denied in your city, does the homeowner find you?', k: 'found', o: FOUND },
      { q: 'Who usually reaches the homeowner first after a storm?', k: 'first', o: ['The roofer', 'The insurance company\'s adjuster', 'A lawyer', 'Me'] }, WANT] },
    water: { label: 'Do water claims find you?', title: 'Do water claims find you?', hero: ['Water claims are hiding in plain sight.', 'Three answers. 30 seconds.'], steps: [
      { q: 'When a homeowner Googles a ceiling stain at night, do they find you?', k: 'found', o: FOUND },
      { q: 'How do you find water claims today?', k: 'from', o: ['Referrals', 'Plumbers and contractors', 'Door knocking', 'Online', 'Not enough of them'] }, WANT] },
    letter: { label: 'Who reads the letter with them?', title: 'Who reads the letter with them?', hero: ['Who reads the letter with the homeowner?', 'Three answers. 30 seconds.'], steps: [
      { q: 'When a homeowner Googles their denial letter, do they find you?', k: 'found', o: FOUND },
      { q: 'Who do homeowners call first when a letter comes?', k: 'first', o: ['The insurance company', 'A lawyer', 'A roofer or contractor', 'Me'] }, WANT] }
  };
  /* Ezekiel Dec 9: Alex's first line answers the exact answer the adjuster gave. Plain, unisex, ends in a question; "freemium" lives only on the button. */
  function adjOpener(a) {
    return {
      'Rarely': 'Rarely is where most adjusters start. Pages like this, with your name and license on them, put you in front of homeowners in your city. Want me to build yours?',
      'Sometimes': 'Sometimes means the rest of the time they\'re finding someone else. Pages like this, with your name on them, close that gap. Want me to build yours?',
      'Often': 'Good. Now picture every claim you\'ve closed turning into pages and posts that bring in more. Want me to build yours?',
      'I don\'t know': 'Most adjusters don\'t know. With your own pages, your back office shows you who is reading about you. Want me to build yours?'
    }[a.found] || 'Pages like this, with your name and license on them, are how homeowners find you. Want me to build yours?';
  }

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
        'Mold or dark spots that came back after bleach': 'How many times have you cleaned those dark spots, and how soon did they come back?',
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

  /* ---------- in-article check cards (Dec 11): a wide gold-and-cream card mid-prose; the check runs inside it ----------
     Data: the writer's checks in <script type="application/json" id="ct-qc">[...]</script> (or window.__ctSite.qc),
     one per child article, two per pillar: {kind,label,steps:[{q,type:'one'|'many',options:[]}],opener:'... {a1} ... {a3}',place}.
     Without them, the page's built-in set (roof, water, letter, hidden). Spot: a <div data-qc-slot> the writer placed
     (matched to place when it has a value), else just before the first "what to do" style heading if that sits mid-article,
     else at about 40% of the paragraphs; pillars get a second card at about 80%. Only between top-level blocks of the
     article body, so never inside a list, quote or table, and never right under the title. */
  /* Ezekiel Dec 9: the first screen of every check leads with the money, centered and prominent */
  var HERO = { hidden: ['You may be owed money right now.', 'Takes 30 seconds. Many homeowners find something they never knew was covered.'], roof: ['Is your roof damage costing you money?', 'Take the 30-second roof check.'], water: ['Water damage you may be owed for?', 'Take the 30-second water check.'], letter: ['Got a letter from your insurance company?', 'Take the 30-second check to see what it may mean for you.'] };
  var INL = { roof: '30-second roof check', water: '30-second water check', letter: '30-second letter check', hidden: '30-second check: claims you didn\'t know you had' };
  function normCheck(c) {
    if (!c || !Array.isArray(c.steps) || !c.steps.length) return null;
    var bad = false, steps = c.steps.slice(0, 3).map(function (x, i) {
      var o = ((x && (x.options || x.o)) || []).map(function (v) { return String(v == null ? '' : v).trim(); }).filter(Boolean).slice(0, 8);
      if (!x || !x.q || o.length < 2) bad = true;
      return { q: String(x && x.q || ''), k: 'a' + (i + 1), o: o, multi: !!x && (x.type === 'many' || x.multi === true) };
    });
    if (bad) return null;
    var label = String(c.label || 'Quick check').slice(0, 70);
    return { kind: String(c.kind || 'check').replace(/[^\w-]/g, '').slice(0, 40) || 'check', label: label, title: label, steps: steps, tpl: String(c.opener || ''), place: String(c.place || ''), writer: 1 };
  }
  function writerChecks() {
    var L = null, el = document.getElementById('ct-qc');
    if (el) { try { L = JSON.parse(el.textContent); } catch (e) { L = null; } }
    if (!L) { var S = window.__ctSite || {}; L = S.qc || null; }
    if (L && !Array.isArray(L)) L = [L];
    return (L || []).map(normCheck).filter(Boolean).slice(0, 2);
  }
  function builtIn(k) {
    if (AUD === 'adjuster') { var a = ADJ_SETS[k] || ADJ_SETS.hidden; return { kind: k, label: a.label, title: a.title, steps: a.steps, hero: a.hero, tpl: '', place: '', writer: 0, adj: 1 }; }
    var b = SETS[k]; return { kind: k, label: INL[k] || b.label, title: b.title, steps: b.steps, tpl: '', place: '', writer: 0 };
  }
  /* "Shingle" -> "shingle", "AC unit" stays, "I kept every letter" stays */
  function low(v) { v = String(v || ''); return /^(I\b|I'|[A-Z]{2})/.test(v) ? v : v.charAt(0).toLowerCase() + v.slice(1); }
  function list(a) { a = a.map(low); return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function fill(tpl, ans) {
    return tpl.replace(/\{a(\d)\}/g, function (m, n) { var v = ans['a' + n]; return Array.isArray(v) ? (v.length ? list(v) : 'none of those') : (v ? low(v) : 'that'); }).replace(/\s+/g, ' ').trim();
  }
  function qOf(set, ans) {
    if (set.adj) return adjOpener(ans);
    if (set.writer) return set.tpl ? fill(set.tpl, ans) : 'What did you notice first, and when did it start?';
    return opener(set.kind, ans);
  }

  var QCSS =
    '.ctq{display:block;clear:both;box-sizing:border-box;width:100%;max-width:100%;margin:26px 0;padding:14px 14px 12px;border:1px solid #EADFC6;border-left:4px solid #F5A524;border-radius:14px;background:#FFF9EC;color:#14161A;font-family:Inter,system-ui,sans-serif;text-align:left;overflow:hidden}' +
    '.ctq *{box-sizing:border-box}' +
    '.ctq-hd{display:flex;align-items:center;gap:8px;min-height:24px;margin:0 0 8px}' +
    '.ctq-lb{flex:1;min-width:0;font:800 13px/1.3 Inter,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#8F5400}' +
    '.ctq-pg{flex:none;display:flex;gap:4px}.ctq-pg i{display:block;width:16px;height:5px;border-radius:3px;background:#ECE2CC}.ctq-pg i.on{background:#F5A524}' +
    '.ctq .cts-x{width:40px;height:40px;margin:-8px -6px -8px 0;background:transparent;font-size:24px;line-height:40px;color:#5b4a2a}.ctq .cts-x:hover{background:#F3E7CC}' +
    '.ctq-hero{text-align:center;margin:2px 0 12px}.ctq-hero b{display:block;font:800 23px/1.2 Inter,sans-serif;color:#14161A;letter-spacing:-.01em}.ctq-hero span{display:block;margin-top:4px;font:600 14.5px/1.4 Inter,sans-serif;color:#8F5400}@media(max-width:400px){.ctq-hero b{font-size:20px}}' +
    '.ctq-n{margin:0 0 2px;font:700 13px/1.3 Inter,sans-serif;color:#7a6a4a}' +
    '.ctq-q{margin:0 0 10px;font:800 17px/1.3 Inter,sans-serif;color:#14161A}' +
    '.ctq .cts-o button{background:#fff;font-size:14px}.ctq .cts-ck{background:#fff}' +
    '.ctq-ft{display:flex;align-items:center;justify-content:space-between;margin:6px -6px -6px}' +
    '.ctq .cts-bkl{min-height:40px;font-size:13.5px}.ctq .ctq-nn{color:#6b6f76;font-weight:600}' +
    '.ctq .cts-sum span{font-size:13px;background:#F3E9D2}.ctq .cts-note{font-size:13px}.ctq .cts-as small{font-size:13px}' +
    '.ctq .cts-as p{margin:0!important;font:600 15px/1.4 Inter,sans-serif!important;color:#fff!important}' +
    '@media(max-width:400px){.ctq{padding:12px 11px 10px}.ctq-q{font-size:16px}}';

  function card(set, uid) {
    var el = document.createElement('section'), step = 0, ans = {}, adv = 0, N = set.steps.length;
    el.className = 'ctq'; el.setAttribute('data-qc', set.kind); el.setAttribute('aria-label', set.label);
    function chipsOf() { var o = []; set.steps.forEach(function (s) { var v = ans[s.k]; if (Array.isArray(v)) o = o.concat(v); else if (v) o.push(v); }); return o; }
    function draw(keep) {
      var top = el.getBoundingClientRect().top, done = step >= N, s = set.steps[Math.min(step, N - 1)], A = asst(), h = '';
      if (step === 0) { var HH = set.hero || HERO[set.kind] || [set.label, '']; h += '<div class="ctq-hero"><b>' + esc(HH[0]) + '</b>' + (HH[1] ? '<span>' + esc(HH[1]) + '</span>' : '') + '</div>'; }
      h += '<div class="ctq-hd"><span class="ctq-lb">' + (step === 0 ? '' : esc(set.label)) + '</span><span class="ctq-pg" aria-hidden="true">' + set.steps.map(function (x, i) { return '<i' + (i <= step ? ' class="on"' : '') + '></i>'; }).join('') + '</span>' +
        (step > 0 ? '<button type="button" class="cts-x" data-x aria-label="Close the check">&times;</button>' : '') + '</div><div class="ctq-bd" aria-live="polite">';
      if (done) { setTimeout(fin, 0); }
      if (!done) {
        h += '<div class="ctq-n">Question ' + (step + 1) + ' of ' + N + '</div><div class="ctq-q" id="' + uid + 'q' + step + '">' + esc(s.q) + '</div>';
        if (s.multi) {
          var cur = ans[s.k] || [];
          h += '<div role="group" aria-labelledby="' + uid + 'q' + step + '">' + s.o.map(function (o, i) { return '<label class="cts-ck"><input type="checkbox" data-c="' + i + '"' + (cur.indexOf(o) > -1 ? ' checked' : '') + '><span>' + esc(o) + '</span></label>'; }).join('') + '</div>';
          h += '<button type="button" class="cts-go" data-next>Continue</button>';
        } else {
          var lg = s.o.some(function (o) { return o.length > 18; });
          h += '<div class="cts-o' + (lg ? ' one' : '') + '" role="group" aria-labelledby="' + uid + 'q' + step + '">' + s.o.map(function (o, i) { return '<button type="button" data-o="' + i + '"' + (ans[s.k] === o ? ' class="on"' : '') + '>' + esc(o) + '</button>'; }).join('') + '</div>';
        }
      } else {
        h += '<div class="cts-sum">' + chipsOf().map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div>';
        h += '<div class="cts-as"><img src="' + esc(A.photo) + '" alt="" onerror="this.onerror=null;this.src=\'/assets/assistant.webp\'"><div><small>' + esc(A.name) + ' has a question for you</small><p>' + esc(qOf(set, ans)) + '</p></div></div>';
        h += '<button type="button" class="cts-ans" data-ans>Answer ' + esc(A.name) + '\'s question</button>';
        h += '<div class="cts-note">' + esc(A.name) + ' is ' + esc(FIRST) + '\'s assistant. Your answers go with you into the chat.</div>';
      }
      h += '</div>' + (step > 0 ? '<div class="ctq-ft"><button type="button" class="cts-bkl" data-back>&#8249; Back</button><button type="button" class="cts-bkl ctq-nn" data-x>Not now</button></div>' : '');
      el.innerHTML = h;
      /* keep the card where the reader's eyes are: if it grew or shrank above the fold, put its top back */
      if (keep) { var now = el.getBoundingClientRect().top; if (now < 0 || top < 0) window.scrollBy(0, now - Math.max(70, Math.min(top, 120))); }
    }
    function reset() { step = 0; ans = {}; draw(true); }
    var finQ = 0;
    function fin() { if (finQ) return; finQ = 1; var a = {}; set.steps.forEach(function (x) { a[x.k] = ans[x.k] || (x.multi ? [] : ''); }); var extra = { src: 'inline', label: set.label }; if (set.writer) extra.steps = set.steps.map(function (x) { return x.q; }); var st = mkStarter(set.kind, a, qOf(set, ans), extra); reset(); finQ = 0; if (set.adj) { st.audience = 'adjuster'; openAlex(st, 'check'); } else sendStarter(st); }
    function onEv(e) {
      var t = e.target.closest('button,input'); if (!t || !el.contains(t)) return;
      var s = set.steps[Math.min(step, N - 1)];
      if (e.type === 'click' && t.hasAttribute('data-x')) { reset(); return; }
      if (e.type === 'click' && t.hasAttribute('data-back')) { step = Math.max(0, step - 1); draw(true); return; }
      if (e.type === 'click' && t.dataset.o != null) { if (adv) return; adv = 1; ans[s.k] = s.o[+t.dataset.o]; t.classList.add('on'); setTimeout(function () { adv = 0; step++; draw(true); }, 140); return; }
      if (t.dataset.c != null) { var L = []; el.querySelectorAll('[data-c]').forEach(function (c) { if (c.checked) L.push(s.o[+c.dataset.c]); }); ans[s.k] = L; return; }
      if (e.type === 'click' && t.hasAttribute('data-next')) { if (!ans[s.k]) ans[s.k] = []; step++; draw(true); return; }
      if (e.type === 'click' && t.hasAttribute('data-ans')) {
        var a = {}; set.steps.forEach(function (x) { a[x.k] = ans[x.k] || (x.multi ? [] : ''); });
        var extra = { src: 'inline', label: set.label }; if (set.writer) extra.steps = set.steps.map(function (x) { return x.q; });
        var st = mkStarter(set.kind, a, qOf(set, ans), extra);
        reset(); if (set.adj) { st.audience = 'adjuster'; openAlex(st, 'check'); } else sendStarter(st);
      }
    }
    el.addEventListener('click', onEv); el.addEventListener('change', onEv);
    draw(false);
    return el;
  }

  /* where the article body lives: answer pages (.ans-body), the pillar's voices (.cta-art .vb), or a writer-marked body */
  function bodies() {
    var L = [].slice.call(document.querySelectorAll('[data-qc-body], .ans-body, .cta-art .vb'));
    if (!L.length) { var a = document.querySelector('article .post-body, .post-body, .entry-content, article'); if (a) L.push(a); }
    return L.filter(function (b) { return !b.closest('.ctq') && !b.closest('[data-qc-body] [data-qc-body]'); });
  }
  function isPara(n) { return (n.tagName === 'P' && !n.classList.contains('by') && (n.textContent || '').trim().length > 40) || n.classList.contains('vl'); }
  function pcount(n) { return n.classList.contains('vl') ? Math.max(1, n.querySelectorAll('p').length) : 1; }
  var HEADQ = /what to do|next step|how to|should you|before you|\bcall\b|\bfile\b/i;
  function spots(B, howMany) {
    var kids = [].slice.call(B.children), cum = [], tot = 0;
    kids.forEach(function (k, i) { if (isPara(k)) tot += pcount(k); cum[i] = tot; });
    if (tot < 3) return [];
    /* a good spot: after a paragraph, at least 2 paragraphs in, not touching a call-out box or a pull quote */
    function ok(i) { var n = kids[i], nx = kids[i + 1]; return isPara(n) && cum[i] >= 2 && !(nx && nx.matches('aside,figure,.abrk,.ctq')); }
    function near(f, after) {
      var best = -1, bd = 9; kids.forEach(function (k, i) { if (i <= after || !ok(i)) return; var d = Math.abs(cum[i] / tot - f); if (d < bd) { bd = d; best = i; } }); return best;
    }
    var first = -1;
    for (var j = 1; j < kids.length; j++) {
      if (/^H[23]$/.test(kids[j].tagName) && HEADQ.test(kids[j].textContent || '')) {
        var f = cum[j - 1] / tot; if (ok(j - 1) && f >= 0.2 && f <= 0.65) first = j - 1; break;
      }
    }
    if (first < 0) first = near(0.4, -1);
    if (first < 0) return [];
    var out = [kids[first]];
    if (howMany > 1) {
      var sec = near(0.8, first);
      while (sec > -1 && cum[sec] - cum[first] < 3) { sec = -1; }
      if (sec > -1) out.push(kids[sec]);
    }
    return out;
  }
  function inline(kind) {
    if (document.querySelector('.ctq')) return;
    var W = AUD === 'adjuster' ? [] : writerChecks(), n = 0;
    bodies().forEach(function (B, bi) {
      var pillar = B.matches('.cta-art .vb') || W.length > 1 || /PILLAR/.test(((B.closest('.cta-art') || {}).textContent || '').slice(0, 200)) || B.querySelectorAll(':scope > p').length >= 14;
      var sets = W.length ? W.slice(0, pillar ? 2 : 1) : [builtIn(kind)];
      if (!W.length && pillar) sets.push(builtIn(kind === 'letter' ? 'roof' : kind === 'hidden' ? 'letter' : 'hidden'));
      /* writer-marked slots first: a slot whose value matches the check's place, else the slots in order */
      var slots = [].slice.call(B.querySelectorAll('[data-qc-slot]')), used = [], placed = [];
      sets.forEach(function (S, i) {
        var sl = slots.filter(function (x) { return used.indexOf(x) < 0 && S.place && x.getAttribute('data-qc-slot') === S.place; })[0] ||
                 slots.filter(function (x) { return used.indexOf(x) < 0 && !x.getAttribute('data-qc-slot'); })[0];
        if (sl) { used.push(sl); placed[i] = sl; }
      });
      var auto = sets.filter(function (S, i) { return !placed[i]; }).length ? spots(B, sets.length) : [], ai = 0;
      sets.forEach(function (S, i) {
        var c = card(S, 'ctq' + bi + '_' + i + '_');
        var sl = placed[i];
        if (sl) {
          var box = sl.parentNode && sl.parentNode.closest && sl.parentNode.closest('ul,ol,li,blockquote,table,figure');
          if (box) { box.parentNode.insertBefore(c, box.nextSibling); sl.remove(); } else sl.parentNode.replaceChild(c, sl);
          n++; return;
        }
        var at = auto[ai]; ai++;
        if (at && !(at.nextElementSibling && at.nextElementSibling.classList.contains('ctq'))) { at.parentNode.insertBefore(c, at.nextSibling); n++; }
      });
    });
    return n;
  }

  /* ---------- the handoff, shared by the side tab and the in-article cards ---------- */
  function mkStarter(kind, answers, q, extra) {
    var A = asst(), st = { id: 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), kind: kind, answers: answers, page: location.pathname, title: ((document.querySelector('h1') || {}).textContent || document.title || '').trim().slice(0, 140), q: q, asst: A.name };
    for (var k in (extra || {})) st[k] = extra[k];
    return st;
  }
  function sendStarter(starter) {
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
    try { if (!SAMPLE) fetch('/api/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'starter_done', page: SLUG, path: location.pathname, kind: starter.kind, src: starter.src || 'tab' }), keepalive: true }).catch(function () {}); } catch (e) {}
  }

  /* ---------- the lip (Dec 11): one yes/no question that slides up from the bottom, matched to the section being read ----------
     Data: the writer's lips as data-lip="question" (optional data-lip-said="short noun phrase") on a heading or paragraph of the
     article body, and/or <script type="application/json" id="ct-lips">[{"anchor":"<heading text or id>","q":"...","said":"..."}]</script>
     (or window.__ctSite.lips). Without either, a built-in keyword table picks questions from the page's own headings and paragraphs.
     A lip rises when its section's top passes ~55% of the screen while the reader is scrolling; one at a time, at most one new lip
     per 20 seconds, never a question already answered this visit. No (or the x) slides it away. Yes hands off to the chat:
     {kind:'lip', q, a:'yes', said, section, drill:['what','when','done','mark','photo']}; the chat builds the first message from it. */
  /* Ezekiel Dec 11: almost Socratic. Each question gets the reader thinking about their own home, and the honest answer is naturally yes. */
  var LIP_FALLBACK = [
    { t: 'heater', re: /water heater|hot water tank/i, q: 'Has your water heater ever left a puddle, a rust ring or a wet spot on the floor?', said: 'your water heater leaving water on the floor', q2: 'Have you ever wondered whether water from your water heater got under the floor?', said2: 'water from your water heater getting under the floor' },
    { t: 'cameback', re: /came back|keeps? coming back|come back after|bleach|dark spots?|\bmold\b|mildew/i, q: 'Did that dark spot ever come back after you cleaned it?', said: 'a spot that came back after you cleaned it', q2: 'Is there a closet or corner that smells musty no matter what you do?', said2: 'a musty closet or corner' },
    { t: 'paint', re: /bubbl|blister|peeling paint|paint (is )?peel/i, q: 'Have you ever noticed paint bubbling up like a blister on a wall or ceiling?', said: 'paint bubbling on a wall or ceiling', q2: 'Have you painted over a spot, only to see it show through again?', said2: 'a spot showing through fresh paint' },
    { t: 'ac', re: /\bAC\b|\bA\/C\b|air handler|air condition|condensate/, q: 'Have you ever seen a drip, a stain or rust near your AC\'s indoor unit?', said: 'a drip or stain near your AC', q2: 'Have you ever noticed a stain on the ceiling near an AC vent?', said2: 'a stain near an AC vent' },
    { t: 'ceiling', re: /ceiling|\bstain/i, q: 'Have you noticed what looks like coffee stains or brown stains on your ceiling?', said: 'brown stains on your ceiling', q2: 'Is there a stain in your home you\'ve painted over or learned to live with?', said2: 'a stain you painted over or learned to live with' },
    { t: 'floor', re: /flooring|subfloor|\bfloors?\b|soft spot|warp|buckl/i, q: 'Has a spot on your floor ever felt soft, warped or lifted under your feet?', said: 'a soft or lifted spot on your floor', q2: 'Has your water bill ever jumped for no reason you could find?', said2: 'a water bill that jumped for no reason' },
    { t: 'roof', re: /\broof|shingle|\btarp/i, q: 'Have you ever wondered whether that roof leak was covered?', said: 'wondering whether a roof leak was covered', q2: 'Have you ever found shingles in the yard after a storm?', said2: 'shingles in the yard after a storm' },
    { t: 'pipe', re: /\bpipes?\b|plumb|under (the|your|a) sink|supply line|burst|\bleak/i, q: 'Have you ever found water under a sink and just wiped it up?', said: 'water under a sink', q2: 'Has a dishwasher, washer or ice maker line ever leaked in your home?', said2: 'an appliance line that leaked' },
    { t: 'letter', re: /\bletter|denial|denied|reservation of rights|estimate|\bcheck\b/i, q: 'Has a letter from your insurance company ever left you with more questions than answers?', said: 'a letter from your insurance company that left you with questions', q2: 'Did your insurance check come in smaller than you expected?', said2: 'a check smaller than you expected' },
    { t: 'storm', re: /storm|hurricane|power (went )?out|outage|\bwind\b|\bhail/i, q: 'Has a storm or a power outage hit your home in the last few years?', said: 'a storm or power outage at your home', q2: 'Did you ever throw out a fridge full of food after the power went out?', said2: 'throwing out food after a power outage' }
  ];
  /* sample pages: the only reader is an adjuster previewing the product, so the lips speak to the adjuster and checking one opens Alex.
     Ezekiel Dec 11: the questions climb down the page: could you stand behind this -> would homeowners find you -> is anyone finding
     you today -> the closer (only on the "Before you go" card). Each rung picks the question that fits the section, else its default. */
  var LIP_LADDER = [
    [ { re: /desk adjuster|field adjuster|staff adjuster|independent adjuster|supervisor|legal department/i, q: 'Could you put your name and license on this section?' },
      { re: /photo|document|proof of loss|estimate|kitchen/i, q: 'Could you stand behind this advice with your own license?' },
      { re: null, q: 'Is this the advice you\'d give at the kitchen table?' } ],
    [ { re: /\bfees?\b|\bcost|contingency|percent/i, q: 'Would homeowners asking this question find you today?' },
      { re: /\bletter|denial|denied|reservation of rights/i, q: 'Would the homeowner holding that letter find you tonight?' },
      { re: /ceiling|\bleak|water|stain|\bpipe/i, q: 'Would a homeowner with water damage find you if they searched this?' },
      { re: /\broof|shingle|storm|hurricane|\bwind\b|\bhail/i, q: 'After the next storm, would homeowners searching this find you?' },
      { re: null, q: 'Would homeowners asking this question find you today?' } ],
    [ { re: /roofer|contractor|plumber|lawyer|attorney/i, q: 'Would you like homeowners to find you before they find the roofer?' },
      { re: null, q: 'Do you wish more homeowners were finding you today?' },
      { re: null, q: 'Would you like to know who is reading pages like this in your area?' } ]
  ];
  var CLOSE_Q = { adjuster: 'Want pages like this built from your own claims?', homeowner: 'Would you like someone to take a look at it with you?' };
  /* Ezekiel Dec 9: Alex's first line answers the exact lip the adjuster checked (one per lip, plus the "Before you go" closer).
     Plain, unisex, one or two short sentences ending in a question; never "free" in the text, "freemium" only on the button. */
  var ALEX_OPEN = {
    'Could you put your name and license on this section?': 'Good. Then it should be yours. Want me to put your name and license on a page like this?',
    'Could you stand behind this advice with your own license?': 'Then it should carry your license, not a sample\'s. Want me to build a page like this with your name on it?',
    'Is this the advice you\'d give at the kitchen table?': 'Then homeowners should be reading it with your name on it before you ever reach the table. Want me to build yours?',
    'Would homeowners asking this question find you today?': 'Most adjusters can\'t say yes to that yet. This exact page, with your name and license on it, answers that question for homeowners in your city. Want me to build yours?',
    'Would the homeowner holding that letter find you tonight?': 'Tonight they\'d find the insurance company and a lawyer\'s ad. A page like this, with your name and license on it, puts you in that search. Want me to build yours?',
    'Would a homeowner with water damage find you if they searched this?': 'Right now they\'d find a plumber or a restoration company first. A page like this, with your name on it, changes who they call. Want me to build yours?',
    'After the next storm, would homeowners searching this find you?': 'After a storm, homeowners search before they call anyone. A page like this puts your name and license in front of them first. Want me to build yours?',
    'Would you like homeowners to find you before they find the roofer?': 'That\'s what your own pages do: homeowners find you first, by name. Want me to start yours?',
    'Do you wish more homeowners were finding you today?': 'That\'s the whole point of this. Every claim you talk about becomes pages and posts that get you found. Want me to start yours?',
    'Would you like to know who is reading pages like this in your area?': 'Your back office shows you the moment someone in your area is reading your pages. Want me to build yours so you can see them?',
    'Want pages like this built from your own claims?': 'You talk about a claim, and it becomes pages and posts with your name and license on them. Want me to start yours?'
  };
  function alexLine(q) { return ALEX_OPEN[String(q || '').trim()] || 'Every page like this can carry your name and license. Want me to build yours?'; }
  var CLOSE_SAID = 'someone taking a look at it with you';
  var AUD = /^(adjuster|homeowner)$/.test(window.__ctLipAud || '') ? window.__ctLipAud : (SAMPLE || /^\/cedric(-moore)?(\/|$)/.test(location.pathname) || /^(preview|sample)$/.test(SLUG)) ? 'adjuster' : 'homeowner';
  var LIP_STILL = 1200, LIP_GAP = (window.__ctLipGap || 20000), LIP_DRILL = ['what', 'when', 'done', 'mark', 'photo'];
  var LCSS =
    '.ctlp{position:fixed;z-index:2147482550;box-sizing:border-box;background:#fff;color:#14161A;font-family:Inter,system-ui,sans-serif;box-shadow:0 -8px 28px rgba(0,0,0,.22);transition:transform .32s cubic-bezier(.2,.85,.25,1),opacity .2s;opacity:0;pointer-events:none}' +
    '.ctlp *{box-sizing:border-box}.ctlp.on{opacity:1;pointer-events:auto}' +
    '@media(max-width:640px){.ctlp{left:0;right:0;bottom:0;border-radius:16px 16px 0 0;border-top:3px solid #F5A524;padding:4px max(6px,env(safe-area-inset-right,0px)) calc(4px + var(--ctlp-sa,env(safe-area-inset-bottom,0px))) max(6px,env(safe-area-inset-left,0px));transform:translateY(110%)}.ctlp.on{transform:none}}' +
    '@media(min-width:641px){.ctlp{left:50%;bottom:16px;width:calc(100vw - 32px);max-width:520px;border-radius:16px;border:1px solid #EADFC6;border-top:3px solid #F5A524;padding:4px;transform:translate(-50%,calc(100% + 40px));box-shadow:0 14px 40px rgba(0,0,0,.25)}.ctlp.on{transform:translate(-50%,0)}}' +
    '.ctlp-row{display:flex;align-items:center;gap:12px;width:100%;min-height:52px;margin:0;padding:8px 10px;border:0;border-radius:12px;background:transparent;color:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.ctlp-row:hover{background:#FFF8E8}.ctlp-row:focus-visible{outline:3px solid #F5A524;outline-offset:-3px}' +
    '.ctlp-box{flex:none;position:relative;width:30px;height:30px;border:2.5px solid #14161A;border-radius:8px;background:#fff;transition:background .15s,border-color .15s,transform .18s}' +
    '.ctlp-box svg{position:absolute;inset:2px;width:21px;height:21px;fill:none;stroke:#14161A;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:24;stroke-dashoffset:24;transition:stroke-dashoffset .22s ease-out .05s}' +
    '.ctlp-q{flex:1;min-width:0;font:700 15px/1.35 Inter,sans-serif;color:#14161A}' +
    '.ctlp.done .ctlp-box,.ctlp-row.done .ctlp-box{background:#F5A524;border-color:#F5A524;transform:scale(1.12)}.ctlp.done .ctlp-box svg,.ctlp-row.done .ctlp-box svg{stroke-dashoffset:0}' +
    /* "Before you go": a card inside the page at the end of the article */
    '.ctlpc{display:block;clear:both;box-sizing:border-box;width:100%;margin:26px 0;padding:14px 12px 10px;border:1px solid #EADFC6;border-left:4px solid #F5A524;border-radius:14px;background:#FFF9EC;color:#14161A;font-family:Inter,system-ui,sans-serif;text-align:left;animation:ctlpIn .45s cubic-bezier(.2,.85,.25,1)}' +
    '.ctlpc *{box-sizing:border-box}@keyframes ctlpIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}' +
    '.ctlpc-t{margin:0 2px 2px!important;font:800 20px/1.25 Inter,sans-serif!important;color:#14161A!important;letter-spacing:-.01em}' +
    '.ctlpc-s{margin:0 2px 10px!important;font:500 14px/1.4 Inter,sans-serif!important;color:#6b5a3a!important}' +
    '.ctlpc .ctlp-row{margin:0 0 6px;background:#fff;border:1.5px solid #E2DCCF}.ctlpc .ctlp-row:hover{border-color:#F5A524;background:#FFFDF6}.ctlpc .ctlp-row.done{border-color:#F5A524;background:#FFF1D4}' +
    '.ctlpc .ctlp-row.cl .ctlp-q{font-weight:800}' +
    '.ctlpc-ft{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 2px}' +
    '.ctlpc-go{flex:1 1 140px;display:flex;align-items:center;justify-content:center;min-height:46px;padding:0 14px;border-radius:12px;background:#14161A;color:#fff!important;font:800 15px Inter,sans-serif;text-decoration:none!important;cursor:pointer;border:0}.ctlpc-go.g{background:#F5A524;color:#14161A!important}' +
    '.ctlpc-no{display:block;margin:4px auto 0;min-height:44px;padding:0 14px;border:0;background:none;color:#6b6f76;font:600 13.5px Inter,sans-serif;cursor:pointer}.ctlpc-no:hover{text-decoration:underline}' +
    '@media(prefers-reduced-motion:reduce){.ctlp{transition:opacity .2s}.ctlp-box,.ctlp-box svg{transition:none}}' +
    'html.ctlp-up .ctw-fab{opacity:0!important;pointer-events:none!important}' +
    /* Alex's chat (sample pages): a compact floating panel on tablet and desktop, near full screen on phones with the close button reachable */
    '#ctlpSp .ctw-fh{gap:2px}#ctlpSp .ctw-fh>span:first-child{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#ctlpSp .ctlpSp-tl{display:flex;align-items:center;gap:2px;flex:none}#ctlpSp .ctlpSp-tl a{display:flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:50%;color:#F5A524;text-decoration:none;-webkit-tap-highlight-color:transparent}' +
    '#ctlpSp .ctlpSp-tl a:hover{background:rgba(255,255,255,.08)}#ctlpSp .ctlpSp-tl a:focus-visible,#ctlpSp .ctw-fh button:focus-visible{outline:2px solid #F5A524;outline-offset:-2px}#ctlpSp .ctw-fh button{min-width:40px;min-height:40px}' +
    '@media(min-width:641px){#ctlpSp{inset:auto 16px var(--ctlp-b,16px) auto;width:min(380px,calc(100vw - 32px));height:min(70vh,620px,calc(100vh - var(--ctlp-b,16px) - 72px));max-height:none;border-radius:16px}}' +
    '@media(max-width:640px){#ctlpSp{inset:0;width:auto;height:auto;border-radius:0;padding-bottom:env(safe-area-inset-bottom,0px)}#ctlpSp .ctw-fh{padding:calc(4px + env(safe-area-inset-top,0px)) calc(4px + env(safe-area-inset-right,0px)) 4px calc(14px + env(safe-area-inset-left,0px))}#ctlpSp .ctlpSp-tl a,#ctlpSp .ctw-fh button{min-width:44px;min-height:44px;width:44px;height:44px}#ctlpSp .ctw-fh button{font-size:28px}}';

  function norm(s) { return String(s || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  /* "Have you noticed brown stains on your ceiling?" -> "brown stains on your ceiling" (writer lips without a said) */
  function saidOf(q) {
    var m = String(q || '').trim().match(/^(?:have|did) you (?:ever )?(?:noticed|seen|found|spotted|had|gotten|received|smelled|heard) (.+?)\?*$/i);
    return m && m[1].length < 110 ? m[1] : '';
  }
  function sectionOf(el, B) {
    if (/^H[1-4]$/.test(el.tagName)) return (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 140);
    var n = el; while (n && n !== B) { var p = n.previousElementSibling; while (p) { if (/^H[2-4]$/.test(p.tagName)) return (p.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 140); p = p.previousElementSibling; } n = n.parentElement; }
    return ((document.querySelector('h1') || {}).textContent || '').replace(/\s+/g, ' ').trim().slice(0, 140);
  }
  function lipBlocks(B) {
    return [].slice.call(B.children).filter(function (k) { return /^(H2|H3|H4|P|UL|OL)$/.test(k.tagName) && !k.classList.contains('by') && !k.closest('.ctq,aside,figure'); });
  }
  function collectLips() {
    var out = [], seen = {}, B = bodies();
    function add(el, q, said, inB) {
      q = String(q || '').replace(/\s+/g, ' ').trim().slice(0, 200); if (!el || !q) return;
      var k = norm(q); if (seen[k + '|' + (inB ? B.indexOf(inB) : -1)]) return; seen[k + '|' + (inB ? B.indexOf(inB) : -1)] = 1;
      out.push({ el: el, q: q, said: String(said || saidOf(q) || '').slice(0, 120), section: sectionOf(el, inB || document.body), key: k });
    }
    var ADJ = AUD === 'adjuster', ATTR = ADJ ? 'data-lip-adjuster' : 'data-lip';
    /* 1. data-lip attributes (data-lip-adjuster on sample pages) */
    [].slice.call(document.querySelectorAll('[' + ATTR + ']')).forEach(function (el) { if (el.closest('.ctlp,.ctq')) return; add(el, el.getAttribute(ATTR), el.getAttribute('data-lip-said'), B.filter(function (b) { return b.contains(el); })[0]); });
    /* 2. the JSON list */
    var L = null, j = document.getElementById('ct-lips');
    if (j) { try { L = JSON.parse(j.textContent); } catch (e) { L = null; } }
    if (!L) L = (window.__ctSite || {}).lips || null;
    if (L && !Array.isArray(L)) L = [L];
    (L || []).forEach(function (x) {
      if (!x || !x.q || (x.audience === 'adjuster') !== ADJ) return; var a = String(x.anchor || '').trim(), na = norm(a), hit = null, hb = null;
      if (a) { try { var byId = document.getElementById(a.replace(/^#/, '')); if (byId && !byId.closest('.ctlp')) { hit = byId; hb = B.filter(function (b) { return b.contains(byId); })[0]; } } catch (e) {} }
      if (!hit && na) B.forEach(function (b) {
        if (hit) return; var bl = lipBlocks(b), hs = bl.filter(function (k) { return /^H/.test(k.tagName); });
        hit = hs.filter(function (h) { return norm(h.textContent) === na; })[0] || hs.filter(function (h) { return norm(h.textContent).indexOf(na) > -1 || na.indexOf(norm(h.textContent)) > -1 && norm(h.textContent).length > 6; })[0] ||
              bl.filter(function (p) { return norm(p.textContent).indexOf(na) > -1; })[0] || null;
        if (hit) hb = b;
      });
      if (hit) add(hit, x.q, x.said, hb);
    });
    if (out.length) return out;
    /* 3. built-in: walk each article body, up to two questions per topic (the second one at least 6 blocks after the first),
       spaced at least 2 blocks apart, at most 8 per body */
    var TBL = LIP_FALLBACK;
    B.forEach(function (b) {
      var used = {}, last = -9, n = 0, bl = lipBlocks(b);
      if (ADJ) {
        /* the ladder: about one lip every 4 blocks, its rung set by how far down the article it sits */
        var asked = {}, N = bl.length;
        bl.forEach(function (el, i) {
          if (i < 1 || i - last < 4 || n >= 6 || /^H/.test(el.tagName) && i === N - 1) return;
          var rung = LIP_LADDER[Math.min(2, Math.floor(i / Math.max(1, N) * 3))], t = (el.textContent || '').replace(/\s+/g, ' ');
          var pick = rung.filter(function (x) { return !asked[x.q] && x.re && x.re.test(t); })[0] || rung.filter(function (x) { return !asked[x.q] && !x.re; })[0];
          if (!pick) return; asked[pick.q] = 1; last = i; n++; add(el, pick.q, '', b); out[out.length - 1].rung = LIP_LADDER.indexOf(rung);
        });
        return;
      }
      bl.forEach(function (el, i) {
        if (n >= 8 || i < 1 || i - last < 2) return;
        var t = (el.textContent || '').replace(/\s+/g, ' ');
        for (var f = 0; f < TBL.length; f++) {
          var F = TBL[f], u = used[F.t]; if (!F.re.test(t) || (u && (u.n > 1 || !F.q2 || i - u.i < 6))) continue;
          used[F.t] = { n: u ? 2 : 1, i: i }; last = i; n++; if (u) add(el, F.q2, F.said2, b); else add(el, F.q, F.said, b); break;
        }
      });
    });
    return out;
  }
  function lipStore(add) {
    var k = 'ct_lips_' + SLUG, L = [];
    try { L = JSON.parse(sessionStorage.getItem(k) || '[]') || []; } catch (e) { L = []; }
    if (add) { if (L.indexOf(add) < 0) L.push(add); try { sessionStorage.setItem(k, JSON.stringify(L.slice(-60))); } catch (e) {} }
    return L;
  }
  /* sample pages: Yes on a lip opens Alex, the ClaimTract sales assistant (the card in guide=sales mode, step "lip"), whose one job
     is the freemium build. "Build my freemium site" in that chat goes to the builder, carrying the sample's prefill. */
  function buildHref() {
    try { if (window.parent !== window) { var a = window.parent.document.querySelector('.pvbar a'); if (a) return a.href; } } catch (e) {}
    var Q = new URLSearchParams(location.search), keep = new URLSearchParams();
    ['c', 'set', 'fn', 'ln', 'ph', 'city', 'st', 'lic'].forEach(function (k) { if (Q.get(k)) keep.set(k, Q.get(k)); });
    if (!keep.toString()) { keep.set('ref', SLUG || 'cedric-moore'); keep.set('src', 'lip'); return '/free/?' + keep.toString(); }
    return '/free/build/?' + keep.toString();
  }
  var alexFp = null, alexIf = null;
  /* Alex's header tools (Ezekiel Dec 9): only buttons with a real target. Video = Ezekiel's own Google Calendar booking page (a Google Meet,
     the same link as /firms/ "Book a call with Ezekiel"); Email = ezekiel@claimtract.app, the site's "a real person answers" line.
     Call = Ezekiel's line for adjusters, 912-335-9729 (Ezekiel Dec 10). */
  var ALEX_TEL = 'tel:+19123359729';
  var SVG_TEL = '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"></path></svg>';
  var ALEX_MEET = 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ3Gry4W6GpxZKmUnVLMqOdIxNa29Ory2e6cssT4NXh44vRTE9DKEbjbt6E2LyL5zG8Dc6RgJf35';
  var ALEX_MAIL = 'mailto:ezekiel@claimtract.app?subject=' + encodeURIComponent('ClaimTract question');
  var SVG_VID = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="6" width="13" height="12" rx="2"></rect><path d="M15.5 10.5l6-3.5v10l-6-3.5z"></path></svg>';
  var SVG_MAIL = '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2"></rect><path d="M3 6.5l9 6.5 9-6.5"></path></svg>';
  /* compact floating panel on tablet and desktop: bottom-right, above the sample page's posts bar, the page's top strip left in view */
  function alexPlace() {
    if (!alexFp || alexFp.hidden) return;
    var off = 16, pl = document.querySelector('.ctl-lip');
    if (pl) { var r = pl.getBoundingClientRect(); if (r.height && r.top < window.innerHeight - 2 && getComputedStyle(pl).visibility !== 'hidden') off = Math.max(16, window.innerHeight - r.top + 10); }
    alexFp.style.setProperty('--ctlp-b', off + 'px');
  }
  window.addEventListener('resize', alexPlace);
  setInterval(alexPlace, 500);
  function openAlex(st, step) {
    var WS = /^(preview|sample|cedric)$/.test(SLUG) || !SLUG ? 'cedric-moore' : SLUG;
    var fab = document.getElementById('ctwFab');
    if (alexFp) alexFp.remove();
    alexFp = document.createElement('div'); alexFp.className = 'ctw-fp'; alexFp.id = 'ctlpSp';
    alexFp.setAttribute('role', 'dialog'); alexFp.setAttribute('aria-label', 'Alex, the ClaimTract assistant');
    alexFp.innerHTML = '<div class="ctw-fh"><span>Alex, the ClaimTract assistant</span><span class="ctlpSp-tl">' +
      '<a href="' + ALEX_TEL + '" aria-label="Call Ezekiel" title="Call Ezekiel" data-t="call">' + SVG_TEL + '</a>' +
      '<a href="' + ALEX_MEET + '" target="_blank" rel="noopener" aria-label="Book a Google Meet with Ezekiel" title="Book a Google Meet with Ezekiel" data-t="meet">' + SVG_VID + '</a>' +
      '<a href="' + esc(ALEX_MAIL) + '" aria-label="Email Ezekiel" title="Email Ezekiel" data-t="mail">' + SVG_MAIL + '</a></span>' +
      '<button type="button" aria-label="Close">&times;</button></div><iframe title="Chat with Alex, the ClaimTract assistant" allow="clipboard-write"></iframe>';
    alexIf = alexFp.querySelector('iframe');
    alexIf.src = '/' + WS + '/card/?float=1&guide=sales&step=' + (step || 'lip') + '&starter=' + encodeURIComponent(JSON.stringify(st));
    document.body.appendChild(alexFp); if (fab) fab.hidden = true; alexPlace();
    alexFp.querySelector('.ctw-fh button').addEventListener('click', function () { alexFp.hidden = true; if (fab) fab.hidden = false; });
    alexFp.querySelector('.ctlpSp-tl').addEventListener('click', function (e) { var a = e.target.closest('a'); if (!a) return; try { if (window.__ctT) window.__ctT('alex_' + a.getAttribute('data-t'), { q: st.q }); } catch (x) {} });
    try { if (window.__ctT) window.__ctT('lip_yes_alex', { q: st.q }); } catch (e) {}
  }
  /* Dec 11: the page's Message buttons and drawer questions (ct-home.js ctMessage) open the right assistant:
     Alex on sample pages (the reader is an adjuster), Esther on real pages. st.alex is Alex's opening line; st.msg is the reader's typed text. */
  window.__ctAsk = function (st) {
    if (AUD === 'adjuster') { st.audience = 'adjuster'; if (st.alex) st.q = st.alex; openAlex(st, 'check'); }
    else sendStarter(st);
  };
  window.addEventListener('message', function (e) {
    var d = e.data; if (!d || !d.ct || d.ev !== 'guide' || !alexIf || e.source !== alexIf.contentWindow) return;
    if (d.act === 'go:build' || d.act === 'go:pricing') { var h = buildHref(); try { (window.top || window).location.href = h; } catch (x) { location.href = h; } }
  });

  function lips() {
    if (document.querySelector('.ctlp') || typeof IntersectionObserver !== 'function') return;
    var all = collectLips(), PATHK = location.pathname.replace(/\/+$/, '') || '/';
    var bar = document.createElement('div'); bar.className = 'ctlp'; bar.setAttribute('role', 'dialog'); bar.setAttribute('aria-label', 'A question about what you are reading'); bar.setAttribute('aria-hidden', 'true');
    /* Ezekiel Dec 11: one checkbox beside the question. Checking it is the yes; scrolling on without checking is the no. */
    bar.innerHTML = '<button type="button" class="ctlp-row" role="checkbox" aria-checked="false" aria-labelledby="ctlpQ"><span class="ctlp-box" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="ctlp-q" id="ctlpQ"></span></button>';
    document.body.appendChild(bar);
    var cur = null, lastShown = 0, lastScroll = 0, scrolled = 0, lastY = window.scrollY || 0, active = [];
    /* Ezekiel Dec 11: the lip hides while the reader scrolls and rises only when they stop (about 1.2 seconds) on a lip-worthy section */
    window.addEventListener('scroll', function () { var y = window.scrollY || 0; scrolled += Math.abs(y - lastY); lastY = y; lastScroll = Date.now(); if (cur && !busy && bar.classList.contains('on')) hide(true); }, { passive: true });
    function answered(L) { return lipStore().indexOf(L.key) > -1; }
    function covered() {
      if (document.querySelector('.cts-p')) return true;
      var sp = document.getElementById('ctlpSp'); if (sp && !sp.hidden) return true;
      var fp = document.getElementById('ctwFp'); if (fp && !fp.hidden && fp.getClientRects().length) return true;
      var de = document.documentElement; if (de.classList.contains('cth-lock') || de.classList.contains('cts-lock')) return true;
      if (document.querySelector('.cth-ov,.cth-wp,.cth-mod,.ctl-take,.ctl-back.on,.ctl-sheet.on')) return true;
      var vh = window.innerHeight, cs = document.querySelectorAll('.ctq'); for (var i = 0; i < cs.length; i++) { var r = cs[i].getBoundingClientRect(); if (r.height && r.top < vh - 40 && r.bottom > 40) return true; }
      return false;
    }
    /* sit above the sample page's "3 free posts" lip when it is out */
    function place() {
      var off = 0, pl = document.querySelector('.ctl-lip'); if (pl) { var r = pl.getBoundingClientRect(); if (r.height && r.top < window.innerHeight - 2 && getComputedStyle(pl).visibility !== 'hidden') off = Math.max(0, window.innerHeight - r.top); }
      var desk = window.matchMedia('(min-width:641px)').matches;
      bar.style.bottom = off ? (off + (desk ? 10 : 6)) + 'px' : '';
      if (!desk) bar.style.borderRadius = off ? '16px' : '';
      if (!desk) bar.style.setProperty('--ctlp-sa', off ? '0px' : 'env(safe-area-inset-bottom,0px)');
      if (!desk) { bar.style.left = off ? '6px' : ''; bar.style.right = off ? '6px' : ''; }
    }
    function show(L, again) {
      cur = L; if (!again) { lastShown = Date.now(); passed(L); } /* shown = passed, unless they check it (then the card never shows) */
      bar.classList.remove('done'); bar.querySelector('.ctlp-row').setAttribute('aria-checked', 'false');
      bar.querySelector('.ctlp-q').textContent = L.q; place();
      bar.setAttribute('aria-hidden', 'false'); bar.classList.add('on'); document.documentElement.classList.add('ctlp-up');
    }
    function hide(keep) {
      bar.classList.remove('on'); bar.setAttribute('aria-hidden', 'true'); document.documentElement.classList.remove('ctlp-up');
      if (!keep) cur = null;
    }
    function ev(name, extra) { try { if (!SAMPLE) { var b = { name: name, page: SLUG, path: location.pathname }; for (var k in extra) b[k] = extra[k]; fetch('/api/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b), keepalive: true }).catch(function () {}); } } catch (e) {} }
    /* ---------- passed lips and the "Before you go" card ---------- */
    function ss(k, v) { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(k) || 'null'); sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
    var KP = 'ct_lipsPassed_' + SLUG + PATHK, KY = 'ct_lipYes_' + SLUG, KC = 'ct_lipCard_' + SLUG + PATHK;
    function passed(L) { var P = ss(KP) || []; if (L && !P.some(function (x) { return x.q === L.q; })) { P.push({ q: L.q, said: L.said || '', section: L.section || '', rung: L.rung == null ? 9 : L.rung }); ss(KP, P.slice(-12)); } return P; }
    var card = null;
    function cardOn() { if (!card || !card.isConnected) return false; var r = card.getBoundingClientRect(); return r.height && r.top < window.innerHeight && r.bottom > 0; }
    function lastBody() { var V = bodies().filter(function (b) { return b.getClientRects().length && b.getBoundingClientRect().height > 0; }); return V[V.length - 1] || null; }
    function endInView() {
      var b = lastBody(); if (!b) return null; var bl = lipBlocks(b), e = bl[bl.length - 1] || b, r = e.getBoundingClientRect(), vh = window.innerHeight;
      return (r.top < vh * 0.9 && r.bottom > 0) || (b.getBoundingClientRect().bottom < vh && b.getBoundingClientRect().bottom > 0) ? b : null;
    }
    function showCard(b) {
      if (card || ss(KC) || ss(KY)) return;
      ss(KC, 1);
      var A = asst(), adj = AUD === 'adjuster', P = passed().slice();
      if (adj) P.sort(function (x, y) { return (x.rung == null ? 9 : x.rung) - (y.rung == null ? 9 : y.rung); });
      var items = P.map(function (x) { return { q: x.q, said: x.said, section: x.section }; }).concat([{ q: CLOSE_Q[AUD], said: adj ? '' : CLOSE_SAID, section: 'Before you go', cl: 1 }]);
      var ph = String(H.getAttribute('data-phone') || '').replace(/\D/g, ''); if (ph.length === 10) ph = '1' + ph;
      var who = FIRST === 'your adjuster' ? '' : ' ' + FIRST;
      var ft = adj ? '<a class="ctlpc-go g" href="' + esc(buildHref()) + '" target="_top" data-build>Build my system</a>'
        : (ph ? '<a class="ctlpc-go" href="tel:+' + ph + '">Call' + esc(who) + '</a><a class="ctlpc-go g" href="sms:+' + ph + '">Text' + esc(who) + '</a>' : '');
      card = document.createElement('section'); card.className = 'ctlpc'; card.setAttribute('aria-label', 'Before you go');
      card.innerHTML = '<h3 class="ctlpc-t">Before you go</h3><p class="ctlpc-s">' + (adj ? 'Check any that are true for you.' : 'Check any that are true for your home. ' + esc(A.name) + ' will ask what happened.') + '</p>' +
        items.map(function (x, i) { return '<button type="button" class="ctlp-row' + (x.cl ? ' cl' : '') + '" role="checkbox" aria-checked="false" data-i="' + i + '"><span class="ctlp-box" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="ctlp-q">' + esc(x.q) + '</span></button>'; }).join('') +
        (ft ? '<div class="ctlpc-ft">' + ft + '</div>' : '') + '<button type="button" class="ctlpc-no" data-past>No thanks, keep reading</button>';
      card.addEventListener('click', function (e) {
        if (e.target.closest('[data-past]')) { var c = card; c.style.transition = 'opacity .25s'; c.style.opacity = '0'; setTimeout(function () { c.remove(); }, 260); ev('lip_card_past', { audience: AUD }); return; }
        if (e.target.closest('[data-build]')) { ev('lip_card_build', { audience: AUD }); return; }
        var r = e.target.closest('.ctlp-row'); if (!r || r.classList.contains('done')) return;
        var x = items[+r.getAttribute('data-i')]; r.classList.add('done'); r.setAttribute('aria-checked', 'true');
        ss(KY, 1); setTimeout(function () { go({ q: x.q, said: x.said, section: x.section, card: 1 }); }, 320);
      });
      b.appendChild(card);
      ev('lip_card_shown', { audience: AUD, n: items.length });
    }
    var busy = 0;
    function answer(yes) {
      if (!cur || busy) return; var L = cur; lipStore(L.key);
      if (!yes) { hide(); passed(L); ev('lip_no', { q: L.q, audience: AUD }); return; }
      ss(KY, 1);
      /* let them see the check land, then hand off */
      busy = 1; bar.classList.add('done'); bar.querySelector('.ctlp-row').setAttribute('aria-checked', 'true');
      setTimeout(function () { busy = 0; hide(); go(L); }, 320);
    }
    function go(L) {
      if (AUD === 'adjuster') { openAlex(mkStarter('lip', {}, L.q, { src: L.card ? 'lip_card' : 'lip', audience: 'adjuster', a: 'yes', section: L.section, label: 'lip', alex: alexLine(L.q) })); return; }
      var st = mkStarter('lip', {}, L.q, { src: L.card ? 'lip_card' : 'lip', audience: 'homeowner', a: 'yes', said: L.said, section: L.section, label: 'lip', drill: LIP_DRILL.slice() });
      sendStarter(st);
    }
    bar.addEventListener('click', function (e) { if (e.target.closest('.ctlp-row')) answer(true); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cur && bar.classList.contains('on')) answer(false); });
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        var L = all.filter(function (x) { return x.el === en.target; })[0]; if (!L) return;
        var i = active.indexOf(L); if (en.isIntersecting) { if (i < 0) active.push(L); } else if (i > -1) active.splice(i, 1);
      });
    }, { rootMargin: '100% 0px -45% 0px', threshold: 0 });
    all.forEach(function (L) { io.observe(L.el); });
    /* the section the reader is in: the lowest anchor whose top has passed ~55% of the screen, within about a screen above */
    function inSection() { var vh = window.innerHeight; return active.filter(function (L) { if (answered(L) || !L.el.getClientRects().length) return false; var t = L.el.getBoundingClientRect().top; return t < vh * 0.55 && t > -vh * 0.9; }).sort(function (a, b) { return b.el.getBoundingClientRect().top - a.el.getBoundingClientRect().top; })[0] || null; }
    function tick() {
      var now = Date.now(), up = bar.classList.contains('on');
      if (covered()) { if (up) hide(true); return; }
      if (up) { place(); return; }
      if (now - lastScroll < LIP_STILL || scrolled < 120) return; /* still scrolling, or hasn't started reading */
      if (cardOn()) return; /* the card is on screen: no lip on top of it */
      var here = inSection(), eb = card ? null : endInView();
      /* the same lip comes back when they stop again in its section (until they reach the end of the article) */
      if (cur && here === cur && !eb) { show(cur, true); return; }
      /* they read on past it without checking: that was a no, so it is not asked again */
      if (cur) { lipStore(cur.key); passed(cur); ev('lip_no', { q: cur.q, audience: AUD, how: 'scrolled' }); if (here === cur) here = null; }
      cur = null;
      /* a new lip first (it waits out the 20-second spacing), else at the end of the article the "Before you go" card */
      if (here && now - lastShown >= LIP_GAP) { show(here); return; }
      if (eb) showCard(eb);
    }
    setInterval(tick, 200);
    window.__ctLips = { all: all, show: function (i) { show(all[i || 0]); }, store: lipStore };
  }

  function boot(TP) {
    if (document.querySelector('.cts-tab')) return;
    var kind = pageKind(TP), ADJT = AUD === 'adjuster', set = ADJT ? ADJ_SETS[kind] || ADJ_SETS.hidden : SETS[kind];
    var st = document.createElement('style'); st.textContent = CSS + QCSS + LCSS; (document.head || document.documentElement).appendChild(st);
    try { inline(kind); } catch (e) {}
    try { lips(); } catch (e) {}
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
      if (document.querySelector('.ctlp.on')) return true; /* a lip is up: one ask at a time */
      var fp = document.getElementById('ctwFp'); if (fp && !fp.hidden && fp.getClientRects().length) return true;
      if (document.documentElement.classList.contains('cth-lock')) return true;
      if (document.querySelector('.cth-ov,.cth-wp,.cth-mod,.ctl-take,.ctl-back.on,.ctl-sheet.on')) return true;
      /* phones: step aside while an in-article check card passes the tab, so the tab never sits on the card's buttons */
      /* Ezekiel Dec 9: the tab steps aside whenever an in-article check card is on screen, so the check never shows twice at once */
      if (true) { var vh = window.innerHeight, cs = document.querySelectorAll('.ctq,.ctlpc'); for (var i = 0; i < cs.length; i++) { var r = cs[i].getBoundingClientRect(); if (r.height && r.top < vh - 40 && r.bottom > 40) return true; } }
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
        setTimeout(handoff, 0); return;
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
      var starter = mkStarter(kind, a, ADJT ? adjOpener(ans) : opener(kind, ans), { src: 'tab' });
      close();
      if (ADJT) { starter.audience = 'adjuster'; openAlex(starter, 'check'); } else sendStarter(starter);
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
