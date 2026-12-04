/* CT-DRAWERS (North Star 9cs; mailbox 20261203-2020). STAGED, not on the site. Load after ct-trust1x2.js.
   One 1x2 trust card, three closed drawers: after the answer, after the challenges part, at the end above the signature.
   There is only ONE card node (so one Esther frame, one chat, one QR); it moves into whichever drawer is open.
   ctTrustDrawers({ ...ctTrust1x2 options, article: {teaser_1, teaser_2, teaser_3}, challenges: sel, signature: sel })
   Article data may also sit in <script type="application/json" id="ct-article">. No license on the page = nothing happens. */
(function () {
  var CSS = '.ct12-dr{display:block;box-sizing:border-box;max-width:960px;margin:20px auto;border:1px solid #F5A524;border-radius:12px;background:#fff;color:#14161a;font-family:Inter,system-ui,sans-serif}' +
    '.ct12-dr>summary{display:flex;align-items:center;min-height:52px;box-sizing:border-box;padding:6px 14px;cursor:pointer;list-style:none;font-size:15px;font-weight:700;line-height:18px;text-align:left}' +
    '.ct12-dr>summary::-webkit-details-marker{display:none}.ct12-dr .ct12{margin:0 auto;padding:4px 8px 0}' +
    '.ct12-dr button.ct12-shut{display:block;width:100%;height:40px;margin-top:12px;border:0;border-top:1px solid #d9dde3;border-radius:0 0 12px 12px;background:transparent;color:#14161a;font:700 15px Inter,system-ui,sans-serif;cursor:pointer}' +
    '.ct12-by{margin:8px 0;font-size:14px;line-height:1.5;font-weight:600}';

  function el(t, cls, text) { var n = document.createElement(t); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function data(o) {
    if (o.article) return o.article;
    var s = document.getElementById('ct-article');
    try { return (s && JSON.parse(s.textContent)) || {}; } catch (e) { return {}; }
  }

  window.ctTrustDrawers = function (o) {
    /* name and license come from the page's own trust card, read before ct-trust1x2 moves it; never made up */
    var pab = document.querySelector('#trust .pab'), nm = pab && pab.querySelector('.pab-nm'), lic = '';
    if (pab) pab.querySelectorAll('.pab-g div').forEach(function (d) { var i = d.querySelector('i'), b = d.querySelector('b'); if (i && b && /LICENSE #/i.test(i.textContent)) lic = b.textContent.trim(); });
    var name = nm ? nm.textContent.trim() : '';
    var made = name && lic && window.ctTrust1x2(o);
    if (!made) return null;
    var card = made.node;
    var style = el('style', '', CSS); style.id = 'ct12-dr-css'; document.head.appendChild(style);

    var a = data(o), fallback = ['Want a straight answer about your picture?', 'Not sure you want to do this alone?', 'Send it to [Adjuster Name] now'];
    var drawers = fallback.map(function (f, i) {
      var own = a['teaser_' + (i + 1)], text = (typeof own === 'string' && own.trim()) || f;
      /* gate rule "an icon or a word, never both": the teaser is words only, the close control is the arrow only */
      var d = el('details', 'ct12-dr'), sum = el('summary'), body = el('div'), shut = el('button', 'ct12-shut', '↑');
      d.setAttribute('data-drawer', i + 1); shut.type = 'button'; shut.setAttribute('aria-label', 'Close');
      var line = el('span'), full = text.split('[Adjuster Name]').join(name);
      /* always a two-line bar (mailbox 20261204-0012): break at the space nearest the middle */
      var cut = full.split(' ').reduce(function (m, w) { var at = m.at + (m.at ? 1 : 0) + w.length; if (at < full.length && Math.abs(at - full.length / 2) < Math.abs(m.best - full.length / 2)) m.best = at; m.at = at; return m; }, { at: 0, best: 0 }).best;
      if (cut > 0) { line.appendChild(document.createTextNode(full.slice(0, cut) + ' ')); line.appendChild(document.createElement('br')); line.appendChild(document.createTextNode(full.slice(cut + 1))); }
      else line.textContent = full; line.setAttribute('data-article-text', ''); /* article copy (mailbox 20261204-0012) */
      sum.appendChild(line);
      d.appendChild(sum); d.appendChild(body); d.appendChild(shut);
      shut.addEventListener('click', function () { d.open = false; sum.focus({ preventScroll: true }); sum.scrollIntoView({ block: 'nearest' }); });
      d.addEventListener('toggle', function () {
        if (!d.open) return;
        var top = sum.getBoundingClientRect().top;
        body.appendChild(card);
        drawers.forEach(function (x) { if (x !== d) x.open = false; });
        window.scrollBy({ top: sum.getBoundingClientRect().top - top, behavior: 'instant' }); /* a drawer closing above must not move this one */
        made.handoff();
      });
      return d;
    });

    function pick(own, otherwise) { return (own && document.querySelector(own)) || document.querySelector(otherwise); }
    /* 1: where ct-trust1x2 put the card, right after the answer */
    card.parentNode.insertBefore(drawers[0], card);
    drawers[0].children[1].appendChild(card);
    /* 2: after the challenges part. Pages not yet restructured have none: the questions section stands in */
    var ch = pick(o.challenges, '[data-ct="challenges"]') || document.getElementById('questions') || drawers[0];
    ch.parentNode.insertBefore(drawers[1], ch.nextSibling);
    /* 3: above the signature (on the sample, the adjuster's footer block) */
    var sig = pick(o.signature, '[data-ct="signature"]') || document.querySelector('footer.ctf');
    if (sig) sig.parentNode.insertBefore(drawers[2], sig);
    else drawers[1].parentNode.appendChild(drawers[2]);
    return { node: card, drawers: drawers, handoff: made.handoff };
  };
})();
