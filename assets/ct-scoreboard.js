/* Dec 9: Home cards in the Back office (free/app).
   1) "Your website" scoreboard: when it scrolls into view, time runs month 1 to 12 and articles and daily views count up,
      shaped by the founder's real site (590 pages drew about 100 real views a day). Sample, never a promise. Once per card shown.
   2) Live chat counter: in the sample, the number ticks gently between 1 and 4.
   3) Referrals card Share button: phone share sheet, or copies the link. */
(function(){
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function pages(m){return m<=6?16+(m-1)*28.8:160+(m-6)*(430/6)}
  function views(m){return pages(m)*100/590}
  var VMAX=views(12);

  function setBars(el,m){var bs=el.querySelectorAll('.ctsb-bars i');for(var i=0;i<bs.length;i++){var mm=i+1,f=m>=mm?1:Math.max(0,m-(mm-1));bs[i].style.height=(f*views(mm)/VMAX*100).toFixed(1)+'%'}}
  function paint(el,m){var a=el.querySelector('[data-sb="a"]'),mo=el.querySelector('[data-sb="m"]'),mu=el.querySelector('[data-sb="mu"]'),v=el.querySelector('[data-sb="v"]'),mr=Math.max(1,Math.floor(m+1e-6));
    if(a)a.textContent=Math.round(pages(m));if(mo)mo.textContent=mr;if(mu)mu.textContent=mr===1?'month':'months';if(v)v.textContent=Math.max(1,Math.round(views(m)));setBars(el,m)}
  /* Seen = on screen and not under the intro video (the genie layer lets taps through, so it is checked by name), a sheet or the splash */
  function seen(el){var r=el.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||document.hidden||document.getElementById('sgx'))return false;var x=r.left+r.width/2,ys=[r.top+r.height*.35,r.top+r.height*.7];
    for(var i=0;i<ys.length;i++){if(ys[i]<0||ys[i]>innerHeight)continue;var h=document.elementFromPoint(x,ys[i]);if(h&&el.contains(h))return true}return false}
  /* Starts once the card has been clearly seen for 0.6 s; if something covers it mid-count, it resets and waits to be seen again */
  function run(el){if(el.__sbDone||el.__sbRun)return;if(RM){el.__sbDone=1;paint(el,12);return}
    el.__sbRun=1;var t0=null,D=2600,live=true,last=0;paint(el,1);
    function stop(){live=false;el.__sbRun=0;paint(el,1);wait(el)}
    function f(ts){if(!live)return;if(!el.isConnected){live=false;return}if(t0===null)t0=ts;
      if(ts-last>300){last=ts;if(!seen(el))return stop()}
      var t=Math.min(1,(ts-t0)/D),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;paint(el,1+11*e);if(t<1)requestAnimationFrame(f);else{el.__sbDone=1;el.__sbRun=0;if(io)io.unobserve(el)}}
    requestAnimationFrame(f)}
  function wait(el){if(el.__sbW||el.__sbDone)return;var ok=0;el.__sbW=setInterval(function(){if(!el.isConnected||el.__sbDone){clearInterval(el.__sbW);el.__sbW=0;return}
    if(el.__sbIn!==false&&seen(el))ok++;else ok=0;if(ok>=3){clearInterval(el.__sbW);el.__sbW=0;run(el)}},200)}
  var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){e.target.__sbIn=e.isIntersecting&&e.intersectionRatio>=.6;if(e.target.__sbIn)wait(e.target)})},{threshold:[0,.6,1]}):null;
  function arm(root){var cs=(root||document).querySelectorAll('.ctsb:not([data-sba])');for(var i=0;i<cs.length;i++){var c=cs[i];c.setAttribute('data-sba','1');setBars(c,12);if(RM){paint(c,12);c.__sbDone=1;continue}paint(c,1);if(io)io.observe(c);else wait(c)}}
  new MutationObserver(function(){arm()}).observe(document.documentElement,{childList:true,subtree:true});
  arm();

  /* Live chat counter, sample only (the card exists only in the sample). Changes by one, every 6 to 11 seconds. */
  function tick(){var ns=document.querySelectorAll('[data-lcn]');if(ns.length&&!document.hidden){var n=window.__lcN||3,d=Math.random()<.5?-1:1;if(n+d<1||n+d>4)d=-d;n+=d;window.__lcN=n;
      for(var i=0;i<ns.length;i++)(function(b){var tx=b.parentNode&&b.parentNode.querySelector('[data-lct]');
        function set(){b.textContent=n;if(tx)tx.textContent=n===1?'homeowner chatting':'homeowners chatting'}
        if(RM){set();return}b.classList.add('tk');setTimeout(function(){set();b.classList.remove('tk')},250)})(ns[i])}
    setTimeout(tick,6000+Math.random()*5000)}
  setTimeout(tick,6000+Math.random()*3000);

  /* Referral Share button: same share sheet the app uses elsewhere; falls back to copying the link. Never opens the card behind it. */
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-act="refshare"]');if(!b)return;e.preventDefault();e.stopPropagation();
    var url='https://claimtract.com/r/cedric',txt='I use ClaimTract to keep my website growing so homeowners find me. Get your own freemium website here:';
    function copied(){if(typeof toast==='function')toast('Link copied','Paste it to every public adjuster you know.');b.lastChild.textContent='Copied';setTimeout(function(){b.lastChild.textContent='Share'},2200)}
    function copy(){try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt+' '+url).then(copied,copied);return}}catch(x){}copied()}
    if(navigator.share){navigator.share({title:'ClaimTract',text:txt,url:url}).catch(function(x){if(!x||x.name!=='AbortError')copy()})}else copy()},true);
})();
