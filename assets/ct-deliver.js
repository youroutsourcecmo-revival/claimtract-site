/* ClaimTract delivery: the same page on every device.
   Desktop/laptop: a QR code that opens the app on the adjuster's phone.
   Phone (in the browser): "Open as my app" pops the app out on its own page,
   then the add-to-home-screen sheet (ct-install.js) walks him through saving it.
   Installed (opened from the home screen): nothing shows. Dec 6, 2026. */
(function () {
  function api(m, u, b) { var h = { 'X-CT-App': '1' }; if (b) h['Content-Type'] = 'application/json'; return fetch(u, { method: m, credentials: 'include', headers: h, body: b ? JSON.stringify(b) : undefined }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; j._s = r.status; return j; }); }); }
  /* One-time sign-in: the desktop QR carries ?qr=<code>; the phone trades it for its own session, once. */
  var qm = location.search.match(/[?&]qr=([^&]+)/);
  if (qm) {
    var clean = location.pathname + location.search.replace(/([?&])qr=[^&]+&?/, '$1').replace(/[?&]$/, '') + location.hash;
    api('POST', '/api/app/qr-signin', { code: decodeURIComponent(qm[1]) }).then(function (j) {
      if (j.ok) { location.replace(clean); return; }
      var sc = function () {
        var d = document.createElement('div');
        d.style.cssText = 'position:fixed;inset:0;z-index:10000;background:#0F1115;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;font:15px/1.4 Inter,-apple-system,Arial,sans-serif';
        d.innerHTML = '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#F5B700" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 14v7h-7"/></svg><b style="font-size:18px">This code expired</b><span style="color:#aab">Scan a fresh one from your computer.</span><button type="button" style="margin-top:6px;padding:10px 18px;border:0;border-radius:999px;background:#F5B700;color:#111;font-weight:700">Open the app</button>';
        d.querySelector('button').onclick = function () { location.replace(clean); };
        document.body.appendChild(d);
      };
      if (document.body) sc(); else document.addEventListener('DOMContentLoaded', sc);
    });
    return;
  }
  function standalone() { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone; } catch (e) { return false; } }
  if (standalone()) return;
  /* Dec 11 (founder): inside another page's frame (the sales page's embedded app preview) the pill would sit on the board's top; it shows only in the app itself */
  var framed = false; try { framed = window.top !== window.self; } catch (e) { framed = true; }
  if (framed) return;
  var qs = location.search, popped = /[?&]app=1\b/.test(qs);
  var target = location.origin + '/free/app/?app=1' + ((/[?&]demo=1\b/.test(qs)||/^\/backoffice\/sampleadjuster/.test(location.pathname)) ? '&demo=1' : '');
  var phone = Math.min(screen.width, screen.height) < 760 && ('ontouchstart' in window || navigator.maxTouchPoints > 0);
  var css = document.createElement('style');
  css.textContent =
    '.dlv-pop{position:fixed;top:max(10px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:9998;display:flex;align-items:center;gap:7px;padding:8px 14px;border:0;border-radius:999px;background:#F5B700;color:#111;font:700 13px Inter,-apple-system,Arial,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.35);cursor:pointer}.dlv-pop.mini{left:auto;right:10px;transform:none;top:auto;bottom:calc(134px + env(safe-area-inset-bottom));padding:9px;font-size:0;gap:0;opacity:.9}' +
    '.dlv-qr{position:fixed;left:18px;bottom:70px;z-index:9998;width:176px;background:#fff;color:#111;border-radius:16px;padding:12px;box-shadow:0 12px 34px rgba(0,0,0,.35);font:12px/1.35 Inter,-apple-system,Arial,sans-serif;text-align:center}' +
    '.dlv-qr b{display:block;font-size:13px;margin-bottom:6px}.dlv-qr img{width:150px;height:150px;display:block;margin:0 auto 6px}.dlv-qr small{color:#555}' +
    '.dlv-qr button{position:absolute;top:4px;right:6px;border:0;background:none;font-size:16px;color:#888;cursor:pointer}';
  document.head.appendChild(css);
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    if (phone) {
      if (popped) { var tries = 0, t = setInterval(function () { if (window.ctInstall) { clearInterval(t); setTimeout(function () { window.ctInstall.show(); }, 900); } else if (++tries > 40) clearInterval(t); }, 150); return; }
      var b = document.createElement('button');
      b.className = 'dlv-pop'; b.type = 'button';
      b.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M10 14L21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>Open as my app';
      b.onclick = function () { location.href = target; };
      document.body.appendChild(b);
      setTimeout(function () { b.classList.add('mini'); b.setAttribute('aria-label', 'Open as my app'); }, 6000);
      return;
    }
    if (window.innerWidth < 1000 || typeof qrcode !== 'function') return;
    try { if (sessionStorage.getItem('dlv_qr_x') === '1') return; } catch (e) {}
    var box = document.createElement('div'), timer;
    box.className = 'dlv-qr';
    function draw(url, signed) {
      var q = qrcode(0, 'M'); q.addData(url); q.make();
      box.innerHTML = '<button type="button" aria-label="Close">&times;</button><b>Put it on your phone</b><img alt="Scan to open ClaimTract on your phone" src="' + q.createDataURL(5, 2) + '"><small>' + (signed ? 'Point your phone camera here. It signs you in.' : 'Point your phone camera here') + '</small>';
      box.querySelector('button').onclick = function () { clearTimeout(timer); box.remove(); try { sessionStorage.setItem('dlv_qr_x', '1'); } catch (e) {} };
      if (!box.parentNode) document.body.appendChild(box);
    }
    function fresh() {
      if ((/[?&]demo=1\b/.test(qs)||/^\/backoffice\/sampleadjuster/.test(location.pathname))) { draw(target, false); return; }
      api('POST', '/api/app/qr-code').then(function (j) {
        if (j.ok && j.url) { draw(j.url, true); timer = setTimeout(fresh, Math.max(60, (j.expires_in || 600) - 60) * 1000); }
        else draw(target, false);
      }, function () { draw(target, false); });
    }
    fresh();
  });
})();
