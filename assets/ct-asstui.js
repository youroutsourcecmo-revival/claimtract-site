/* His own AI (Dec 2 05:45, North Star Part 10). Back office > Edit website > Your assistant (real mode only; the demo keeps the old picture).
   FREEMIUM. "Her photo": camera or file, cropped to a circle on the phone, shrunk to 384 px before it is sent (png, a few KB to ~150 KB; the server refuses anything over 5 MB
   or anything that is not a picture). "Her name": one field. A preview of the corner bubble as his homeowners see it. The default headshot stays until he uploads one,
   and the look picker stays as the quick option. She is always introduced as his AI assistant on his pages (the pages service builds the greeting).
   Built to the density law: labels two words, text 13px and up, controls 40px at most, no helper sentences. */
(function () {
  'use strict';
  var DEF = '/assets/assistant.webp', MAXB = 5 * 1024 * 1024, OUT = 384;
  var LOOKS = [['Nathan', 'suit', '#2B3A55', '#E8D9C4', 'm'], ['Nathan', 'casual', '#4A4F57', '#E8D9C4', 'm'], ['Esther', 'suit', '#1F2430', '#C9A27E', 'f'], ['Esther', 'casual', '#7A5C8A', '#C9A27E', 'f']];
  var S = { name: '', photo: '', look: '', crop: null, msg: '', busy: false };
  var root = null;
  function real() { try { var s = window.__ct && window.__ct.state && window.__ct.state(); return !!(s && s.R && s.ME) && !/[?&]demo=/.test(location.search) && window.top === window.self; } catch (e) { return false; } }
  function api(m, u, b, raw, ct) { /* the app's own call shape (same cookie, same X-CT-App header), kept here so a raw picture body can go through */
    var h = { Accept: 'application/json' }; if (m !== 'GET') h['X-CT-App'] = '1'; var o = { method: m, credentials: 'same-origin', headers: h };
    if (b != null) { if (raw) { o.body = b; h['Content-Type'] = ct || 'application/octet-stream'; } else { o.body = JSON.stringify(b); h['Content-Type'] = 'application/json'; } }
    return fetch(u, o).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; j.__s = r.status; if (!r.ok) { j.ok = false; if (r.status === 413 && !j.error) j.error = 'Over 5 MB'; if (r.status === 415 && !j.error) j.error = 'Not a picture'; } return j; }); }).catch(function () { return { ok: false, error: 'No connection', __s: 0 }; });
  }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var css = document.createElement('style'); css.id = 'ctasst-css';
  css.textContent = 'body.ctasst-on>*:not(#ctasst):not(script):not(style):not(link){display:none!important}' +
    '#ctasst{min-height:100vh;background:var(--bg,#0F1115);color:var(--tx,#E8EAED);font:14px/1.4 Inter,system-ui,-apple-system,sans-serif}#ctasst *{box-sizing:border-box}' +
    '#ctasst .assw{max-width:560px;margin:0 auto;padding:calc(10px + env(safe-area-inset-top)) 12px calc(24px + env(safe-area-inset-bottom))}#ctasst .assh{display:flex;align-items:center;gap:8px;margin:0 0 8px;position:sticky;top:0;z-index:5;background:var(--bg,#0F1115);padding:calc(6px + env(safe-area-inset-top)) 0 6px;margin-top:calc(-1 * env(safe-area-inset-top))}#ctasst h1{font:800 18px/1.2 Inter,system-ui,sans-serif;margin:0;flex:1}' +
    '#ctasst button{font:700 14px/1.2 Inter,system-ui,sans-serif;min-height:34px;max-height:40px;padding:0 12px;border-radius:10px;border:1px solid var(--ln,#2A2E36);background:var(--cd,#1A1C21);color:inherit;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}' +
    '#ctasst .asgo{background:var(--go,#F5A524);border-color:var(--go,#F5A524);color:#111;min-height:40px}#ctasst button[disabled]{opacity:.5}' +
    '#ctasst .ascard{background:var(--cd,#1A1C21);border:1px solid var(--ln,#2A2E36);border-radius:14px;padding:8px 12px;margin:0 0 8px}#ctasst h2{font:800 15px/1.2 Inter,system-ui,sans-serif;margin:0 0 6px}' +
    '#ctasst .asph{display:flex;align-items:center;gap:10px;flex-wrap:wrap}#ctasst .asph img{width:64px;height:64px;border-radius:50%;object-fit:cover;border:2px solid var(--go,#F5A524);background:#222;flex:none}' +
    '#ctasst .asrow2{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 0}#ctasst .asph .asrow2{margin:0}' +
    '#ctasst input[type=text]{width:100%;font:16px Inter,system-ui,sans-serif;min-height:38px;max-height:40px;padding:0 10px;border-radius:10px;border:1px solid var(--ln,#2A2E36);background:var(--bg,#0F1115);color:inherit;margin:0}' +
    '#ctasst input[type=range]{width:100%;min-height:28px;max-height:40px;margin:4px 0}' +
    '#ctasst .asstg{position:relative;width:220px;max-width:100%;aspect-ratio:1;margin:0 auto 6px;overflow:hidden;background:#000;touch-action:none;border-radius:6px;cursor:grab}#ctasst .asstg img{position:absolute;left:0;top:0;max-width:none;transform-origin:0 0;user-select:none;-webkit-user-drag:none;pointer-events:none}' +
    '#ctasst .asstg:after{content:"";position:absolute;inset:0;border-radius:50%;box-shadow:0 0 0 400px rgba(0,0,0,.6);border:2px solid var(--go,#F5A524);pointer-events:none}' +
    '#ctasst .aspv{display:flex;align-items:center;gap:10px}#ctasst .asbub{position:relative;width:48px;height:48px;border:2px solid #F5A524;border-radius:50%;box-shadow:0 6px 16px rgba(0,0,0,.3);flex:none;animation:ctasB 4.5s ease-in-out infinite}' +
    '#ctasst .asbub img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block}#ctasst .asbub i{position:absolute;right:-2px;bottom:-1px;width:11px;height:11px;border-radius:50%;background:#22C55E;border:2px solid #fff}' +
    '@keyframes ctasB{0%,100%{box-shadow:0 6px 16px rgba(0,0,0,.3),0 0 0 0 rgba(245,165,36,0)}50%{box-shadow:0 6px 16px rgba(0,0,0,.3),0 0 14px 3px rgba(245,165,36,.55)}}@media (prefers-reduced-motion:reduce){#ctasst .asbub{animation:none}}' +
    '#ctasst .aslk{display:grid;grid-template-columns:1fr 1fr;gap:6px}#ctasst .aslk div{display:flex;align-items:center;gap:8px;border:1px solid var(--ln,#2A2E36);border-radius:12px;padding:4px 8px;min-height:40px;cursor:pointer;font-weight:700}#ctasst .aslk div.on{border-color:var(--go,#F5A524);background:rgba(245,165,36,.12)}' +
    '#ctasst .asmu{margin:4px 0 0;font-size:13px;color:var(--mu,#A9AEB7)}#ctasst .asrow2 .asmu{margin:0 0 0 4px}#ctasst .aspv .asmu{margin:0}' +
    '#ctasst .ascrp{display:flex;gap:10px;align-items:center}#ctasst .ascrp .asstg{width:150px;margin:0;flex:none}#ctasst .ascc{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}#ctasst .ascc button{width:100%}' +
    '#ctasst .asms{margin:4px 0 0;font-size:13px;color:var(--mu,#A9AEB7);min-height:18px}#ctasst .asms.bad{color:#F59E0B}';
  document.head.appendChild(css);
  function themeVars(o) { try { var a = document.querySelector('.app') || document.body, cs = getComputedStyle(a); ['--bg', '--cd', '--ln', '--mu', '--go', '--gr', '--gd'].forEach(function (v) { var x = cs.getPropertyValue(v); if (x) o.style.setProperty(v, x.trim()); }); o.style.setProperty('--tx', cs.color || '#E8EAED'); } catch (e) { /* defaults */ } }
  function fig(c, skin, g) { return '<svg aria-hidden="true" viewBox="0 0 60 110" width="22" height="40"><circle cx="30" cy="16" r="10" fill="' + skin + '"/>' + (g === 'f' ? '<path d="M19 15c0-9 22-9 22 0v10c-3-3-4-8-4-8H23s-1 5-4 8z" fill="#3a2a22"/>' : '<path d="M20 12c2-7 18-7 20 0-4-2-16-2-20 0z" fill="#9aa0a6"/>') + '<path d="M14 34c0-5 7-8 16-8s16 3 16 8v34H14z" fill="' + c + '"/></svg>'; }
  function embedLine() { var u = ''; try { var st = window.__ct.state(), me = st.ME || {}; u = (me.page && me.page.url) || ''; } catch (e) { /* none yet */ } var sl = (String(u).replace(/\/+$/, '').split('/').pop() || '').toLowerCase().replace(/[^a-z0-9-]/g, ''); return '<script src="https://claimtract.app/assets/ct-embed.js" data-adjuster="' + (sl || 'your-page') + '" async></' + 'script>'; }
  function view() {
    var shown = S.name ? S.name.slice(0, 12) : 'Esther', src = S.photo || DEF, has = !!S.photo;
    var h = '<div class="assw"><div class="assh"><button data-as="back" aria-label="Back" style="min-width:40px;min-height:40px;padding:0 10px">&lsaquo;</button><h1>Your assistant</h1><button data-as="back" aria-label="Back to the Back office">Done</button></div>';
    h += '<div class="ascard"><h2>Her photo</h2><div class="asph"><img id="asv" src="' + esc(src) + '" alt="Her photo"><div class="asrow2"><button data-as="cam">Camera</button><button data-as="file">File</button>' + (has ? '<button data-as="def">Default</button>' : '') + '</div></div><p class="asmu">Shows on all your pages</p>' +
      '<input type="file" accept="image/*" capture="user" data-as-in="cam" style="display:none" aria-label="Camera"><input type="file" accept="image/png,image/jpeg,image/webp,image/heic,image/heif" data-as-in="file" style="display:none" aria-label="File"></div>';
    if (S.crop) h += '<div class="ascard"><h2>Crop</h2><div class="ascrp"><div class="asstg" id="asg"><img id="asc" alt="" src="' + S.crop.url + '"></div><div class="ascc"><input type="range" id="asz" min="100" max="300" value="' + S.crop.z + '" aria-label="Zoom"><button class="asgo" data-as="use"' + (S.busy ? ' disabled' : '') + '>Use photo</button><button data-as="no">Cancel</button></div></div></div>';
    h += '<div class="ascard"><h2>Her name</h2><input type="text" id="asn" maxlength="40" value="' + esc(S.name) + '" placeholder="Esther" aria-label="Her name" autocomplete="off"><div class="asrow2"><button class="asgo" data-as="save"' + (S.busy ? ' disabled' : '') + '>Save</button><p class="asmu">In her greeting</p></div></div>';
    h += '<div class="ascard"><h2>Preview</h2><div class="aspv"><div class="asbub"><img src="' + esc(src) + '" alt="Corner bubble"><i></i></div><div><b>' + esc(shown) + '</b><p class="asmu">As homeowners see it</p></div></div></div>';
    /* Dec 12 (Ezekiel): the look picker is gone; her look stays as saved (Suit by default). In its place, the line that puts her on his own website. */
    h += '<div class="ascard"><h2>Your own website</h2><p class="asmu">Paste before &lt;/body&gt; on your site. Chats land in your Front Desk.</p><code id="ase" style="display:block;margin:6px 0 8px;font:600 12px/1.4 ui-monospace,Menlo,monospace;word-break:break-all;opacity:.9">' + esc(embedLine()) + '</code><button class="asgo" data-as="emb">Copy code</button></div>';
    return h + '<p class="asms' + (S.bad ? ' bad' : '') + '" id="asm" role="status">' + esc(S.msg) + '</p></div>';
  }
  function paint() { if (!root) return; var v = root.querySelector('#asn'), keep = v ? v.value : null; root.innerHTML = view(); if (keep != null) { var n = root.querySelector('#asn'); if (n) n.value = keep; } if (S.crop) place(); }
  function say(t, bad) { S.msg = t || ''; S.bad = !!bad; var m = root && root.querySelector('#asm'); if (m) { m.textContent = S.msg; m.className = 'asms' + (S.bad ? ' bad' : ''); } }
  function load() { var s = window.__ct.state(); var me = s.ME || {}, st = me.settings || {}, a = me.assistant || {}; S.name = (st.assistant_name || a.name || '').replace(/['’]s assistant$/i, ''); S.photo = a.photo_url || ''; S.look = st.assistant_look == null ? '' : String(st.assistant_look); }
  function refresh() { return api('GET', '/api/app/me').then(function (j) { if (j && j.ok) { try { window.__ct.hydrate && window.__ct.hydrate(j); } catch (e) { /* the app reloads it next time */ } var st = j.settings || {}, a = j.assistant || {}; S.name = st.assistant_name ? String(st.assistant_name).replace(/['’]s assistant$/i, '') : ''; S.photo = a.photo_url || ''; S.look = st.assistant_look == null ? '' : String(st.assistant_look); } }); }
  // ---------- crop: pan and zoom behind a circle, then shrink on the phone
  function dims() { var g = root.querySelector('#asg'); return g ? g.clientWidth : 220; }
  function place() {
    var c = S.crop, im = root.querySelector('#asc'), SZ = dims(); if (!c || !im) return;
    var apply = function () { var s0 = SZ / Math.min(c.w, c.h), sc = s0 * c.z / 100, mx = Math.max(0, (c.w * sc - SZ) / 2), my = Math.max(0, (c.h * sc - SZ) / 2); c.ox = Math.max(-mx, Math.min(mx, c.ox)); c.oy = Math.max(-my, Math.min(my, c.oy)); im.style.width = c.w + 'px'; im.style.height = c.h + 'px'; im.style.transform = 'translate(' + (SZ / 2 + c.ox - c.w * sc / 2) + 'px,' + (SZ / 2 + c.oy - c.h * sc / 2) + 'px) scale(' + sc + ')'; };
    c.apply = apply; apply();
  }
  function pick(f) {
    if (!f) return;
    if (f.size > MAXB) { say('Over 5 MB', true); return; }
    if (f.type && !/^image\//.test(f.type)) { say('Not a picture', true); return; }
    var url = URL.createObjectURL(f), im = new Image();
    im.onload = function () { if (S.crop && S.crop.url) { try { URL.revokeObjectURL(S.crop.url); } catch (e) { /* ignore */ } } S.crop = { url: url, w: im.naturalWidth, h: im.naturalHeight, z: 100, ox: 0, oy: 0 }; S.msg = ''; paint(); var g = root.querySelector('#asg'); if (g && g.scrollIntoView) try { g.scrollIntoView({ block: 'nearest' }); } catch (e) { /* ignore */ } };
    im.onerror = function () { try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ } say('Not a picture', true); };
    im.src = url;
  }
  function bake() {
    var c = S.crop, im = root.querySelector('#asc'), SZ = dims(), k = OUT / SZ, s0 = SZ / Math.min(c.w, c.h), sc = s0 * c.z / 100;
    var cv = document.createElement('canvas'); cv.width = OUT; cv.height = OUT; var x = cv.getContext('2d');
    x.beginPath(); x.arc(OUT / 2, OUT / 2, OUT / 2, 0, Math.PI * 2); x.closePath(); x.clip();
    x.imageSmoothingQuality = 'high'; x.drawImage(im, (SZ / 2 + c.ox - c.w * sc / 2) * k, (SZ / 2 + c.oy - c.h * sc / 2) * k, c.w * sc * k, c.h * sc * k);
    return new Promise(function (ok, no) { cv.toBlob(function (b) { b ? ok(b) : no(new Error('no image')); }, 'image/png'); });
  }
  function usePhoto() {
    if (!S.crop || S.busy) return; S.busy = true; paint(); say('Saving');
    bake().then(function (b) { return api('POST', '/api/app/me/assistant-photo', b, true, 'image/png'); }).then(function (j) {
      S.busy = false;
      if (j && j.ok) { try { URL.revokeObjectURL(S.crop.url); } catch (e) { /* ignore */ } S.crop = null; var a = j.assistant || {}; S.photo = a.photo_url || S.photo; try { window.__ct.hydrate && window.__ct.hydrate(j); } catch (e) { /* ignore */ } paint(); say('Saved'); }
      else { paint(); say((j && j.error) || 'Not saved', true); }
    }).catch(function () { S.busy = false; paint(); say('Not saved', true); });
  }
  function saveName(v, look) {
    var inp = root.querySelector('#asn'), nm = v != null ? v : (inp ? inp.value : ''), st = { assistant_name: String(nm).replace(/\s+/g, ' ').trim().slice(0, 40) };
    if (look != null) st.assistant_look = String(look);
    S.busy = true; paint(); say('Saving');
    api('PUT', '/api/app/me', { settings: st }).then(function (j) {
      S.busy = false;
      if (j && j.ok) { S.name = st.assistant_name; if (look != null) S.look = String(look); try { window.__ct.hydrate && window.__ct.hydrate(j); } catch (e) { /* ignore */ } paint(); say('Saved'); }
      else { paint(); say((j && j.error) || 'Not saved', true); }
    });
  }
  function onClick(e) {
    var t = e.target.closest('[data-as],[data-as-look]'); if (!t) return;
    if (t.dataset.asLook != null) { var i = +t.dataset.asLook; saveName(LOOKS[i][0], i); return; }
    var a = t.dataset.as;
    if (a === 'back') { close(); return; }
    if (a === 'cam' || a === 'file') { var f = root.querySelector('[data-as-in="' + a + '"]'); if (f) { f.value = ''; f.click(); } return; }
    if (a === 'no') { if (S.crop) { try { URL.revokeObjectURL(S.crop.url); } catch (x) { /* ignore */ } } S.crop = null; paint(); return; }
    if (a === 'use') { usePhoto(); return; }
    if (a === 'save') { saveName(); return; }
    if (a === 'emb') { var tx = embedLine(), b = t; var ok = function () { b.textContent = 'Copied'; }; try { navigator.clipboard.writeText(tx).then(ok, function () { prompt('Copy this:', tx); }); } catch (e) { prompt('Copy this:', tx); } return; }
    if (a === 'def') { S.busy = true; paint(); api('POST', '/api/app/me/assistant-photo/remove', {}).then(function (j) { S.busy = false; if (j && j.ok) { S.photo = ''; try { window.__ct.hydrate && window.__ct.hydrate(j); } catch (x) { /* ignore */ } paint(); say('Default'); } else { paint(); say((j && j.error) || 'Not saved', true); } }); return; }
  }
  function onChange(e) { var t = e.target; if (t && t.dataset && t.dataset.asIn) { pick(t.files && t.files[0]); return; } if (t && t.id === 'asz' && S.crop) { S.crop.z = +t.value; if (S.crop.apply) S.crop.apply(); } }
  function onInput(e) { var t = e.target; if (t && t.id === 'asz' && S.crop) { S.crop.z = +t.value; if (S.crop.apply) S.crop.apply(); } }
  function onKey(e) { var t = e.target.closest && e.target.closest('[data-as-look]'); if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); t.click(); } }
  var drag = null;
  function onDown(e) { var g = e.target.closest && e.target.closest('#asg'); if (!g || !S.crop) return; drag = { x: e.clientX, y: e.clientY, ox: S.crop.ox, oy: S.crop.oy }; try { g.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } }
  function onMove(e) { if (!drag || !S.crop) return; S.crop.ox = drag.ox + (e.clientX - drag.x); S.crop.oy = drag.oy + (e.clientY - drag.y); S.crop.apply && S.crop.apply(); }
  function onUp() { drag = null; }
  function open() {
    if (!real()) return false;
    load(); S.crop = null; S.msg = ''; S.bad = false; S.busy = false;
    if (!root) { root = document.createElement('div'); root.id = 'ctasst'; root.setAttribute('role', 'region'); root.setAttribute('aria-label', 'Your assistant'); document.body.appendChild(root); themeVars(root);
      root.addEventListener('click', onClick, true); root.addEventListener('change', onChange, true); root.addEventListener('input', onInput, true); root.addEventListener('keydown', onKey, true);
      root.addEventListener('pointerdown', onDown, true); root.addEventListener('pointermove', onMove, true); root.addEventListener('pointerup', onUp, true); root.addEventListener('pointercancel', onUp, true); }
    document.body.classList.add('ctasst-on'); window.scrollTo(0, 0); paint(); refresh().then(function () { if (root && !S.crop && !S.busy) paint(); });
    return true;
  }
  function close() { document.body.classList.remove('ctasst-on'); if (S.crop) { try { URL.revokeObjectURL(S.crop.url); } catch (e) { /* ignore */ } S.crop = null; } if (root) { root.remove(); root = null; } }
  window.__ctAsstOpen = open;
  // "Your assistant" rows (Edit website, and the real Edit list) open this screen instead of the old picture
  document.addEventListener('click', function (e) { var r = e.target.closest && e.target.closest('[data-go="asst"]'); if (!r || !real()) return; if (open()) { e.preventDefault(); e.stopPropagation(); } }, true);
})();
