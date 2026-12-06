/* ClaimTract delivery: the same page on every device.
   Desktop/laptop: a QR code that opens the app on the adjuster's phone.
   Phone (in the browser): "Open as my app" pops the app out on its own page,
   then the add-to-home-screen sheet (ct-install.js) walks him through saving it.
   Installed (opened from the home screen): nothing shows. Dec 6, 2026. */
(function () {
  function standalone() { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone; } catch (e) { return false; } }
  if (standalone()) return;
  var qs = location.search, popped = /[?&]app=1\b/.test(qs);
  var target = location.origin + '/free/app/?app=1' + (/[?&]demo=1\b/.test(qs) ? '&demo=1' : '');
  var phone = Math.min(screen.width, screen.height) < 760 && ('ontouchstart' in window || navigator.maxTouchPoints > 0);
  var css = document.createElement('style');
  css.textContent =
    '.dlv-pop{position:fixed;top:max(10px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:9998;display:flex;align-items:center;gap:7px;padding:8px 14px;border:0;border-radius:999px;background:#F5B700;color:#111;font:700 13px Inter,-apple-system,Arial,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.35);cursor:pointer}' +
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
      return;
    }
    if (window.innerWidth < 1000 || typeof qrcode !== 'function') return;
    try { if (sessionStorage.getItem('dlv_qr_x') === '1') return; } catch (e) {}
    var q = qrcode(0, 'M'); q.addData(target); q.make();
    var box = document.createElement('div');
    box.className = 'dlv-qr';
    box.innerHTML = '<button type="button" aria-label="Close">&times;</button><b>Put it on your phone</b><img alt="Scan to open ClaimTract on your phone" src="' + q.createDataURL(5, 2) + '"><small>Point your phone camera here</small>';
    box.querySelector('button').onclick = function () { box.remove(); try { sessionStorage.setItem('dlv_qr_x', '1'); } catch (e) {} };
    document.body.appendChild(box);
  });
})();
