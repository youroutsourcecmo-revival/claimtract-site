/* Partner sign-up page: turns the ClaimTract sales page into one partner's page for his adjusters.
   Locked: product claims and demos (from the sales page), license check, legal lines, "Powered by ClaimTract".
   Partner sets: name, mark, price, note, photo, contact. Never shows freemium or ClaimTract's own prices. */
(function () {
  var P = window.CT_PARTNER; if (!P) return;
  var JOIN = '#join';
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var mark = '<span class="pm-mk" style="background:' + P.color + '">' + esc(P.initials) + '</span>';
  var BAD = /freemium|founders? lab|founder seat|founder pric|founding member|\$1 for|\$1 trial|\$0\b|\$99|\$49|free forever|no credit card|optional upgrade|giving this away/i;

  var css = document.createElement('style');
  css.textContent =
    '.pm-mk{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:10px;color:#fff;font:800 15px/1 Inter,sans-serif;flex:none}' +
    '.pm-id{display:inline-flex;align-items:center;gap:10px;margin:0 0 14px;padding:8px 14px 8px 8px;background:rgba(255,255,255,.94);border-radius:14px;box-shadow:0 6px 18px rgba(23,33,43,.14)}.pm-id b{display:block;font-size:16px;color:#17212B;line-height:1.2}.pm-id small{display:block;font-size:13px;color:#5A6470}' +
    '.pm-sec{min-height:100vh;display:flex;align-items:center;padding:60px 20px;background:#F7F6F2;color:#17212B}.pm-in{max-width:980px;margin:0 auto;width:100%;display:grid;gap:28px;grid-template-columns:1fr}' +
    '@media(min-width:900px){.pm-in{grid-template-columns:1fr 1fr;align-items:center}}' +
    '.pm-sec h2{font-size:30px;line-height:1.15;margin:0 0 12px}.pm-sec p{font-size:16px;line-height:1.6;color:#3F4852;margin:0 0 12px}.pm-k{font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#B4570F;margin:0 0 8px}' +
    '.pm-card{background:#fff;border:1px solid #E4E1D8;border-radius:18px;padding:20px;box-shadow:0 10px 30px rgba(23,33,43,.08)}' +
    '.pm-ph{display:flex;align-items:center;gap:14px;margin:0 0 14px}.pm-av{width:64px;height:64px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font:800 22px Inter,sans-serif;flex:none}' +
    '.pm-ph b{display:block;font-size:17px}.pm-ph small{display:block;font-size:13px;color:#5A6470}' +
    '.pm-pr{display:flex;align-items:baseline;gap:6px;margin:6px 0 14px}.pm-pr b{font-size:34px}.pm-pr span{font-size:14px;color:#5A6470}' +
    '.pm-btn{display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;border:0;border-radius:12px;background:#17212B;color:#fff;font:700 16px Inter,sans-serif;text-decoration:none;cursor:pointer;box-sizing:border-box}' +
    '.pm-btn[disabled]{opacity:.45;cursor:default}.pm-ln{display:flex;gap:10px;margin-top:10px}.pm-ln a{flex:1;display:flex;align-items:center;justify-content:center;min-height:44px;border:1px solid #C9D3D1;border-radius:12px;color:#17212B;font:600 14px Inter,sans-serif;text-decoration:none}' +
    '.pm-f{display:flex;flex-direction:column;gap:10px}.pm-f label{font-size:13px;font-weight:600;color:#3F4852}.pm-f input,.pm-f select{width:100%;min-height:44px;box-sizing:border-box;border:1px solid #C9D3D1;border-radius:10px;padding:0 12px;font:16px Inter,sans-serif;background:#fff;color:#17212B}' +
    '.pm-r{display:none;border-radius:12px;padding:12px 14px;font-size:14px;line-height:1.5}.pm-r.ok{display:block;background:#E5F4E4;color:#1D4D25}.pm-r.no{display:block;background:#FBEBEB;color:#7A1F1F}' +
    '.pm-chk{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.5;color:#3F4852;min-height:40px}.pm-chk input{width:22px;height:22px;min-height:0;flex:none;margin-top:1px}.pm-chk a{color:#0E6B5C}' +
    '.pm-st{display:flex;gap:6px;margin:0 0 14px}.pm-st i{flex:1;height:4px;border-radius:2px;background:#E4E1D8}.pm-st i.on{background:' + P.color + '}' +
    '.pm-hint{font-size:13px;color:#5A6470}.pm-done h3{margin:0 0 6px;font-size:20px}';
  document.head.appendChild(css);

  // 1. Sample label
  var fl = $('.drill-flag'); if (fl) fl.firstChild.nodeValue = 'SAMPLE PARTNER PAGE · WHAT ' + P.firm.toUpperCase() + "'S ADJUSTERS SEE";

  // 2. Sections that belong to ClaimTract direct only
  ['pricing', 'pitch', 'questions', 'calc', 'who', 'books'].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });

  // 3. Hero: partner identity replaces Ezekiel's photo and the freemium badge
  var ez = $('#ez'); if (ez) ez.remove();
  var b = $('.ctb'); if (b) b.remove();
  var hk = $('#hk');
  if (hk) {
    var id = document.createElement('div'); id.className = 'pm-id';
    id.innerHTML = mark + '<div><b>' + esc(P.firm) + '</b><small>Powered by ClaimTract</small></div>';
    hk.parentNode.insertBefore(id, hk);
  }
  $$('.hdr-n').forEach(function (n) { n.textContent = '$' + P.price + ' a month through ' + P.firm + '. Cancel anytime in a couple of taps.'; });

  // 4. Partner's own section right after the hero
  var hero = $('#hero');
  var from = document.createElement('section'); from.className = 'pm-sec'; from.id = 'from';
  from.innerHTML = '<div class="pm-in"><div><p class="pm-k">Why I put my adjusters on this</p><h2>A note from ' + esc(P.owner.split(' ')[0]) + '</h2><p>' + esc(P.note) + '</p><p class="pm-hint">Everything below is the real ClaimTract system. You buy it through ' + esc(P.firm) + ', and ' + esc(P.owner.split(' ')[0]) + ' is your contact for billing.</p></div>' +
    '<div class="pm-card"><div class="pm-ph"><span class="pm-av" style="background:' + P.color + '">' + esc(P.ownerInitials) + '</span><div><b>' + esc(P.owner) + '</b><small>' + esc(P.title) + ', ' + esc(P.firm) + '</small></div></div>' +
    '<div class="pm-pr"><b>$' + P.price + '</b><span>a month, everything included</span></div>' +
    '<a class="pm-btn" href="' + JOIN + '">Check my license and join</a>' +
    '<div class="pm-ln"><a href="tel:' + esc(P.phone.replace(/[^\d+]/g, '')) + '">Call ' + esc(P.owner.split(' ')[0]) + '</a><a href="mailto:' + esc(P.email) + '">Email</a></div></div></div>';
  if (hero) hero.parentNode.insertBefore(from, hero.nextSibling);

  // 5. Freemium/Pro tabs: show the full product only
  $$('.ctab').forEach(function (t) {
    var pro = t.querySelector('[data-t="pro"]'); if (pro) pro.click();
    var box = t.parentNode; t.style.display = 'none';
    $$('[data-p="free"]', box).forEach(function (p) { p.remove(); });
    $$('[data-p="pro"]', box).forEach(function (p) { p.hidden = false; });
  });

  // 6. Drawer questions about freemium or ClaimTract prices
  function prune(root) {
    $$('.cq, .dq', root).forEach(function (q) { if (BAD.test(q.textContent)) q.remove(); });
  }
  prune(document);

  // 7. Words: drop sentences about freemium or ClaimTract prices
  function scrubText(n) {
    var t = n.nodeValue; if (!BAD.test(t)) return;
    t = t.replace(/See My 13-Page Freemium Website/g, 'Join ' + P.firm).replace(/[Ff]reemium website/g, 'website');
    if (BAD.test(t)) t = t.split(/(?<=[.?!])\s+/).filter(function (s) { return !BAD.test(s); }).join(' ');
    n.nodeValue = t;
    if (!t.trim() && n.parentNode && /^(P|SMALL|SPAN|LI|B)$/.test(n.parentNode.tagName) && !n.parentNode.textContent.trim()) n.parentNode.style.display = 'none';
  }
  function scrub(root) {
    if (root.nodeType === 3) { scrubText(root); return; }
    if (root.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(root.tagName)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) { if (!/^(SCRIPT|STYLE)$/.test(n.parentNode.tagName)) list.push(n); }
    list.forEach(scrubText);
    var imgs = root.querySelectorAll ? root.querySelectorAll('img[alt]') : [];
    Array.prototype.forEach.call(imgs, function (i) { if (BAD.test(i.alt)) i.remove(); });
  }
  // 8. Every sign-up button leads to this partner's join step
  function links(root) {
    $$('a[href^="/free/build"], a[href="/engine.html"], a[data-cta]', root.querySelectorAll ? root : document).forEach(function (a) { a.setAttribute('href', JOIN); a.removeAttribute('target'); });
    $$('a[href="/terms/"]', root.querySelectorAll ? root : document).forEach(function (a) { a.setAttribute('href', '/partner-terms/'); a.textContent = 'Partner Program Terms'; });
  }
  scrub(document.body); links(document);
  new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { prune(n); links(n); } scrub(n); }); if (m.type === 'characterData') scrubText(m.target); }); })
    .observe(document.body, { childList: true, subtree: true, characterData: true });

  // 9. Join: license check, his price, his terms, then his checkout
  var end = $('#end');
  var join = document.createElement('section'); join.className = 'pm-sec'; join.id = 'join';
  join.innerHTML = '<div class="pm-in"><div><p class="pm-k">Join ' + esc(P.firm) + '</p><h2>Check your license. Then you\'re in.</h2><p>We check your license against the State record before anything else. Only active public adjuster licenses can join.</p><p class="pm-hint">You\'re joining ' + esc(P.firm) + ' at $' + P.price + ' a month. ' + esc(P.firm) + ' bills you and handles refunds. ClaimTract runs the software.</p></div>' +
    '<div class="pm-card"><div class="pm-st"><i class="on"></i><i></i><i></i></div>' +
    '<div class="pm-f" id="pmS1"><label for="pmSt">Licensed in</label><select id="pmSt"><option value="FL">Florida</option><option value="GA">Georgia</option><option value="TX">Texas</option><option value="MD">Maryland</option><option value="CA">California</option></select>' +
    '<label for="pmLic">License number</label><input id="pmLic" autocomplete="off" placeholder="W111111" aria-describedby="pmH"><label for="pmNm">Name on your license</label><input id="pmNm" autocomplete="name" placeholder="First and last name">' +
    '<span class="pm-hint" id="pmH">In this sample, try W111111 (Cedric Moore, public adjuster) or W222222 (a carrier-side license).</span>' +
    '<button class="pm-btn" type="button" id="pmGo">Check my license</button><div class="pm-r" id="pmR" role="status"></div></div>' +
    '<div class="pm-f" id="pmS2" hidden><div class="pm-r ok" id="pmOk"></div><div class="pm-pr"><b>$' + P.price + '</b><span>a month through ' + esc(P.firm) + '</span></div>' +
    '<label class="pm-chk"><input type="checkbox" id="pmT"><span>I agree to the <a href="/partner-terms/" target="_blank" rel="noopener">Adjuster Terms</a>, and I understand ClaimTract promises no leads, claims or income.</span></label>' +
    '<button class="pm-btn" type="button" id="pmPay" disabled>Continue to secure checkout</button><span class="pm-hint">Your payment goes to ' + esc(P.firm) + ' through their own payment account.</span></div>' +
    '<div class="pm-f pm-done" id="pmS3" hidden><h3>This is where ' + esc(P.firm) + '\'s checkout opens</h3><p>On a live partner page, this button opens the partner\'s own secure checkout. Once you pay, your website and back office are set up under ' + esc(P.firm) + ', Powered by ClaimTract.</p><button class="pm-btn" type="button" id="pmBack">Back to the start</button></div></div></div>';
  if (end) end.parentNode.replaceChild(join, end); else document.body.appendChild(join);

  var LIC = { W111111: { n: 'Cedric Moore', t: 'Public Adjuster (3-20)', ok: true }, W222222: { n: 'Sample Company Adjuster', t: 'All-lines Adjuster (6-20)', ok: false } };
  function step(k) { ['pmS1', 'pmS2', 'pmS3'].forEach(function (s, i) { $('#' + s).hidden = i !== k; }); $$('.pm-st i', join).forEach(function (e, i) { e.classList.toggle('on', i <= k); }); }
  function say(cls, t) { var r = $('#pmR'); r.className = 'pm-r ' + cls; r.textContent = t; }
  $('#pmGo').addEventListener('click', function () {
    var st = $('#pmSt').value, lic = $('#pmLic').value.trim().toUpperCase(), nm = $('#pmNm').value.trim();
    if (st === 'MD' || st === 'CA') { say('no', 'We can\'t take adjusters licensed in ' + (st === 'MD' ? 'Maryland' : 'California') + ' yet.'); return; }
    if (!lic) { say('no', 'Type your license number.'); return; }
    var r = LIC[lic];
    if (!r) { say('no', 'We couldn\'t find that license in the State record. Check the number, or use W111111 in this sample.'); return; }
    if (!r.ok) { say('no', 'That license is an ' + r.t + ' license. Only public adjuster licenses can join.'); return; }
    if (nm && nm.toLowerCase() !== r.n.toLowerCase()) { say('no', 'The name doesn\'t match the license record (' + r.n + '). You can still join: we\'ll keep your site unpublished until a quick review or a photo of your license card clears it.'); }
    $('#pmOk').textContent = '✓ ' + r.n + ' · ' + r.t + ' · Active. Verified with the State today.';
    setTimeout(function () { step(1); }, nm && nm.toLowerCase() !== r.n.toLowerCase() ? 1600 : 0);
  });
  $('#pmT').addEventListener('change', function () { $('#pmPay').disabled = !this.checked; });
  $('#pmPay').addEventListener('click', function () { step(2); });
  $('#pmBack').addEventListener('click', function () { step(0); });
})();
