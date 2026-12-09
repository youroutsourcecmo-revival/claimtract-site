/* Step 4 "search lines" (Ezekiel Dec 9): a squiggly red line draws to each article in the tree, one at a time,
   with a red tag "Searched 75 times in <city>". The line fades, then the next card gets its own. Loops while in view.
   Use: <div data-srch=".card-selector"> on the tree root. City comes from ?city=, a [data-k=city] element, or "your city". */
(function () {
  'use strict';
  var N = [75, 30, 22, 41, 18, 27, 35, 24, 19];
  var css = document.createElement('style');
  css.textContent =
    '.srw{position:absolute;inset:0;pointer-events:none;z-index:6;overflow:visible}' +
    '.srw svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}' +
    '.srw path{fill:none;stroke:#FF3B3B;stroke-width:2.2;stroke-linecap:round;filter:drop-shadow(0 0 3px rgba(255,59,59,.55));transition:stroke-dashoffset .75s ease,opacity .45s}' +
    '.srt{position:absolute;white-space:nowrap;background:#E5322F;color:#fff;font:800 13px/1 Inter,system-ui,sans-serif;padding:6px 9px;border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.35);opacity:0;transform:translateY(4px);transition:opacity .35s,transform .35s}' +
    '.srt.on{opacity:1;transform:none}' +
    '.srt:before{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;background:#fff;margin-right:6px;vertical-align:1px}' +
    '@media (prefers-reduced-motion:reduce){.srw path{transition:none}.srt{transition:none}}';
  document.head.appendChild(css);

  function city() {
    var q = '';
    try { q = new URLSearchParams(location.search).get('city') || ''; } catch (e) {}
    if (!q) { var k = document.querySelector('[data-k="city"]'); if (k && k.textContent.trim() && !/your city/i.test(k.textContent)) q = k.textContent.trim(); }
    q = q.replace(/[<>]/g, '').slice(0, 30);
    return q ? q.charAt(0).toUpperCase() + q.slice(1) : 'your city';
  }

  function run(root) {
    var sel = root.getAttribute('data-srch'), wrap = document.createElement('div'), NS = 'http://www.w3.org/2000/svg';
    wrap.className = 'srw'; wrap.setAttribute('aria-hidden', 'true');
    var svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path'), tag = document.createElement('div');
    tag.className = 'srt'; svg.appendChild(path); wrap.appendChild(svg); wrap.appendChild(tag);
    if (getComputedStyle(root).position === 'static') root.style.position = 'relative';
    root.appendChild(wrap);
    var i = 0, timer = 0, live = false, C = city();

    function scale() { var r = root.getBoundingClientRect(); return root.offsetWidth ? r.width / root.offsetWidth : 1; }
    function step() {
      if (!live) return;
      var cards = [].slice.call(root.querySelectorAll(sel)).filter(function (c) { return c.offsetWidth && getComputedStyle(c).opacity !== '0'; });
      if (!cards.length) { timer = setTimeout(step, 600); return; }
      if (i >= cards.length) { i = 0; timer = setTimeout(step, 1400); return; }
      var c = cards[i], k = scale(), R = root.getBoundingClientRect(), b = c.getBoundingClientRect();
      var x1 = (b.left - R.left) / k, y1 = (b.top - R.top) / k, w = b.width / k, h = b.height / k, W = root.offsetWidth;
      var left = (x1 + w / 2) < W / 2;
      /* end on the card's outer edge, start up and out from it */
      var ex = left ? x1 + 6 : x1 + w - 6, ey = y1 + h / 2;
      var sx = left ? Math.max(4, x1 - 34) : Math.min(W - 4, x1 + w + 34), sy = Math.max(0, y1 - 30);
      if (i === 0) { ex = x1 + w * 0.5; ey = y1 + 4; sx = x1 + w * 0.5 + 40; sy = y1 - 40; }
      var d = 'M' + sx + ' ' + sy, n = 5;
      for (var s = 1; s <= n; s++) {
        var t = s / n, px = sx + (ex - sx) * t, py = sy + (ey - sy) * t, mx = sx + (ex - sx) * (t - 0.5 / n), my = sy + (ey - sy) * (t - 0.5 / n);
        var dx = ey - sy, dy = -(ex - sx), L = Math.sqrt(dx * dx + dy * dy) || 1, o = (s % 2 ? 7 : -7);
        d += ' Q' + (mx + dx / L * o).toFixed(1) + ' ' + (my + dy / L * o).toFixed(1) + ' ' + px.toFixed(1) + ' ' + py.toFixed(1);
      }
      path.style.transition = 'none'; path.style.opacity = '1'; path.setAttribute('d', d);
      var len = path.getTotalLength(); path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
      path.getBoundingClientRect(); path.style.transition = ''; path.style.strokeDashoffset = '0';
      var fz = Math.max(13, Math.min(26, 13 / (k || 1)));
      tag.style.fontSize = fz + 'px'; tag.style.padding = (fz * .45) + 'px ' + (fz * .7) + 'px'; path.style.strokeWidth = Math.max(2.2, 2.2 / (k || 1));
      tag.textContent = 'Searched ' + N[i % N.length] + ' times in ' + C;
      tag.classList.remove('on');
      var tw = tag.offsetWidth, tx = Math.min(Math.max(0, sx - tw / 2), W - tw), ty = Math.max(-34 / (k || 1), sy - fz * 2.4);
      tag.style.left = tx + 'px'; tag.style.top = ty + 'px';
      setTimeout(function () { tag.classList.add('on'); }, 250);
      timer = setTimeout(function () {
        path.style.opacity = '0'; tag.classList.remove('on');
        i++; timer = setTimeout(step, 500);
      }, 2000);
    }
    function start(delay) { if (live) return; live = true; clearTimeout(timer); timer = setTimeout(step, delay); }
    function stop() { live = false; clearTimeout(timer); path.style.opacity = '0'; tag.classList.remove('on'); i = 0; }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && e.intersectionRatio > 0.35) start(3600); else if (!e.isIntersecting) stop(); }); }, { threshold: [0, 0.35, 0.6] }).observe(root);
    } else start(3600);
  }
  function init() { [].forEach.call(document.querySelectorAll('[data-srch]'), run); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
