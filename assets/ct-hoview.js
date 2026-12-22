/* "See what <name> sees" (Ezekiel, Dec 11: "I just created the binder. I need to see what the homeowner sees.")
   The adjuster's claim folder sheet has one eye button near the top. It opens the homeowner's own claim folder page
   (/binder/?c=sample&pv=1) with this person's name, claim, appointment and chat, so the adjuster sees exactly what lands on
   the homeowner's phone. Always a SAMPLE copy: nothing is sent, saved or marked as seen on the homeowner's side.
   Phones: a full-screen sheet with x. Laptop (the app in its phone frame): a second phone frame beside the app, with x.
   window.ctHoView.open({ first, full, claim, appt, adj, adjFull, photo, msgs }) */
(function () {
  'use strict';
  if (window.ctHoView) return;
  var css = document.createElement('style');
  css.textContent =
    '#hovw{position:fixed;inset:0;z-index:2147483000;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    '#hovw .hovs{position:absolute;inset:0;background:rgba(0,0,0,.55)}' +
    '#hovw .hovp{position:absolute;display:flex;flex-direction:column;background:#000;overflow:hidden}' +
    '#hovw .hovh{flex:none;display:flex;align-items:center;gap:8px;padding:max(6px,env(safe-area-inset-top)) 4px 6px 12px;background:#0B0B0D;color:#E9EDEF;border-bottom:1px solid #1F2226}' +
    '#hovw .hovh svg{flex:none;color:#F5A524}#hovw .hovh div{flex:1;min-width:0}#hovw .hovh b{display:block;font-size:14px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#hovw .hovh small{display:block;font-size:12px;color:#8696A0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#hovw .hovx{flex:none;width:36px;height:36px;border:0;border-radius:50%;background:transparent;color:#E9EDEF;font:400 28px/1 Inter,system-ui,sans-serif;display:grid;place-items:center;cursor:pointer}' +
    '#hovw .hovb{position:relative;flex:1;min-height:0;overflow:hidden;background:#000}' +
    '#hovw iframe{position:absolute;left:0;top:0;border:0;background:#000;transform-origin:0 0}' +
    '#hovw.dk .hovs{background:rgba(0,0,0,.28)}' +
    '#hovw.dk .hovp{padding:10px;border-radius:46px;background:#0B0B0D;box-shadow:0 24px 50px rgba(0,0,0,.35),inset 0 0 0 2px #3A3A3C}' +
    '#hovw.dk .hovh{border-radius:36px 36px 0 0;padding:8px 6px 6px 18px}' +
    '#hovw.dk .hovb{border-radius:0 0 36px 36px}';
  document.head.appendChild(css);
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var EYE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
  var el = null;
  function phone() { return innerWidth < 768; }
  /* the app's own phone on a laptop: the tallest visible .app box that is narrower than the window */
  function appBox() { var a = document.querySelector('.app'); if (!a) return null; var r = a.getBoundingClientRect(); return r.width > 0 && r.width < innerWidth - 200 ? r : null; }
  function place() {
    if (!el) return;
    var p = el.querySelector('.hovp'), b = el.querySelector('.hovb'), f = el.querySelector('iframe'), h = el.querySelector('.hovh');
    el.classList.toggle('dk', !phone());
    var W, H;
    if (phone()) { p.style.cssText = 'left:0;top:0;right:0;bottom:0'; W = innerWidth; H = innerHeight - h.offsetHeight; }
    else {
      var r = appBox(), ph = Math.min(r ? r.height : innerHeight - 40, innerHeight - 24, 860), pw = Math.round((ph - 20 - 52) * 390 / 844) + 20, x, y;
      if (r && r.right + 24 + pw <= innerWidth - 8) x = r.right + 24; else if (r && r.left - 24 - pw >= 8) x = r.left - 24 - pw; else x = Math.round((innerWidth - pw) / 2);
      y = r ? Math.max(12, Math.round(r.top + (r.height - ph) / 2)) : Math.round((innerHeight - ph) / 2);
      p.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + pw + 'px;height:' + ph + 'px';
      W = pw - 20; H = ph - 20 - h.offsetHeight;
    }
    /* Ezeke Dec 13: never scale the homeowner's page up (a wide workspace made it huge); at most phone size, wider space just shows more */
    var k = Math.min(1, W / 390); f.style.width = Math.round(W / k) + 'px'; f.style.height = Math.ceil(H / k) + 'px'; f.style.transform = 'scale(' + k.toFixed(4) + ')';
  }
  function close() { if (!el) return; el.remove(); el = null; try { localStorage.removeItem('ct_hov'); } catch (e) {} removeEventListener('resize', place); removeEventListener('keydown', onKey); }
  function onKey(e) { if (e.key === 'Escape') close(); }
  function open(o) {
    o = o || {}; close();
    var first = String(o.first || o.full || 'Your client').split(' ')[0];
    try { localStorage.setItem('ct_hov', JSON.stringify({ first: first, claim: o.claim || '', appt: o.appt || '', adj: o.adj || 'Cedric', adjFull: o.adjFull || '', photo: o.photo || '', msgs: o.msgs || [], at: Date.now() })); } catch (e) {}
    el = document.createElement('div'); el.id = 'hovw'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'What ' + first + ' sees');
    el.innerHTML = '<div class="hovs" data-hovx></div><div class="hovp"><div class="hovh">' + EYE + '<div><b>What ' + esc(first) + ' sees</b><small>' + esc(first) + '’s phone · sample, nothing is sent</small></div><button type="button" class="hovx" data-hovx aria-label="Close">&times;</button></div>' +
      '<div class="hovb"><iframe title="' + esc(first) + '’s claim folder, as ' + esc(first) + ' sees it" src="/binder/?c=sample&pv=1&t=' + Date.now() + '"></iframe></div></div>';
    document.body.appendChild(el);
    el.addEventListener('click', function (e) { if (e.target.closest('[data-hovx]')) { e.preventDefault(); e.stopPropagation(); close(); } });
    addEventListener('resize', place); addEventListener('keydown', onKey);
    place(); setTimeout(place, 60);
  }
  window.ctHoView = { open: open, close: close, eye: EYE };
})();
