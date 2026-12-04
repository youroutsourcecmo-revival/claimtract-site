/* ct-reviews (North Star 9di): the sales page reviews section. Stays hidden unless GET /api/pages/reviews returns at least one real
   review (yes given, not hidden). Words are set as text, exactly as written: never trimmed, cut, re-ordered by stars or filled in. */
(function () {
  'use strict';
  var box = document.getElementById('ct-reviews');
  if (!box) return;
  function el(tag, text, cls) { var n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; }
  fetch('/api/pages/reviews', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    var list = j && j.ok && j.reviews;
    if (!list || !list.length) return;
    var w = el('div', '', 'w');
    w.appendChild(el('style', '#ct-reviews{padding:16px 0}#ct-reviews .rv{background:var(--card,#fff);border:1px solid var(--ln,#ddd);border-radius:14px;padding:14px;margin:0 0 12px}' +
      '#ct-reviews .st{font-size:16px;color:var(--act,#8F5400)}#ct-reviews .tx{margin:6px 0;font-size:16px;white-space:pre-wrap;overflow-wrap:anywhere}#ct-reviews .by{margin:0;font-size:14px;color:var(--mu,#55585F);overflow-wrap:anywhere}'));
    w.appendChild(el('h2', 'Reviews'));
    list.forEach(function (x) {
      var c = el('article', '', 'rv');
      var s = el('div', '★★★★★'.slice(0, x.stars) + '☆☆☆☆☆'.slice(0, 5 - x.stars), 'st'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', x.stars + ' of 5 stars');
      var t = el('p', x.text, 'tx'); t.setAttribute('data-user', '');
      var when = new Date(x.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
      var by = el('p', [x.first_name, x.city, when].filter(Boolean).join(', '), 'by'); by.setAttribute('data-user', '');
      c.appendChild(s); c.appendChild(t); c.appendChild(by); w.appendChild(c);
    });
    box.appendChild(w);
    box.hidden = false;
  }).catch(function () { /* stays hidden */ });
})();
