/* CT-CODEFACE 20261229: one drawing for every scan code that carries a face in the middle. Draws only; sends nothing.
   Strongest repair level (H). The face and its white edge together are 20% of the code's width, in the dead centre, so the three corner squares and the quiet border stay clear.
   face = {photo, photo2, logo, initials}: the photo, else the second photo, else the logo, else the initials. A picture that does not load is never left as a hole: the initials are drawn first and stay. */
(function () {
  'use strict';
  if (window.ctCodeFace) return;
  var n0 = 0;
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function svg(text, face, pic, label) {
    var q = window.qrcode(0, 'H'); q.addData(text); q.make();
    var n = q.getModuleCount(), m = 4, z = n + 2 * m, c = z / 2, R = n * 0.1, r = R - n * 0.016, id = 'ctcf' + (++n0), d = '', x, y;
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) if (q.isDark(y, x)) d += 'M' + (x + m) + ' ' + (y + m) + 'h1v1h-1z';
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + z + ' ' + z + '" role="img" aria-label="' + esc(label || 'Scan code') + '"><path fill="#fff" d="M0 0h' + z + 'v' + z + 'H0z"/><path fill="#000" shape-rendering="crispEdges" d="' + d + '"/><circle data-face cx="' + c + '" cy="' + c + '" r="' + R + '" fill="#fff"/>';
    if (pic) s += '<clipPath id="' + id + '"><circle cx="' + c + '" cy="' + c + '" r="' + r + '"/></clipPath><image href="' + esc(pic.src) + '" x="' + (c - r) + '" y="' + (c - r) + '" width="' + 2 * r + '" height="' + 2 * r + '" preserveAspectRatio="xMidYMid ' + (pic.logo ? 'meet' : 'slice') + '" clip-path="url(#' + id + ')"/>';
    else s += '<circle cx="' + c + '" cy="' + c + '" r="' + r + '" fill="#F5A524"/><text x="' + c + '" y="' + (c + r * 0.34) + '" font-size="' + r * 0.95 + '" font-family="Inter,system-ui,sans-serif" font-weight="800" text-anchor="middle" fill="#111">' + esc(String(face.initials || '').slice(0, 2)) + '</text>';
    return s + '</svg>';
  }
  /* puts the code in el: initials at once, then the photo (or the logo) as soon as it has really loaded */
  function mount(el, text, face, label) {
    face = face || {}; var me = el.ctcf = {}, tries = [];
    el.innerHTML = svg(text, face, null, label);
    if (face.photo) tries.push({ src: face.photo }); if (face.photo2) tries.push({ src: face.photo2 }); if (face.logo) tries.push({ src: face.logo, logo: true });
    (function next() { var t = tries.shift(); if (!t) return; var i = new Image(); i.onload = function () { if (el.ctcf === me && i.naturalWidth) el.innerHTML = svg(text, face, t, label); }; i.onerror = next; i.src = t.src; })();
  }
  function initials(name) { var p = String(name || '').split(/\s+/).filter(Boolean); return ((p[0] || '?')[0] + ((p[1] || '')[0] || '')).toUpperCase(); } /* the app's own rule */
  /* the homeowner's phone, right after the scan: the same code with the same face. Goes by itself, or with the X. */
  function scanned(o) {
    if (document.getElementById('ctcft')) return;
    var st = document.createElement('style'); st.textContent = '#ctcft{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));max-width:340px;margin:0 auto;z-index:2147483600;box-sizing:border-box;display:flex;align-items:center;gap:12px;padding:10px;border-radius:16px;background:#111A2B;color:#fff;box-shadow:0 12px 36px rgba(0,0,0,.5);font:14px/1.35 Inter,system-ui,sans-serif;text-align:left}#ctcft .q{flex:none;width:120px;height:120px;border-radius:10px;overflow:hidden;background:#fff}#ctcft .q svg{display:block;width:100%;height:100%}#ctcft .w{flex:1;min-width:0;overflow-wrap:anywhere}#ctcft b{display:block;font-size:15px;font-weight:700}#ctcft button{flex:none;align-self:flex-start;width:36px;height:36px;margin:-4px -4px 0 0;padding:0;border:0;background:none;color:#fff;font:24px/1 Inter,system-ui,sans-serif;cursor:pointer}';
    document.head.appendChild(st);
    var t = document.createElement('div'); t.id = 'ctcft'; t.setAttribute('role', 'status'); t.innerHTML = '<div class="q"></div><div class="w"><b>Code confirmed</b><span></span></div><button type="button" aria-label="Close">&times;</button>';
    t.querySelector('span').textContent = o.name || ''; mount(t.querySelector('.q'), o.text, o.face, 'The code you scanned');
    function go() { if (t.parentNode) t.parentNode.removeChild(t); }
    t.querySelector('button').onclick = function (e) { e.stopPropagation(); go(); }; document.body.appendChild(t); setTimeout(go, 9000);
  }
  window.ctCodeFace = { svg: svg, mount: mount, initials: initials, scanned: scanned };
})();
