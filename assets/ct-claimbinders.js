/* Lane C (Dec 2): "Claim binders" in the Back office (free/app), Pro. A card on Today under Who's looking: the claims you took, what is new in each, and one claim open in full:
   the binder link to copy and send yourself, her timeline, your message box, "Ask for a photo", the claim facts and "where it stands", her photos and letters.
   "Assign claim binder" (from Who's looking) turns one of your widget chats into her claim binder. Real mode only (signed in). Sends nothing to anyone; you send the link. */
(function () {
  'use strict';
  function real() { try { return !!(window.__ct && window.__ct.api) && !/[?&]demo=/.test(location.search) && window.top === window.self; } catch (e) { return false; } }
  function api(m, u, b) { return window.__ct.api(m, u, b); }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ago(iso) { var m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60e3)); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; }
  var L = null, pro = true, openId = null, one = null, msg = '', form = null, busy = false, last = 0;
  var DEFAULT_REQ = 'Open the cabinet under the sink and take a picture pointing up at the bottom of the sink.';
  var css = document.createElement('style');
  css.textContent = '.cbw{margin:0 0 10px}.cbw .cbc{background:var(--cd);border:1px solid var(--ln);border-radius:16px;padding:10px 11px}' +
    '.cbw .cbh{display:flex;align-items:center;gap:8px;margin-bottom:4px}.cbw .cbh b{font-size:13px}.cbw .cbh small{margin-left:auto;color:var(--mu);font-size:10.5px}' +
    '.cbw .cbr{display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--ln);cursor:pointer}.cbw .cbr:first-of-type{border-top:0}' +
    '.cbw .cbx{flex:1;min-width:0}.cbw .cbx b{display:block;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cbw .cbx small{display:block;font-size:10.5px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.cbw .cbn{flex:none;min-width:16px;height:16px;border-radius:99px;background:#E5484D;color:#fff;font:800 9px/16px Inter,system-ui;text-align:center;padding:0 4px}.cbw .cbq{flex:none;font:800 8.5px Inter,system-ui;color:#E58A00}' +
    '.cbw .cbd{padding:2px 0 10px;font-size:11.5px}.cbw .cbd p{margin:4px 0}.cbw .cbd .k{color:var(--mu)}.cbw .cbd input,.cbw .cbd textarea,.cbw .cbf input{width:100%;box-sizing:border-box;border:1px solid var(--ln);border-radius:9px;padding:8px;font:16px Inter,system-ui;background:var(--cd);color:inherit;margin-top:5px}' +
    '.cbw .cbt{max-height:210px;overflow:auto;border:1px solid var(--ln);border-radius:10px;padding:6px 8px;margin:6px 0}.cbw .cbt div{margin:3px 0;font-size:11.5px}.cbw .cbt small{color:var(--mu)}' +
    '.cbw .cbb{display:flex;gap:6px;flex-wrap:wrap;margin-top:7px}.cbw .cbb button,.cbw .cbb a{border:1px solid var(--ln);background:var(--cd);color:inherit;border-radius:9px;padding:8px 10px;font:700 11px Inter,system-ui;cursor:pointer;text-decoration:none}.cbw .cbb .pri{background:#F5A524;color:#111;border-color:#F5A524}' +
    '.cbw .cbp{display:flex;gap:5px;flex-wrap:wrap;margin:6px 0}.cbw .cbp img{width:54px;height:54px;object-fit:cover;border-radius:7px}.cbw .cbm{margin-top:6px;font-size:11px;color:#E58A00}.cbw .cbe{font-size:11.5px;color:var(--mu);padding:2px 0 4px}' +
    '.cbw .cbb .cbcall{font-size:13px;min-height:40px;min-width:84px}' +
    '.cbw .cbf{border-top:1px solid var(--ln);margin-top:8px;padding-top:8px}.cbw .cbf label{display:block;font-size:11px;color:var(--mu);margin-top:6px}';
  document.head.appendChild(css);

  /* Ezekiel Dec 9: an empty account shows two SAMPLE claim binders. One opens in full; nothing done in it is saved or sent. */
  function smpOn() { return !!(window.ctSample && window.ctSample.on(true)); }
  var SMP = null;
  function smpList() {
    var n = Date.now(), iso = function (h) { return new Date(n - h * 36e5).toISOString(); };
    if (SMP) return SMP;
    SMP = [
      { id: 'smp-c1', sample: 1, name: 'Linda Perez', title: 'Kitchen water', last_activity: 'She sent a letter from her insurance company', open_request: true, unseen: 2,
        d: { id: 'smp-c1', name: 'Linda Perez', link: 'claimtract.app/b/sample-linda', request: 1, photos: [], letters: [], files: [],
          claim: { title: 'Kitchen water', carrier: 'Sample Insurance Co.', number: 'SMP-20417', policy_no: 'HO3-555-0142', desk_adjuster: 'Dana Ruiz, (800) 555-0142', ia: 'Mark Ellis, (407) 555-0190', loss_date: 'Nov 30', stands: 'Estimate sent. Waiting on their review.' },
          timeline: [{ who: 'homeowner', text: 'Water came through the kitchen ceiling last night. There is a brown ring now.', at: iso(50) }, { who: 'assistant', text: 'Thank you, Linda. Could you snap a photo of the ring from where you are standing?', at: iso(49.9) }, { who: 'homeowner', kind: 'photo', at: iso(49.8) }, { who: 'adjuster', text: 'Your claim binder is ready. Keep every letter from your insurance company in here.', at: iso(30) }, { who: 'homeowner', text: 'A letter from my insurance company came today. I put a photo of it in my binder.', at: iso(2) }] } },
      { id: 'smp-c2', sample: 1, name: 'Robert Hayes', title: 'Roof after the storm', last_activity: 'Inspection Thursday at 10', open_request: false, unseen: 0,
        d: { id: 'smp-c2', name: 'Robert Hayes', link: 'claimtract.app/b/sample-robert', request: 0, photos: [], letters: [], files: [],
          claim: { title: 'Roof after the storm', carrier: 'Sample Insurance Co.', number: 'SMP-31882', policy_no: 'HO3-555-0177', desk_adjuster: '', ia: '', loss_date: 'Dec 2', stands: 'Inspection Thursday at 10.' },
          timeline: [{ who: 'homeowner', text: 'A few shingles came off after the storm. The carrier is sending someone Thursday.', at: iso(80) }, { who: 'adjuster', text: 'I will be there Thursday at 10 so someone is on your side.', at: iso(70) }] } }
    ];
    return SMP;
  }
  function host() { return document.getElementById('cbind'); }
  function place() {
    var w = document.getElementById('wlook') || document.getElementById('lnow'), h = host();
    if (!w) return; if (!h) { h = document.createElement('div'); h.id = 'cbind'; h.className = 'cbw'; w.parentNode.insertBefore(h, w.nextSibling); paint(); load(true); }
  }
  function listHtml() {
    if (!L) return '';
    var n = L.reduce(function (a, c) { return a + (c.unseen || 0); }, 0);
    var smp = L.length && L[0].sample, sg = window.ctSample ? window.ctSample.tag : '';
    var h = '<div class="cbh"><b>Claim binders</b><small>' + (L.length ? L.length + (L.length === 1 ? ' claim' : ' claims') + (n ? ', ' + n + ' new' : '') : 'none yet') + '</small></div>';
    if (!L.length && !form) h += '<div class="cbe">When you assign a claim binder, her front desk chat becomes her claim binder: your messages, the timeline, her letters and a photo request she answers from under the sink. Open someone in Who\'s looking and tap Assign claim binder.</div>';
    if (smp && window.ctSample) h += '<div class="cbe">' + sg + 'Sample binders so you can see how it works. Yours replace them. ' + window.ctSample.what() + '</div>';
    L.forEach(function (c) {
      h += '<div class="cbr" data-cb="' + c.id + '"><div class="cbx"><b>' + (c.sample ? sg : '') + esc(c.name) + ' · ' + esc(c.title) + '</b><small>' + esc(c.last_activity) + '</small></div>' + (c.open_request ? '<span class="cbq">PHOTO ASKED</span>' : '') + (c.unseen ? '<span class="cbn">' + c.unseen + '</span>' : '') + '</div>';
      if (openId === c.id && one) h += c.sample ? detail(one).replace('<div class="cbd" data-cbd>', '<div class="cbd" data-smprow>') : detail(one);
    });
    if (form) h += formHtml();
    if (msg) h += '<div class="cbm">' + esc(msg) + '</div>';
    return h;
  }
  function detail(d) {
    var f = d.claim, h = '<div class="cbd" data-cbd>';
    h += '<p><span class="k">Her binder link (you send it, we never do):</span><br><input type="text" readonly value="' + esc(d.link) + '" data-cblink aria-label="Her binder link"></p>';
    h += '<div class="cbb"><button type="button" class="cbcall" data-cbcall="voice">Call her</button><button type="button" class="cbcall" data-cbcall="video">Video</button></div>';
    h += '<a href="/api/app/esther-plan/claim/' + esc(d.id) + '" style="display:flex;align-items:center;min-height:40px;font:700 14px Inter,system-ui;color:inherit">Her chat</a><a href="/api/app/schedule" style="display:flex;align-items:center;min-height:40px;font:700 14px Inter,system-ui;color:inherit">Schedule</a>'; h += '<a class="cbstory" href="/api/app/binder-story/' + esc(d.id) + '" style="display:flex;align-items:center;min-height:40px;font:700 14px Inter,system-ui;color:inherit">Story and scans</a>'; /* binder-story */
    h += '<div class="cbb"><button type="button" data-cbcopy>Copy link</button><a href="' + esc(d.link) + '" target="_blank" rel="noopener">See it as she does</a></div>';
    h += '<div class="cbt" data-cbt>' + d.timeline.slice(-40).map(function (m) { var who = m.who === 'homeowner' ? (d.name || 'She') : m.who === 'adjuster' ? 'You' : m.who === 'system' ? '' : 'Assistant'; return '<div' + (m.id != null ? ' id="m' + esc(m.id) + '"' : '') + (window.CTBecame ? window.CTBecame.attr(m) : '') + (m.private ? ' style="opacity:.7"' : '') + '>' + (m.private ? '<small>Private</small> ' : '') + (m.handed_off ? '<small>Sophia has it</small> ' : '') + (m.away && m.away.general ? '<small>' + (m.away.corrected ? 'Corrected' : 'General information') + '</small> ' : '') + (who ? '<b>' + esc(who) + ':</b> ' : '') + esc(m.kind === 'photo' ? '[a photo or letter]' : m.text) + ' <small>' + ago(m.at) + '</small>' + (m.away && m.away.general && !m.away.corrected ? ' <button type="button" data-cbcorr="' + esc(m.id) + '" style="font-size:13px;padding:2px 8px;border-radius:99px">Correct</button>' : '') + '</div>'; }).join('') + '</div>';
    if (d.photos.length || d.letters.length) h += '<div class="cbp">' + d.photos.concat(d.letters).slice(-12).map(function (p) { return '<a href="' + esc(p.url) + '" target="_blank" rel="noopener"><img src="' + esc(p.url) + '" alt="Her photo or letter" loading="lazy"></a>'; }).join('') + '</div>';
    if (d.binder_email) h += '<p><span class="k">Binder email (CC it once on the carrier thread; replies land here, your eyes only):</span><br><input type="text" readonly value="' + esc(d.binder_email) + '" data-cbmail aria-label="Binder email"></p><div class="cbb"><button type="button" data-cbmailcopy data-sig="' + esc((d.reply_all_signature && d.reply_all_signature.block) || '') + '">Copy for carrier emails</button></div>';
    if (d.files && d.files.length) h += '<div class="cbt">' + d.files.slice(-12).map(function (f) { return '<div><a href="' + esc(f.url) + '" target="_blank" rel="noopener">' + esc(f.name) + '</a> <small>' + (f.who === 'adjuster' ? 'You' : esc(d.name || 'She')) + ' · ' + Math.max(1, Math.round((f.bytes || 0) / 1024)) + ' KB · ' + ago(f.at) + '</small></div>'; }).join('') + '</div>';
    h += '<div class="cbb"><button type="button" data-cbfile>Send a file</button><input type="file" data-cbfilein hidden></div>';
    h += '<textarea rows="2" data-cbsay placeholder="Write to her (she sees it in her binder)" maxlength="1000" aria-label="Your message"></textarea>';
    h += '<div class="cbb"><button type="button" class="pri" data-cbsend>Send</button><label style="display:inline-flex;align-items:center;gap:6px;font:600 12px Inter,system-ui"><input type="checkbox" data-cbpriv> Keep private</label><button type="button" data-cbhand>Sophia, take this</button><button type="button" data-cbask>' + (d.request ? 'Ask again for a photo' : 'Ask for a photo') + '</button></div>';
    h += '<input type="text" data-cbreq value="' + esc(DEFAULT_REQ) + '" maxlength="300" aria-label="What to photograph">';
    h += '<div class="cbf"><label>Claim</label><input data-cbi="title" value="' + esc(f.title || '') + '" maxlength="80"><label>Insurance company</label><input data-cbi="carrier" value="' + esc(f.carrier || '') + '" maxlength="60"><label>Claim number</label><input data-cbi="claim_no" value="' + esc(f.number || '') + '" maxlength="40"><label>Policy number</label><input data-cbi="policy_no" value="' + esc(f.policy_no || '') + '" maxlength="40"><label>Desk adjuster</label><input data-cbi="desk_adjuster" value="' + esc(f.desk_adjuster || '') + '" maxlength="80"><label>Field adjuster</label><input data-cbi="ia" value="' + esc(f.ia || '') + '" maxlength="80"><label>Date of loss</label><input data-cbi="loss_date" value="' + esc(f.loss_date || '') + '" maxlength="30"><label>Where it stands (she sees this)</label><input data-cbi="stands" value="' + esc(f.stands || '') + '" maxlength="200">';
    h += '<div class="cbb"><button type="button" data-cbsave>Save the facts</button></div></div></div>';
    return h;
  }
  function formHtml() {
    return '<div class="cbd cbf"><p><b>Claim binder for ' + esc(form.name || 'her') + '</b><br><span class="k">Her front desk chat and photos become the start of her binder. You can fill in the rest later.</span></p>' +
      '<label>What the claim is (e.g. Kitchen water)</label><input data-cbf="title" maxlength="80" value="' + esc(form.title || '') + '"><label>Insurance company</label><input data-cbf="carrier" maxlength="60"><label>Claim number</label><input data-cbf="claim_no" maxlength="40">' +
      '<div class="cbb"><button type="button" class="pri" data-cbgo>Assign binder</button><button type="button" data-cbno>Not now</button></div></div>';
  }
  function paint() {
    var h = host(); if (!h) return; if (L === null) { h.innerHTML = ''; return; }
    if (!pro && !L.length && !form) { h.innerHTML = ''; return; }
    var a = document.activeElement; if (a && h.contains(a) && a.tagName !== 'BUTTON') return;
    h.innerHTML = '<div class="cbc">' + listHtml() + '</div>';
  }
  function load(force) {
    if (!real() || busy) return; if (!force && Date.now() - last < 9000) return; busy = true; last = Date.now();
    api('GET', '/api/app/claim-binders.json').then(function (j) {
      busy = false;
      if (j && j.__s === 403) { pro = false; L = []; paint(); return; }
      if (!j || !j.ok) return; pro = true; L = j.claims || []; if (!L.length && !form && smpOn()) L = smpList(); if (openId) return open(openId, true); paint();
    }).catch(function () { busy = false; });
  }
  function open(id, quiet) {
    if (/^smp-/.test(id)) { openId = id; one = (smpList().filter(function (c) { return c.id === id; })[0] || {}).d || null; return Promise.resolve(); }
    openId = id; return api('GET', '/api/app/claim-binders/' + id + '.json').then(function (j) { if (j && j.ok) { one = j; if (!quiet) msg = ''; var a = document.activeElement, h = host(); if (!(a && h && h.contains(a) && a.tagName !== 'BUTTON')) paint(); } });
  }
  function after(j, ok) { msg = j && j.ok ? ok || '' : (j && j.error) || 'That did not work. Try again.'; return open(openId, true).then(function () { paint(); load(true); }); }
  window.addEventListener('ct-claim-take', function (e) { form = { sid: e.detail.sid, name: e.detail.name ? e.detail.name.split(' ')[0] + '\'s' : '', title: '' }; msg = ''; place(); paint(); var h = host(); if (h) h.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
  window.addEventListener('ct-claim-open', function (e) { place(); open(e.detail.id).then(function () { var h = host(); if (h) h.scrollIntoView({ block: 'center', behavior: 'smooth' }); }); });
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('#cbind [data-cb],#cbind [data-cbcall],#cbind [data-cbcopy],#cbind [data-cbsend],#cbind [data-cbask],#cbind [data-cbsave],#cbind [data-cbgo],#cbind [data-cbno]'); if (!t) return;
    e.preventDefault(); var h = host(), v;
    if ((v = t.getAttribute('data-cb'))) { if (openId === v) { openId = null; one = null; return paint(); } one = null; return open(v).then(paint); }
    if (t.hasAttribute('data-cbcall')) { if (window.CTOfficeCalls) window.CTOfficeCalls.dial(openId, (one && one.name) || 'Her', t.getAttribute('data-cbcall') === 'video'); return; }
    if (t.hasAttribute('data-cbcopy')) { var inp = h.querySelector('[data-cblink]'); try { navigator.clipboard.writeText(inp.value); } catch (x) { inp.select(); document.execCommand('copy'); } t.textContent = 'Copied'; setTimeout(function () { t.textContent = 'Copy link'; }, 1500); return; }
    if (t.hasAttribute('data-cbsend')) { var ta = h.querySelector('[data-cbsay]'), tx = ta.value.trim(); if (!tx) return; if (window.__cbcorr) { var rid = window.__cbcorr; window.__cbcorr = null; return api('POST', '/api/app/claim-binders/' + openId + '/away-correct', { reply_id: rid, t: tx }).then(function (j) { return after(j, 'Your correction stands under her answer.'); }); } var pv = h.querySelector('[data-cbpriv]'), priv = !!(pv && pv.checked); return api('POST', '/api/app/claim-binders/' + openId + '/say', { t: tx, share: !priv }).then(function (j) { return after(j, priv ? 'Saved. Only you and Sophia see it.' : 'Sent. She sees it in her binder.'); }); }
    if (t.hasAttribute('data-cbask')) { return api('POST', '/api/app/claim-binders/' + openId + '/request', { t: h.querySelector('[data-cbreq]').value }).then(function (j) { return after(j, 'Asked. She sees a photo request in her binder.'); }); }
    if (t.hasAttribute('data-cbsave')) { var b = {}; [].forEach.call(h.querySelectorAll('[data-cbi]'), function (i) { b[i.getAttribute('data-cbi')] = i.value; }); return api('POST', '/api/app/claim-binders/' + openId + '/info', b).then(function (j) { return after(j, 'Saved.'); }); }
    if (t.hasAttribute('data-cbno')) { form = null; return paint(); }
    if (t.hasAttribute('data-cbgo')) {
      var body = { sid: form.sid }; [].forEach.call(h.querySelectorAll('[data-cbf]'), function (i) { body[i.getAttribute('data-cbf')] = i.value; });
      return api('POST', '/api/app/claim-binders/take', body).then(function (j) {
        if (j && (j.ok || j.__s === 409)) { form = null; msg = j.ok ? 'Claim taken. Copy her link below and send it to her yourself.' : 'You already took this claim.'; openId = j.id; return api('GET', '/api/app/claim-binders.json').then(function (l) { if (l && l.ok) L = l.claims; return open(j.id, true).then(paint); }); }
        msg = (j && j.error) || 'Could not assign the binder.'; paint();
      });
    }
  }, true);
  function boot() { if (!document.body) return setTimeout(boot, 200); new MutationObserver(function () { if (real()) place(); }).observe(document.body, { childList: true, subtree: true }); setInterval(function () { if (real()) { place(); load(false); } }, 10000); if (real()) place(); }
  boot();

  /* Batch 13: binder email copy and Send a file (any file; the server refuses programs and web pages) */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest && t.closest('[data-cbmailcopy]')) { var i = document.querySelector('[data-cbmail]'); if (!i) return; var sig = t.getAttribute('data-sig') || i.value; try { navigator.clipboard.writeText(sig).then(function () { t.textContent = 'Copied'; setTimeout(function () { t.textContent = 'Copy for carrier emails'; }, 1600); }); } catch (x) { i.select(); try { document.execCommand('copy'); } catch (y) {} } return; }
    if (t.closest && t.closest('[data-cbfile]')) { var f = document.querySelector('[data-cbfilein]'); if (f) f.click(); }
  });
  document.addEventListener('change', function (e) {
    var inp = e.target; if (!inp.matches || !inp.matches('[data-cbfilein]') || !inp.files || !inp.files[0] || !openId) return;
    var file = inp.files[0], btn = document.querySelector('[data-cbfile]'); if (btn) { btn.textContent = 'Sending...'; btn.disabled = true; }
    fetch('/api/app/claim-binders/' + encodeURIComponent(openId) + '/file?name=' + encodeURIComponent(file.name) + '&share=' + ((document.querySelector('[data-cbpriv]') || {}).checked ? '0' : '1'), { method: 'POST', credentials: 'same-origin', headers: { 'X-CT-App': '1', 'Content-Type': file.type || 'application/octet-stream' }, body: file })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j.__s = r.status; return j; }); })
      .then(function (j) { msg = j.ok ? 'File sent. She sees it in her binder.' : (j.error || (j.__s === 413 ? 'That file is too big.' : 'Not sent. Try again.')); open(openId); })
      .catch(function () { msg = 'Not sent. Check your connection.'; paint(); });
  });

  /* Item 9: "Sophia, take this" hands her latest message to Sophia; he gets one reminder in the app later */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-cbhand]'); if (!b || !openId || b.disabled) return;
    b.disabled = true; b.textContent = 'Handing to Sophia...';
    fetch('/api/app/claim-binders/' + encodeURIComponent(openId) + '/hand-off', { method: 'POST', credentials: 'same-origin', headers: { 'X-CT-App': '1', 'Content-Type': 'application/json' }, body: '{}' })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j.__s = r.status; return j; }); })
      .then(function (j) { msg = j.ok ? (j.already ? 'Sophia already has her last message.' : 'Sophia has it. She answers from the claim file, and you get a reminder in an hour.') : (j.error || 'Not handed off. Try again.'); open(openId); })
      .catch(function () { msg = 'Not handed off. Check your connection.'; paint(); });
  });

  /* Lane E: correct one of Sophia's general-information answers; his words stand under hers */
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-cbcorr]'); if (!b) return; window.__cbcorr = b.getAttribute('data-cbcorr'); var ta = document.querySelector('[data-cbsay]'); if (ta) { ta.placeholder = 'Your correction (it shows right under her answer)'; ta.focus(); } });
})();
