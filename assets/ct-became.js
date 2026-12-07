/* "Became an article" on the adjuster's claim binder thread (free/app only; never loaded on the homeowner binder).
   A thread message that led to a child article carries any of: article_id, article_url, article_slug, or article:{id,url,slug,title}.
   The binder renderers (ct-claimbinders.js, ct-mine.js) call CTBecame.attr(m) to stamp data-art-* on the message;
   this file adds a small gold page icon + "Became an article". Tap opens it in the app's own reader (Your website pages),
   else the article's web address. Nothing shows when the message has no article. */
(function () {
  'use strict';
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function info(m) {
    if (!m) return null; var a = (m.article && typeof m.article === 'object') ? m.article : {};
    var r = { id: m.article_id != null ? m.article_id : a.id, url: m.article_url || a.url, slug: m.article_slug || a.slug, title: a.title };
    return (r.id != null && r.id !== '') || r.url || r.slug ? r : null;
  }
  function attr(m) {
    var r = info(m); if (!r) return '';
    return ' data-art="1"' + (r.id != null && r.id !== '' ? ' data-art-id="' + esc(r.id) + '"' : '') + (r.url ? ' data-art-url="' + esc(r.url) + '"' : '') + (r.slug ? ' data-art-slug="' + esc(r.slug) + '"' : '') + (r.title ? ' data-art-title="' + esc(r.title) + '"' : '');
  }
  window.CTBecame = { attr: attr, info: info };

  var css = document.createElement('style');
  css.textContent = '.ctbc{display:inline-flex;align-items:center;gap:3px;margin:0 0 0 4px;padding:1px 6px 1px 4px;border:0;border-radius:99px;background:rgba(245,165,36,.14);color:#F5A524;font:700 10.5px/16px Inter,system-ui,sans-serif;vertical-align:1px;cursor:pointer;white-space:nowrap;max-width:100%}.ctbc svg{width:14px;height:14px;flex:none}';
  document.head.appendChild(css);
  var SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="#F5A524" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>';

  function decorate() {
    var els = document.querySelectorAll('#cbind [data-art], .mpth [data-art]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i]; if (el.querySelector(':scope > .ctbc')) continue;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ctbc'; b.setAttribute('aria-label', 'Became an article. Open it');
      b.innerHTML = SVG + '<span>Became an article</span>'; el.appendChild(b);
    }
  }
  var q = 0; function sched() { if (q) return; q = requestAnimationFrame(function () { q = 0; try { decorate(); } catch (e) {} }); }

  function toast(t, d) { if (typeof window.toast === 'function') window.toast(t, d || ''); }
  function same(a, r) {
    if (!a) return false;
    if (r.id != null && r.id !== '' && String(a.id) === String(r.id)) return true;
    if (r.slug && a.slug && String(a.slug) === String(r.slug)) return true;
    if (r.url && a.url && String(a.url) === String(r.url)) return true;
    return false;
  }
  function web(r) { if (r.url) { window.open(r.url, '_blank', 'noopener'); return true; } return false; }
  function openIt(r) {
    var ct = window.__ct;
    if (!ct || typeof ct.art !== 'function' || typeof window.__rvReload !== 'function') { if (!web(r)) toast('Not ready yet', 'That article is still on its way.'); return; }
    fetch('/api/app/review', { credentials: 'same-origin', headers: { 'Accept': 'application/json' } })
      .then(function (x) { return x.json(); })
      .then(function (j) {
        var L = (j && j.ok && j.claims) || [], hit = null;
        for (var i = 0; i < L.length && !hit; i++) {
          if (same(L[i], r)) { hit = [i, -1]; break; }
          var A = L[i].answers || [];
          for (var k = 0; k < A.length; k++) if (same(A[k], r)) { hit = [i, k]; break; }
        }
        if (!hit) { if (!web(r)) toast('Not ready yet', 'That article is still on its way.'); return; }
        window.__rvReload(function () { ct.art(hit[0], hit[1]); });
      })
      .catch(function () { if (!web(r)) toast('Couldn\'t open it', 'Check your connection.'); });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.ctbc'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var el = b.parentNode, d = el.dataset;
    openIt({ id: d.artId, url: d.artUrl, slug: d.artSlug, title: d.artTitle });
  }, true);

  function boot() { if (!document.body) return setTimeout(boot, 200); new MutationObserver(sched).observe(document.body, { childList: true, subtree: true }); sched(); }
  boot();
})();
