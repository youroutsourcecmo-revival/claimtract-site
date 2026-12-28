/* Dec 28 (Ezekiel): ONE standard for showing the other person's phone in a demo, especially on a phone.
   Rule: on a phone, one phone is on screen at a time; the other person's phone slides over it, labeled with whose it is and marked Sample, the one behind dims.
   Every peek has a clear X, closes on a tap outside or Escape, text 14px+, buttons 44px, nothing cut off. Laptop: same card, centered, a little bigger.
   Use: ctPeek({name:'Denise', sub:'Sample, nothing is sent', body:'<html>', btn:'Open chat', onBtn:fn, onClose:fn}) ; ctPeek.close()
   Body helpers (classes): .pkb bubble (.pkb.me = their side, amber), .pkt typing dots, .pkv photo strip. */
(function () {
  'use strict';
  if (window.ctPeek) return;
  var css = document.createElement('style');
  css.textContent =
    '#ctpk{position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;background:rgba(0,0,0,.6);font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;animation:ctpkin .18s ease-out}' +
    '@keyframes ctpkin{from{opacity:0}to{opacity:1}}@keyframes ctpkup{from{transform:translateY(24px) scale(.98)}to{transform:none}}' +
    '#ctpk .pkw{position:relative;width:min(340px,100%);max-height:min(580px,calc(100% - 8px));display:flex;animation:ctpkup .22s ease-out}' +
    '#ctpk .pk{flex:1;min-width:0;display:flex;padding:9px;border-radius:46px;background:linear-gradient(135deg,#f6f7f9 0%,#c4c7cd 22%,#eceef1 48%,#aeb2b9 74%,#e9ebee 100%);box-shadow:0 24px 60px rgba(0,0,0,.55),inset 0 0 0 1.5px #fff,inset 0 0 0 3px #9da1a8}' +
    '#ctpk .pks{position:relative;flex:1;min-width:0;display:flex;flex-direction:column;background:#0B0C0F;border-radius:38px;color:#fff;overflow:hidden;box-shadow:inset 0 0 0 2px #000}' +
    '#ctpk .pki{flex:none;width:76px;height:22px;border-radius:12px;background:#000;margin:9px auto 0}' +
    '#ctpk .pkw>i{position:absolute;width:4px;border-radius:2px;background:linear-gradient(90deg,#9da1a8,#e9ebee 55%,#b3b7be)}' +
    '#ctpk .pkw>i.l{left:-3px}#ctpk .pkw>i.r{right:-3px;background:linear-gradient(270deg,#9da1a8,#e9ebee 55%,#b3b7be)}' +
    '#ctpk .pkw>i.m{top:88px;height:22px}#ctpk .pkw>i.u{top:128px;height:42px}#ctpk .pkw>i.d{top:182px;height:42px}#ctpk .pkw>i.p{top:150px;height:68px}' +
    '#ctpk .pkh{flex:none;display:flex;align-items:center;gap:8px;padding:6px 8px 6px 16px}' +
    '#ctpk .pkh div{flex:1;min-width:0}#ctpk .pkh em{display:block;font:800 12px/1.3 Inter,system-ui,sans-serif;font-style:normal;letter-spacing:.09em;text-transform:uppercase;color:#F5A524}#ctpk .pkh b{display:block;font:800 19px/1.25 Inter,system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#ctpk .pkh small{display:block;font:500 12.5px/1.3 Inter,system-ui,sans-serif;color:#8696A0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#ctpk .pkx{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:#E9EDEF;font:400 30px/1 Inter,system-ui,sans-serif;display:grid;place-items:center;cursor:pointer}' +
    '#ctpk .pkc{flex:1 1 auto;min-height:0;overflow-y:auto;padding:4px 12px 8px;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y}' +
    '#ctpk .pkb{max-width:88%;margin:6px 0;padding:8px 11px;border-radius:14px;font:14px/1.35 Inter,system-ui,sans-serif;background:#2A2E36;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden}' +
    '#ctpk .pkb.me{margin-left:auto;background:#F5A524;color:#14161A}' +
    '#ctpk .pkb img,#ctpk .pkv img{display:block;width:100%;border-radius:8px;margin-top:6px}' +
    '#ctpk .pkv{position:relative;height:150px;border-radius:12px;background:#222 center/cover;margin:6px 0;display:flex;align-items:flex-end}#ctpk .pkv b{display:block;width:100%;padding:8px 10px;font:700 14px/1.3 Inter,system-ui,sans-serif;background:linear-gradient(transparent,rgba(0,0,0,.75));border-radius:0 0 12px 12px}' +
    '#ctpk .pkt{display:inline-flex;gap:4px;padding:10px 12px;border-radius:14px;background:#2A2E36}#ctpk .pkt i{width:6px;height:6px;border-radius:50%;background:#fff;opacity:.5;animation:ctpkt 1s infinite}#ctpk .pkt i:nth-child(2){animation-delay:.2s}#ctpk .pkt i:nth-child(3){animation-delay:.4s}@keyframes ctpkt{50%{opacity:1}}' +
    '#ctpk .pkf{flex:none;padding:6px 12px 14px}#ctpk .pkn{display:block;width:100%;min-height:44px;border:0;border-radius:14px;background:#fff;color:#111;font:700 15px Inter,system-ui,sans-serif;cursor:pointer}';
  document.head.appendChild(css);
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var el = null, cb = null, ovf = null;
  function key(e) { if (e.key === 'Escape') close(); }
  function close() {
    if (!el) return; var f = cb; el.remove(); el = null; cb = null; removeEventListener('keydown', key); if (ovf !== null) { document.documentElement.style.overflow = ovf; ovf = null; }
    if (typeof f === 'function') { try { f(); } catch (e) {} }
  }
  function open(o) {
    o = o || {}; if (el) { var f0 = cb; cb = null; el.remove(); el = null; removeEventListener('keydown', key); if (ovf !== null) { document.documentElement.style.overflow = ovf; ovf = null; } }
    cb = o.onClose;
    el = document.createElement('div'); el.id = 'ctpk'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div class="pkw"><i class="l m"></i><i class="l u"></i><i class="l d"></i><i class="r p"></i><div class="pk"><div class="pks"><div class="pki"></div><div class="pkh"><div><em>' + esc(o.role || 'Homeowner') + '\u2019s phone</em><b>' + esc(o.name) + '</b><small>' + esc(o.sub || 'Sample, nothing is sent') + '</small></div><button class="pkx" type="button" aria-label="Close" data-pkx>\u00D7</button></div>' +
      '<div class="pkc">' + (o.body || '') + '</div>' + (o.btn ? '<div class="pkf"><button class="pkn" type="button" data-pkn>' + esc(o.btn) + '</button></div>' : '') + '</div></div></div>';
    el.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-pkn]')) { var g = o.onBtn; close(); if (typeof g === 'function') g(); }
      else if (ev.target.closest('[data-pkx]') || !ev.target.closest('.pkw')) close();
      ev.stopPropagation();
    });
    document.body.appendChild(el); addEventListener('keydown', key);
    /* locked in place: the page behind cannot move; only the conversation inside the phone scrolls (starts at the newest line) */
    ovf = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    el.addEventListener('touchmove', function (ev) { if (!ev.target.closest('.pkc')) ev.preventDefault(); }, { passive: false });
    el.addEventListener('wheel', function (ev) { if (!ev.target.closest('.pkc')) ev.preventDefault(); }, { passive: false });
    var sc = el.querySelector('.pkc'); if (sc) sc.scrollTop = sc.scrollHeight;
    return el;
  }
  window.ctPeek = open; open.close = close; open.esc = esc;
})();
