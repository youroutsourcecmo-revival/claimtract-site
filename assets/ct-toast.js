/* Top toasts contrast with the app (owner, Dec 11): app dark -> toast light (near-white, dark text);
   app light -> toast dark (navy, white text). Follows a live theme switch.
   Hidden means gone: the slide-down toast (#toast) moves past its own height, its shadow and the notch, then hides,
   so no strip ("bottom lip") is left at the top on any phone. Also the Live / My people pop-up (.mppop). */
(function () {
  'use strict';
  var EASE = 'cubic-bezier(.2,.9,.2,1)';
  var LIGHT = 'background:rgba(252,252,250,.98)!important;color:#16181C!important;border:1px solid #E2DFD6!important;box-shadow:0 10px 26px rgba(0,0,0,.35)!important';
  var NAVY = 'background:#14213D!important;color:#FFFFFF!important;border:1px solid #2B3B5E!important;box-shadow:0 10px 26px rgba(10,20,40,.35)!important';
  var css = document.createElement('style'); css.id = 'cttoast';
  css.textContent =
    /* fully off-screen when hidden: past its height + shadow + the top offset (notch included), then invisible */
    '#app .toast:not(.on),.app .toast:not(.on){transform:translateY(calc(-100% - 60px - max(34px,calc(env(safe-area-inset-top,0px) + 6px))))!important;visibility:hidden!important;box-shadow:none!important;transition:transform .45s ' + EASE + ',visibility 0s linear .45s,box-shadow 0s linear .45s!important}' +
    '#app .toast.on,.app .toast.on{transform:none!important;visibility:visible!important;transition:transform .45s ' + EASE + ',visibility 0s!important}' +
    /* contrast */
    'html[data-ctapp=dark] .toast{' + LIGHT + '}html[data-ctapp=dark] .toast small{color:#4B515B!important}html[data-ctapp=dark] .toast time{color:#6B7079!important}html[data-ctapp=dark] .toast img{content:url(/assets/brand/ct-mark.png)}' +
    'html[data-ctapp=light] .toast{' + NAVY + '}html[data-ctapp=light] .toast small{color:#C9D3E6!important}html[data-ctapp=light] .toast time{color:#AFC0DD!important}html[data-ctapp=light] .toast img{content:url(/assets/brand/ct-mark-dark.png)}' +
    'html[data-ctapp=dark] .mppop{' + LIGHT + '}html[data-ctapp=light] .mppop{' + NAVY + '}' +
    /* a message from My people keeps its gold edge so it still stands apart */
    'html[data-ctapp] .mppop.dk{border:2px solid #F5A524!important}';
  document.head.appendChild(css);
  function app() { return document.getElementById('app') || document.querySelector('.app'); }
  function sync() { var a = app(); if (!a) return; var v = a.classList.contains('light') ? 'light' : 'dark'; if (document.documentElement.getAttribute('data-ctapp') !== v) document.documentElement.setAttribute('data-ctapp', v); }
  function watch() { var a = app(); if (!a) return setTimeout(watch, 300); sync(); new MutationObserver(sync).observe(a, { attributes: true, attributeFilter: ['class'] }); }
  watch();
})();
