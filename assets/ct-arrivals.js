/* ClaimTract sample arrival engine (Dec 21, founder). While the wrench "Sample data" switch is on, a new sample homeowner arrives about every
   40 to 60 seconds, from Marketing codes, Website, Share 1, Share 2 or Share 3. Nothing is saved or sent; it lives in the page and resets on reload.
   They show up in Messages (list, badge, My People), the Live tab, the Home "on your site right now" card, the arrival toast and the
   Marketing codes counts. Off switch stops it at once; On resumes it. The timer holds while the tab is hidden or a sheet or the tour is up. */
(function () {
  'use strict';
  if (window.ctArr) return;
  var TOP = window.top === window, CAP = 4, BASE = null;
  var FIRST = ['Marisol', 'Greg', 'Tanya', 'Wes', 'Priya', 'Carla', 'Devon', 'Lena', 'Marcus', 'Joyce', 'Hector', 'Nina', 'Bryce', 'Alma', 'Terrell', 'Heidi', 'Omar', 'Rosa', 'Kyle', 'Brenda', 'Ivan', 'Tessa', 'Raul', 'Gwen', 'Dale', 'Mia', 'Curtis', 'Yolanda', 'Sam', 'Noreen', 'Andre', 'Paula', 'Victor', 'Lacey', 'Ben', 'Shira', 'Walt', 'Jasmine', 'Eddie', 'Colleen'];
  var LAST = ['Alvarez', 'Bennett', 'Carter', 'Delgado', 'Ellis', 'Foster', 'Gibson', 'Hamilton', 'Ingram', 'Jensen', 'Keller', 'Lopez', 'Monroe', 'Nguyen', 'Ortega', 'Patel', 'Quinn', 'Ramirez', 'Sutton', 'Turner', 'Underwood', 'Vasquez', 'Whitaker', 'Young', 'Zimmerman', 'Baldwin', 'Cruz', 'Dawson', 'Fisher', 'Garrett', 'Hudson', 'Jordan'];
  var CITY = [['Orlando', '32801', '407'], ['Winter Park', '32789', '407'], ['Kissimmee', '34741', '407'], ['Sanford', '32771', '407'], ['Lake Mary', '32746', '407'], ['Oviedo', '32765', '407'], ['Apopka', '32703', '407'], ['Clermont', '34711', '352'], ['Jacksonville', '32205', '904'], ['Orange Park', '32073', '904'], ['Ponte Vedra', '32082', '904'], ['St. Augustine', '32084', '904'], ['Tampa', '33602', '813'], ['Brandon', '33511', '813'], ['Largo', '33770', '727'], ['Naples', '34102', '239'], ['Fort Myers', '33901', '239'], ['Cape Coral', '33904', '239'], ['Pensacola', '32501', '850'], ['Gainesville', '32601', '352'], ['Ocala', '34470', '352'], ['Daytona Beach', '32114', '386'], ['Melbourne', '32901', '321'], ['Boca Raton', '33432', '561'], ['Hollywood', '33020', '954'], ['Aventura', '33180', '305'], ['Plantation', '33317', '954'], ['Sarasota', '34236', '941']];
  var STREET = ['Oak St', 'Magnolia Ave', 'Palm Dr', 'Lakeview Rd', 'Cypress Ln', 'Bayshore Blvd', 'Pine Ridge Ct', 'Sunset Dr', 'Heron Way', 'Maple Ave', 'Orchard Rd', 'Seabreeze Ln'];
  var PH = '/assets/claimphotos/';
  var TOPIC = [
    ['roof leak', 'The wind took some shingles last night and now there is a water spot on the bedroom ceiling.', 'ceiling.jpg'],
    ['kitchen water', 'My dishwasher hose let go and the kitchen floor is soaked all the way down the hall.', 'kitchen-floor.jpg'],
    ['burst pipe', 'A pipe burst under the bathroom sink and water ran into the closet.', 'sink-cabinet.jpg'],
    ['A/C leak', 'The air handler in the hall closet leaked and the ceiling below it is stained.', 'ceiling2.jpg'],
    ['hail on the roof', 'Hail hit our roof Tuesday. A roofer says there are dents all over it.', 'roof4.jpg'],
    ['wind damage', 'A tree limb came down on the roof and now there is a gap near the chimney.', 'roof1.jpg'],
    ['laundry leak', 'The washer hose let go and the floor in the laundry room feels soft.', 'wet-floor.jpg'],
    ['ceiling stain', 'A brown stain showed up on the living room ceiling and it keeps getting bigger.', 'ceiling3.jpg'],
    ['water heater', 'The water heater leaked into the garage overnight and soaked the boxes.', 'wet-floor.jpg']];
  var COLORS = ['#B7791F', '#2F7D6D', '#7A4FA0', '#2D6CA8', '#A8445B', '#5B7A2E', '#9A5B2A', '#4E5D9C', '#0F766E', '#8A5A00'];
  function batches() { var n = (window.ctTkNames && window.ctTkNames()) || ['Batch A', 'Batch B', 'Batch C', 'Batch D']; return n.concat(['Business card']); }
  var SRCKEY = ['mc', 'wb', 's1', 's2', 's3'];
  var LABEL = { mc: 'Marketing codes', wb: 'Website', s1: 'Share 1', s2: 'Share 2', s3: 'Share 3' };
  var SC = [[['Thanks for getting back to me. I am home all day tomorrow.'], ['Anytime after 3 works for me.'], ['Great, see you then.']],
    [['Hi, thanks for reaching out so fast.'], ['Saturday morning is best for me.'], ['Perfect, I will leave the gate open.']],
    [['Hey, I appreciate the quick answer.'], ['I can meet you any afternoon this week.'], ['Sounds good, thank you.']]];

  var st = { n: 0, mc: 0, wb: 0, s1: 0, s2: 0, s3: 0, batch: {}, hist: [], bag: [], bi: 0, left: 25, idx: {}, pool: [], last: { s1: null, s2: null } };
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function on() { try { return !window.ctSmpOn || !!window.ctSmpOn(); } catch (e) { return true; } }
  function isReal() { try { return !!(window.__ctMsg && window.__ctMsg.sample && !window.__ctMsg.sample()); } catch (e) { return false; } }

  /* the next source: a shuffled bag of all five, so every source shows up regularly */
  function nextSrc() {
    if (!st.bag.length) { /* the three shares come first, in shuffled order, so S1, S2 and S3 all show within the first few arrivals; then the other two */
      var sh = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
      st.bag = sh(['mc', 'wb']).concat(sh(['s1', 's2', 's3'])); }
    return st.bag.pop();
  }
  var EARLIER = { s1: ['Rita Vance'], s2: ['Angela Brooks'], s3: ['Robert Hayes'] };
  function sharer(k) {
    var lv = k === 's1' ? null : k === 's2' ? 's1' : 's2';
    if (!lv) return st.last.s1sharer || null;
    return st.last[lv] || null;
  }
  function build() {
    var src = nextSrc(), f = rnd(FIRST), l = rnd(LAST), c = rnd(CITY), tp = rnd(TOPIC), n = ++st.n, ph = Math.random() < .55, name = f + ' ' + l;
    var num = ri(100, 9800), addr = num + ' ' + rnd(STREET) + ', ' + c[0] + ', FL ' + c[1];
    var phone = '(' + c[2] + ') 555-01' + ri(10, 99);
    var note, greet, batch = '';
    if (src === 'mc') { var BL = batches(); batch = BL[st.bi++ % BL.length]; note = (batch === 'Business card' ? 'Business card piece' : 'Door ticket, ' + batch + (/^Batch [A-D]$/.test(batch) ? '' : ' batch')) + ' scanned in ' + c[0] + '. ' + f + ' opened your card.'; greet = 'I\'m sorry you\'re dealing with this. I\'m Cedric\'s assistant. Who am I talking to?'; }
    else if (src === 'wb') { note = 'Started on your website. ' + f + ' tapped Talk to us on your page.'; greet = 'Hi, I\'m Cedric\'s assistant. Who am I talking to?'; }
    else {
      var by = (sharer(src) || (src === 's1' ? 'Rita Vance' : src === 's2' ? 'Angela Brooks' : 'Robert Hayes')), byf = by.split(' ')[0];
      if (src === 's1') { st.last.s1sharer = null; }
      note = 'Started from a ' + (src === 's1' ? 'share' : src === 's2' ? 'share of a share' : 'share of a share of a share') + '. ' + by + ' sent ' + f + ' your card.';
      greet = 'Hi, ' + byf + ' said you might reach out. I\'m Cedric\'s assistant. Who am I talking to?';
    }
    var photo = PH + tp[2];
    var msgs = [['n', note], ['a', greet], ['h', name + '.'], ['a', 'Thanks, ' + f + '. Tell me what happened.'], ['h', tp[1]]];
    if (ph) { msgs.push(['a', 'Could you take a photo of it from where you\'re standing?']); msgs.push(['h', '[photo]', photo]); }
    var last = ph ? 'Sent a photo.' : tp[1];
    var id = 'A' + n;
    var th = { id: id, nw: 1, arr: 1, phone: phone, src: src, name: name, city: c[0], addr: addr, at: 'Now', kind: 'lead', unread: 1, live: 1, last: last, msgs: msgs, sc: rnd(SC) };
    /* the live pool row (Live tab and Home card): the same person with the same words */
    var pm = [['h', tp[1]], ['a', 'I\'m sorry, ' + f + '. You\'re in the right place. When did you first notice it?'], ['h', 'Last night. I wanted to ask whether insurance covers it.']];
    if (ph) pm.push(['p', 'Sent a photo', [photo]]);
    var po = { tid: id, tag: src === 'mc' ? (batch === 'Business card' ? 'Business card' : 'Marketing codes \u00b7 ' + batch) : LABEL[src], n: f, c: c[0], t: tp[0], s: ph ? 'Sent a photo' : 'Asked if it\u2019s covered', k: rnd(COLORS), m: pm };
    return { th: th, po: po, src: src, batch: batch, name: name };
  }

  /* ---------- delivery into this window's own lists (top window and any workspace window frame) ---------- */
  function deliver(p, quiet) {
    var w = window, M = w.__ctMsg; w.__ctTypId = p.th.id;
    if (M && M.addSample) M.addSample(JSON.parse(JSON.stringify(p.th)), CAP);
    try {
      var POOL = w.__lcPool, S = w.__lcS;
      if (POOL && S) {
        var arr = st.pool, i;
        if (arr.length >= CAP) { i = arr.shift(); POOL[i] = JSON.parse(JSON.stringify(p.po)); try { if (w.ctLiveTab && w.ctLiveTab.forget) w.ctLiveTab.forget(i); } catch (e) {} }
        else { i = POOL.length; POOL.push(JSON.parse(JSON.stringify(p.po))); }
        arr.push(i);
        S.rows = S.rows.filter(function (r) { return r.i !== i; }); S.rows.forEach(function (r) { r.ty = 0; r.a += 1; });
        S.rows.unshift({ i: i, a: 0, ty: 1 }); S.rows = S.rows.slice(0, 3);
        if (w.ctLcRows) [].forEach.call(w.document.querySelectorAll('[data-lcf]'), function (f) { f.innerHTML = w.ctLcRows(); });
        var NN = w.ctLcN ? w.ctLcN() : S.rows.length; [].forEach.call(w.document.querySelectorAll('[data-lcn]'), function (e) { e.textContent = NN; });
      }
    } catch (e) {}
    try { if (M && M.refresh) M.refresh(); } catch (e) {}
  }
  function frames() { var o = []; try { [].forEach.call(document.querySelectorAll('iframe'), function (f) { try { if (f.contentWindow && f.contentWindow.ctArr && f.contentWindow.ctArr.deliver) o.push(f.contentWindow); } catch (e) {} }); } catch (e) {} return o; }

  /* ---------- the Home stats and the Marketing codes page ---------- */
  function countUp(el, to) {
    if (!el) return; var from = parseInt(el.textContent, 10); if (isNaN(from) || from === to) { el.textContent = to; return; }
    if (el.__cu) cancelAnimationFrame(el.__cu); var t0 = null, D = 900, rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (rm) { el.textContent = to; return; }
    el.classList.add('ctcu'); (function f(ts) { if (t0 === null) t0 = ts; var k = Math.min(1, (ts - t0) / D); el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) el.__cu = requestAnimationFrame(f); else { el.__cu = 0; setTimeout(function () { el.classList.remove('ctcu'); }, 600); } })(0.01);
  }
  function paintCounts() {
    if (window.ctProjVals) return;
    try {
      var ar = window.ctArr; if (!ar) return;
      var v = document.querySelector('button[data-ss="views"] b'), sc = document.querySelector('button[data-ss="scans"] b');
      if (v) countUp(v, 100 + (ar.total() % 9) - 4); if (sc) countUp(sc, 140 + ar.count('mc'));
      [['dm', 'mc'], ['wl', 'wb'], ['s0', 's0'], ['s1', 's1'], ['s2', 's2'], ['s3', 's3']].forEach(function (x) { var el = document.querySelector('[data-arrt="' + x[0] + '"]'); if (el) countUp(el, B7[x[1]] + ar.count(x[1])); });
      var mx = Math.max(cnt('mc'), cnt('wb'), cnt('s1'), cnt('s2'), cnt('s3'), 1);
      SRCKEY.forEach(function (k) { var b = document.querySelector('[data-arrk="' + k + '"]'), e = document.querySelector('[data-arrw="' + k + '"]'); if (b) countUp(b, cnt(k)); if (e) e.style.width = Math.round(cnt(k) / mx * 100) + '%'; });
    } catch (e) {}
  }
  (function () { var c = document.createElement('style'); c.textContent = '.ctcu{color:#F5A524!important;transition:color .6s}[data-arrk].ctcu{color:#F5A524}'; document.head.appendChild(c); })();
  function bump(p) {
    setTimeout(paintCounts, 60);
    st[p.src]++; if (p.batch) st.batch[p.batch] = (st.batch[p.batch] || 0) + 1;
    if (p.src === 's1') st.last.s1 = p.name;
    if (p.src === 's2') st.last.s2 = p.name;
    if (p.src === 'mc' || p.src === 'wb') { st.last.s1sharer = p.name; }
  }
  var B7 = { mc: 140, wb: 210, s0: 20, s1: 70, s2: 30, s3: 10 };
  function cnt(k) { return (B7[k] || 0) + (st[k] || 0); }
  /* the Home card's count: the three already on the site, plus everyone who has arrived since */
  window.ctLcN = function () { try { if (window.__ctMsg && window.__ctMsg.homeCount && window.__ctMsg.sample && window.__ctMsg.sample()) return window.__ctMsg.homeCount(); } catch (e) {}  var T = 0; try { T = (window.top.ctArr || window.ctArr).total(); } catch (e) { T = window.ctArr ? window.ctArr.total() : 0; } return 27 + Math.min(30, T); };
  window.ctArr = {
    deliver: function (p) { deliver(p, true); bump(p); },
    move: function (id, to) { try { return window.__ctMsg && window.__ctMsg.moveStage(id, to); } catch (e) { return false; } },
    count: function (k) { return k === 's0' ? Math.round((st.s1 || 0) / 3) : (st[k] || 0); },
    total: function () { return st.mc + st.wb + st.s1 + st.s2 + st.s3; },
    state: st,
    card: function () {
      var mx = Math.max(cnt('mc'), cnt('wb'), cnt('s1'), cnt('s2'), cnt('s3'), 1);
      var rows = SRCKEY.map(function (k) { return '<div class="dtb"><span>' + LABEL[k] + '</span><i><em data-arrw="' + k + '" style="width:' + Math.round(cnt(k) / mx * 100) + '%"></em></i><b data-arrk="' + k + '">' + cnt(k) + '</b></div>'; }).join('');
      var bt = Object.keys(st.batch).map(function (b) { return b + ' ' + st.batch[b]; }).join(' · ');
      return '<p class="lb">Last 30 days</p><div class="card" data-mcx="30" role="button" tabindex="0" aria-label="Last 30 days. Tap to see what this shows" style="padding:12px;cursor:pointer">' + rows + (bt ? '<small class="dtm">New today by piece: ' + bt + '</small>' : '') + '<small class="dtm">Every Share 1 shows who passed it on, so you see who earned the conversation.</small></div>';
    }
  };

  /* ---------- the clock ---------- */
  function paused() { return false; } /* Dec 21: arrivals never wait for a window, thread, sheet, tour or hidden tab; Sample data On means one every 40 to 60 seconds */

  function arrive() {
    var p = build(); bump(p);
    st.hist.push(p);
    deliver(p, false);
    frames().forEach(function (w) { try { w.ctArr.deliver(p); } catch (e) {} });
    try {
      var a = p.th.name + ' \u00b7 ' + p.th.city, txt = 'Esther: ' + p.th.last.replace(/^Sent a photo\.$/, 'Sent a photo.');
      if (p.th.id.slice(1) % 3 !== 1) return; var T = window; if (T.__ctNotify) T.__ctNotify(a, p.th.last, p.th.id); else if (T.__ct && T.__ct.toast) T.__ct.toast(a, p.th.last);
    } catch (e) {}
  }
  function tick() {
    if (!on() || isReal()) return;
    if (!(window.__ctMsg && window.__ctMsg.addSample)) return;
    if (paused()) return;
    if (--st.left > 0) return;
    arrive(); st.left = ri(35, 55);
  }
  /* people move between lists every 20 to 30 seconds: Live now -> Prospects -> Clients (assets/ct-messages.js pickMove / moveStage) */
  var mvLeft = ri(6, 9);
  function moveTick() {
    if (!on() || isReal()) return; if (!(window.__ctMsg && window.__ctMsg.pickMove)) return;
    if (--mvLeft > 0) return; mvLeft = ri(8, 12);
    var m = window.__ctMsg.pickMove(); if (!m) { mvLeft = 4; return; }
    window.ctArr.move(m.id, m.to); frames().forEach(function (w) { try { w.ctArr.move(m.id, m.to); } catch (e) {} });
  }
  /* Dec 22 (Ezekiel): "5 people on your site, 19 people, 2 people": the crowd on a big site swings up and down. A wandering target (2 to 28);
     above it, visitors leave; below it, more arrive. The headline, the Live now tab and the Home list are all the same count. */
  var crowdT = 2, crowdLeft = ri(12, 20), crowdX = 0, CROWD = [1, 2, 2, 3]; /* Dec 22 (Ezekiel): calm counts, busy motion: one to three people live at once */
  function crowdTick() {
    if (!on() || isReal()) return; var M = window.__ctMsg; if (!(M && M.pickLeave && M.homeCount && M.addSample)) return;
    if (--crowdLeft <= 0) { var nt = crowdT; while (nt === crowdT) nt = CROWD[Math.floor(Math.random() * CROWD.length)]; crowdT = nt; crowdLeft = ri(12, 22); }
    var n = M.homeCount(), k;
    if (n > crowdT) { for (k = 0; k < 2 && n > crowdT && n > 1; k++, n--) { var id = M.pickLeave(); if (!id) break; window.ctArr.move(id, 'gone'); frames().forEach(function (w) { try { w.ctArr.move(id, 'gone'); } catch (e) {} }); } }
    else if (n < crowdT && Date.now() - crowdX > 1500) { crowdX = Date.now(); arrive(); }
  }
  if (TOP) { st.left = ri(5, 8); setInterval(tick, 1000); setInterval(moveTick, 1000); setInterval(crowdTick, 1200); }
  else {
    /* a workspace window opened later: replay what has already arrived, quietly */
    var tries = 0, rep = setInterval(function () {
      try {
        var T = window.top.ctArr; if (!T) { if (++tries > 40) clearInterval(rep); return; }
        if (!(window.__ctMsg && window.__ctMsg.addSample)) { if (++tries > 40) clearInterval(rep); return; }
        clearInterval(rep);
        T.state.hist.slice(-CAP).forEach(function (p) { deliver(p, true); bump(p); });
      } catch (e) { clearInterval(rep); }
    }, 500);
  }
})();
