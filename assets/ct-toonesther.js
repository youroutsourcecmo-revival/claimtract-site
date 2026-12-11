/* captions on for every spoken video and Esther voice (Dec 11): assets/ct-captions.js */
(function(){[window,window.parent].forEach(function(w){try{var d=w.document;if(w.__ctCap||d.getElementById('ctcap-js'))return;var s=d.createElement('script');s.id='ctcap-js';s.src='/assets/ct-captions.js?v=1211sq';(d.head||d.documentElement).appendChild(s)}catch(e){}})})();
/* Esther toast (Dec 11): a clip declared in ct-esthertoast.js plays as a voice + talking-face toast instead of a video */
(function(){try{if(window.ctEstherToast||document.getElementById('cetst-js'))return;var s=document.createElement('script');s.id='cetst-js';s.src='/assets/ct-esthertoast.js?v=2';(document.head||document.documentElement).appendChild(s)}catch(e){}})();
/* Floating ToonBee Esther (Ezekiel, Dec 9): green-screen cartoon clips keyed live on a canvas, with her voice on top.
   She floats in, says her line once, and leaves. Replaces the HumanBot Esthers one by one.
   ctToonEsther({ clips: ['/a.mp4', '/b.mp4'], voice: '/line.mp3', side: 'left'|'right', host: document, onEnd: fn })
   Clips play in order; if the voice runs longer, they keep cycling until she finishes. Returns { stop() }.
   While she talks, html gets .ct-esther-talk so other talking avatars step aside (one sound at a time). */
