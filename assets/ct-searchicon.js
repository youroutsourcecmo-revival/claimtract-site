/* Sample Adjuster back office (Dec 21, founder): the search is a bare icon in the top bar, in both views. Tap it and the search bar opens;
   tap again, Escape, or choosing a result closes it. Full view has no top bar of its own, so the icon sits in the phone's icon row there and the bar floats at the top of the stage. */
(function () {
  'use strict';
  if (window.top !== window || window.ctSearchIcon) return;
  var H = document.documentElement, open = false;
  var css = document.createElement('style');
  css.textContent =
    '@media (min-width:760px){' +
    'html.ctframe:not(.ctsqo) #deskx .dkes.dkbar{display:none!important}' +
    'html.ctframe #deskx>.dkrow{justify-content:flex-end}' +
    'html.ctfull.ctsqo #deskx{display:block!important;background:none!important;pointer-events:none;z-index:2147480000!important}' +
    'html.ctfull.ctsqo #deskx>*:not(.dkrow){display:none!important}' +
    'html.ctfull.ctsqo #deskx>.dkrow{position:fixed!important;top:10px!important;left:calc(var(--ctcw,430px) + 24px)!important;right:84px!important;width:auto!important;max-width:820px;transform:none!important;pointer-events:auto}' +
    'html.ctfull.ctsqo #deskx>.dkrow>*:not(.dkes){display:none!important}' +
    'html.ctfull .ctbd .ctbd-i{width:40px!important;height:40px!important;border:0!important;background:none!important;border-radius:0!important;box-shadow:none!important}html.ctfull .ctbd .hd.ctbd-t{column-gap:4px!important;row-gap:0!important}' +
    'html.ctfull .ctsqd{display:none!important}html.ctframe .ctsqph{display:none!important}' +
    '}@media (max-width:759px){.ctsqph{display:none!important}}' +
    '[data-ctsearch].on{color:#F5A524!important}';
  document.head.appendChild(css);
  function field() { return document.getElementById('dkq'); }
  function show() {
    open = true; H.classList.add('ctsqo');
    [].forEach.call(document.querySelectorAll('[data-ctsearch]'), function (b) { b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); });
    setTimeout(function () { var q = field(); if (q) { try { q.focus(); } catch (e) {} } }, 40);
  }
  function hide() {
    if (!open) return; open = false; H.classList.remove('ctsqo');
    [].forEach.call(document.querySelectorAll('[data-ctsearch]'), function (b) { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); });
    var r = document.getElementById('dkr'); if (r) r.classList.remove('on'); var q = field(); if (q) { try { q.blur(); } catch (e) {} }
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-ctsearch]'); if (!t) return;
    e.preventDefault(); e.stopPropagation(); if (open) hide(); else show();
  }, true);
  document.addEventListener('keydown', function (e) {
    if (!open) return;
    if (e.key === 'Escape') { hide(); return; }
    if (e.key === 'Enter' && e.target && e.target.id === 'dkq') setTimeout(hide, 150);
  }, true);
  document.addEventListener('mousedown', function (e) { if (open && e.target.closest && e.target.closest('#dkr button')) setTimeout(hide, 100); }, true);
  new MutationObserver(function () { if (open && !(H.classList.contains('ctfull') || H.classList.contains('ctframe'))) hide(); }).observe(H, { attributes: true, attributeFilter: ['class'] });
  window.ctSearchIcon = { open: show, close: hide };
})();
