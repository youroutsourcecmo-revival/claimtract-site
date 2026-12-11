/* Dec 2 0550: the Google lock meter on Home ("Google can see N of your 13 pages", next page, Esther's line)
   and "Add photos" (up to 5) under a page's tap and talk. Photos are shrunk on the phone (the canvas drops location and camera data;
   the server strips it again). He describes every photo, ticks the privacy check, and only then do photos publish.
   CTGloc.meter(el, g) and CTGloc.photos(el, articleId) mount the two pieces; the Back office calls them below. */
(function () {
  'use strict';
  var MAXP = 5, ST = null;
  function hx(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function css() {
    if (ST) return; ST = document.createElement('style');
    ST.textContent = '.glm,.glp{box-sizing:border-box;margin:0 0 8px;padding:10px 12px;border:1px solid rgba(128,128,128,.35);border-radius:14px;font:14px/1.3 Inter,system-ui,sans-serif}' +
      '.glm .glt,.glp .glc{font-size:14px;font-weight:700}.glm .glb{height:6px;border-radius:3px;background:rgba(128,128,128,.3);margin:6px 0}.glm .glb i{display:block;height:6px;border-radius:3px;background:#F5A524}' +
      '.glm .gle,.glp .glh,.glp .glk,.glp .glr{display:flex;align-items:center;gap:8px}.glm .gle div{flex:1;font-size:13px}' +
      '.glm button,.glp button{min-height:32px;max-height:40px;border:1px solid rgba(128,128,128,.5);border-radius:10px;background:transparent;color:inherit;font:700 13px Inter,system-ui,sans-serif;padding:0 12px;cursor:pointer}' +
      '.glp .glh{justify-content:space-between;margin-bottom:6px}.glp .glh div{display:flex;gap:6px}.glp .glr{margin:6px 0}.glp .glr img{width:40px;height:40px;object-fit:cover;border-radius:8px;flex:none}' +
      '.glp .glr input[type=text]{flex:1;min-width:0;height:36px;box-sizing:border-box;border:1px solid rgba(128,128,128,.5);border-radius:10px;background:transparent;color:inherit;font:16px Inter,system-ui,sans-serif;padding:0 8px}' +
      '.glp .glk{margin-top:8px;min-height:32px}.glp .glk label{display:flex;align-items:center;gap:8px;flex:1;min-height:32px;font-size:14px}.glp .glk input{width:22px;height:22px;margin:0}' +
      '.glp .glm2{font-size:13px;min-height:16px;margin-top:4px}';
    document.head.appendChild(ST);
  }
  function call(m, u, body, ct) {
    var h = { Accept: 'application/json' }; if (m !== 'GET') h['X-CT-App'] = '1'; if (ct) h['Content-Type'] = ct;
    var o = { method: m, credentials: 'same-origin', headers: h };
    if (body != null) o.body = ct ? body : JSON.stringify(body), h['Content-Type'] = ct || 'application/json';
    return fetch(u, o).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j = (j && typeof j === 'object') ? j : {}; j.__s = r.status; if (!r.ok) j.ok = false; return j; }); }).catch(function () { return { ok: false, error: 'No connection. Try again in a moment.', __s: 0 }; }); /* Dec 9: a dropped connection no longer throws an uncaught error (it showed in the trouble log when Home or Your website opened) */
  }
  // ---- the meter ----
  function shortTitle(t) { var w = String(t || '').replace(/[?!.:,]+$/g, '').split(/\s+/).slice(0, 4); return w.join(' ') + (String(t || '').split(/\s+/).length > 4 ? '…' : ''); }
  function meter(el, g, open) {
    if (!el || !g || !g.total) return; css();
    var pct = Math.round(100 * g.sees / g.total), n = g.next;
    el.innerHTML = '<div class="glm" id="ct-glm"><div class="glt">Google can see ' + g.sees + ' of your ' + g.total + ' pages</div><div class="glb"><i style="width:' + pct + '%"></i></div>' +
      (n ? '<div class="gle"><div>Esther picks: ' + hx(shortTitle(n.title)) + '</div><button type="button" data-gl-open>Open it</button></div>' : '') + '</div>';
    var b = el.querySelector('[data-gl-open]'); if (b) b.onclick = function () { (open || function (nn) { var f = (window.__ct && window.__ct.art) || window.openArt; if (f) f(0, nn.kind === 'pillar' ? -1 : nn.no - 1); })(n); };
  }
  // ---- the photos ----
  function shrink(file) {
    return new Promise(function (ok, bad) {
      var done = function (src, w, h, rel) {
        var s = Math.min(1, 1600 / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
        c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); if (rel) rel();
        c.toBlob(function (b) { b ? ok(b) : bad(new Error('no image')); }, 'image/jpeg', 0.82);
      };
      if (window.createImageBitmap) createImageBitmap(file, { imageOrientation: 'from-image' }).then(function (bm) { done(bm, bm.width, bm.height, function () { if (bm.close) bm.close(); }); }, bad);
      else { var u = URL.createObjectURL(file), im = new Image(); im.onload = function () { done(im, im.naturalWidth, im.naturalHeight, function () { URL.revokeObjectURL(u); }); }; im.onerror = bad; im.src = u; }
    });
  }
  function photos(el, aid, onChange) {
    if (!el || !aid) return; css();
    var box = document.createElement('div'); box.className = 'glp'; box.setAttribute('data-art', aid); el.insertBefore(box, el.firstChild);
    var DATA = null;
    function msg(t) { var m = box.querySelector('.glm2'); if (m) m.textContent = t || ''; }
    function draw() {
      var d = DATA, rows = (d.photos || []).map(function (p) {
        return '<div class="glr" data-p="' + p.id + '"><img alt="" src="/api/app/article-photos/' + aid + '/' + p.id + '/file"><input type="text" maxlength="200" placeholder="What it shows" value="' + hx(p.alt) + '" aria-label="Photo ' + p.n + ' description"><button type="button" data-rm>Remove</button></div>';
      }).join('');
      box.innerHTML = '<div class="glh"><div class="glc">Photos ' + d.count + ' of ' + MAXP + '</div><div>' + (d.count < MAXP ? '<button type="button" data-cam>Camera</button><button type="button" data-fil>Files</button>' : '') + '</div></div>' + rows +
        (d.count ? '<div class="glk"><label><input type="checkbox" data-ck aria-label="No faces, house numbers or license plates." title="No faces, house numbers or license plates."' + (d.confirmed ? ' checked' : '') + '>Privacy check</label></div>' : '') +
        '<div class="glm2" aria-live="polite">' + (d.confirmed ? 'Photos are live' : '') + '</div>' +
        '<input type="file" accept="image/*" data-fi hidden><input type="file" accept="image/*" capture="environment" data-ci hidden>';
      wire();
    }
    function load() { return call('GET', '/api/app/article-photos/' + aid).then(function (j) { if (j.ok) { DATA = j; draw(); if (onChange) onChange(j); } else if (box.parentNode) box.remove(); }); }
    function send(file) {
      if (!file) return; msg('Adding…');
      shrink(file).then(function (b) { return call('POST', '/api/app/article-photos/' + aid + '?alt=', b, 'image/jpeg'); }).then(function (j) { if (j.ok) load().then(function () { msg('Describe it'); }); else msg(j.error || 'Not added'); }, function () { msg('Not a photo'); });
    }
    function wire() {
      var q = function (s) { return box.querySelector(s); };
      if (q('[data-cam]')) q('[data-cam]').onclick = function () { q('[data-ci]').click(); };
      if (q('[data-fil]')) q('[data-fil]').onclick = function () { q('[data-fi]').click(); };
      if (q('[data-fi]')) q('[data-fi]').onchange = function () { send(this.files && this.files[0]); };
      if (q('[data-ci]')) q('[data-ci]').onchange = function () { send(this.files && this.files[0]); };
      box.querySelectorAll('[data-rm]').forEach(function (b) { b.onclick = function () { var id = b.parentNode.getAttribute('data-p'); call('POST', '/api/app/article-photos/' + aid + '/' + id + '/delete', {}).then(load); }; });
      box.querySelectorAll('.glr input').forEach(function (i) { i.onchange = function () { var id = i.parentNode.getAttribute('data-p'); call('POST', '/api/app/article-photos/' + aid + '/' + id, { alt: i.value }).then(function (j) { msg(j.ok ? 'Saved' : (j.error || 'Not saved')); if (j.ok) { var p = DATA.photos.filter(function (x) { return String(x.id) === id; })[0]; if (p) p.alt = i.value; } }); }; });
      var ck = q('[data-ck]'); if (ck) ck.onchange = function () {
        if (ck.checked && !window.confirm('No faces, house numbers or license plates.\n\nTap OK to publish these photos.')) { ck.checked = false; return; } // his own words, shown before the tick lands
        box.querySelectorAll('.glr input').forEach(function (i) { i.blur(); });
        setTimeout(function () { call('POST', '/api/app/article-photos/' + aid + '/confirm', { ok: ck.checked }).then(function (j) { if (!j.ok) { ck.checked = false; msg(j.error || 'Not saved'); } else { DATA.confirmed = j.confirmed; msg(j.confirmed ? 'Photos are live' : 'Photos hidden'); } }); }, 250);
      };
    }
    return load();
  }
  window.CTGloc = { meter: meter, photos: photos, call: call };

  // ---- the Back office hooks (only when the page is the Back office) ----
  var app = document.getElementById('app'); if (!app || !document.getElementById('arB')) return;
  var G = null, GT = 0;
  function haveG(cb) { if (G && Date.now() - GT < 8000) return cb(G); call('GET', '/api/app/me').then(function (j) { if (j && j.ok && j.google) { G = j.google; GT = Date.now(); cb(G); } }); }
  function homeMount() {
    var v = app.querySelector('.view[data-v="home"]'); if (!v || v.querySelector('#ct-glm-wrap')) return;
    var w = document.createElement('div'); w.id = 'ct-glm-wrap';
    /* Dec 11: sits below Your tools (Ezekiel) */
    var gr = null; [].some.call(v.querySelectorAll('.scr > p.lb'), function (p) { if (/^\s*Your tools/.test(p.textContent) && p.nextElementSibling && p.nextElementSibling.classList.contains('gr')) { gr = p.nextElementSibling; return true; } return false; });
    if (gr) { w.style.marginTop = '8px'; gr.parentNode.insertBefore(w, gr.nextSibling); }
    else { var at = v.querySelector('#lnow') || v.querySelector('.scr'); if (!at) return; (at.id === 'lnow' ? at.parentNode.insertBefore(w, at.nextSibling) : at.insertBefore(w, at.firstChild)); }
    haveG(function (g) { meter(w, g); });
  }
  function artMount() {
    var arB = document.getElementById('arB'); if (!arB || !window.__artId || !arB.querySelector('.sec') || arB.querySelector('[data-glh]')) return;
    var sec = arB.querySelector('.sec'), host = document.createElement('div'); host.setAttribute('data-glh', '1'); sec.parentNode.insertBefore(host, sec);
    photos(host, window.__artId, function () { GT = 0; });
  }
  new MutationObserver(function () { homeMount(); artMount(); }).observe(app, { childList: true, subtree: true });
  homeMount(); artMount();
})();
