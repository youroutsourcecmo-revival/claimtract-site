/* ClaimTract: every article on the account, one list (Ezeke Dec 13).
   The back office search finds them by title and topic; "articles" lists them all, newest first; "approve" lists Ready for approval,
   then Approved. On a desktop or laptop each one opens full screen in its own browser tab:
     Published  -> its real public address
     Ready for approval / Approved -> its preview at /backoffice/<account>/review/?a=<id> (never indexed), with Edit, Approve and Send back.
   A page sent back goes to Sophia with the reason; her rewrite comes back as Ready for approval and the back office shows a notification.
   Sample data kept in this browser (localStorage ct_arts_v2). Real mode will read the adjuster's own article queue. */
(function () {
  'use strict';
  var K = 'ct_arts_v2', REWRITE_MS = 15000;
  var READY = 'Ready for approval';
  /* starter articles: real public pages */
  var S = [['public-adjuster-vs-insurance-adjuster', 'Public Adjuster vs. Insurance Adjuster: Who Works for You on Your Claim?', 'Pillar', 'adjuster role'],
    ['adjuster-only-roof', 'What To Do When the Adjuster Only Looked at Part of the Damage', 'Answer', 'roof inspection'],
    ['cash-the-check', 'Should I Cash My Insurance Check If It Is Too Low?', 'Answer', 'check money payment'],
    ['claim-deadlines-florida', 'How Long Do I Have to File or Reopen a Claim in Florida?', 'Answer', 'deadline time'],
    ['claim-taking-too-long', 'My Insurance Claim Is Taking Forever. What Can I Do?', 'Answer', 'slow delay'],
    ['first-check-smaller', 'Why Is My First Insurance Check Smaller Than My Estimate?', 'Answer', 'check money payment'],
    ['public-adjuster-cost-florida', 'How Much Does a Public Adjuster Cost in Florida?', 'Answer', 'cost fee'],
    ['recoverable-depreciation', 'What Is Recoverable Depreciation and How Do I Get It Back?', 'Answer', 'depreciation money'],
    ['repairs-before-adjuster', 'Should I Make Repairs Before the Insurance Adjuster Comes?', 'Answer', 'repairs mitigation'],
    ['reservation-of-rights-letter', 'What Does a Reservation of Rights Letter Mean?', 'Answer', 'letter'],
    ['roofer-handle-claim', 'Can My Roofer or Contractor Handle My Insurance Claim?', 'Answer', 'roofer contractor'],
    ['wear-and-tear-denial', 'My Claim Was Denied for Wear and Tear. Now What?', 'Answer', 'denied denial'],
    ['will-insurer-drop-me', 'Will My Insurance Company Drop Me If I Hire a Public Adjuster?', 'Answer', 'policy cancel']];
  /* what Sophia drafted from claims: [id, title, type, topic words, state, date, from claim] */
  var X = [
    ['wind-shingles', 'Wind Lifted Shingles on My Roof. Is That Covered?', 'Answer', 'wind roof', 'r', '2026-12-13', 'Roof wind damage, Neptune Beach'],
    ['wind-fence', 'Wind Blew My Fence Down. Does Homeowners Insurance Pay for It?', 'Answer', 'wind fence', 'r', '2026-12-13', 'Roof wind damage, Neptune Beach'],
    ['cs-neptune-wind', 'Roof wind damage, Neptune Beach', 'Case study', 'wind roof', 'r', '2026-12-13', 'Roof wind damage, Neptune Beach'],
    ['cs-mandarin-ceiling', 'Ceiling water leak, Mandarin', 'Case study', 'water ceiling leak', 'r', '2026-12-12', 'Ceiling water leak, Mandarin'],
    ['water-ceiling-stain', 'There Is a Water Stain Spreading on My Ceiling. What Do I Do?', 'Answer', 'water ceiling leak', 'r', '2026-12-12', 'Ceiling water leak, Mandarin'],
    ['water-upstairs-bath', 'Water Came Through the Ceiling From the Upstairs Bathroom', 'Answer', 'water ceiling leak bathroom', 'r', '2026-12-12', 'Ceiling water leak, Mandarin'],
    ['water-heater-garage', 'My Water Heater Leaked Into the Garage. What Now?', 'Answer', 'water heater leak', 'r', '2026-12-11', 'Water heater leak, Jacksonville Beach'],
    ['cs-jaxbeach-heater', 'Water heater leak, Jacksonville Beach', 'Case study', 'water heater leak', 'r', '2026-12-11', 'Water heater leak, Jacksonville Beach'],
    ['water-heater-replace', 'I Replaced My Leaking Water Heater. Can I Still File a Claim?', 'Answer', 'water heater leak repairs', 'r', '2026-12-11', 'Water heater leak, Jacksonville Beach'],
    ['wind-porch-roof', 'Wind Tore Up My Porch Roof. Where Do I Start?', 'Answer', 'wind roof porch', 'r', '2026-12-10', 'Porch roof wind damage, Fernandina Beach'],
    ['ac-line-ceiling', 'My A/C Drain Line Leaked Into the Ceiling. Is It Covered?', 'Answer', 'water ac leak ceiling', 'r', '2026-12-10', 'A/C leak, Orange Park'],
    ['cs-orangepark-ac', 'A/C leak, Orange Park', 'Case study', 'water ac leak', 'r', '2026-12-10', 'A/C leak, Orange Park'],
    ['wind-tarp', 'Should I Tarp My Roof After a Windstorm Before the Adjuster Comes?', 'Answer', 'wind roof tarp', 'a', '2026-12-09', 'Roof wind damage, Neptune Beach'],
    ['wind-old-damage', 'The Insurer Says My Roof Damage Is Old. It Was the Wind.', 'Answer', 'wind roof denied denial', 'a', '2026-12-09', 'Roof wind damage, Neptune Beach'],
    ['wind-photos-curb', 'How Do I Photograph Wind Damage Without Climbing on the Roof?', 'Answer', 'wind roof photos', 'a', '2026-12-08', 'Porch roof wind damage, Fernandina Beach'],
    ['cs-fernandina-porch', 'Porch roof wind damage, Fernandina Beach', 'Case study', 'wind roof porch', 'a', '2026-12-08', 'Porch roof wind damage, Fernandina Beach'],
    ['wind-rain-window', 'Wind Drove Rain Through My Window. Is That Covered?', 'Answer', 'wind water window', 'a', '2026-12-07', 'Window leak, Atlantic Beach'],
    ['cs-atlantic-window', 'Window leak, Atlantic Beach', 'Case study', 'wind water window', 'a', '2026-12-07', 'Window leak, Atlantic Beach'],
    ['hurricane-deductible', 'Hurricane Deductible or Regular Deductible: Which One Applies?', 'Answer', 'hurricane wind deductible', 'a', '2026-12-06', 'Hurricane roof damage, St. Augustine'],
    ['cs-staug-hurricane', 'Hurricane roof damage, St. Augustine', 'Case study', 'hurricane wind roof', 'a', '2026-12-06', 'Hurricane roof damage, St. Augustine'],
    ['tree-fell-house', 'A Tree Fell on My House in a Storm. Who Pays?', 'Answer', 'wind tree storm', 'a', '2026-12-05', 'Fallen tree, San Marco'],
    ['cs-sanmarco-tree', 'Fallen tree, San Marco', 'Case study', 'wind tree storm', 'a', '2026-12-05', 'Fallen tree, San Marco'],
    ['hail-or-wind', 'Hail or Wind: Why the Cause on My Claim Matters', 'Answer', 'wind hail roof', 'a', '2026-12-04', 'Shingle loss, Ponte Vedra'],
    ['cs-pontevedra-shingles', 'Shingle loss, Ponte Vedra', 'Case study', 'wind roof shingles', 'a', '2026-12-04', 'Shingle loss, Ponte Vedra'],
    ['toilet-overflow', 'My Toilet Overflowed Upstairs. What Should I Do First?', 'Answer', 'water toilet overflow', 'a', '2026-12-03', 'Toilet overflow, Arlington'],
    ['cs-arlington-toilet', 'Toilet overflow, Arlington', 'Case study', 'water toilet overflow', 'a', '2026-12-03', 'Toilet overflow, Arlington'],
    ['sink-pipe-photos', 'A Pipe Burst Under My Kitchen Sink. What Should I Photograph?', 'Answer', 'water pipe sink photos', 'a', '2026-12-02', 'Kitchen pipe leak, Riverside'],
    ['cs-riverside-pipe', 'Kitchen pipe leak, Riverside', 'Case study', 'water pipe sink', 'a', '2026-12-02', 'Kitchen pipe leak, Riverside'],
    ['plumber-receipt', 'Do I Need the Plumber\'s Receipt to File a Claim?', 'Answer', 'water receipt plumber', 'a', '2026-12-01', 'Kitchen pipe leak, Riverside'],
    ['disposal-leak', 'My Garbage Disposal Leaked Under the Sink. Is It Covered?', 'Answer', 'water disposal sink leak', 'a', '2026-12-01', 'Disposal leak, Southside'],
    ['second-inspection', 'Can I Ask for a Second Inspection on My Claim?', 'Answer', 'inspection adjuster', 'a', '2026-11-30', 'Shingle loss, Ponte Vedra'],
    ['engineer-report', 'My Insurer Sent an Engineer. What Does That Mean for My Claim?', 'Answer', 'engineer inspection roof', 'a', '2026-11-30', 'Hurricane roof damage, St. Augustine'],
    ['wind-soffit', 'Wind Ripped Off My Soffit and Fascia. What Now?', 'Answer', 'wind roof soffit', 'a', '2026-11-29', 'Roof wind damage, Neptune Beach'],
    ['wind-screen-enclosure', 'Wind Damaged My Pool Screen Enclosure. Is That Covered?', 'Answer', 'wind pool screen', 'a', '2026-11-29', 'Pool enclosure, Fleming Island']];
  var TOP = {
    wind: ['Wind damage is easy to miss from the ground. A few lifted shingles, a bent gutter or a loose piece of trim can let rain in for months before anyone notices a stain inside.',
      'Start with what you can see today. Stand at the curb and take a photo of the whole house, then one of each side. A photo from the street can be zoomed in later, and nobody has to climb onto the roof to take it.',
      'Write down the date of the storm and what you noticed first. Your policy decides what is covered, and the order things happened in matters. If you are not sure where you stand, I can look at it with you.'],
    hurricane: ['After a hurricane, many claims are handled differently from an ordinary windstorm, starting with which deductible applies.',
      'Take photos of the outside of the house from the street before any cleanup, then photos of anything inside that got wet. Keep the date of the storm handy.',
      'Your policy spells out how a hurricane claim works. If the numbers you get back do not match what you see on your house, I can walk through them with you.'],
    water: ['Water moves fast and hides well. What starts as a small spot on the ceiling or a puddle under a sink can spread into walls, floors and cabinets before you see it.',
      'Stop the water first if you can, then take photos of every spot you can still see: stains, swollen baseboards, soft drywall, anything that looks different from yesterday. Keep the part that failed if you replaced it.',
      'Most policies cover water damage that is sudden and accidental. The details of what happened, and when, matter more than people expect. If you want a second set of eyes, I am here.'],
    roof: ['A roof claim often comes down to what the inspector looked at and what they wrote down.',
      'Take your own photos from the ground and of any spots inside where water came through. Keep every letter and email from the insurance company in one place.',
      'If the report leaves out damage you can see, you can ask questions. I can help you sort out what is missing.'],
    other: ['Insurance claims come with their own words and their own pace. Knowing what to ask, and when, takes a lot of the stress out of it.',
      'Keep every letter, email and photo in one place, and write down who you spoke to and when.',
      'If something about your claim does not add up, I can look at it with you.']
  };
  function topicOf(w) { w = ' ' + w + ' '; return / hurricane /.test(w) ? 'hurricane' : / wind | hail | tree /.test(w) ? 'wind' : / water | toilet | pipe | heater | ac | disposal /.test(w) ? 'water' : / roof | engineer | inspection /.test(w) ? 'roof' : 'other'; }
  function base() {
    var L = [];
    X.forEach(function (x) { L.push({ id: x[0], t: x[1], type: x[2], kw: x[3], st: x[4] === 'r' ? 'ready' : 'approved', d: x[5], from: x[6] }); });
    /* the claim pages Sophia rewrote from the Mandarin ceiling leak (shown in Pages from this claim) */
    S.forEach(function (s, i) { L.push({ id: 'cl-' + s[0], t: s[1], type: s[2], kw: s[3], st: 'ready', d: '2026-12-12', from: 'Ceiling water leak, Mandarin', page: s[0], claim: 1 }); });
    S.forEach(function (s, i) { L.push({ id: 's-' + s[0], t: s[1], type: s[2], kw: s[3], st: 'live', d: '2026-11-' + (10 + i), page: s[0] }); });
    /* the approved queue goes out one article a day, starting tomorrow */
    var q = L.filter(function (a) { return a.st === 'approved'; }).sort(function (a, b) { return a.d < b.d ? -1 : 1; }), day = new Date(2026, 11, 14);
    q.forEach(function (a) { a.out = day.toISOString().slice(0, 10); day = new Date(day.getTime() + 864e5); });
    return L;
  }
  function load() { var s = {}; try { s = JSON.parse(localStorage.getItem(K) || '{}') || {}; } catch (e) {} return s; }
  function save(s) { try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) {} }
  function all() {
    var s = load(), L = base();
    L.forEach(function (a) { var o = s[a.id]; if (o) for (var k in o) a[k] = o[k]; });
    return L.sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });
  }
  function get(id) { return all().filter(function (a) { return a.id === id; })[0] || null; }
  function set(id, p) { var s = load(); s[id] = s[id] || {}; for (var k in p) s[id][k] = p[k]; save(s); fire(); }
  function nextOut() {
    var L = all().filter(function (a) { return a.st === 'approved' && a.out; }).map(function (a) { return a.out; }).sort();
    var d = L.length ? new Date(L[L.length - 1] + 'T12:00:00') : new Date(2026, 11, 13, 12);
    return new Date(d.getTime() + 864e5).toISOString().slice(0, 10);
  }
  function fmtD(d) { if (!d) return ''; var x = new Date(d + 'T12:00:00'); return x.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); }
  function label(a) { return a.st === 'ready' ? READY : a.st === 'back' ? 'Sent back · Sophia is rewriting' : a.st === 'approved' ? 'Approved · goes out ' + fmtD(a.out) : 'Published'; }
  function prof() { try { return JSON.parse(localStorage.getItem('ct_bo_prof') || 'null') || {}; } catch (e) { return {}; } }
  function pub(a) { var q = prof().q || ''; var p = a.page && a.page.indexOf('public-adjuster-vs') !== 0 ? a.page + '/' : ''; return '/cedric-moore/' + p + (q ? '?' + q : ''); }
  function acct() { var m = (top.location.pathname.match(/^\/backoffice\/([^\/]+)/) || [])[1]; return m || 'sampleadjuster'; }
  function url(a) { if (typeof a === 'string') a = get(a); if (!a) return ''; return a.st === 'live' ? pub(a) : '/backoffice/' + acct() + '/review/?a=' + encodeURIComponent(a.id); }
  function desk() { try { return (top.innerWidth || innerWidth) >= 900 && !(matchMedia('(pointer:coarse)').matches && !matchMedia('(pointer:fine)').matches); } catch (e) { return true; } }
  function open(id) { var u = url(id); if (!u) return; try { if (window.__boProf) localStorage.setItem('ct_bo_prof', JSON.stringify(window.__boProf)); } catch (e) {} if (desk()) window.open(u, '_blank', 'noopener'); else top.location.href = u; }
  function body(a) { return TOP[topicOf(a.kw || '')]; }
  /* search: "articles" lists everything; "approve" (and ready, pending, waiting) lists Ready for approval then Approved; otherwise title and topic words */
  function words(t) { return String(t || '').toLowerCase().split(/[^a-z0-9\/']+/).filter(Boolean); }
  function find(t) {
    t = String(t || '').trim().toLowerCase(); if (!t) return null;
    var L = all();
    if (t.length >= 3 && ('articles'.indexOf(t) === 0 || 'article'.indexOf(t) === 0 || t === 'all articles' || t === 'my articles')) return { mode: 'all', groups: [['All articles · ' + L.length, L]] };
    var ap = t.length >= 4 && ['approve', 'approved', 'approval', 'ready for approval', 'pending', 'waiting', 'needs approval'].some(function (w) { return w.indexOf(t) === 0 || t.indexOf(w) === 0; });
    if (!ap && t.length >= 3 && ['ready', 'pending', 'waiting'].some(function (w) { return w.indexOf(t) === 0; })) ap = true;
    if (ap) return { mode: 'approve', groups: [[READY, L.filter(function (a) { return a.st === 'ready' || a.st === 'back'; })], ['Approved', L.filter(function (a) { return a.st === 'approved'; })]] };
    if (t.length < 3) return null;
    var W = words(t);
    var hit = L.filter(function (a) { var hw = words(a.t + ' ' + a.kw + ' ' + a.type + ' ' + (a.from || '')); return W.every(function (x) { return hw.some(function (y) { return y.indexOf(x) === 0; }); }); });
    return hit.length ? { mode: 'match', groups: [['Articles · ' + hit.length, hit]] } : null;
  }
  /* changes: other tabs see them through the storage event; the back office shows Sophia's rewrite as a notification */
  var subs = [];
  function fire() { subs.forEach(function (f) { try { f(); } catch (e) {} }); }
  addEventListener('storage', function (e) { if (e.key === K) fire(); });
  function tick() {
    var s = load(), now = Date.now(), ch = false;
    for (var id in s) { var o = s[id]; if (o.st === 'back' && o.bt && now - o.bt > REWRITE_MS) { o.st = 'ready'; o.v = (o.v || 1) + 1; o.rw = o.why || ''; o.rwt = now; delete o.bt; ch = true; } }
    if (ch) { save(s); fire(); }
  }
  setInterval(tick, 2000);
  window.ctArts = { all: all, get: get, set: set, find: find, url: url, open: open, label: label, fmtD: fmtD, body: body, nextOut: nextOut, pub: pub, prof: prof, desk: desk, READY: READY, onChange: function (f) { subs.push(f); }, tick: tick };

  /* back office only (top window): a notification when Sophia's rewrite comes back */
  if (window.top === window && /^\/backoffice\/[^\/]+\/?$/.test(location.pathname)) {
    var seen = {};
    all().forEach(function (a) { seen[a.id] = a.st + (a.v || 1); });
    window.ctArts.onChange(function () {
      all().forEach(function (a) {
        var k = a.st + (a.v || 1), was = seen[a.id]; seen[a.id] = k;
        if (was && was !== k && a.st === 'ready' && (a.v || 1) > 1) {
          var fn = function () { open(a.id); };
          if (window.__ctNotifyFn) window.__ctNotifyFn('Sophia rewrote "' + a.t + '"', READY + '. Tap to open it.', fn, 'b');
          else try { window.__ct.toast('Sophia rewrote "' + a.t + '"', READY); } catch (e) {}
        }
      });
    });
  }
})();
