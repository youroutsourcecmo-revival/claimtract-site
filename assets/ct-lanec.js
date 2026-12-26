/* Lane C (Dec 2): Back office additions that live in their own file so they never collide with other builds.
   1. Chats in the menu: a "Chats" tile in Home's tool grid (with a red count of chats from the last 24 hours) and a
      "Homeowner chats" row at the top of Activity. Both open /api/app/homeowner-chats (her words, her photos, her number).
   Real mode only (signed in). Reads only; sends nothing to anyone. */
(function () {
  'use strict';
  function real() { try { return !!(window.__ct && window.__ct.api) && !/[?&]demo=/.test(location.search) && window.top === window.self; } catch (e) { return false; } }
  var CHATS = '/api/app/homeowner-chats', recent = null, total = null, last = 0;
  var css = document.createElement('style');
  css.textContent = '.lcc{text-decoration:none;color:inherit;display:block}.lcc .lcb{position:absolute;top:4px;right:4px;min-width:15px;height:15px;border-radius:99px;background:#E5484D;color:#fff;font:800 9px/15px Inter,system-ui;padding:0 4px}' +
    '.lcr{display:flex;align-items:center;gap:10px;padding:11px 12px;margin:0 0 8px;border-radius:14px;background:var(--cd);border:1px solid var(--ln);text-decoration:none;color:inherit}' +
    '.lcr b{display:block;font-size:13px}.lcr small{display:block;font-size:11px;color:var(--mu)}.lcr .lci{font-size:18px}.lcr .lcn{margin-left:auto;font:800 12px Inter,system-ui;color:#E5484D}';
  document.head.appendChild(css);
  var MSG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
  function load() {
    if (Date.now() - last < 30000) return; last = Date.now();
    window.__ct.api('GET', CHATS + '.json').then(function (j) {
      if (!j || !j.ok || !Array.isArray(j.chats)) return;
      var day = Date.now() - 864e5; total = j.chats.length;
      recent = j.chats.filter(function (c) { return new Date(c.last_at).getTime() >= day; }).length;
      paint(true);
    });
  }
  function sub() { return total == null ? '' : total === 0 ? 'No chats yet' : total + (total === 1 ? ' chat' : ' chats') + (recent ? ', ' + recent + ' today' : ''); }
  function paint(force) {
    var gr = document.querySelector('.view .gr'), t = gr && gr.querySelector('.lcc');
    if (gr && (!t || force)) {
      if (!t) { t = document.createElement('a'); t.className = 'tl lcc'; t.href = CHATS; t.target = '_top'; t.setAttribute('data-lanec', 'chats'); gr.insertBefore(t, gr.firstChild); }
      t.innerHTML = '<span class="ic">' + MSG + '</span>Chats' + (recent ? '<i class="lcb">' + recent + '</i>' : '');
    }
    var act = null; document.querySelectorAll('.view .top h1').forEach(function (h) { if (/^\s*Activity\s*$/.test(h.textContent)) act = h; });
    var scr = act && act.closest('.view') && act.closest('.view').querySelector('.scr'), r = scr && scr.querySelector('.lcr');
    if (scr && (!r || force)) {
      if (!r) { r = document.createElement('a'); r.className = 'lcr'; r.href = CHATS; r.target = '_top'; r.setAttribute('data-lanec', 'chats'); scr.insertBefore(r, scr.firstChild); }
      r.innerHTML = '<span class="lci">' + MSG + '</span><div><b>Homeowner chats</b>' + (sub() ? '<small>' + sub() + '</small>' : '') + '</div>' + (window.ctInfo ? ctInfo('Homeowner chats', 'Her words, her photos, her number. They land here the moment she writes.') : '') + (recent ? '<span class="lcn">' + recent + ' new</span>' : '');
    }
  }
  function tick() { if (!real()) return; paint(false); load(); }
  var mo = new MutationObserver(function () { if (real()) paint(false); });
  function boot() { if (!document.body) return setTimeout(boot, 200); mo.observe(document.body, { childList: true, subtree: true }); tick(); setInterval(tick, 30000); }
  boot();
})();
