/* note 20261121-2225 (addendum 01:33, Ezekiel): the free Back office lives on the phone. On a laptop or desktop a free account sees one
   screen: "Your ClaimTract app lives on your phone", a QR code (made here in the browser by /vendor/qrcode.js, no paid service) that
   opens the app on his phone, and an Upgrade button that opens the same upgrade door the app already uses (Sophia's walkthrough).
   Phone = touch AND a narrow screen (shortest side 600px or less). Wide screen, or a mouse with no touch = laptop. Rechecked on resize.
   Paid plans, the sample app (?demo=1 or inside the /free phone frame) and the public website are untouched. Not airtight, on purpose. */
(function(){
  var APP_URL = 'https://claimtract.com/free/app/', el = null, upg = false;
  function st(){ try { return window.__ct && window.__ct.state ? window.__ct.state() : null; } catch (e) { return null; } }
  function touch(){ try { return (navigator.maxTouchPoints || 0) > 0 || 'ontouchstart' in window || matchMedia('(any-pointer:coarse)').matches; } catch (e) { return false; } }
  function laptop(){ var w = window.innerWidth || 0, h = window.innerHeight || 0; return !touch() || Math.min(w, h) > 600; }
  function qr(){
    try { var q = qrcode(0, 'M'); q.addData(APP_URL); q.make(); var n = q.getModuleCount(), m = 3, s = n + 2 * m, d = '';
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + (c + m) + ' ' + (r + m) + 'h1v1h-1z';
      return '<svg viewBox="0 0 ' + s + ' ' + s + '" shape-rendering="crispEdges" width="200" height="200" role="img" aria-label="QR code that opens your ClaimTract app"><rect width="100%" height="100%" fill="#fff"/><path fill="#111" d="' + d + '"/></svg>';
    } catch (e) { return ''; }
  }
  function build(){
    el = document.createElement('div'); el.id = 'ctlg'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Your ClaimTract app lives on your phone');
    el.innerHTML = '<style>#ctlg{position:fixed;inset:0;z-index:2147483000;background:#0F1115;color:#fff;display:flex;align-items:center;justify-content:center;padding:16px;font-family:Inter,system-ui,sans-serif;overflow:auto}' +
      '#ctlg .c{width:100%;max-width:420px;text-align:center}#ctlg img{width:76px;height:auto;margin:0 auto 4px;display:block}#ctlg .tg{display:block;font:500 12px Inter,system-ui,sans-serif;color:#8A8F99;margin:0 0 14px}#ctlg h1{font:800 24px/1.2 Inter,system-ui,sans-serif;margin:0 0 8px}' +
      '#ctlg p{font:500 15px/1.45 Inter,system-ui,sans-serif;color:#A9AEB7;margin:0 0 16px}#ctlg .q{display:inline-block;background:#fff;border-radius:16px;padding:10px;line-height:0}' +
      '#ctlg .u{display:block;font:600 13px Inter,system-ui,sans-serif;color:#A9AEB7;margin:10px 0 22px;letter-spacing:.02em}#ctlg .l{border-top:1px solid #2A2D33;padding-top:18px}' +
      '#ctlg .l b{display:block;font:700 15px/1.4 Inter,system-ui,sans-serif;color:#fff;margin-bottom:12px}#ctlg button{min-height:40px;max-height:40px;padding:0 22px;border:0;border-radius:12px;background:#F5A524;color:#111;font:800 15px Inter,system-ui,sans-serif;cursor:pointer}</style>' +
      '<div class="c"><img src="/assets/brand/ct-emblem-dark-sm.png" alt="ClaimTract"><span class="tg">The Public Adjuster Visibility System</span><h1>Your ClaimTract app lives on your phone</h1><p>Scan this with your phone\'s camera to open it there.</p>' +
      '<div class="q">' + qr() + '</div><span class="u">claimtract.com/free/app</span>' +
      '<div class="l"><b>Want it on your laptop too? That comes with ClaimTract.</b><button type="button" id="ctlgu">See my price</button></div></div>';
    el.querySelector('#ctlgu').onclick = function(){
      try { if (typeof window.__ctUpgrade === 'function') { upg = true; el.style.display = 'none'; window.__ctUpgrade(); return; } } catch (e) { /* fall through */ }
      location.href = '/free/walk/?app=1';
    };
    document.body.appendChild(el);
  }
  function check(){
    var s = st(); if (!s) return;
    if (upg && !document.getElementById('wlk')) upg = false; // walkthrough closed: the gate comes back
    var gate = !!(s.R && s.ME && s.plan === 'free' && !s.ME.acting_as && laptop() && !upg);
    if (gate && !el) build();
    if (el) el.style.display = gate ? 'flex' : 'none';
    document.documentElement.setAttribute('data-laptop-gate', gate ? '1' : '0');
  }
  window.addEventListener('resize', check);
  try { matchMedia('(any-pointer:coarse)').addEventListener('change', check); } catch (e) { /* old browsers: resize and the timer cover it */ }
  setInterval(check, 1000); check();
  window.__ctLaptopGate = { check: check, laptop: laptop };
})();
