/* ClaimTract partner scratch page: every control works (no dead buttons). Phones embed the live app pages. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var money = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  function toast(t) { var e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { e.classList.remove('on'); }, 1800); }
  function track(name, o) { try { fetch('/api/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ name: name, page: 'partners-draft', path: location.pathname }, o || {})), keepalive: true }); } catch (e) {} }
  function chipGroup(id, cb) { var g = $(id); if (!g) return; g.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { g.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); cb && cb(b); }); }); }

  /* drawers: one question open at a time, arrow closes the list */
  document.querySelectorAll('.cdw').forEach(function (d) {
    var o = d.querySelector('.cdw-o'), inn = d.querySelector('.cdw-in');
    function set(v) { o.setAttribute('aria-expanded', v); inn.hidden = !v; }
    o.onclick = function () { set(inn.hidden); if (!inn.hidden) track('pd_drawer', { q: o.textContent.trim().slice(0, 60) }); };
    d.querySelector('.cdw-x').onclick = function () { set(false); o.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    d.querySelectorAll('.cq-q').forEach(function (q) { q.onclick = function () { var open = q.getAttribute('aria-expanded') === 'true';
      d.querySelectorAll('.cq-q').forEach(function (x) { x.setAttribute('aria-expanded', 'false'); x.nextElementSibling.hidden = true; });
      if (!open) { q.setAttribute('aria-expanded', 'true'); q.nextElementSibling.hidden = false; } }; });
  });

  /* hero: partner type */
  var FIT = {
    school: 'Every new licensee asks the same thing: now how do I get clients? Hand your graduates a working website on day one and earn every month after.',
    assoc: 'A member benefit that does something: every member gets a website built from his license record, under your name.',
    firm: 'One standard, verified web presence for every adjuster on your roster, and a margin on software they need anyway.',
    vendor: 'You handle the claim after it exists. ClaimTract is the part before it exists. Together your customers stay in business.',
    coach: 'You already teach adjusters how to grow. Give them the machine, and keep them paying you every month.'
  };
  var PT = 'school';
  function fit() { $('pfit').textContent = FIT[PT]; }
  chipGroup('ptype', function (b) { PT = b.dataset.t; fit(); track('pd_type', { t: PT }); }); fit();

  /* calculator */
  var P = 399;
  function calc() {
    var n = +$('iN').value, t = +$('iT').value / 100, cost = 25 / 3 * 2; /* est. top-up cost: same 2:1 split as the allowance */
    var spread = n * (P - 199), tops = Math.round(n * t) * (25 - cost), m = spread + tops;
    $('cN').textContent = n; $('cT').textContent = Math.round(t * 100) + '%';
    $('oM').textContent = money(m); $('oY').textContent = money(m * 12) + ' a year';
    $('oR').textContent = money(n * P); $('oC').textContent = '−' + money(n * 199); $('oU').textContent = '+' + money(tops);
    calc.s = n + ' adjusters at $' + P + ', ' + Math.round(t * 100) + '% top-ups: ' + money(m) + ' a month';
  }
  $('iN').oninput = calc; $('iT').oninput = calc;
  document.querySelectorAll('.stp button').forEach(function (b) { b.onclick = function () { var i = $('iN'); i.value = Math.max(1, Math.min(250, +i.value + (+b.dataset.d))); calc(); }; });
  chipGroup('iP', function (b) { P = +b.dataset.p; $('iPx').value = ''; calc(); });
  $('iPx').oninput = function () { var v = parseInt(this.value.replace(/[^0-9]/g, ''), 10); if (!v) return; document.querySelectorAll('#iP .chip').forEach(function (x) { x.classList.remove('on'); }); P = Math.max(299, v); calc(); };
  $('iPx').onblur = function () { var v = parseInt(this.value.replace(/[^0-9]/g, ''), 10); if (v && v < 299) { this.value = '299'; toast('$299 is the minimum'); } };
  $('cCopy').onclick = function () { $('apS').value = calc.s; toast('Added to your application'); $('apply').scrollIntoView({ behavior: 'smooth' }); };
  calc();

  /* live phones (the real app pages) */
  var F = { w: ['/cedric-moore/card/?demo=1', 'Tap what happened at the house, like a homeowner would.'],
            o: ['/free/app/?demo=1&tap=1', 'The adjuster’s back office: who’s on his pages right now.'],
            b: ['/engine/binder/', 'After he takes the claim, her front desk becomes her binder. Tap his name.'] };
  chipGroup('phT', function (b) { var f = F[b.dataset.f]; $('phF').src = f[0]; $('phC').textContent = f[1]; });

  /* content engine */
  chipGroup('enT', function () { document.querySelectorAll('#enF div').forEach(function (d) { d.classList.remove('on'); }); });
  $('enGo').onclick = function () { var c = document.querySelectorAll('#enF div'); c.forEach(function (d) { d.classList.remove('on'); }); c.forEach(function (d, i) { setTimeout(function () { d.classList.add('on'); }, 250 + i * 350); }); };

  /* brand preview (shared with the workspace) */
  var B = { name: 'Sunshine PA Academy', color: '#0F766E' };
  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'your-name'; }
  function brand() { var n = B.name || 'Your organization';
    ['bT', 'bH', 'bOkN'].forEach(function (i) { $(i).textContent = n; });
    $('bM').textContent = n.charAt(0).toUpperCase(); $('bM').style.background = B.color;
    $('bU').textContent = 'claimtract.com/p/' + slug(n); if (WS === 'brand') ws(); }
  $('bN').oninput = function () { B.name = this.value.trim(); $('bOk').hidden = true; brand(); };
  chipGroup('bL', function (b) { B.color = b.dataset.c; brand(); });
  $('bS').onclick = function () { $('bOk').hidden = false; };
  function copy(t) { try { navigator.clipboard.writeText(t).then(function () { toast('Copied'); }, function () { toast(t); }); } catch (e) { toast(t); } }
  $('bC').onclick = function () { copy('https://' + $('bU').textContent); };

  /* Gemini key + allowance */
  var KM = { ok: ['ok', 'Your key is working. All your adjusters’ assistants are answering.'],
             low: ['low', 'Heads up: your key is running low. You and Ezekiel both got this alert before anything went quiet.'],
             fail: ['fail', 'Your key failed. Your adjusters’ assistants are quiet until you fix it. This is why the alert comes first.'] };
  var KEY = 'ok';
  chipGroup('gK', function (b) { KEY = b.dataset.k; var m = KM[KEY]; $('gM').className = 'kmsg ' + m[0]; $('gM').textContent = m[1]; if (WS === 'key') ws(); });
  var AL = [['Maria Lopez', 1.4, 0], ['Dan Ortiz', 2.85, 0], ['Carla Reyes', 3, 1], ['Jim Bell', 0.9, 0]], TP = 1;
  function alw() { $('gA').innerHTML = AL.map(function (a, i) { var pct = Math.min(100, a[1] / 3 * 100);
      return '<li><span>' + a[0] + ' &middot; $' + a[1].toFixed(2) + ' / $3</span>' + (a[2] ? '<span class="pill">Top-up sold</span>' : (a[1] >= 2.5 ? '<button type="button" class="ghost" data-i="' + i + '">Sell $25 top-up</button>' : '<span class="pill f">OK</span>')) + '<span class="bar"><i class="' + (pct > 80 ? 'hi' : '') + '" style="width:' + pct + '%"></i></span></li>'; }).join('');
    $('gP').textContent = money(TP * 25 * 2 / 3); }
  $('gA').addEventListener('click', function (e) { var b = e.target.closest('button[data-i]'); if (!b) return; AL[+b.dataset.i][2] = 1; TP++; alw(); toast('Top-up sold'); });
  alw();

  /* partner workspace (sample data, every tab works) */
  var ADJ = [['Maria Lopez', 'Active', 'Paid', '2h ago', 1.4], ['Dan Ortiz', 'Active', 'Paid', '20m ago', 2.85], ['Carla Reyes', 'Active', 'Paid', 'Yesterday', 3], ['Jim Bell', 'Active', 'Paid', '3d ago', 0.9], ['Ana Ruiz', 'Paused', 'Card failed', '9d ago', 0.1]];
  var KL4 = '3f9K', KED = false, WS = 'adj', FIL = 'All', OPEN = -1, MATH = false, MSG = [['me', 'Can we bundle ClaimTract into our CE course?'], ['ez', 'Yes. Tell me how many students per class and I’ll set it up.']];
  function ws() {
    var b = $('wsB'), h = '', pro = ADJ.filter(function (a) { return a[1] === 'Active'; }).length;
    if (WS === 'adj') {
      h = '<div class="chips" style="margin-bottom:10px">' + ['All', 'Active', 'Paused'].map(function (f) { return '<button type="button" class="chip' + (FIL === f ? ' on' : '') + '" data-fil="' + f + '">' + f + '</button>'; }).join('') + '</div>' +
        '<button type="button" class="ghost" data-act="copy" style="width:100%;margin-bottom:10px">Copy my sign-up link</button>' +
        ADJ.map(function (a, i) { if (FIL !== 'All' && a[1] !== FIL) return ''; return '<div class="wr" data-row="' + i + '"><b>' + a[0] + ' <span class="pill' + (a[1] === 'Active' ? '' : ' f') + '">' + a[1] + '</span></b><small>' + a[2] + ' &middot; last active ' + a[3] + '</small>' + (OPEN === i ? '<div class="d">Signed up through your link &middot; AI used $' + a[4].toFixed(2) + ' of $3<br>His license is registered to you for good. You see activity, not his homeowners&rsquo; files.</div>' : '') + '</div>'; }).join('');
    } else if (WS === 'money') {
      var price = P, gross = pro * price, owe = pro * 199;
      h = '<div class="wr"><small>This month (sample)</small><b style="font-size:26px;color:#0F766E">' + money(gross - owe + TP * 25 * 2 / 3) + '</b><small>Running total ' + money((gross - owe) * 7) + '</small></div>' +
        '<div class="wr"><b>You owe ClaimTract ' + money(owe) + '</b><small>' + pro + ' active adjusters &times; $199 &middot; charged to your card on file on the 1st</small></div>' +
        '<button type="button" class="ghost" data-act="math" style="width:100%">' + (MATH ? 'Hide the math' : 'See the math') + '</button>' +
        (MATH ? '<div class="wr d">' + pro + ' &times; $' + price + ' = ' + money(gross) + '<br>&minus; ' + pro + ' &times; $199 = ' + money(owe) + '<br>+ top-up profit ' + money(TP * 25 * 2 / 3) + '<br>Paused adjusters aren\u2019t billed. You bill your adjusters yourself; ClaimTract never does.</div>' : '');
    } else if (WS === 'brand') {
      h = '<div class="wr"><small>Your sign-up page</small><b>ClaimTract, brought to you by ' + (B.name || 'Your organization') + '</b></div><div class="wr"><small>Your link</small><b>' + $('bU').textContent + '</b></div><button type="button" class="ghost" data-act="copy" style="width:100%;margin-bottom:8px">Copy link</button><button type="button" class="ghost" data-act="editbrand" style="width:100%">Change name or mark</button>';
    } else if (WS === 'key') {
      h = '<div class="kmsg ' + KM[KEY][0] + '">' + KM[KEY][1] + '</div><div class="wr"><small>Your Gemini key</small><b>AIza&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;' + KL4 + '</b><small>Only you set or change this key. Ezekiel never touches it.</small></div>' + (KED ? '<div class="wr"><label for="wsK"><small>Paste your new key from Google AI Studio</small></label><input id="wsK" class="inp" type="password" autocomplete="off" spellcheck="false" placeholder="AIza..." style="width:100%;margin:6px 0 8px"><button type="button" class="ghost" data-act="savekey" style="width:100%;margin-bottom:6px">Save my key</button><button type="button" class="ghost" data-act="cancelkey" style="width:100%">Cancel</button></div>' : '<button type="button" class="ghost" data-act="editkey" style="width:100%;margin-bottom:8px">Replace my key</button>') + '<button type="button" class="ghost" data-act="test" style="width:100%;margin-bottom:8px">Test key</button><button type="button" class="ghost" data-act="alert" style="width:100%">Send me a test alert</button>';
    } else if (WS === 'top') {
      h = ADJ.map(function (a, i) { var near = a[4] >= 2.5; return '<div class="wr"><b>' + a[0] + '</b><small>$' + a[4].toFixed(2) + ' of $3</small>' + (near ? '<div style="margin-top:8px"><button type="button" class="ghost" data-act="offer" data-i="' + i + '">Offer $25 top-up</button></div>' : '') + '</div>'; }).join('') + '<div class="wr"><b>Top-ups sold: ' + TP + '</b><small>Profit ' + money(TP * 25 * 2 / 3) + '</small></div>';
    } else if (WS === 'ask') {
      h = MSG.map(function (m) { return '<div class="wr" style="cursor:default;' + (m[0] === 'me' ? 'background:#E8F7EF' : '') + '"><small>' + (m[0] === 'me' ? 'You' : 'Ezekiel') + '</small><b style="font-weight:500">' + m[1].replace(/</g, '&lt;') + '</b></div>'; }).join('') +
        '<input class="inp" id="wsQ" placeholder="Ask Ezekiel for something custom" aria-label="Message Ezekiel"><button type="button" class="ghost" data-act="send" style="width:100%">Send</button>';
    }
    b.innerHTML = h;
  }
  $('wsN').querySelectorAll('button').forEach(function (n) { n.onclick = function () { WS = n.dataset.w; $('wsN').querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === n); }); OPEN = -1; ws(); }; });
  $('wsB').addEventListener('click', function (e) {
    var t = e.target.closest('[data-fil],[data-row],[data-act]'); if (!t) return;
    if (t.dataset.fil) { FIL = t.dataset.fil; ws(); return; }
    if (t.dataset.row !== undefined && !t.dataset.act) { var i = +t.dataset.row; OPEN = OPEN === i ? -1 : i; ws(); return; }
    var a = t.dataset.act;
    if (a === 'copy') copy('https://' + $('bU').textContent);
    else if (a === 'math') { MATH = !MATH; ws(); }
    else if (a === 'editbrand') $('brand').scrollIntoView({ behavior: 'smooth' });
    else if (a === 'test') toast(KEY === 'ok' ? 'Key test passed' : KEY === 'low' ? 'Key works, but it’s running low' : 'Key test failed. Check your Google account');
    else if (a === 'alert') toast('Test alert sent to your phone');
    else if (a === 'editkey') { KED = true; ws(); var k = $('wsK'); k && k.focus(); }
    else if (a === 'cancelkey') { KED = false; ws(); }
    else if (a === 'savekey') { var kv = ($('wsK').value || '').trim(); if (!/^AIza[0-9A-Za-z_\-]{30,}$/.test(kv)) { toast('That doesn’t look like a Gemini key. It starts with AIza.'); return; } KL4 = kv.slice(-4); kv = ''; KED = false; KEY = 'ok'; ws(); toast('Key saved. Only you can see or change it.'); }
    else if (a === 'offer') { var j = +t.dataset.i; ADJ[j][4] = 0.2; TP++; ws(); toast('Top-up offer sent to ' + ADJ[j][0]); }
    else if (a === 'send') { var q = $('wsQ'); if (!q.value.trim()) { q.focus(); return; } MSG.push(['me', q.value.trim()]); MSG.push(['ez', 'Got it. I’ll get back to you today.']); ws(); }
  });
  $('wsB').addEventListener('keydown', function (e) { if (e.target.id === 'wsQ' && e.key === 'Enter') { var s = $('wsB').querySelector('[data-act=send]'); s && s.click(); } });
  ws();

  /* three levels */
  var LV = 'own', LO = -1;
  var PARTNERS = [['Sunshine PA Academy', 20, 'Healthy'], ['Gulf Coast PA Group', 8, 'Running low']];
  function lv() { var h = '';
    if (LV === 'own') { var tot = PARTNERS.reduce(function (s, p) { return s + p[1]; }, 0);
      h = '<p class="mini">Every partner &middot; ' + tot + ' paid adjusters &middot; ' + money(tot * 199) + ' a month to ClaimTract</p>' + PARTNERS.map(function (p, i) { return '<div class="wr" data-p="' + i + '"><b>' + p[0] + '</b><small>' + p[1] + ' paid adjusters &middot; owes ' + money(p[1] * 199) + ' &middot; key ' + p[2] + '</small>' + (LO === i ? '<div class="d">Maria Lopez &middot; active 2h ago<br>Dan Ortiz &middot; active 20m ago<br>&hellip; and ' + (p[1] - 2) + ' more<br>Ezekiel can pause this partner or adjust his terms.</div>' : '') + '</div>'; }).join('');
    } else if (LV === 'par') { h = '<p class="mini">Sunshine PA Academy sees only its own adjusters</p>' + ADJ.slice(0, 4).map(function (a) { return '<div class="wr"><b>' + a[0] + '</b><small>' + a[1] + ' &middot; ' + a[3] + '</small></div>'; }).join('') + '<p class="fine">No other partners. No homeowner files.</p>';
    } else { h = '<p class="mini">Maria Lopez sees only her own back office</p><div class="wr"><b>Her pages, her leads, her binders</b><small>&ldquo;Brought to you by Sunshine PA Academy&rdquo;. She never sees the $199.</small></div>'; }
    $('lvB').innerHTML = h; }
  chipGroup('lvT', function (b) { LV = b.dataset.l; LO = -1; lv(); });
  $('lvB').addEventListener('click', function (e) { var r = e.target.closest('[data-p]'); if (!r) return; var i = +r.dataset.p; LO = LO === i ? -1 : i; lv(); });
  lv();

  /* founder timeline */
  var TL = [
    '<b>1988.</b> I started building automated business systems, long before ClaimTract.',
    '<b>Five years with a Florida roofing contractor</b> that processed insurance claims. It taught me what not to say.',
    '<b>17 years as a public adjuster.</b> First-party property claims written in bulk across Florida and Georgia, and briefly Texas: 30 to 50 houses a month, about three claims each, up to 54 files at once.',
    '<b>Duval County.</b> I trained and apprenticed other adjusters.',
    '<b>Two books on Amazon.</b> <a href="https://a.co/d/0exnVJpZ" target="_blank" rel="noopener">Cracking the Matrix</a>: you can&rsquo;t beat the system that decides who gets found, but you can make it choose you. <a href="https://amzn.asia/d/0friLOjP" target="_blank" rel="noopener">Sick of Winning</a>: become the answer Google is hunting for. ClaimTract is those two books turned into software.',
    '<b>My edge</b> was never finding homeowners. Anybody can find homeowners. It was recognizing the homeowners who had a claim and didn&rsquo;t know it. ClaimTract carries that into every page and every front desk.'];
  function tl(i) { $('tlB').innerHTML = TL[i]; }
  chipGroup('tl', function (b) { tl(+b.dataset.i); }); tl(0);

  /* ten hard questions */
  var FQ = [
    ['Can I give adjusters a version they don\u2019t pay for?', 'No. Partners sell the full product only. The $1 trial is ClaimTract\u2019s own, so every adjuster you sign is a paying one.'],
    ['I don’t want to become a help desk.', 'You don’t. ClaimTract runs the platform; adjusters have an in-app assistant for how-to questions; custom requests come to Ezekiel.'],
    ['AI costs could eat my margin.', 'Every adjuster has a fixed $3 allowance. Past it, he buys a $25 top-up from you. Your Gemini bill is in your own Google account.'],
    ['What if my Gemini key fails?', 'You and Ezekiel get an alert before it runs low or fails. If it does fail, assistants go quiet until it’s fixed, which is why the alert exists.'],
    ['Your product, my logo: brand risk.', 'The ClaimTract name stays on purpose; your logo carries the relationship. You never pretend to be a software company.'],
    ['Compliance and my adjusters’ licenses.', 'Licensed public adjusters only, with a license card linking to the state record. ClaimTract is software, not a public adjuster. The deal is software only: no referral or claim-flow payments.'],
    ['Why wouldn’t adjusters just buy direct?', 'They can\u2019t. While he\u2019s paying through you, ClaimTract won\u2019t sign him direct. The only way out is a written release from you. No poaching, no fights. That\u2019s your protection.'],
    ['What about churn?', 'No churn numbers are promised. What keeps adjusters is what builds up: their pages, their binders and their claim content.'],
    ['Will the $199 go up?', 'Your terms are written into your agreement. Ask about a price lock on the call.'],
    ['What if I leave?', 'A partnership ends only in writing, or after 3 months in a row with zero paying adjusters. After that, your former adjusters may come to ClaimTract direct, but only at the published regular price, never a discount.'],
    ['I need something custom.', 'Your workspace has a direct line to Ezekiel. Custom terms are handled case by case.']];
  $('fq').innerHTML = FQ.map(function (q, i) { return '<button type="button" class="fc" data-i="' + i + '">' + q[0] + '</button>'; }).join('');
  $('fq').addEventListener('click', function (e) { var c = e.target.closest('.fc'); if (!c) return; var q = FQ[+c.dataset.i], on = c.classList.toggle('on'); c.textContent = on ? q[1] : q[0]; });

  /* hero video: respect reduced motion */
  (function () { var v = document.querySelector('.hbg'); if (!v) return; try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) { v.removeAttribute('autoplay'); v.pause(); } } catch (e) {} })();

  /* course rule tester */
  (function () {
    if (!$('gv')) return;
    var A = 3, D = 1;
    function draw() {
      var n = +$('gvN').value, need = Math.max(3, Math.ceil(n / 20)), f = $('gvF').classList.contains('on'), l = $('gvL').classList.contains('on');
      $('gvNv').textContent = n; $('gvA').textContent = A; $('gvD').textContent = D;
      var ratio = A + D ? A / (A + D) : 0, miss = [];
      if (A < need) miss.push((need - A) + ' more agreeing adjuster' + (need - A > 1 ? 's' : '') + ' (needs ' + need + ' in this state)');
      if (ratio < 2 / 3) miss.push('2 out of 3 agreeing (now ' + A + ' of ' + (A + D) + ')');
      if (!f) miss.push('backers from different firms');
      if (!l) miss.push('a check against the law and the policy');
      var s = $('gvS');
      if (!A) { s.className = 'gv-s'; s.innerHTML = '<b>Not shown yet</b>Nobody has backed this tip.'; }
      else if (!miss.length) { s.className = 'gv-s ok'; s.innerHTML = '<b>Lesson</b>It passed all three tests. Esther can teach it and jump adjusters straight to it.'; }
      else { s.className = 'gv-s note'; s.innerHTML = '<b>Community note \u26a0\ufe0f</b>We don\u2019t have enough data to stand on this yet. This is what the community is saying. Use it with caution and check for yourself.<br><br>Still needs: ' + miss.join('; ') + '.'; }
    }
    $('gvN').addEventListener('input', draw);
    $('gv').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var g = b.dataset.g;
      if (g === 'a+') A = Math.min(50, A + 1); else if (g === 'a-') A = Math.max(0, A - 1);
      else if (g === 'd+') D = Math.min(50, D + 1); else if (g === 'd-') D = Math.max(0, D - 1);
      else if (b.id === 'gvF' || b.id === 'gvL') { var on = b.classList.toggle('on'); b.setAttribute('aria-pressed', on); }
      draw(); track('course_rule', { n: +$('gvN').value, a: A, d: D });
    });
    draw();
  })();

  /* apply / book */
  chipGroup('apT', function (b) { var f = b.dataset.a === 'f'; $('apF').hidden = !f; $('apC').hidden = f; $('apOk').hidden = true; });
  $('apF').onsubmit = function (e) { e.preventDefault(); var d = {}; new FormData(this).forEach(function (v, k) { d[k] = String(v).slice(0, 200); });
    track('partner_apply', d);
    try { fetch('/api/pages/partner/apply', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d), keepalive: true }); } catch (x) {} /* Dec 2: the application is recorded here and checked within minutes */
    var body = Object.keys(d).map(function (k) { return k + ': ' + d[k]; }).join('\n');
    location.href = 'mailto:firms@claimtract.app?subject=' + encodeURIComponent('Partner application: ' + (d.org || '')) + '&body=' + encodeURIComponent(body);
    $('apOk').hidden = false; };
  $('apM').onclick = function () { track('partner_call', { type: PT }); };

  /* iPhone companion window follows the section you're on */
  if (!document.documentElement.classList.contains('inph')) { var bc = null; try { bc = new BroadcastChannel('ct-draft'); } catch (e) {}
    var cur = null; function sec() { var best = null, bd = 1e9; document.querySelectorAll('section[id]').forEach(function (x) { var d = Math.abs(x.getBoundingClientRect().top - 50); if (d < bd) { bd = d; best = x.id; } }); return best; }
    function send() { var id = sec(); if (id && id !== cur) { cur = id; try { bc && bc.postMessage({ sec: id, path: location.pathname }); } catch (e) {} } }
    var tt; addEventListener('scroll', function () { clearTimeout(tt); tt = setTimeout(send, 200); }, { passive: true }); setInterval(function () { cur = null; send(); }, 4000);
    var w = $('ipW'); if (w) w.onclick = function (e) { e.preventDefault(); window.open(w.href, 'ctPhone', 'popup=yes,width=470,height=980'); setTimeout(function () { cur = null; send(); }, 1500); }; }
})();
