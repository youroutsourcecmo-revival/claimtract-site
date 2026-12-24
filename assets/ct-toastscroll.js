/* Dec 24 (Ezekiel): while anyone scrolls or swipes anywhere in the app, every toast steps out of the way; when they stop, it comes back.
   A talking toast keeps talking (only hidden, never paused or closed). Scrolling inside the toast itself does not hide it. */
(function(){'use strict';
if(window.__ctTS)return;window.__ctTS=1;
var de=document.documentElement,tm=0,SEL='.ctfz,.cetst,#toast,.toast,.mppop';
var css=document.createElement('style');css.id='cttscss';
css.textContent='html.ct-scr .ctfz,html.ct-scr .cetst,html.ct-scr #toast,html.ct-scr .toast,html.ct-scr .mppop{opacity:0!important;transform:translateY(14px)!important;pointer-events:none!important;transition:opacity .15s,transform .15s!important}';
(document.head||de).appendChild(css);
function inToast(e){try{var p=e.composedPath?e.composedPath():[];for(var i=0;i<p.length;i++){var n=p[i];if(n&&n.matches&&n.matches(SEL))return true}}catch(x){}return false}
function hit(e){if(inToast(e))return;de.classList.add('ct-scr');clearTimeout(tm);tm=setTimeout(function(){de.classList.remove('ct-scr')},650)}
document.addEventListener('scroll',hit,true);document.addEventListener('wheel',hit,{capture:true,passive:true});document.addEventListener('touchmove',hit,{capture:true,passive:true});
})();
