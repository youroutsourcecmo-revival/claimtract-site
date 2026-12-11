/* ClaimTract "add to home screen" sheet.
   Include:  <script src="/assets/ct-install.js" data-title="..." data-sub="..." defer></script>
   Show it:  window.ctInstall.show()      (shows only if not already saved, and not dismissed this visit)
   Options:  data-title, data-sub (text), data-force="1" (ignore saved/dismissed, for testing)
   Behaviour: shows every visit until the page is opened from the home screen. On Android it offers a
   one-tap button when the browser allows it; otherwise it shows the steps for that phone and browser. */
(function () {
  var me = document.currentScript || {};
  var ds = (me.dataset) || {};
  var qs = location.search;
  var FORCE = ds.force === '1' || /[?&]ctinstall=1/.test(qs);
  var KEY = 'ctInstall:' + location.pathname.split('/').slice(0, 2).join('/');
  var ua = navigator.userAgent || '';
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/.test(ua);
  var iosChrome = isIOS && /CriOS/.test(ua);
  var iosFirefox = isIOS && /FxiOS/.test(ua);
  var iosEdge = isIOS && /EdgiOS/.test(ua);
  var deferred = null;

  function saved() {
    try { if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) return true; } catch (e) {}
    try { return localStorage.getItem(KEY) === 'saved'; } catch (e) { return false; }
  }
  function dismissed() { try { return sessionStorage.getItem(KEY) === 'no'; } catch (e) { return false; } }
  function mark(store, val) { try { store.setItem(KEY, val); } catch (e) {} }

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; });
  window.addEventListener('appinstalled', function () { mark(localStorage, 'saved'); close(); });

  var ICON_SHARE = '<svg width="34" height="40" viewBox="0 0 34 40" fill="none" stroke="#2F7BF6" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3v22M10 10l7-7 7 7"/><path d="M11 15H5v22h24V15h-6"/></svg>';
  var ICON_PLUS = '<svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true"><rect x="1" y="1" width="34" height="34" rx="8" fill="#5B6068"/><path d="M18 10v16M10 18h16" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/></svg>';
  var ICON_DOTS = '<svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true"><rect x="1" y="1" width="34" height="34" rx="8" fill="#5B6068"/><circle cx="18" cy="10" r="2.6" fill="#fff"/><circle cx="18" cy="18" r="2.6" fill="#fff"/><circle cx="18" cy="26" r="2.6" fill="#fff"/></svg>';

  function steps() {
    if (isIOS) {
      var where = iosChrome ? "next to the address bar at the top" : (iosFirefox || iosEdge) ? "in the menu" : "on the menu bar below";
      return [[ICON_SHARE, "1) Press the 'Share' button " + where + "."], [ICON_PLUS, "2) Press 'Add to Home Screen'."]];
    }
    return [[ICON_DOTS, "1) Tap the menu (the three dots) at the top right."], [ICON_PLUS, "2) Tap 'Add to Home screen' or 'Install app'."]];
  }

  var root = null;
  var AU = null;
  function close() { try { if (AU) { AU.pause(); AU = null; } } catch (e) {} try { window.__ctSetup && window.__ctSetup.refresh && setTimeout(window.__ctSetup.refresh, 250); } catch (e) {} if (root) { root.style.opacity = '0'; var r = root; setTimeout(function () { r.remove(); }, 220); root = null; } }

  var EST = '';
  function build() {
    var title = ds.title || 'Add ClaimTract to your home screen';
    var sub = ds.sub || 'ClaimTract works like an app. Add it to your home screen to open it full screen, one tap away.';
    root = document.createElement('div');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-label', title);
    root.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45);opacity:0;transition:opacity .2s;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased';
    var oneTap = isAndroid && deferred;
    var body = oneTap
      ? '<button type="button" data-a="go" style="width:100%;min-height:48px;margin-top:6px;border:0;border-radius:12px;background:#2F7BF6;color:#fff;font:inherit;font-size:17px;font-weight:600;cursor:pointer">Add to Home Screen</button>'
      : steps().map(function (s) {
          return '<div style="display:flex;align-items:center;gap:18px;padding:12px 0"><span style="flex:none;width:44px;display:flex;justify-content:center">' + s[0] + '</span><span style="font-size:clamp(15px,4.2vw,17px);font-weight:600;line-height:1.35;color:#5B6068">' + s[1] + '</span></div>';
        }).join('');
    root.innerHTML =
      '<div style="width:min(100% - 20px,520px);margin:0 auto calc(10px + env(safe-area-inset-bottom));border-radius:18px;background:rgba(242,242,247,.97);box-shadow:0 10px 40px rgba(0,0,0,.35);overflow:hidden;transform:translateY(16px);transition:transform .25s">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 18px 14px;border-bottom:1px solid rgba(60,60,67,.18)">' +
          '<b style="font-size:clamp(17px,4.8vw,20px);font-weight:600;color:#1C1C1E;line-height:1.25">' + title + '</b>' +
          '<button type="button" data-a="x" style="flex:none;border:0;background:none;color:#2F7BF6;font:inherit;font-size:17px;padding:6px 0 6px 8px;cursor:pointer">Cancel</button>' +
        '</div>' +
        (EST ? '<div style="display:flex;gap:10px;align-items:flex-start;margin:12px 14px 4px;padding:10px 12px;border-radius:14px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.08)"><img src="/assets/esther-face.png" alt="" style="width:32px;height:32px;border-radius:50%;flex:none"><span style="font-size:clamp(14px,3.9vw,15px);line-height:1.42;color:#1C1C1E">' + EST + '</span></div>' : '<div style="padding:14px 18px 6px;font-size:clamp(14px,4vw,16px);line-height:1.45;color:#6B6F76;border-bottom:1px solid rgba(60,60,67,.12);margin:0 0 4px">' + sub + '</div>') +
        '<div style="padding:4px 18px 10px">' + body + '</div>' +
        '<button type="button" data-a="done" style="display:block;margin:0 auto 12px;border:0;background:none;color:#8A8E95;font:inherit;font-size:13px;padding:6px 10px;cursor:pointer">I already saved it</button>' +
      '</div>';
    root.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-a]') : null;
      var act = a && a.getAttribute('data-a');
      if (act === 'x' || e.target === root) { mark(sessionStorage, 'no'); close(); }
      else if (act === 'done') { mark(localStorage, 'saved'); close(); }
      else if (act === 'go' && deferred) {
        deferred.prompt();
        deferred.userChoice.then(function (r) { if (r && r.outcome === 'accepted') mark(localStorage, 'saved'); deferred = null; close(); });
      }
    });
    document.body.appendChild(root);
    requestAnimationFrame(function () { root.style.opacity = '1'; root.firstChild.style.transform = 'none'; });
  }

  window.ctInstall = {
    show: function () {
      if (root) return;
      if (!FORCE && (saved() || dismissed())) return;
      if (!FORCE && !isIOS && !isAndroid) return; // phones only
      build();
    },
    /* Finish your setup, job one (Ezekiel Dec 11): opens on any device, with Esther's note on top */
    open: function (esther) { if (root) return; EST = esther || ''; build(); /* Dec 12 (founder): Esther says her line out loud, unless explainers are switched off */ if (EST) { try { if (localStorage.getItem('ct_exp_off') !== '1') { AU = new Audio('/assets/esther/save-home.mp3?v=1'); var pp = AU.play(); if (pp && pp.catch) pp.catch(function () {}); } } catch (e) {} } },
    isSaved: function () { return saved(); },
    soon: function (ms) { setTimeout(function () { window.ctInstall.show(); }, ms || 6000); },
    reset: function () { try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); } catch (e) {} }
  };
  if (FORCE && /[?&]ctinstall=1/.test(qs)) addEventListener('load', function () { window.ctInstall.show(); });
})();
