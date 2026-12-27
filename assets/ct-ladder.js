/* ClaimTract ladder (Dec 27): the week view's headline is HANDS RAISED (a person who scanned and asked to talk), counted as a countdown to the adjuster's own goal.
   "How to get here" opens a sheet that works backwards through the adjuster's OWN measured rates: hands raised wanted -> scans -> cards.
   Only those two rates (conversationsPerScan, scansPerCard) are needed for the card total. Booked and signed are an extension below: they never block the total.
   Rates come from window.ctFunnel.rates() (assets/ct-funnel.js, read only). A rate is "measured" when enough is true; otherwise the adjuster may type one ("your number"),
   and the measured rate replaces it on its own when it arrives. No projection is ever made from a rung that has neither.
   The cards for the goal go into the existing Plan through window.ctLadderPlan (assets/ct-proj.js). Nothing here makes a second plan.
   FORMULAS (each number's toast shows them in plain words): scans = hands / conversationsPerScan, cards = scans / scansPerCard, each rounded UP; rates are rounded to 3 decimals first,
   so a calculator reproduces every number. booked = hands x bookedPerConversation, signed = booked x signedPerBooked, each rounded to the nearest whole person.
   Stored (localStorage): ct_hands_goal (the goal, default 10), ct_ladder_lag (weeks, default 3, an assumption the adjuster sets), ct_ladder_rates (typed: { key: N } meaning 1 in N).
   Realistic: more than 3 x the highest week of cards actually logged (ct_wkhist, ct_wkplan), or more than 600 when nothing is logged. */
