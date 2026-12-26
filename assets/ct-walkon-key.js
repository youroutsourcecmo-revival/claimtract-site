/* ClaimTract walk-on green-screen keyer (Dec 26).
   The walk-on clips are filmed on a flat bright green. This draws each frame of the clip onto a small canvas, makes the green see-through
   (soft edge) and removes green tint from the edge pixels, so the character stands cut out with no rectangle around it. The clip's own sound
   keeps playing from the hidden video element. Work is done at the size on screen (not the full 864x480 frame), only while the clip is playing and visible.
   Use: var k = ctWalkonKey.attach(videoEl, {w: cssWidth, h: cssHeight, crop: [0.24, 0.80]}); parent.appendChild(k.canvas); k.ok is false if the browser cannot do it
   (then show the plain video with a mask instead). k.destroy() stops everything. */
(function () {
  if (window.ctWalkonKey) return;
  var LO = 28, HI = 115; /* green dominance (g minus the larger of r, b): below LO fully solid, above HI fully see-through, smooth in between */
  var LUT = null;
  function lut() {
    if (LUT) return LUT; LUT = new Uint8ClampedArray(511);
    for (var d = -255; d <= 255; d++) { var t = (d - LO) / (HI - LO); t = t < 0 ? 0 : t > 1 ? 1 : t; LUT[d + 255] = Math.round(255 * (1 - t * t * (3 - 2 * t))); }
    return LUT;
  }
  function attach(video, o) {
    o = o || {};
    var c0 = (o.crop || [0.24, 0.80])[0], c1 = (o.crop || [0.24, 0.80])[1];
    var A = null, cv = document.createElement('canvas'), ctx = null, W = 0, H = 0, running = false, dead = false, k = { canvas: cv, ok: true };
    try { ctx = cv.getContext('2d', { willReadFrequently: true }); } catch (e) { ctx = null; }
    if (!ctx || !ctx.getImageData) { k.ok = false; return k; }
    function size(w, h) {
      var d = Math.min(window.devicePixelRatio || 1, 1.5);
      W = Math.max(8, Math.round(w * d)); H = Math.max(8, Math.round(h * d)); cv.width = W; cv.height = H;
    }
    size(o.w || 160, o.h || 160);
    function draw() {
      if (dead || document.hidden) return;
      var vw = video.videoWidth, vh = video.videoHeight; if (!vw || !vh || video.readyState < 2) return;
      try {
        ctx.drawImage(video, vw * c0, 0, vw * (c1 - c0), vh, 0, 0, W, H);
        var im = ctx.getImageData(0, 0, W, H), p = im.data, L = lut(), n = W * H, i, j, r, g, b, m, d, a, mn, x, y;
        if (!A || A.length !== n) A = new Uint8Array(n);
        for (i = 0, j = 0; j < n; i += 4, j++) { /* pass 1: how see-through is each pixel (by how green it is) */
          r = p[i]; g = p[i + 1]; b = p[i + 2]; m = r > b ? r : b; d = g - m; A[j] = L[d + 255];
          if (d > 0) { m = (r + b) >> 1; if (g > m) { d = d >= 24 ? 1 : d / 24; p[i + 1] = g - d * (g - m); } } /* green spill: pull green toward the average of red and blue */
        }
        for (y = 0, j = 0; y < H; y++) { /* pass 2: edge band = any pixel touching a see-through one; shave it by half and remove the remaining green blend */
          for (x = 0; x < W; x++, j++) {
            a = A[j]; mn = a;
            if (x > 0 && A[j - 1] < mn) mn = A[j - 1]; if (x < W - 1 && A[j + 1] < mn) mn = A[j + 1];
            if (y > 0 && A[j - W] < mn) mn = A[j - W]; if (y < H - 1 && A[j + W] < mn) mn = A[j + W];
            i = j * 4;
            if (mn < 255) { g = p[i + 1]; m = (p[i] + p[i + 2]) >> 1; m = (m * 0.85) | 0; if (g > m) p[i + 1] = m; a = (a + mn) >> 1; }
            p[i + 3] = a;
          }
        }
        ctx.putImageData(im, 0, 0);
      } catch (e) { k.ok = false; k.err = String(e && e.message || e); stop(); if (k.onfail) k.onfail(); }
    }
    function loop() {
      if (running || dead) return; running = true;
      if (video.requestVideoFrameCallback) {
        (function cb() { if (!running || dead || !cv.isConnected || video.paused || video.ended) { running = false; return; } draw(); video.requestVideoFrameCallback(cb); })();
      } else {
        var last = 0;
        (function tick(t) { if (!running || dead || !cv.isConnected || video.paused || video.ended) { running = false; return; } if (t - last > 33) { last = t; draw(); } requestAnimationFrame(tick); })(0);
      }
    }
    function stop() { running = false; }
    function onPlay() { loop(); }
    ['playing', 'play'].forEach(function (e) { video.addEventListener(e, onPlay); });
    ['loadeddata', 'seeked', 'pause', 'ended'].forEach(function (e) { video.addEventListener(e, draw); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && !video.paused) loop(); });
    k.draw = draw; k.stop = stop; k.resize = function (w, h) { size(w, h); draw(); };
    k.destroy = function () { dead = true; running = false; };
    return k;
  }
  window.ctWalkonKey = { attach: attach, LO: LO, HI: HI };
})();
