/* ct-smptop.js: the sample strip sells the app (founder Dec 9, launch Dec 11).
   Sample pages only: it runs only where the page has the .smp strip (cedric-moore and its articles, /cedric/).
   Real adjuster sites never carry the strip, so they never get this.
   1) The strip's gold link and 2) a tiny real phone peeking from the hero's top-right corner both open the same
   app takeover as the posts-sheet phone: CTLip.app() in ct-lip.js (logo, Sophia's welcome, the app with "Two ways in").
   The orange call button moves left so the two never touch. Load it right after the .smp strip (not deferred)
   so the short phone wording is in place before the strip paints. */
(function () {
  'use strict';
  if (window.__ctSmpTop) return; window.__ctSmpTop = 1;
  /* Dec 21 (founder): the SAMPLE strip shows only while the app's own "Sample data" switch is on (the wrench sheet in /free/app/, kept per device as ct_smp_*; '0' = off). When Cedric turns it off the strip goes too, here and in the Share preview. */
  function smpOff() { try { return localStorage.getItem('ct_smp_demo') === '0' || localStorage.getItem('ct_smp_demo_f') === '0'; } catch (e) { return false; } }
  var sw = document.createElement('style'); sw.id = 'ct-smpsw-css'; document.head.appendChild(sw);
  function swApply() { sw.textContent = smpOff() ? '.smp,.smpk{display:none!important}.smp~.pv .nv{right:0!important}' : ''; }
  swApply(); window.addEventListener('storage', swApply); window.addEventListener('ct-samples', swApply); window.addEventListener('focus', swApply);
  if (/(^|&)client=1(&|$)/.test(location.search.slice(1)) || window.name === 'ct-client') return;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var st = document.createElement('style'); st.id = 'ct-smptop-css';
  st.textContent =
    '.smp{line-height:1.35!important}.smp .smp-k{font-weight:800;letter-spacing:.08em}.smp a[data-smpapp]{white-space:nowrap}.smp .smp-s{display:none}' +
    '@media (max-width:560px){.smp{padding:8px 8px!important;font-size:13px!important;letter-spacing:-.01em}.smp .smp-l{display:none}.smp .smp-s{display:inline}.smp a[data-smpapp]{min-height:0!important;padding:6px 0!important;margin:-6px 0!important;display:inline!important}}' +
    /* the call button steps left of the phone */
    '.smp~.pv .nv{right:96px!important}' +
    '.smpk{position:absolute;top:0;right:0;width:130px;height:150px;overflow:hidden;z-index:29;pointer-events:none}' +
    '.smpk-b{position:absolute;top:-13px;right:5px;width:50px;height:106px;padding:0;border:0;background:none;cursor:pointer;pointer-events:auto;transform:rotate(32deg);-webkit-tap-highlight-color:transparent;animation:smpkf 3.6s ease-in-out infinite alternate}' +
    '@keyframes smpkf{from{transform:rotate(32deg) translateY(0)}to{transform:rotate(30deg) translateY(3px)}}' +
    '.smpk-p{position:absolute;inset:0;border-radius:13px;padding:3px;background:linear-gradient(145deg,#4a5563,#1b2027 45%,#0b0d10);box-shadow:0 0 0 1px rgba(255,255,255,.14),0 8px 20px rgba(0,0,0,.55)}' +
    '.smpk-p:before{content:"";position:absolute;right:-2px;top:22%;width:2px;height:16%;border-radius:0 2px 2px 0;background:#3a4350}' +
    '.smpk-s{position:relative;width:100%;height:100%;border-radius:10px;overflow:hidden;background:radial-gradient(120% 70% at 50% 45%,#1a2230,#0d1117 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding-top:8px;box-sizing:border-box}' +
    '.smpk-s:before{content:"";position:absolute;top:4px;left:50%;width:30%;height:6px;margin-left:-15%;border-radius:4px;background:#000}' +
    '.smpk-s:after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.2) 0%,rgba(255,255,255,.05) 28%,transparent 42%);pointer-events:none}' +
    '.smpk-s img{display:block;width:52%;height:auto}.smpk-s img.wm{width:78%}' +
    '.smpk-b:hover .smpk-p{box-shadow:0 0 0 1px rgba(245,165,36,.7),0 8px 22px rgba(0,0,0,.6)}' +
    '.smpk-b:focus-visible{outline:none}.smpk-b:focus-visible .smpk-p{box-shadow:0 0 0 2px #F5A524}' +
    '@media (max-width:700px){.smp~.pv .nv{right:84px!important}.smpk{width:110px;height:128px}.smpk-b{width:42px;height:90px;top:-11px;right:5px}.smpk-p{border-radius:11px}.smpk-s{border-radius:9px}}' +
    '@media (prefers-reduced-motion:reduce){.smpk-b{animation:none}}' +
    /* builder preview (?pv=1) hides the strip; the phone goes with it and the call button returns to its corner */
    '.pv1 .smpk{display:none}html.pv1 .smp~.pv .nv{right:14px!important}';
  (document.head || document.documentElement).appendChild(st);

  /* open the app: the same takeover the posts sheet opens. ct-lip.js arrives a moment after load (ct-home.js loads it);
     a tap before then waits for it, and if it never comes the link's own address still works. */
  function openApp(e, href) {
    if (window.CTLip && CTLip.app) { if (e) e.preventDefault(); CTLip.app(); return; }
    if (e) e.preventDefault();
    var n = 0, iv = setInterval(function () {
      if (window.CTLip && CTLip.app) { clearInterval(iv); CTLip.app(); }
      else if (++n > 30) { clearInterval(iv); if (href) location.href = href; }
    }, 100);
  }

  function setup() {
    var smp = document.querySelector('.smp'); if (!smp) return;
    var a = smp.querySelector('a[data-smpapp]');
    if (a && !a._smp) { a._smp = 1; a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey) return; openApp(e, a.href); }); }
    var pv = document.querySelector('.smp~.pv') || document.querySelector('.pv'); if (!pv || pv.querySelector('.smpk')) return;
    var k = document.createElement('div'); k.className = 'smpk';
    k.innerHTML = '<button type="button" class="smpk-b" aria-label="Open the ClaimTract app"><span class="smpk-p"><span class="smpk-s"><img src="/assets/brand/ct-emblem-dark-sm.png" alt="" width="240" height="181"><img class="wm" src="/assets/brand/ct-word-dark.png" alt="ClaimTract" width="600" height="127"></span></span></button>';
    k.querySelector('button').addEventListener('click', function (e) { openApp(e, a ? a.href : '/free/'); });
    pv.appendChild(k);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();
