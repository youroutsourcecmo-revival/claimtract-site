/* His own AI (Dec 2 05:45, North Star Part 10): the adjuster's headshot and name for her, on every page he owns.
   Loaded by ct-home.js on his pages (data-slug) and by the card (cedric-moore/card). Reads /api/pages/<slug>/assistant (public: name, greeting, photo address).
   Swaps the default assistant picture (/assets/assistant.webp) for his upload and "Esther" for her name. Default stays until he uploads; any failure leaves the default.
   data-scope="<css selector>" limits the swap to that part of a page (used by the sales page's exit-stopper preview). */
(function () {
  var cs = document.currentScript, S = (cs && cs.dataset.slug) || window.__ASSTSLUG || '', SC = (cs && cs.dataset.scope) || '', DEF = '/assets/assistant.webp';
  if (!S || window.__ctAsst) return; window.__ctAsst = 1;
  var host = location.hostname, API = (/(^|\.)claimtract\.app$/.test(host) ? '' : 'https://claimtract.app'); /* the sales site reads the same public words from the app host */
  function dress(root) {
    var A = window.__ASST; if (!A) return; var ph = A.photo ? API + A.photo : '', nm = String(A.name || '').slice(0, 12);
    var base = root || document;
    var scopes = SC ? [].slice.call(document.querySelectorAll(SC)) : [base];
    scopes.forEach(function (sc) {
      if (ph) [].forEach.call(sc.querySelectorAll('img[src$="' + DEF + '"]'), function (i) { i.onerror = function () { i.onerror = null; i.src = DEF }; i.src = ph; });
      if (nm) {
        [].forEach.call(sc.querySelectorAll('.ctw, .ctw-fab, .ctw-fh'), function (b) {
          var w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), n, L = [];
          while ((n = w.nextNode())) if (n.nodeValue.indexOf('Esther') > -1) L.push(n);
          L.forEach(function (t) { t.nodeValue = t.nodeValue.replace(/Esther/g, nm) });
          [b].concat([].slice.call(b.querySelectorAll('[aria-label]'))).forEach(function (e) { var a = e.getAttribute('aria-label'); if (a && a.indexOf('Esther') > -1) e.setAttribute('aria-label', a.replace(/Esther/g, nm)) });
        });
      }
    });
  }
  var q = 0; function later() { if (q) return; q = requestAnimationFrame(function () { q = 0; dress() }) }
  function go(A) {
    if (!A || !A.ok || (!A.photo && !A.name)) return; window.__ASST = A; dress();
    try { new MutationObserver(later).observe(document.body, { childList: true, subtree: true }) } catch (e) { /* the first pass is enough */ }
  }
  if (window.__ASST) { go(window.__ASST); return } /* the card already holds it (baked in or read before it drew) */
  try { fetch(API + '/api/pages/' + encodeURIComponent(S) + '/assistant', { cache: 'no-store', credentials: 'omit' }).then(function (r) { return r.ok ? r.json() : null }).then(go).catch(function () {}) } catch (e) { /* default look stays */ }
})();
