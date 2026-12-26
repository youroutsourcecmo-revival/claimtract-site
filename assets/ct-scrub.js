/* Scrub line on every video (Ezekiel, Dec 26, 2026): a thin line along the bottom edge of each real video that shows
   how far along it is, and can be tapped or dragged to jump to any moment. Bare line, no box, no buttons.
   Left alone: muted looping backgrounds, tiny or hidden videos, and videos with no length. It never changes the page's
   own layout (the line floats over the video) and it hides itself whenever something else (a pop-up) covers the video. */
(function () {
  if (window.__ctScrub) return; window.__ctScrub = 1;
  var tracked = [], raf = 0, drag = null, mt = 0;
  var css = document.createElement('style');
  css.textContent = '.ctscrubx{position:fixed;z-index:2147482000;height:40px;touch-action:none;cursor:pointer;display:none;-webkit-tap-highlight-color:transparent}' +
    '.ctscrubx i{position:absolute;left:0;right:0;bottom:0;height:3px;background:rgba(255,255,255,.35);box-shadow:0 0 0 1px rgba(0,0,0,.28);transition:height .12s}' +
    '.ctscrubx b{position:absolute;left:0;bottom:0;height:3px;width:0;background:#fff;transition:height .12s}' +
    '.ctscrubx.on i,.ctscrubx.on b{height:7px}';
  document.head.appendChild(css);

  function real(v) {
    if (!v || v.tagName !== 'VIDEO') return false;
    if (v.muted && v.loop) return false;           /* background loop */
    if (v.hasAttribute('data-noscrub')) return false;
    var r = v.getBoundingClientRect();
    if (r.width < 160 || r.height < 90) return false; /* tiny or hidden */
    var cs = getComputedStyle(v);
    if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return false;
    if (!isFinite(v.duration) || v.duration < 2) return false;
    return true;
  }
  function entry(v) { for (var i = 0; i < tracked.length; i++) if (tracked[i].v === v) return tracked[i]; return null; }
  function reg(v) {
    if (!v || v.tagName !== 'VIDEO' || entry(v)) return;
    var bar = document.createElement('div'); bar.className = 'ctscrubx'; bar.setAttribute('role', 'slider'); bar.setAttribute('aria-label', 'Video position');
    bar.innerHTML = '<i></i><b></b>';
    document.body.appendChild(bar);
    var e = { v: v, bar: bar, fill: bar.lastChild };
    tracked.push(e);
    function seek(ev) {
      var r = v.getBoundingClientRect(), x = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width));
      if (isFinite(v.duration)) { try { v.currentTime = x * v.duration } catch (z) {} }
      paint(e);
    }
    bar.addEventListener('pointerdown', function (ev) { drag = e; bar.classList.add('on'); try { bar.setPointerCapture(ev.pointerId) } catch (z) {} seek(ev); ev.preventDefault(); ev.stopPropagation(); });
    bar.addEventListener('pointermove', function (ev) { if (drag === e) { seek(ev); ev.preventDefault() } });
    var up = function () { if (drag === e) { drag = null; bar.classList.remove('on') } };
    bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
    bar.addEventListener('click', function (ev) { ev.stopPropagation() });
    v.addEventListener('timeupdate', function () { paint(e) });
    v.addEventListener('play', loop); v.addEventListener('seeked', function () { paint(e) });
    paint(e);
  }
  function covered(v, r) {
    var x = r.left + r.width / 2, y = r.bottom - 6;
    if (y < 0 || y > innerHeight || x < 0 || x > innerWidth) return true;
    var t = document.elementFromPoint(x, y);
    if (!t) return true;
    if (t === v || v.contains(t) || (t.classList && t.classList.contains('ctscrubx'))) return false;
    /* something over the video: fine if it sits inside the video's own player box (captions, native controls overlay) */
    var box = v.parentNode;
    return !(box && box.contains(t));
  }
  function paint(e) {
    var v = e.v, bar = e.bar;
    if (!document.contains(v) || !real(v)) { bar.style.display = 'none'; return; }
    var r = v.getBoundingClientRect();
    if (covered(v, r)) { bar.style.display = 'none'; return; }
    bar.style.display = 'block';
    bar.style.left = r.left + 'px'; bar.style.width = r.width + 'px'; bar.style.top = (r.bottom - 40) + 'px';
    e.fill.style.width = (100 * Math.min(1, v.currentTime / v.duration)) + '%';
    bar.setAttribute('aria-valuenow', Math.round(100 * v.currentTime / v.duration));
  }
  function all() { for (var i = 0; i < tracked.length; i++) paint(tracked[i]); }
  function loop() {
    if (raf) return;
    (function step() {
      all();
      var any = false;
      for (var i = 0; i < tracked.length; i++) if (!tracked[i].v.paused && !tracked[i].v.ended) any = true;
      raf = any ? requestAnimationFrame(step) : 0;
    })();
  }
  function scan() { var vs = document.getElementsByTagName('video'); for (var i = 0; i < vs.length; i++) reg(vs[i]); all(); }
  document.addEventListener('loadedmetadata', function (ev) { if (ev.target && ev.target.tagName === 'VIDEO') { reg(ev.target); all(); } }, true);
  document.addEventListener('play', function (ev) { if (ev.target && ev.target.tagName === 'VIDEO') { reg(ev.target); loop(); } }, true);
  addEventListener('scroll', all, { passive: true, capture: true }); addEventListener('resize', all);
  try { new MutationObserver(function () { if (mt) return; mt = setTimeout(function () { mt = 0; scan(); }, 250); }).observe(document.documentElement, { childList: true, subtree: true }); } catch (z) {}
  setInterval(function () { all() }, 1000);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
})();
