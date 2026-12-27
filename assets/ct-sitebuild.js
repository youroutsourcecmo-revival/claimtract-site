/* Build my site, inside the app (owner decision Dec 11): the builder at /free/build/ moved into Set up.
   window.ctSiteBuild.open() opens one sheet with the builder's own fields and makes the builder's own server calls, in the same order:
     1. POST /api/pages/verify/email/send + /check  (the 6-digit code; skipped if the route is missing or fails, like the builder)
     2. POST /api/pages/draft  {fields, tpl, voice, specs, langs, consent}   -> token
     3. POST /api/pages/draft/<token>/photo?kind=head   (the headshot)
     4. POST /api/pages/draft/<token>/approve
     5. the CloseGPT contact form (same as the builder), then GET /api/app/me to pick up the new page.
   Prefill: the signed-in account (name, phone, email, city, license), then the tracking link (?c=<lead> -> GET /api/pages/lead/<c>, and fn/ln/city/st/lic/dfs/ph/lsy).
   Sample/demo: acts it out, saves nothing. ?test=1 sends test:true like the builder. */
(function () {
  'use strict';
  var ENDPOINT = 'https://app.closegpt.ai/api/input/i2wb1n/contact?public_key=XsF7UA09Ds7PUxV6gq6F';
  var C = window.__ct;
  function st() { try { return (C && C.state()) || {}; } catch (e) { return {}; } }
  function me() { return st().ME || null; }
  function real() { var s = st(); return !!(s.R && s.ME) && !/[?&]demo=/.test(location.search); }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function track(e, s) { try { window.__ctT && window.__ctT(e, s); } catch (x) {} try { if (typeof window.track === 'function') window.track(e, s); } catch (x) {} }
  function qs() { try { return new URLSearchParams(location.search); } catch (e) { return { get: function () { return null; } }; } }
  function lead() { var c = qs().get('c'); if (!c) { try { var r = localStorage.getItem('ct_lead_ref') || ''; if (/^c:/.test(r)) c = r.slice(2); } catch (e) {} } return c && /^[A-Za-z0-9_-]{6,40}$/.test(c) ? c : ''; }
  function shrink(f) { return new Promise(function (ok) { try { if (!f || !/^image\//.test(f.type) || f.size < 350000) return ok(f); var u = URL.createObjectURL(f), im = new Image(); im.onload = function () { try { var M = 1600, w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, M / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(function (b) { ok(b && b.size < f.size ? b : f); }, 'image/jpeg', .85); } catch (e) { ok(f); } }; im.onerror = function () { URL.revokeObjectURL(u); ok(f); }; im.src = u; } catch (e) { ok(f); } }); }
  function api(path, body, raw) { return fetch(path, { method: 'POST', credentials: 'include', headers: raw ? { 'Content-Type': raw } : { 'Content-Type': 'application/json' }, body: raw ? body : JSON.stringify(body) }).then(function (r) { return r.json().catch(function () { return { ok: false, error: 'Server error (' + r.status + ')' }; }).then(function (j) { j._s = r.status; return j; }); }); }

  /* what we already know */
  function known() {
    var m = me() || {}, p = m.profile || {}, a = m.adjuster || {}, L = m.license || {};
    var nm = String(p.name || a.name || '').trim().split(/\s+/);
    var v = { fn: nm[0] || '', ln: nm.slice(1).join(' '), ph: p.phone || '', em: a.email || '', ci: p.city || '', st: 'FL', lt: 'Public adjuster', lic: L.number || '', dfs: L.url || p.dfs || '', lsy: p.lsy || '' };
    var anon = false; try { anon = !!(C && C.anon && C.anon()); } catch (e) {}
    if (!real()) v = { fn: anon ? 'Your' : 'Cedric', ln: anon ? 'Name' : 'Moore', ph: '4075550142', em: 'cedric@example.com', ci: (window.ctVisitorCity && window.ctVisitorCity()) || 'Jacksonville', st: 'FL', lt: 'Public adjuster', lic: 'W123456', dfs: '', lsy: '2012' };
    var q = qs();[['fn', 'fn'], ['ln', 'ln'], ['city', 'ci'], ['st', 'st'], ['lic', 'lic'], ['dfs', 'dfs'], ['ph', 'ph'], ['lsy', 'lsy']].forEach(function (x) { var y = q.get(x[0]); if (y && !v[x[1]]) v[x[1]] = y.slice(0, 80); });
    return v;
  }
  function photoNow() { var m = me(), p = (m && m.profile) || {}; return p.photo_url || window.__suPhoto || (function () { try { return localStorage.getItem('ct_su_photo') || localStorage.getItem('ct_daytask_photo'); } catch (e) { return null; } })() || (real() ? '' : '/assets/cedric-headshot.jpg'); }

  var CSS = '#sbk{position:absolute;inset:0;z-index:440;background:rgba(10,11,13,.72);display:flex;align-items:flex-end}' +
    '#sbk .sbb{position:relative;width:100%;box-sizing:border-box;max-height:94%;overflow:auto;background:var(--cd,#1A1C21);border-radius:18px 18px 0 0;padding:12px 12px calc(12px + env(safe-area-inset-bottom));font-family:Inter,system-ui,sans-serif;-webkit-overflow-scrolling:touch}' +
    '#sbk .sbhd{display:flex;align-items:center;gap:8px;margin:0 0 6px}#sbk .sbhd b{flex:1;font-size:15px}#sbk .sbx{width:40px;height:40px;border:0;border-radius:50%;background:var(--cd2,#20232A);color:inherit;font-size:20px;line-height:1;cursor:pointer;flex:none}' +
    '#sbk .sbes{display:flex;gap:8px;align-items:flex-start;background:var(--cd2,#20232A);border-radius:12px;padding:8px 10px;margin:0 0 8px;font-size:12px;line-height:1.4}#sbk .sbes img{width:28px;height:28px;border-radius:50%;flex:none}' +
    '#sbk .sblb{font-size:10.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--mu,#A9AEB7);margin:10px 0 5px}' +
    '#sbk .sblk{display:grid;grid-template-columns:1fr 1fr;gap:6px}#sbk .sblk button{display:flex;align-items:center;gap:8px;min-height:44px;border:1.5px solid var(--ln,#2A2E36);border-radius:12px;background:transparent;color:inherit;font:700 12.5px Inter,sans-serif;padding:6px 8px;cursor:pointer;text-align:left}#sbk .sblk button[aria-pressed=true]{border-color:var(--go,#F5A524);box-shadow:0 0 0 2px rgba(245,165,36,.25)}#sbk .sblk i{width:26px;height:30px;border-radius:5px;flex:none;border:1px solid rgba(127,127,127,.35)}' +
    '#sbk .sbg2{display:grid;grid-template-columns:1fr 1fr;gap:6px}#sbk .sbg2 .sbw{grid-column:1/-1}#sbk .sbf label{display:block;font-size:11px;font-weight:700;color:var(--mu,#A9AEB7);margin:0 0 3px}' +
    '#sbk input[type=text],#sbk input[type=tel],#sbk input[type=email],#sbk select{width:100%;box-sizing:border-box;min-height:40px;border-radius:10px;border:1.5px solid var(--ln,#2A2E36);background:var(--bg,#0F1115);color:inherit;font:15px Inter,sans-serif;padding:0 10px;outline:none}#sbk input:focus,#sbk select:focus{border-color:var(--go,#F5A524)}#sbk .sbbad{border-color:#D9534F!important;box-shadow:0 0 0 3px rgba(217,83,79,.2)}' +
    '#sbk .sbph{display:flex;align-items:center;gap:10px;margin-top:8px;padding:8px;border:1px solid var(--ln,#2A2E36);border-radius:12px}#sbk .sbph .sbav{width:44px;height:44px;border-radius:50%;flex:none;background:var(--cd2,#20232A) center/cover;display:grid;place-items:center;font:800 14px Inter;color:var(--mu,#A9AEB7)}#sbk .sbph div{flex:1;min-width:0;font-size:12px}#sbk .sbph small{display:block;color:var(--mu,#A9AEB7);font-size:10.5px;line-height:1.35}' +
    '#sbk .sbsm{min-height:36px;padding:0 12px;border:1px solid var(--ln,#2A2E36);border-radius:99px;background:transparent;color:inherit;font:700 12px Inter;cursor:pointer;flex:none}' +
    '#sbk .sbck{display:flex;gap:8px;align-items:flex-start;font-size:11.5px;line-height:1.4;margin:8px 0 0;cursor:pointer}#sbk .sbck input{width:18px;height:18px;flex:none;margin:1px 0 0;accent-color:#F5A524}#sbk .sbck a{color:var(--go,#F5A524)}' +
    '#sbk .sber{min-height:16px;font-size:12px;color:#E5675F;margin:8px 0 4px;font-weight:600}#sbk .sbgo{width:100%;min-height:46px;border:0;border-radius:13px;background:var(--go,#F5A524);color:#111;font:800 14px Inter;cursor:pointer}#sbk .sbgo:disabled{opacity:.6}' +
    '#sbk .sbcd{display:block;width:100%;box-sizing:border-box;min-height:52px;border:1.5px solid var(--ln,#2A2E36);border-radius:12px;background:var(--bg,#0F1115);color:inherit;text-align:center;font:800 24px Inter;letter-spacing:.3em;padding:0 0 0 .3em}' +
    '#sbk .sbag{display:block;margin:6px auto 0;border:0;background:none;color:var(--go,#F5A524);font:700 13px Inter;text-decoration:underline;cursor:pointer;min-height:40px}#sbk .sbag:disabled{color:var(--mu,#A9AEB7);text-decoration:none}' +
    '#sbk .sbdn{text-align:center;padding:6px 4px}#sbk .sbdn h3{margin:6px 0 4px;font-size:18px}#sbk .sbdn p{margin:0 0 10px;font-size:12.5px;line-height:1.45;color:var(--mu,#A9AEB7)}#sbk .sbdn .sbu{display:block;font:700 13px Inter;word-break:break-all;margin:0 0 10px;color:inherit}#sbk .sbdn .sbr{display:flex;gap:8px}#sbk .sbdn .sbr>*{flex:1;min-height:44px;display:flex;align-items:center;justify-content:center;border-radius:12px;font:800 13px Inter;text-decoration:none;cursor:pointer}#sbk .sbdn .sbr .sbo{background:var(--go,#F5A524);color:#111;border:0}#sbk .sbdn .sbr .sbc{background:transparent;border:1px solid var(--ln,#2A2E36);color:inherit}' +
    '@media(min-width:600px){#sbk{align-items:center;justify-content:center}#sbk .sbb{max-width:520px;border-radius:18px;max-height:90%}}';

  var S = null;
  function open() {
    var old = document.getElementById('sbk'); if (old) old.remove();
    var v = known(), ph = photoNow();
    S = { tpl: 'paper', head: null, vtok: '', ld: lead() };
    var o = document.createElement('div'); o.id = 'sbk';
    function inp(id, lab, val, type, extra, cls) { return '<div class="sbf' + (cls ? ' ' + cls : '') + '"><label for="sb_' + id + '">' + lab + '</label><input type="' + (type || 'text') + '" id="sb_' + id + '" value="' + esc(val) + '" ' + (extra || '') + '></div>'; }
    var ini = ((v.fn || ' ').charAt(0) + (v.ln || ' ').charAt(0)).trim().toUpperCase();
    o.innerHTML = '<style>' + CSS + '</style><div class="sbb" role="dialog" aria-label="Build my site"><div class="sbhd"><b>Build my site</b><button type="button" class="sbx" aria-label="Close">&times;</button></div>' +
      '<div class="sbpn" data-p="form"><div class="sbes"><img src="/assets/esther-face.png" alt=""><span>Your license filled most of this in. Check it, add your photo, and tap Build. Everything else in Set up can wait.</span></div>' +
      '<div class="sblb">Light or dark</div><div class="sblk"><button type="button" data-tpl="paper" aria-pressed="true"><i style="background:linear-gradient(#FBFAF7 55%,#F5A524 55% 65%,#FBFAF7 65%)"></i><span>Light<br><small style="font-weight:500;opacity:.7">Clean and bright</small></span></button><button type="button" data-tpl="storm" aria-pressed="false"><i style="background:linear-gradient(#0F1115 55%,#F5A524 55% 65%,#0F1115 65%)"></i><span>Dark<br><small style="font-weight:500;opacity:.7">Dark and bold</small></span></button></div>' +
      '<div class="sblb">Your details</div><div class="sbg2">' + inp('fn', 'First name', v.fn, 'text', 'autocomplete="given-name"') + inp('ln', 'Last name', v.ln, 'text', 'autocomplete="family-name"') +
      inp('ph', 'Mobile number', v.ph, 'tel', 'autocomplete="tel" placeholder="(555) 555-5555"') + inp('em', 'Email', v.em, 'email', 'autocomplete="email"') +
      inp('ci', 'City or county you serve', v.ci) + inp('st', 'State', v.st, 'text', 'maxlength="2" style="text-transform:uppercase"') +
      '<div class="sbf"><label for="sb_lt">License type</label><select id="sb_lt">' + ['Public adjuster', 'Public adjuster apprentice', 'Other'].map(function (x) { return '<option' + (x === v.lt ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></div>' + inp('lic', 'License number', v.lic) + '</div>' +
      '<div class="sbph"><span class="sbav"' + (ph ? ' style="background-image:url(\'' + esc(ph) + '\')"' : '') + '>' + (ph ? '' : esc(ini)) + '</span><div><b>Your photo</b><small>' + (ph ? 'This photo goes on your site and every card you send.' : 'Homeowners reach out to the face they trust. Required.') + '</small></div><button type="button" class="sbsm" data-sbph>' + (ph ? 'Change' : 'Add my photo') + '</button></div>' +
      '<label class="sbck"><input type="checkbox" id="sb_c1"><span>Optional: text me my sign-up code and alerts about my ClaimTract account at this number. Msg &amp; data rates may apply. Message frequency varies. Reply STOP to opt out, HELP for help. Consent is not required to use or buy ClaimTract. <a href="/text-messaging/" target="_blank" rel="noopener">Text policy</a></span></label>' +
      '<label class="sbck"><input type="checkbox" id="sb_c2"><span>I agree to the <a href="/terms/" target="_blank" rel="noopener">terms of use</a>, <a href="/privacy/" target="_blank" rel="noopener">privacy policy</a>, <a href="/data-processing/" target="_blank" rel="noopener">data processing addendum</a> and <a href="/content-distribution/" target="_blank" rel="noopener">content distribution authorization</a>.</span></label>' +
      '<div class="sber" aria-live="polite"></div><button type="button" class="sbgo" data-sbgo>Build my site</button></div>' +
      '<div class="sbpn" data-p="code" hidden><div class="sbes"><img src="/assets/esther-face.png" alt=""><span data-cto>Your site goes out under your license, so we sent a 6-digit code to your email. Type it here.</span></div><input class="sbcd" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="6-digit code"><div class="sber" aria-live="polite"></div><button type="button" class="sbag">Send it again</button><button type="button" class="sbsm" data-sbback style="width:100%;margin-top:6px">Back to my details</button></div>' +
      '<div class="sbpn" data-p="done" hidden><div class="sbdn"></div></div></div>';
    (document.getElementById('app') || document.body).appendChild(o);
    track('app_build_open', real() ? 'real' : 'sample');
    function $(s) { return o.querySelector(s); }
    function pane(n) { [].forEach.call(o.querySelectorAll('.sbpn'), function (p) { p.hidden = p.dataset.p !== n; }); o.querySelector('.sbb').scrollTop = 0; }
    function close() { clearInterval(S && S.tm); o.remove(); try { if (window.__ctSetup && window.__ctSetup.refresh) window.__ctSetup.refresh(); } catch (e) {} }
    o.addEventListener('click', function (e) {
      if (e.target === o || e.target.closest('.sbx') || e.target.closest('[data-sbclose]')) return close();
      var t = e.target.closest('[data-tpl]'); if (t) { S.tpl = t.dataset.tpl; [].forEach.call(o.querySelectorAll('[data-tpl]'), function (b) { b.setAttribute('aria-pressed', String(b === t)); }); return; }
      if (e.target.closest('[data-sbph]')) return pick();
      if (e.target.closest('[data-sbgo]')) return build();
      if (e.target.closest('[data-sbback]')) { clearInterval(S.tm); pane('form'); return; }
      if (e.target.closest('[data-sbcopy]')) { var u = e.target.closest('[data-sbcopy]').dataset.sbcopy, b = e.target.closest('[data-sbcopy]'); try { navigator.clipboard.writeText(u).then(function () { b.textContent = 'Copied'; }); } catch (x) { prompt('Copy your link', u); } }
    });
    o.addEventListener('input', function (e) { if (e.target.classList) e.target.classList.remove('sbbad'); });

    /* tracking link: the builder's lead lookup fills anything still empty */
    if (S.ld) fetch('/api/pages/lead/' + encodeURIComponent(S.ld)).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d || !d.ok || !document.contains(o)) return;
      var M = { fn: d.first, ln: d.last, ci: d.city, st: d.state || 'FL', lic: d.license, ph: d.phone, em: d.email };
      Object.keys(M).forEach(function (k) { var el = $('#sb_' + k); if (el && M[k] && !el.value) el.value = String(M[k]).slice(0, 80); });
      S.leadData = d; track('lead_prefill', S.ld);
    }).catch(function () {});

    function pick() {
      var i = document.createElement('input'); i.type = 'file'; i.accept = 'image/png,image/jpeg,image/webp';
      i.onchange = function () { var f = i.files && i.files[0]; if (!f) return; if (f.size > 12e6) { $('.sber').textContent = 'Your photo must be under 12 MB.'; return; } S.head = f; var a = $('.sbph .sbav'); a.textContent = ''; a.style.backgroundImage = 'url(' + URL.createObjectURL(f) + ')'; $('[data-sbph]').textContent = 'Change'; $('.sbph small').textContent = 'Added. It goes on your site and every card you send.'; $('.sbph').classList.remove('sbbad'); };
      i.click();
    }
    function val(k) { var e = $('#sb_' + k); return e ? e.value.trim() : ''; }
    function bad(k, msg) { var e = k === 'photo' ? $('.sbph') : k === 'c2' ? $('#sb_c2').closest('.sbck') : $('#sb_' + k); pane('form'); if (e) { e.classList.add('sbbad'); try { e.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (x) {} if (e.focus && k !== 'photo') setTimeout(function () { try { e.focus(); } catch (x) {} }, 250); } $('[data-p=form] .sber').textContent = msg; }
    function check() {
      var need = [['fn', 'Add your first name.'], ['ln', 'Add your last name.'], ['ph', 'Add your mobile number.'], ['em', 'Add your email.'], ['ci', 'Add the city or county you serve.'], ['st', 'Add your state.'], ['lic', 'Add your license number.']];
      for (var i = 0; i < need.length; i++) { if (!val(need[i][0])) { bad(need[i][0], need[i][1]); return false; } }
      if (val('ph').replace(/\D/g, '').length < 10) { bad('ph', 'Your mobile number needs 10 digits.'); return false; }
      if (!/^\S+@\S+\.\S+$/.test(val('em'))) { bad('em', 'That email doesn\'t look right.'); return false; }
      if (!S.head && !photoNow()) { bad('photo', 'Add your photo. Homeowners reach out to the face they trust.'); return false; }
      if (!$('#sb_c2').checked) { bad('c2', 'Tick the agreement to build your site.'); return false; }
      return true;
    }
    function btn(t, dis) { var b = $('[data-sbgo]'); b.textContent = t; b.disabled = !!dis; }

    /* 1. the builder's email code. A missing route or an error skips it, exactly like the builder. */
    function verify(cb) {
      if (S.vtok || !real()) return cb();
      var base = '/api/pages/verify/email/';
      function post(p, x) { x.lead = S.ld || ''; return fetch(base + p, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(x) }).then(function (r) { if (!r.ok) throw r.status; return r.json(); }); }
      function send(first) {
        return post('send', { email: val('em') }).then(function (d) {
          if (!d || !d.ok) throw 'nok'; S.sent = Date.now(); track('verify_send', 'email');
          if (first) { $('[data-cto]').textContent = 'Your site goes out under your license, so we sent a 6-digit code to ' + (d.sent_to || val('em')) + '. Type it here.'; pane('code'); setTimeout(function () { try { $('.sbcd').focus(); } catch (x) {} }, 150); }
          cool();
        }).catch(function (e) { if (first) { track(e === 404 ? 'verify_skip_noroute' : 'verify_skip_err', 'email'); cb(); } });
      }
      function cool() { var a = $('.sbag'); a.disabled = true; clearInterval(S.tm); S.tm = setInterval(function () { var s = 30 - Math.floor((Date.now() - S.sent) / 1000); if (s <= 0) { clearInterval(S.tm); a.disabled = false; a.textContent = 'Send it again'; } else a.textContent = 'Send it again (' + s + ')'; }, 500); }
      $('.sbag').onclick = function () { $('[data-p=code] .sber').textContent = ''; send(false); };
      var i = $('.sbcd'), busy = 0;
      i.value = ''; i.oninput = function () {
        var d = i.value.replace(/\D/g, '').slice(0, 6); if (i.value !== d) i.value = d; $('[data-p=code] .sber').textContent = '';
        if (d.length === 6 && !busy) { busy = 1; i.disabled = true;
          post('check', { code: d }).then(function (r) { if (r && r.ok && r.verified) { S.vtok = r.vtoken || ''; track('verify_ok', 'email'); clearInterval(S.tm); pane('form'); cb(); } else throw 'bad'; })
            .catch(function () { $('[data-p=code] .sber').textContent = 'That code didn\'t match. Check the email and try again.'; i.value = ''; track('verify_bad', 'email'); })
            .then(function () { busy = 0; i.disabled = false; }); }
      };
      btn('Sending your code...', true);
      send(true).then(function () { btn('Build my site'); });
    }

    function build() {
      $('[data-p=form] .sber').textContent = '';
      if (!check()) return;
      if (!real()) {
        btn('Building your website...', true); track('app_build_sample', '');
        setTimeout(function () { btn('Sending your photos...', true); }, 700);
        setTimeout(function () { done({ page_url: 'https://claimtract.app/cedric-moore/' }, true); }, 1500);
        return;
      }
      verify(submit);
    }
    function submit() {
      var TEST = /[?&]test=1\b/.test(location.search);
      btn('Building your website...', true);
      var m = me() || {}, p = m.profile || {};
      var F = {}; ['fn', 'ln', 'ph', 'em', 'ci', 'st', 'lt', 'lic'].forEach(function (k) { var x = val(k); if (x) F[k] = k === 'st' ? x.toUpperCase() : x; });
      /* anything the adjuster already saved in Set up rides along under the builder's names */
      var kv = known(); if (kv.dfs) F.dfs = kv.dfs; if (kv.lsy) F.lsy = kv.lsy;
      ['ab', 'ar', 'hrs', 'rpl', 'oad', 'yt', 'ytt', 'bk'].forEach(function (k) { if (p[k]) F[k] = String(p[k]); });
      if (!F.ab && p.story) F.ab = String(p.story).slice(0, 2600); if (!F.ar && p.service_area) F.ar = String(p.service_area);
      Object.keys(p).forEach(function (k) { if (/^(so_[a-z]+|ll[0-4]|lu[0-4])$/.test(k) && p[k]) F[k] = String(p[k]); });
      if (F.ph) { var pd = F.ph.replace(/\D/g, ''); if (pd.length === 11 && pd.charAt(0) === '1') pd = pd.slice(1); F.ph = pd; }
      if (S.ld) F.call_id = 'c:' + S.ld; else if (qs().get('lid')) F.call_id = qs().get('lid');
      if (S.vtok) F.verify_token = S.vtok; var ref = (qs().get('ref') || '').slice(0, 80); if (ref) F.referred_by = ref;
      F.setup_choice = 'later'; try { F.timezone = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
      var c1 = $('#sb_c1');
      var consent = { c1: c1.checked, c2: $('#sb_c2').checked, consent_time: new Date().toISOString(), consent_version: '2026-12-04-page-v2', consent_text: c1.nextElementSibling.textContent.trim() };
      var specs = Array.isArray(p.specs) ? p.specs : (p.specs ? String(p.specs).split(/\s*,\s*/) : []), langs = Array.isArray(p.langs) && p.langs.length ? p.langs : ['English'];
      var body = { fields: F, tpl: S.tpl, voice: 'thorough', specs: specs, langs: langs, consent: consent, source: 'app' }; if (TEST) body.test = true;
      var tok = S.tok || null, res, skipped = 0;
      function headBlob() {
        if (S.head) return Promise.resolve(S.head);
        var src = photoNow(); if (!src) return Promise.resolve(null);
        return fetch(src, { credentials: 'include' }).then(function (r) { return r.ok ? r.blob() : null; }).then(function (b) { return b && /^image\//.test(b.type) ? b : null; }).catch(function () { return null; });
      }
      (tok ? Promise.resolve({ ok: true, token: tok }) : api('/api/pages/draft', body)).then(function (j) {
        if (!j.ok) throw { m: j.error, f: j.field }; tok = S.tok = j.token;
        return headBlob().then(function (f) {
          if (!f) return; btn('Sending your photo...', true);
          return shrink(f).then(function (bl) { return api('/api/pages/draft/' + tok + '/photo?kind=head', bl, bl.type || 'image/jpeg'); }).then(function (r) { if (!r.ok) skipped++; }, function () { skipped++; });
        });
      }).then(function () {
        btn('Building your website...', true);
        return api('/api/pages/draft/' + tok + '/approve', {});
      }).then(function (j) {
        if (!j.ok) throw { m: j.error, f: j.field }; res = j;
        if (j.test) return null;
        var d = (F.ph || '').replace(/\D/g, '');
        var pl = { firstName: F.fn || '', lastName: F.ln || '', phone: { value: '+1' + d }, email: { value: F.em || '' }, textField: F.ci || '', textField1: (F.st || '').toUpperCase(),
          license: F.lic || '', type: F.lt || '', source: 'app-build', channel: 'text', consent_time: consent.consent_time, clicked: 'no', consent_version: consent.consent_version, consent_text: consent.consent_text, consent_url: location.href, consent_ua: navigator.userAgent,
          link: j.page_url || ('https://claimtract.app/' + (j.slug || '')), background: 'none' };
        if (F.call_id) pl.call_id = F.call_id; if (F.referred_by) pl.referred_by = F.referred_by; if (F.timezone) pl.hidden4 = F.timezone;
        return fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(pl) }).catch(function () {});
      }).then(function () {
        track(res.test ? 'app_build_test_ok' : 'app_build', '');
        S.tok = null;
        /* the photo picked here is also the app's photo (one photo, one place) */
        var ph = (!res.test && S.head) ? shrink(S.head).then(function (bl) { return fetch('/api/app/me/photo', { method: 'POST', credentials: 'include', headers: { 'X-CT-App': '1', 'Content-Type': bl.type || 'image/jpeg' }, body: bl }); }).catch(function () {}) : Promise.resolve();
        return ph.then(function () {
          return fetch('/api/app/me', { credentials: 'include', headers: { 'X-CT-App': '1' } }).then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok && C && C.hydrate) C.hydrate(j); }).catch(function () {});
        });
      }).then(function () { done(res, false, skipped); })
        .catch(function (e) {
          btn('Build my site'); track('app_build_fail', '');
          var M = { phone: 'ph', first_name: 'fn', last_name: 'ln', city: 'ci', state: 'st', license: 'lic', license_number: 'lic', license_type: 'lt', email: 'em', fn: 'fn', ln: 'ln', ph: 'ph', ci: 'ci', st: 'st', lic: 'lic', lt: 'lt', em: 'em' };
          var msg = (e && e.m) || 'That didn\'t go through. Check your connection and tap Build my site again.', f = e && e.f && M[e.f];
          if (!f && e && e.m) { var t = e.m.toLowerCase(); f = /phone/.test(t) ? 'ph' : /license/.test(t) ? 'lic' : /first name/.test(t) ? 'fn' : /last name/.test(t) ? 'ln' : /city/.test(t) ? 'ci' : /state/.test(t) ? 'st' : /email/.test(t) ? 'em' : null; }
          if (f) { S.tok = null; bad(f, msg); } else $('[data-p=form] .sber').textContent = msg;
        });
    }
    function done(j, sample, skipped) {
      var url = j.page_url || (j.would && j.would.page_url) || ('https://claimtract.app/' + (j.slug || '') + '/'), msg;
      if (sample) msg = 'This is the sample, so nothing was saved. On your account, this builds your site and its first pages in about a minute.';
      else if (j.test) msg = 'TEST MODE: nothing was published. The server says this site would be "' + ((j.would && j.would.status) || 'live') + '" at ' + url + '.';
      else if (j.status === 'held') msg = 'Your website is built. One more look on our side before it goes live, because that license already has a page. We\'ll notify you as soon as it\'s up.';
      else msg = 'Only people you send the link to can see it for now. It stays off Google until you make it yours here in the app, and then it goes public.';
      if (skipped) msg += ' Your photo didn\'t make it over this connection. Add it again under Your photo in Set up.';
      $('.sbdn').innerHTML = '<div style="font-size:30px">&#10003;</div><h3>Your site is built.</h3><p>' + esc(msg) + '</p><a class="sbu" href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(url.replace(/^https?:\/\//, '')) + '</a><div class="sbr"><a class="sbo" href="' + esc(url) + '" target="_blank" rel="noopener">Open my site</a><button type="button" class="sbc" data-sbcopy="' + esc(url) + '">Copy my link</button></div><button type="button" class="sbsm" data-sbclose style="width:100%;margin-top:8px;min-height:44px">Back to Set up</button>';
      if (sample) { try { localStorage.setItem('ct_sb_sample', '1'); } catch (e) {} }
      pane('done');
    }
  }
  window.ctSiteBuild = { open: open };

  /* every in-app "Build my system" link opens Set up with this sheet, instead of /free/build/ */
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-sbuild]'); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    try { if (C && C.go && (!C.cur || C.cur() !== 'setup')) C.go('setup'); } catch (x) {}
    setTimeout(open, 60);
  }, true);
})();