(function () {
  'use strict';
  if (window.ctLadder) return;
  var GK = 'ct_hands_goal', LK = 'ct_ladder_lag', RK = 'ct_ladder_rates', NOCAP = 600;
  var KEYS = ['scansPerCard', 'conversationsPerScan', 'bookedPerConversation', 'signedPerBooked'];
  var NOUN = { scansPerCard: ['scans', 'cards'], conversationsPerScan: ['hands raised', 'scans'], bookedPerConversation: ['booked', 'hands raised'], signedPerBooked: ['signed', 'booked'] };
  var PHRASE = { scansPerCard: 'cards gets scanned', conversationsPerScan: 'scans raises a hand', bookedPerConversation: 'hands raised books', signedPerBooked: 'booked signs' };
  var ONE = { scansPerCard: 'Nearly every card gets scanned', conversationsPerScan: 'Nearly every scan raises a hand', bookedPerConversation: 'Nearly every hand raised books', signedPerBooked: 'Nearly every booked one signs' };
  var SOON = { scansPerCard: 'about 10 cards logged', conversationsPerScan: 'about 10 scans of your own', bookedPerConversation: 'about 10 hands raised', signedPerBooked: 'about 10 booked' };
  var IC = {
    back: 'M5 12h14 M5 12l6 6 M5 12l6 -6', x: 'M6 6l12 12 M18 6l-12 12',
    cards: 'M6 4h12v16h-12z M9 8h6 M9 12h6', scans: 'M4 8v-3a1 1 0 0 1 1 -1h3 M16 4h3a1 1 0 0 1 1 1v3 M20 16v3a1 1 0 0 1 -1 1h-3 M8 20h-3a1 1 0 0 1 -1 -1v-3 M4 12h16',
    hands: 'M4 5h16v11h-11l-5 4z', booked: 'M5 6h14v14h-14z M5 10h14 M9 3v4 M15 3v4', signed: 'M5 12l5 5l10 -10'
  };
  function ic(n) { return '<svg class="ldr-i" viewBox="0 0 24 24" aria-hidden="true"><path d="' + IC[n] + '"/></svg>'; }
  function F() { return window.ctFunnel || null; }
  function jget(n, d) { try { var v = JSON.parse(localStorage.getItem(n) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function nf(n) { return Math.round(n).toLocaleString('en-US'); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toast(v, t, x) { try { if (window.ctProjToast) window.ctProjToast(t, x, [['How it works', 'pz:how:batch']], null, v); } catch (e) {} }
  function repaint() { try { if (window.ctProjSet) window.ctProjSet({}); } catch (e) {} }

  /* ---- settings ---- */
  /* Dec 27: one place for the weekly goal. The old Esther question "how many referrals this week" is gone; if a week plan was committed with its own number and no goal was
     set here yet, that number becomes the goal once (flag ct_goal_mig), so nothing the adjuster set is lost. */
  (function () { try {
    if (localStorage.getItem('ct_goal_mig')) return; localStorage.setItem('ct_goal_mig', '1');
    if (localStorage.getItem(GK) != null) return;
    var p = JSON.parse(localStorage.getItem('ct_wkplan') || 'null'), g = p && +p.g;
    if (g >= 1 && g <= 60) localStorage.setItem(GK, String(Math.round(g)));
  } catch (e) {} })();
  function goal() { var g = +localStorage.getItem(GK); return g >= 1 && g <= 60 ? Math.round(g) : 10; }
  function sync() { try { if (window.ctProjSet && window.__ctProjSt && window.__ctProjSt.tg !== Math.min(30, goal())) window.ctProjSet({ tg: Math.min(30, goal()) }); } catch (e) {} }
  function setGoal(g) {
    g = Math.max(1, Math.min(60, Math.round(+g) || 10));
    try { localStorage.setItem(GK, String(g)); } catch (e) {}
    try { if (window.ctProjSet) window.ctProjSet({ tg: Math.min(30, g) }); } catch (e) {}
    drawAll(); capCheck();
  }
  /* Dec 27: one plain warning, once a week, if the goal would book more appointments than the week can service (window.ctCap in ct-proj.js: days x hours, less ticket hours, over hours an appointment takes). Never nags; suggests a smaller goal. */
  var CK = 'ct_cap_warned';
  function capOf(g) { var o = calc(g); if (o.booked == null || !window.ctCap) return null; var r = window.ctCap(o.cards || 0, o.booked); r.g = g; return r; }
  function fitGoal(g) { var f = g - 1, r; while (f > 1 && (r = capOf(f)) && r.over) f--; return Math.max(1, f); }
  function weekKey() { var n = new Date(), d = new Date(n.getFullYear(), n.getMonth(), n.getDate() - n.getDay()); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function capCheck() {
    var g = goal(), r = capOf(g); if (!r || !r.over) return;
    var wk = weekKey(); try { if (localStorage.getItem(CK) === wk) return; localStorage.setItem(CK, wk); } catch (e) {}
    var f = fitGoal(g);
    try { if (window.ctProjToast) window.ctProjToast('This week is full', 'A goal of ' + g + ' would book about ' + r.nw + ' new appointment' + (r.nw === 1 ? '' : 's') + '. With the ' + r.have + ' already booked, that is ' + r.need + ', and this week has room for about ' + r.room + '. Room is ' + r.days + ' days of ' + r.dayh + ' hours, less about ' + r.th + ' hours of tickets, at ' + r.apph + ' hours for each appointment with the drive. A goal of ' + f + ' fits better.', [['Use ' + f, 'pz:smallgoal'], ['Keep ' + g, 'pz:noop']]); } catch (e) {}
  }
  function smaller() { var f = fitGoal(goal()); setGoal(f); }
  function lag() { var g = +localStorage.getItem(LK); return g >= 1 && g <= 8 ? Math.round(g) : 3; }
  function setLag(g) { g = Math.max(1, Math.min(8, g)); try { localStorage.setItem(LK, String(g)); } catch (e) {} drawAll(); }
  function typed() { var o = jget(RK, {}); return o && typeof o === 'object' ? o : {}; }
  function setTyped(k, n) { var o = typed(); n = Math.round(+n); if (n >= 1 && n <= 1000) o[k] = n; else delete o[k]; try { localStorage.setItem(RK, JSON.stringify(o)); } catch (e) {} drawAll(); }

  /* ---- rates: measured first, else typed, else none ---- */
  function r3(x) { return Math.max(0.001, Math.round(x * 1000) / 1000); }
  function rate(k) {
    var m = null, t = typed()[k];
    try { m = F() && F().rates ? F().rates()[k] : null; } catch (e) {}
    if (m && m.enough && m.rate > 0) return { k: k, src: 'measured', rate: r3(m.rate), raw: m.rate, num: m.num, den: m.den };
    if (t >= 1) return { k: k, src: 'yours', rate: r3(1 / t), raw: 1 / t, n: t, num: m ? m.num : 0, den: m ? m.den : 0 };
    return { k: k, src: null, rate: null, num: m ? m.num : 0, den: m ? m.den : 0 };
  }
  function oneIn(r) { return Math.max(1, Math.round(1 / r.rate)); }
  function up(x) { return Math.ceil(x - 1e-9); }
  function calc(g) {
    var cps = rate('conversationsPerScan'), spc = rate('scansPerCard'), bpc = rate('bookedPerConversation'), spb = rate('signedPerBooked');
    var o = { goal: g, cps: cps, spc: spc, bpc: bpc, spb: spb, scans: null, cards: null, booked: null, signed: null };
    if (cps.rate) o.scans = up(g / cps.rate);
    if (o.scans != null && spc.rate) o.cards = up(o.scans / spc.rate);
    if (bpc.rate) { o.booked = Math.round(g * bpc.rate); if (spb.rate) o.signed = Math.round(o.booked * spb.rate); }
    return o;
  }
  function wkSum(pl) { var t = 0, d; if (pl && pl.log) for (d in pl.log) t += +pl.log[d] || 0; return t; }
  function bestWeek() { var H = jget('ct_wkhist', {}), p = jget('ct_wkplan', null), m = wkSum(p), k; for (k in H) m = Math.max(m, wkSum(H[k])); return m; }
  function limit() { var b = bestWeek(); return { best: b, max: b > 0 ? 3 * b : NOCAP }; }
  function sample() { try { var c = F().counts('all'); return !!(c && c.src && c.src.cardsOut === 'sample'); } catch (e) { return false; } }

  /* ---- headline for the week view ---- */
  /* dated: every conversation behind the count has a date, so "this week" is true. When not (a real account whose conversations carry no start date yet), say running total. */
  function weekInfo() {
    try { var w = F().counts('week'), d = !(w.dated && w.dated.conversations === false); return { n: d ? Math.max(0, w.conversations | 0) : Math.max(0, F().counts('all').conversations | 0), dated: d }; } catch (e) { return { n: 0, dated: true }; }
  }
  function weekHands() { return weekInfo().n; }
  function headline() {
    var g = goal(), W = weekInfo(), n = W.n;
    if (!W.dated) return { n: String(n), l: 'hands raised', s: 'running total, not dated by week yet', pct: null };
    return { n: n + ' of ' + g, l: 'hands raised', s: n >= g ? 'this week, goal reached' : 'this week, so far', pct: Math.max(0, Math.min(100, Math.round(n / g * 100))) };
  }
  function headToast() {
    var g = goal(), W = weekInfo(), n = W.n;
    if (!W.dated) { toast('ladder-hands', 'Hands raised', n + ' hands raised in all so far. A hand raised is a homeowner who scanned your card and asked to talk. Your conversations do not carry the day they started yet, so this is a running total and not this week\'s count. Your goal of ' + g + ' a week still sets the plan.'); return; }
    toast('ladder-hands', 'Hands raised', n + ' of ' + g + ' hands raised this week. A hand raised is a homeowner who scanned your card and asked to talk. ' + n + ' is how many started a conversation since Sunday, counted by the day each one began on your Front Desk. ' + g + ' is the goal you set with plus and minus. About ' + Math.max(0, g - n) + ' to go.');
  }

  /* ---- the face: goal stepper and one quiet link ---- */
  function face() {
    var g = goal();
    return '<div class="ldr-st"><button type="button" data-ld="g-" aria-label="One fewer hand raised wanted">&minus;</button><div class="ldr-gt"><b>' + g + '</b> hands raised wanted this week</div><button type="button" data-ld="g+" aria-label="One more hand raised wanted">+</button></div>' +
      '<button type="button" class="ldr-lk" data-ld="open">How to get here</button>';
  }

  /* ---- the sheet ---- */
  var sheet = null, fwd = false, undone = '';
  function rtext(r) {
    if (r.src === 'measured') return r.num + ' ' + NOUN[r.k][0] + ' out of ' + r.den + ' ' + NOUN[r.k][1] + ' = ' + (Math.round(r.raw * 1000) / 1000) + ', used as ' + r.rate;
    return '1 in ' + r.n + ' is ' + r.rate;
  }
  var QUES = { scansPerCard: ['How many cards does it take to get one scan?', 'cards, 1 gets scanned.'], conversationsPerScan: ['How many scans does it take to raise one hand?', 'scans, 1 raises a hand.'],
    bookedPerConversation: ['How many hands raised does it take to get one booked appointment?', 'hands raised, 1 books.'], signedPerBooked: ['How many booked appointments does it take to get one signed client?', 'booked, 1 signs.'] };
  var EST = { bookedPerConversation: ' It is an estimate of what usually follows, not a promise.', signedPerBooked: ' It is an estimate of what usually follows, not a promise.' };
  function rateLine(r) {
    var tag = r.src === 'measured' ? '<i class="ldr-tg m">measured</i>' : r.src === 'yours' ? '<i class="ldr-tg y">your number</i>' : '<i class="ldr-tg">Building baseline</i>';
    var h = '<div class="ldr-r2">', q = QUES[r.k];
    if (r.src) h += '<button type="button" class="ldr-rt" data-ld="r:' + r.k + '">' + (oneIn(r) === 1 ? ONE[r.k] : 'About 1 in ' + oneIn(r) + ' ' + PHRASE[r.k]) + ' ' + tag + '</button>';
    else h += '<button type="button" class="ldr-rt" data-ld="r:' + r.k + '">' + tag + '</button>';
    if (r.src === 'measured') h += '<div class="ldr-hl">Measured from your own work, so there is nothing to type.' + (EST[r.k] ? ' It is what usually followed so far, not a promise.' : '') + '</div>';
    else h += '<div class="ldr-q"><div class="ldr-qq">' + q[0] + '</div><label class="ldr-ty"><span>Out of every</span><input type="number" inputmode="numeric" min="1" max="1000" data-ld-in="' + r.k + '" value="' + (r.n || '') + '" placeholder="?" aria-label="' + q[0] + '"><span>' + q[1] + '</span></label><div class="ldr-hl">' + (r.src === 'yours' ? 'Your number. ' : '') + 'Until your own work is measured, your best estimate is fine.' + (EST[r.k] || '') + '</div></div>';
    return h + '</div>';
  }
  function rung(icn, name, key, num, r) {
    return '<div class="ldr-rg"><div class="ldr-r1">' + ic(icn) + '<span class="ldr-nm">' + name + '</span>' +
      (num == null ? '<span class="ldr-na">Building baseline</span>' : '<button type="button" class="ldr-num" data-ld="f:' + key + '" aria-label="' + name + ', how it is worked out">about ' + nf(num) + '</button>') + '</div>' + (r ? rateLine(r) : '') + '</div>';
  }
  function perDay(c) { try { return window.ctLadderPlan ? window.ctLadderPlan.info(c) : null; } catch (e) { return null; } }
  function body() {
    var g = goal(), o = calc(g), L = limit(), h = '', miss = [];
    h += '<div class="ldr-in">To get <b>' + g + '</b> hands raised this week, work back from it.' + (sample() ? ' <span class="ldr-sm">Sample numbers.</span>' : '') + '</div>';
    h += '<div class="ldr-st big"><button type="button" data-ld="g-" aria-label="One fewer hand raised wanted">&minus;</button><button type="button" class="ldr-gn" data-ld="f:goal" aria-label="Hands raised wanted"><b>' + g + '</b> hands raised wanted</button><button type="button" data-ld="g+" aria-label="One more hand raised wanted">+</button></div>';
    h += rung('cards', 'Cards', 'cards', o.cards, o.spc);
    h += rung('scans', 'Scans', 'scans', o.scans, o.cps);
    h += '<div class="ldr-rg goal"><div class="ldr-r1">' + ic('hands') + '<span class="ldr-nm">Hands raised</span><button type="button" class="ldr-num" data-ld="f:goal" aria-label="Hands raised wanted, how it is worked out">' + g + '</button></div></div>';
    if (o.cards == null) {
      if (!o.cps.rate) miss.push(SOON.conversationsPerScan); if (!o.spc.rate) miss.push(SOON.scansPerCard);
      h += '<div class="ldr-nt">I need ' + miss.join(' and ') + ' before I can work backwards. You can type your own numbers in the boxes.</div>';
    }
    h += '<div class="ldr-ex">After the hands are raised</div>';
    h += rung('booked', 'Booked', 'booked', o.booked, o.bpc);
    h += rung('signed', 'Signed', 'signed', o.booked != null && o.spb.rate ? o.signed : null, o.spb);
    if (o.booked != null && o.signed != null) h += '<div class="ldr-nt">About ' + o.booked + ' of these usually book, and about ' + (o.signed < 1 ? 'none' : o.signed) + ' usually sign over the next few weeks. An estimate of what usually follows, not a promise.</div>';
    h += '<div class="ldr-lg"><span>Cards you put out this week sign over about</span><div class="ldr-st sm"><button type="button" data-ld="l-" aria-label="One week fewer">&minus;</button><button type="button" class="ldr-gn" data-ld="f:lag"><b>' + lag() + '</b> weeks</button><button type="button" data-ld="l+" aria-label="One week more">+</button></div><span class="ldr-sm">An assumption you can change, not a measured number.</span></div>';
    if (o.cards != null) {
      if (o.cards > L.max) {
        h += '<div class="ldr-nt">' + (L.best > 0 ? 'That is more cards than about 3 of your best weeks (your best so far is about ' + nf(L.best) + ').' : 'That is more than about ' + NOCAP + ' cards in one week.') + ' A smaller goal may fit.</div>' +
          '<div class="ldr-bt"><button type="button" data-ld="small">Try a smaller goal</button><button type="button" data-ld="fwd">See what this week\'s cards give</button></div>';
        if (fwd) h += fwdHtml(o);
      } else {
        var pd = perDay(o.cards);
        h += '<button type="button" class="ldr-pl" data-ld="use">Use this plan' + (pd ? ': about ' + nf(pd.pd) + ' cards a day' : '') + '</button>';
        if (undone) h += '<div class="ldr-nt">' + esc(undone) + '</div>';
        if (window.ctLadderPlan && window.ctLadderPlan.canUndo()) h += '<button type="button" class="ldr-ub" data-ld="undo">Undo</button>';
      }
    }
    return h + '<button type="button" class="ldr-bk" data-ld="close">Back</button>';
  }
  function fwdCalc() {
    var o = calc(goal()), c = 0; try { c = F().counts('week').cardsOut | 0; } catch (e) {}
    if (!o.spc.rate || !o.cps.rate) return { c: c, ok: false };
    var sc = Math.round(c * o.spc.rate), hd = Math.round(sc * o.cps.rate);
    return { c: c, ok: true, sc: sc, hd: hd, o: o };
  }
  function fwdHtml() {
    var f = fwdCalc();
    if (!f.ok) return '<div class="ldr-nt">I need both rates first, measured or typed.</div>';
    return '<div class="ldr-nt">You put out about ' + nf(f.c) + ' cards this week. At your rates that is about ' + nf(f.sc) + ' scans and about <button type="button" class="ldr-num" data-ld="f:fwd" aria-label="Hands raised this week\'s cards give, how it is worked out">' + nf(f.hd) + '</button> hands raised.</div>';
  }
  function draw() {
    if (!sheet) return;
    var bd = sheet.querySelector('.ldr-bd'), top = bd ? bd.scrollTop : 0, ae = document.activeElement, key = ae && ae.getAttribute && ae.getAttribute('data-ld-in');
    if (key) return; /* never redraw under a finger that is typing */
    bd.innerHTML = body(); bd.scrollTop = top;
  }
  function drawAll() { draw(); var m = document.querySelectorAll('[data-ladder][data-li]'), i; for (i = 0; i < m.length; i++) m[i].innerHTML = face(); repaint(); }
  function open() {
    if (sheet) return; fwd = false; undone = '';
    var host = document.querySelector('.app') || document.body;
    sheet = document.createElement('div'); sheet.className = 'ldr-sh'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'How to get here');
    sheet.innerHTML = '<div class="ldr-hd"><button type="button" class="ldr-ib" data-ld="close" aria-label="Back">' + ic('back') + '</button><b>How to get here</b><button type="button" class="ldr-ib" data-ld="close" aria-label="Close">' + ic('x') + '</button></div><div class="ldr-bd"></div>';
    host.appendChild(sheet); sheet.querySelector('.ldr-bd').innerHTML = body();
    sheet.addEventListener('change', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-ld-in'); if (k) { e.target.blur(); setTyped(k, e.target.value); } });
  }
  function close() { if (sheet) { sheet.remove(); sheet = null; } }

  /* ---- formula toasts ---- */
  function formula(k) {
    var g = goal(), o = calc(g);
    if (k === 'goal') return ['Hands raised wanted', g + ' hands raised. It is your goal for the week. Plus and minus change it, and everything on this sheet works back from it.'];
    if (k === 'scans') return ['Scans', 'About ' + nf(o.scans) + ' scans. ' + g + ' hands raised wanted, divided by ' + o.cps.rate + ' hands raised for each scan, is ' + (Math.round(g / o.cps.rate * 10) / 10) + ', rounded up to ' + nf(o.scans) + '. The ' + o.cps.rate + ' is ' + rtext(o.cps) + '.'];
    if (k === 'cards') return ['Cards for this goal', 'About ' + nf(o.cards) + ' cards. ' + nf(o.scans) + ' scans, divided by ' + o.spc.rate + ' scans for each card, is ' + (Math.round(o.scans / o.spc.rate * 10) / 10) + ', rounded up to ' + nf(o.cards) + '. The ' + o.spc.rate + ' is ' + rtext(o.spc) + '.'];
    if (k === 'booked') return ['Booked', 'About ' + o.booked + ' book. ' + g + ' hands raised times ' + o.bpc.rate + ' booked for each, is ' + (Math.round(g * o.bpc.rate * 10) / 10) + ', rounded to ' + o.booked + '. The ' + o.bpc.rate + ' is ' + rtext(o.bpc) + '.'];
    if (k === 'signed') return ['Signed', 'About ' + (o.signed < 1 ? 'none' : o.signed) + ' sign. ' + o.booked + ' booked times ' + o.spb.rate + ' signed for each, is ' + (Math.round(o.booked * o.spb.rate * 10) / 10) + ', rounded to ' + o.signed + '. The ' + o.spb.rate + ' is ' + rtext(o.spb) + '. They sign over about ' + lag() + ' weeks, not all this week.'];
    if (k === 'lag') return ['Weeks to sign', 'About ' + lag() + ' weeks. Cards you put out this week may sign over the weeks after, not all this week. This number is an assumption you set, and it is not measured. Plus and minus change it.'];
    if (k === 'fwd') { var f = fwdCalc(); return ['What this week\'s cards give', nf(f.c) + ' cards logged times ' + f.o.spc.rate + ' scans for each card is ' + (Math.round(f.c * f.o.spc.rate * 10) / 10) + ', rounded to ' + nf(f.sc) + ' scans. ' + nf(f.sc) + ' scans times ' + f.o.cps.rate + ' hands raised for each scan is ' + (Math.round(f.sc * f.o.cps.rate * 10) / 10) + ', rounded to about ' + nf(f.hd) + '.']; }
    return null;
  }
  function rateToast(k) {
    var r = rate(k);
    if (r.src === 'measured') toast('ladder-rate-measured', 'Your rate, measured', 'It comes from your own work: ' + r.num + ' ' + NOUN[k][0] + ' out of ' + r.den + ' ' + NOUN[k][1] + ', which is ' + (Math.round(r.raw * 1000) / 1000) + ', used as ' + r.rate + '. As you do more it follows your real numbers.');
    else if (r.src === 'yours') toast('ladder-rate-typed', 'Your number', 'You typed 1 in ' + r.n + ', which is ' + r.rate + '. When your own work has enough behind it (' + SOON[k] + '), the measured rate replaces it on its own.');
    else toast('ladder-rate-building', 'Building baseline', 'Not enough of your own work yet. I need ' + SOON[k] + '. You have ' + r.den + ' so far. Type a number you know and I will use it as your number until your own is measured.');
  }

  /* ---- clicks ---- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-ld]'); if (!b) return;
    var a = b.getAttribute('data-ld');
    if (a === 'g-' || a === 'g+') { e.stopPropagation(); setGoal(goal() + (a === 'g+' ? 1 : -1)); return; }
    if (a === 'l-' || a === 'l+') { setLag(lag() + (a === 'l+' ? 1 : -1)); return; }
    if (a === 'open') { open(); return; }
    if (a === 'close') { close(); return; }
    if (a === 'small') { var g = goal() - 1, L = limit(); while (g > 1 && (calc(g).cards == null || calc(g).cards > L.max)) g--; fwd = false; setGoal(Math.max(1, g)); return; }
    if (a === 'fwd') { fwd = !fwd; draw(); return; }
    if (a === 'use') { var o = calc(goal()); if (o.cards == null || !window.ctLadderPlan) return; var r = window.ctLadderPlan.apply(o.cards, goal()); undone = 'Your Plan is now about ' + nf(r.pd) + ' cards a day on ' + r.n + ' day' + (r.n === 1 ? '' : 's') + '.'; draw(); repaint(); capCheck(); return; }
    if (a === 'undo') { if (window.ctLadderPlan) window.ctLadderPlan.undo(); undone = 'Plan put back the way it was.'; draw(); repaint(); return; }
    if (a.indexOf('r:') === 0) { rateToast(a.slice(2)); return; }
    if (a.indexOf('f:') === 0) { var f = formula(a.slice(2)); if (f) toast('ladder-' + ({cards:'cards',fwd:'forward'}[a.slice(2)] || a.slice(2)), f[0], f[1]); }
  }, true);

  /* ---- mount on the week view ---- */
  function mount() {
    var l = document.querySelectorAll('[data-ladder]:not([data-li])'), i;
    for (i = 0; i < l.length; i++) { l[i].setAttribute('data-li', '1'); l[i].innerHTML = face(); }
    if (l.length) sync();
  }
  var css = document.createElement('style');
  css.textContent = '.ctpj-pb{height:6px;border-radius:3px;background:rgba(255,255,255,.14);margin:2px 0 6px;overflow:hidden}.ctpj-pb i{display:block;height:100%;border-radius:3px;background:#7CE04A;transition:width .3s}' +
    '.ldr-st{display:flex;align-items:center;gap:8px;margin:6px 0 2px}.ldr-st button{flex:none;width:44px;height:44px;border-radius:10px;background:rgba(255,255,255,.08);border:0;color:#F2A600;font-size:22px;cursor:pointer;padding:0}' +
    '.ldr-gt{flex:1;min-width:0;text-align:center;font-size:13px;color:#B9C4D6}.ldr-gt b{font-size:20px;color:#fff;font-weight:800}' +
    '.ldr-lk{display:block;width:100%;min-height:40px;background:none;border:0;padding:6px 0;color:#B9C4D6;font:inherit;font-size:13px;text-align:center;text-decoration:underline;cursor:pointer}' +
    '.ldr-sh{position:absolute;inset:0;z-index:9000;background:#0d1220;color:#F4F4F5;display:flex;flex-direction:column;font:14px/1.35 Inter,system-ui,sans-serif;box-sizing:border-box}.ldr-sh *{box-sizing:border-box}' +
    '.ldr-hd{flex:none;display:flex;align-items:center;justify-content:space-between;min-height:52px;padding:0 6px;font-size:16px;font-weight:800}.ldr-ib{width:44px;height:44px;background:none;border:0;color:#F2A600;padding:0;display:flex;align-items:center;justify-content:center;cursor:pointer}.ldr-ib .ldr-i{width:24px;height:24px}' +
    '.ldr-i{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;color:#B9C4D6}' +
    '.ldr-bd{flex:1;overflow:auto;padding:0 14px 24px;-webkit-overflow-scrolling:touch}' +
    '.ldr-in{font-size:14px;color:#B9C4D6;margin:2px 0 4px}.ldr-in b{color:#7CE04A}.ldr-sm{font-size:13px;color:#9AA6BA}' +
    '.ldr-st.big{margin:8px 0 10px}.ldr-st.sm{margin:2px 0}.ldr-gn{flex:1;min-width:0;min-height:44px;background:none;border:0;color:#B9C4D6;font:inherit;font-size:13px;cursor:pointer}.ldr-gn b{font-size:22px;color:#fff;font-weight:800}' +
    '.ldr-st .ldr-gn{width:auto;height:44px;border-radius:0;background:none;color:#B9C4D6;font-size:13px}' +
    '.ldr-rg{border-top:1px solid rgba(255,255,255,.08);padding:6px 0}.ldr-rg.goal{background:rgba(124,224,74,.07);border-radius:10px;border-top:0;padding:6px 8px;margin:6px 0}' +
    '.ldr-r1{display:flex;align-items:center;gap:10px;min-height:44px}.ldr-nm{flex:1;min-width:0;font-size:15px;font-weight:800}.ldr-num{flex:none;min-height:44px;min-width:44px;background:none;border:0;color:#7CE04A;font:inherit;font-size:22px;font-weight:800;cursor:pointer;padding:0 2px;}.ldr-na{font-size:13px;color:#9AA6BA}' +
    '.ldr-r2{padding-left:32px}.ldr-rt{display:block;min-height:40px;background:none;border:0;padding:4px 0;color:#B9C4D6;font:inherit;font-size:13px;text-align:left;cursor:pointer}' +
    '.ldr-tg{font-style:normal;font-size:13px;color:#9AA6BA;border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:1px 8px;margin-left:4px;white-space:nowrap}.ldr-tg.m{color:#7CE04A;border-color:rgba(124,224,74,.5)}.ldr-tg.y{color:#F2A600;border-color:rgba(242,166,0,.5)}' +
    '.ldr-q{padding:2px 0 6px}.ldr-qq{font-size:14px;font-weight:700;color:#F4F4F5;line-height:1.35;margin:2px 0}.ldr-hl{font-size:13px;color:#9AA6BA;line-height:1.4;margin:2px 0 4px}.ldr-ty{display:block;font-size:14px;line-height:1.5;color:#B9C4D6;padding:2px 0}.ldr-ty>span{vertical-align:middle}.ldr-ty input{vertical-align:middle;margin:0 6px;width:72px;height:40px;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.18);border-radius:8px;color:#fff;font-size:16px;font-weight:800;text-align:center;padding:0 2px}' +
    '.ldr-nt{font-size:13px;color:#9AA6BA;margin:8px 0;line-height:1.4}.ldr-nt .ldr-num{font-size:15px;min-height:40px}' +
    '.ldr-ex{font-size:13px;font-weight:800;color:#9AA6BA;margin:14px 0 2px}.ldr-lg{margin:12px 0;font-size:13px;color:#B9C4D6;border-top:1px solid rgba(255,255,255,.08);padding-top:8px}' +
    '.ldr-bt{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}.ldr-bt button,.ldr-bk,.ldr-ub{min-height:44px;padding:0 14px;border-radius:10px;background:rgba(255,255,255,.1);border:0;color:#F4F4F5;font:inherit;font-size:14px;font-weight:700;cursor:pointer}' +
    '.ldr-pl{display:block;width:100%;min-height:48px;margin:12px 0 4px;border-radius:12px;border:0;background:#F2A600;color:#1a1300;font:inherit;font-size:15px;font-weight:800;cursor:pointer;padding:0 12px}' +
    '.ldr-ub{background:none;color:#F2A600;text-decoration:underline;padding:0 4px}.ldr-bk{display:block;width:100%;margin-top:14px;background:none;color:#B9C4D6;text-decoration:underline}';
  document.head.appendChild(css);
  window.addEventListener('ct-funnel', function () { drawAll(); });
  new MutationObserver(mount).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', mount); mount();
  window.ctLadder = { headline: headline, headToast: headToast, sync: sync, calc: calc, goal: goal, smaller: smaller, limit: limit, open: open, close: close };
})();