(function () {
  'use strict';
  if (window.ctToonEsther) return;
  var css = 'html.ct-esther-talk #ez,html.ct-esther-talk .ez,html.ct-esther-talk #ctez,html.ct-esther-talk .ct-ez,html.ct-esther-talk .ctx-e{opacity:0!important;pointer-events:none!important;transition:opacity .35s}' +
    '.cte{position:fixed;bottom:0;z-index:2147483600;pointer-events:auto;transition:opacity .45s,transform .45s;opacity:0;transform:translateY(16px)}' +
    '.cte.on{opacity:1;transform:none}.cte canvas{position:absolute;inset:0;width:100%;height:100%}' +
    '.cte .x{position:absolute;top:0;right:14%;z-index:2;width:40px;height:40px;border:0;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;font:700 20px/40px Inter,system-ui,sans-serif;cursor:pointer}' +
    '.cte .tp{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);display:none;min-height:40px;border:0;border-radius:99px;background:rgba(17,24,39,.88);color:#fff;font:700 13px Inter,system-ui,sans-serif;padding:0 14px;cursor:pointer;white-space:nowrap}';
  function addCss(doc) { if (doc.getElementById('ctte-css')) return; var s = doc.createElement('style'); s.id = 'ctte-css'; s.textContent = css; (doc.head || doc.documentElement).appendChild(s); }

  window.ctToonEsther = function (o) {
    o = o || {};
    /* toast switch: o.toast = {audio, vtt, title}, or the clip/voice is listed in ct-esthertoast.js */
    if (!o.__video) {
      var key = o.voice || (o.clips || [])[0], T = window.ctEstherToast;
      var spec = o.toast || (T && (T.lookup(key) || T.lookup((o.clips || [])[0])));
      var asToast = function (t) { var el = window.ctEstherToast.play({ audio: t.audio, vtt: t.vtt, title: t.title || o.label, onEnd: o.onEnd }); return { stop: function () { el && el.stop && el.stop(); }, el: el }; };
      if (spec && T) return asToast(spec);
      if (!T) {
        /* the toast list is still loading: wait for it (a moment, once per visit), then play whichever was declared */
        var h = { stop: function () { h.dead = true; }, el: null }, go = function () {
          if (go.done) return; go.done = 1; if (h.dead) return; var T2 = window.ctEstherToast;
          var sp = o.toast || (T2 && (T2.lookup(key) || T2.lookup((o.clips || [])[0])));
          var r = sp && T2 ? asToast(sp) : window.ctToonEsther(Object.assign({}, o, { __video: 1 }));
          h.stop = r.stop; h.el = r.el;
        };
        window.addEventListener('ct-esthertoast-ready', go); setTimeout(go, 2500);
        if (!document.getElementById('cetst-js')) go();
        return h;
      }
    }
    var doc = o.doc || document, win = doc.defaultView || window, clips = o.clips || [], live = true;
    addCss(doc);
    var wide = win.innerWidth >= 900, left = o.side !== 'right';
    var el = doc.createElement('div'); el.className = 'cte';
    el.style.cssText = (left ? 'left:' + (wide ? 'max(0px,calc(50% - 700px))' : '-10vw') : 'right:' + (wide ? '0' : '-10vw')) + ';width:' + (wide ? '420px' : '70vw;max-width:380px') + ';height:' + (wide ? '62vh' : '46vh');
    el.innerHTML = '<canvas aria-hidden="true"></canvas><button type="button" class="x" aria-label="Close Esther">&times;</button><button type="button" class="tp">&#9654; Tap to hear Esther</button>';
    el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Esther' + (o.label ? ': ' + o.label : ''));
    doc.body.appendChild(el);
    var cv = el.querySelector('canvas'), cx = cv.getContext('2d', { willReadFrequently: true }), tp = el.querySelector('.tp');
    var v = doc.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
    var au = o.voice ? new win.Audio(o.voice) : null;
    var ci = 0, raf = 0, aDone = !au, cycles = 0;
    function load(i) { v.src = clips[i % clips.length]; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    function draw() {
      if (!live) return; raf = win.requestAnimationFrame(draw);
      if (v.readyState < 2 || !v.videoWidth) return;
      var vw = v.videoWidth, vh = v.videoHeight, sx = Math.round(vw * 0.2), sw = Math.round(vw * 0.6);
      if (cv.width !== sw) { cv.width = sw; cv.height = vh; }
      cx.drawImage(v, sx, 0, sw, vh, 0, 0, sw, vh);
      var d = cx.getImageData(0, 0, sw, vh), p = d.data;
      for (var k = 0; k < p.length; k += 4) {
        var r = p[k], g = p[k + 1], b = p[k + 2], mx = r > b ? r : b, m = g - mx;
        if (m > 40) p[k + 3] = 0;
        else if (m > 12) { p[k + 3] = Math.round(255 * (40 - m) / 28); p[k + 1] = mx; }
        else if (m > 0) p[k + 1] = mx + (m >> 1);
      }
      cx.putImageData(d, 0, 0);
    }
    v.addEventListener('ended', function () {
      ci++;
      if (ci >= clips.length) { cycles++; if (aDone) return finish(); ci = clips.length > 1 ? 1 : 0; }
      load(ci);
    });
    function finish() { if (!live) return; live = false; win.cancelAnimationFrame(raf); el.classList.remove('on'); setTimeout(function () { try { el.remove(); } catch (e) {} }, 450); try { v.pause(); au && au.pause(); } catch (e) {} doc.documentElement.classList.remove('ct-esther-talk'); if (o.onEnd) o.onEnd(); }
    if (au) au.addEventListener('ended', function () { aDone = true; if (v.paused || v.ended) finish(); else v.loop = false; win.setTimeout(function () { if (live && aDone) finish(); }, Math.max(0, ((v.duration || 0) - (v.currentTime || 0)) * 1000 + 300)); });
    el.querySelector('.x').addEventListener('click', finish);
    tp.addEventListener('click', function () { tp.style.display = 'none'; if (au) au.play().catch(function () {}); load(ci); });
    doc.documentElement.classList.add('ct-esther-talk');
    win.requestAnimationFrame(function () { el.classList.add('on'); });
    load(0); draw();
    if (au) au.play().catch(function () { tp.style.display = 'inline-flex'; });
    return { stop: finish, el: el };
  };
})();

/* one voice at a time: tell the parent page when Esther is on, so Ezekiel's full-size avatar steps aside (Ezekiel Dec 9) */
(function(){if(window.__ctTW)return;window.__ctTW=1;var SEL='.cte,.ctl-fe,.ctx-e:not(.out)',last=null,q=0;
function chk(){q=0;var on=document.documentElement.classList.contains('ct-esther-talk')||!!document.querySelector(SEL);if(on===last)return;last=on;try{if(window.parent!==window)window.parent.postMessage({ct:'esther-talk',on:on},'*')}catch(e){}}
function sch(){if(!q){q=1;requestAnimationFrame(chk)}}
try{new MutationObserver(sch).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class']})}catch(e){}})();
