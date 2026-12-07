/* K252: no app text smaller than 13px. Any element whose own text computes under 13px is raised to 13px.
   Runs after the app paints and again whenever the screen changes (throttled). Skips anything marked data-nomin. */
(function(){
  'use strict';
  var MIN=13,pending=false;
  function fix(root){
    var els=(root||document.body).querySelectorAll('*');
    for(var i=0;i<els.length;i++){var e=els[i];
      if(e.closest('[data-nomin],svg,video,audio,canvas,#deskx'))continue;
      var own=false;for(var n=e.firstChild;n;n=n.nextSibling){if(n.nodeType===3&&n.textContent.trim()){own=true;break}}
      if(!own)continue;
      var f=parseFloat(getComputedStyle(e).fontSize);
      if(f&&f<MIN){e.style.fontSize=MIN+'px';if(parseFloat(getComputedStyle(e).lineHeight)<MIN*1.15)e.style.lineHeight='1.25'}
    }
  }
  function soon(){if(pending)return;pending=true;setTimeout(function(){pending=false;try{fix()}catch(x){}},400)}
  function start(){soon();new MutationObserver(soon).observe(document.body,{childList:true,subtree:true})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
