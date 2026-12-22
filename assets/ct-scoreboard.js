/* Dec 9 (v3, "make it sexy"): Home cards in the Back office sample (free/app).
   1) "Your website" growth card: when it is on screen, a gold curve draws itself month 1 to 12 (a hockey stick),
      page icons pile up under it, and the views odometer rolls up to 100 a day and 36,500 a year.
      Shaped by the founder's real site (590 pages drew about 100 real views a day). Sample, never a promise. Once per card shown.
   2) Live chat card: a mini feed of sample homeowners. Every 6 to 9 seconds a new one slides in on top (typing),
      the one before shows what they did, and the oldest slides out. Always 3, and the count says 3.
   3) Referrals card Share button: phone share sheet, or copies the link.
   4) Dec 9 (founder): both cards are Pro. Freemium sees them with the crown (index.html ctCrown); real freemium accounts get the honest
      live chat card (someone is on your site, no names) filled from Live now. */
(function(){
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var K=2.6,EK=Math.exp(K)-1;
  function S(m){return (Math.exp(K*(m-1)/11)-1)/EK}
  function pages(m){return 16+574*S(m)}
  function views(m){return 3+97*S(m)}
  var W=320,BASE=142,VH=150;
  function X(m){return 12+(m-1)*296/11}
  function Y(m){return 126-104*S(m)}
  var NS='http://www.w3.org/2000/svg',uid=0;

  /* ---------- odometer ---------- */
  function odoBuild(el,digits,commaAfter){var h='';for(var i=digits-1;i>=0;i--){var s='';for(var d=0;d<=10;d++)s+='<b>'+(d%10)+'</b>';h+='<span class="ctg-od" data-p="'+i+'"><i>'+s+'</i></span>';if(commaAfter!=null&&i===commaAfter)h+='<span class="ctg-od ctg-cm" data-c="'+i+'"><i><b>,</b></i></span>'}
    el.innerHTML=h;el.__odo=[].slice.call(el.querySelectorAll('.ctg-od[data-p]'));el.__cm=el.querySelector('.ctg-od.ctg-cm')}
  function odoSet(el,v){if(!el||!el.__odo)return;for(var j=0;j<el.__odo.length;j++){var sp=el.__odo[j],i=+sp.getAttribute('data-p'),p10=Math.pow(10,i),pos;
      if(i===0)pos=v%10;else{var base=Math.floor(v/p10)%10,rem=v%p10,carry=rem>p10-1?rem-(p10-1):0;pos=base+carry}
      sp.firstChild.style.transform='translateY('+(-pos).toFixed(3)+'em)';sp.classList.toggle('ctg-lz',i>0&&v<p10)}
    if(el.__cm)el.__cm.classList.toggle('ctg-lz',v<Math.pow(10,+el.__cm.getAttribute('data-c')))}

  /* ---------- the chart ---------- */
  function build(el){var host=el.querySelector('[data-ctg]');if(!host||host.__b)return;host.__b=1;var id='ctg'+(++uid);
    var pts=[],len=[0],tot=0,d='';for(var m=1;m<=12.0001;m+=0.1){var x=X(m),y=Y(m);if(pts.length){var p=pts[pts.length-1];tot+=Math.hypot(x-p[0],y-p[1]);len.push(tot)}pts.push([x,y]);d+=(pts.length===1?'M':'L')+x.toFixed(2)+' '+y.toFixed(2)}
    var area=d+'L'+X(12).toFixed(2)+' '+BASE+'L'+X(1).toFixed(2)+' '+BASE+'Z',sheets='';
    for(var mo=1;mo<=12;mo++){var avail=BASE-Y(mo)-6,n=Math.max(1,Math.min(7,Math.floor((avail-11)/4)+1));
      for(var k=0;k<n;k++){var sx=X(mo)-4.5+(k%2?0.9:-0.6)*(k?1:0),sy=BASE-1-11-k*4,rot=k?(k%2?-4:3):0,top=k===n-1;
        sheets+='<path class="ctg-pg" data-m="'+mo+'" style="transition-delay:'+(k*55)+'ms" transform="rotate('+rot+' '+(sx+4.5).toFixed(2)+' '+(sy+11).toFixed(2)+')" d="M'+sx.toFixed(2)+' '+sy.toFixed(2)+'h6l3 3v8h-9z" fill="'+(top?'rgba(245,165,36,.28)':'#141519')+'" stroke="'+(top?'#F5A524':'rgba(245,165,36,.40)')+'" stroke-width=".8" stroke-linejoin="round"/>'}}
    host.innerHTML='<svg viewBox="0 0 '+W+' '+VH+'" aria-hidden="true"><defs><linearGradient id="'+id+'l" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#B8770F"/><stop offset=".6" stop-color="#F5A524"/><stop offset="1" stop-color="#FFE09A"/></linearGradient>'+
      '<linearGradient id="'+id+'a" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F5A524" stop-opacity=".30"/><stop offset="1" stop-color="#F5A524" stop-opacity="0"/></linearGradient>'+
      '<filter id="'+id+'g" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="3"/></filter><clipPath id="'+id+'c"><rect x="0" y="0" width="0" height="'+VH+'"/></clipPath></defs>'+
      '<g stroke="rgba(255,255,255,.05)" stroke-width="1"><line x1="8" x2="312" y1="50" y2="50"/><line x1="8" x2="312" y1="88" y2="88"/></g><line x1="8" x2="312" y1="'+BASE+'" y2="'+BASE+'" stroke="#2a2e36" stroke-width="1"/>'+
      '<g stroke="#3a3f49" stroke-width="1"><line x1="'+X(1)+'" x2="'+X(1)+'" y1="'+BASE+'" y2="'+(BASE+3)+'"/><line x1="'+X(6)+'" x2="'+X(6)+'" y1="'+BASE+'" y2="'+(BASE+3)+'"/><line x1="'+X(12)+'" x2="'+X(12)+'" y1="'+BASE+'" y2="'+(BASE+3)+'"/></g>'+
      '<path d="'+area+'" fill="url(#'+id+'a)" clip-path="url(#'+id+'c)"/><g>'+sheets+'</g>'+
      '<path class="ctg-gl" d="'+d+'" fill="none" stroke="#F5A524" stroke-opacity=".7" stroke-width="5" stroke-linecap="round" filter="url(#'+id+'g)"/>'+
      '<path class="ctg-ln" d="'+d+'" fill="none" stroke="url(#'+id+'l)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'+
      '<g class="ctg-hd"><circle r="9" fill="#F5A524" opacity=".22"/><circle r="5" fill="#F5A524" opacity=".35" filter="url(#'+id+'g)"/><circle r="3.4" fill="#FFF3D6"/></g></svg>';
    var svg=host.firstChild;el.__g={tot:tot,len:len,ln:svg.querySelector('.ctg-ln'),gl:svg.querySelector('.ctg-gl'),hd:svg.querySelector('.ctg-hd'),cr:svg.querySelector('clipPath rect'),pg:[].slice.call(svg.querySelectorAll('.ctg-pg'))};
    [el.__g.ln,el.__g.gl].forEach(function(p){p.style.strokeDasharray=tot.toFixed(2);p.style.strokeDashoffset=tot.toFixed(2)});
    var v=el.querySelector('[data-odo="v"]'),yr=el.querySelector('[data-odo="y"]');if(v&&!v.__odo)odoBuild(v,4);if(yr&&!yr.__odo)odoBuild(yr,5,3)}

  /* Dec 22: tabs. One analytic at a time; the list comes from window.ctSeries() (index.html), so a new analytic added there is a new tab. Month 12 = the tile's number. */
  function serList(){try{return window.ctSeries?window.ctSeries():[]}catch(e){return []}}
  function serI(el){var l=serList(),i=el.__si;if(i==null)i=window.__ctSerI||0;return Math.max(0,Math.min(i,l.length-1))}
  function serCur(el){var i=serI(el);if(!el.__cur||el.__curI!==i){var s=serList()[i]||{id:'views',label:'Website views',unit:'a day',val:100};el.__cur=s;el.__curI=i;labels(el,s,i)}return el.__cur}
  function labels(el,s,i){var q=function(k){return el.querySelector('[data-sb="'+k+'"]')},a=q('lb'),u=q('u'),y=q('yr');if(a)a.textContent=s.label;if(u)u.textContent=s.unit||'';if(y)y.style.display=s.id==='views'?'':'none';var sb=q('sub');if(sb){sb.textContent=s.sub||'';sb.style.display=s.sub?'':'none'}
    var tb=el.querySelectorAll('[data-ctab]');for(var k=0;k<tb.length;k++){var on=+tb[k].getAttribute('data-ctab')===i;tb[k].setAttribute('aria-selected',on?'true':'false');tb[k].tabIndex=on?0:-1;tb[k].classList.toggle('on',on);if(on){var bar=tb[k].parentNode,left=tb[k].offsetLeft-(bar.clientWidth-tb[k].offsetWidth)/2;if(bar.scrollTo)bar.scrollTo({left:left,behavior:RM?'auto':'smooth'});else bar.scrollLeft=left}}
    var g=el.querySelector('.ctg');if(g)g.setAttribute('aria-label','Sample growth over 12 months: '+s.label+', '+s.val+(s.unit?' '+s.unit:'')+' by month 12')}
  function pick(el,i){var l=serList();if(!l.length)return;i=Math.max(0,Math.min(i,l.length-1));window.__ctSerI=i;el.__si=i;el.__cur=null;el.__sbDone=1;el.__rpGen=(el.__rpGen||0)+1;serCur(el);build(el);
    if(RM){paint(el,12);return}
    var g=el.__rpGen,t0=null,D=900;function f(ts){if(el.__rpGen!==g||!el.isConnected)return;if(t0===null)t0=ts;var t=Math.min(1,(ts-t0)/D),e=1-Math.pow(1-t,3);paint(el,1+11*e);if(t<1)requestAnimationFrame(f)}paint(el,1);requestAnimationFrame(f)}
  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-ctab]');if(!t)return;e.stopPropagation();e.preventDefault();var el=t.closest('.ctsb');if(el)pick(el,+t.getAttribute('data-ctab'))},true);
  /* Dec 22: tap the middle of the card (anything but the tabs, EEAT, FOUND and the Your website row) to go to the next analytic, wrapping around */
  function nextSer(e){var t=e.target;if(!t.closest)return;var c=t.closest('.ctbd-go');if(!c||t.closest('[data-ctab],[data-eeat],[data-found],.ctsb-h,a'))return;var el=c.closest('.ctsb'),n=serList().length;if(!el||!n)return;e.stopPropagation();e.preventDefault();pick(el,(serI(el)+1)%n)}
  document.addEventListener('click',nextSer,true);
  document.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('ctbd-go'))nextSer(e)},true);
  document.addEventListener('keydown',function(e){var t=e.target.closest&&e.target.closest('[data-ctab]');if(!t||(e.key!=='ArrowRight'&&e.key!=='ArrowLeft'))return;e.preventDefault();var el=t.closest('.ctsb'),n=serList().length,i=(+t.getAttribute('data-ctab')+(e.key==='ArrowRight'?1:n-1))%n;if(el){pick(el,i);var nb=el.querySelector('[data-ctab="'+i+'"]');if(nb)nb.focus()}},true);
  /* FOUND strip: a legend for now (no numbers). Tap a letter to see its word; tap it again to go back to the whole line. */
  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-found]');if(!t)return;e.stopPropagation();e.preventDefault();var w=t.closest('.ctfound'),c=w&&w.querySelector('.ctfound-c'),on=t.getAttribute('aria-pressed')!=='true';if(!w||!c)return;
    [].forEach.call(w.querySelectorAll('[data-found]'),function(b){b.setAttribute('aria-pressed','false')});
    if(on){t.setAttribute('aria-pressed','true');c.innerHTML='<b>'+t.getAttribute('data-l')+'</b> is for <b>'+t.getAttribute('data-w')+'</b>';c.classList.add('on')}else{c.innerHTML=c.getAttribute('data-all');c.classList.remove('on')}},true);

  function paint(el,m){build(el);var g=el.__g;if(!g)return;m=Math.max(1,Math.min(12,m));
    var f=(m-1)/0.1,i=Math.min(g.len.length-1,Math.floor(f)),l=i>=g.len.length-1?g.tot:g.len[i]+(g.len[i+1]-g.len[i])*(f-i),off=(g.tot-l).toFixed(2);
    g.ln.style.strokeDashoffset=off;g.gl.style.strokeDashoffset=off;g.cr.setAttribute('width',X(m).toFixed(2));
    g.hd.setAttribute('transform','translate('+X(m).toFixed(2)+' '+Y(m).toFixed(2)+')');
    for(var k=0;k<g.pg.length;k++){var p=g.pg[k];p.classList.toggle('on',m>=+p.getAttribute('data-m')-0.05)}
    var sc=serCur(el),vw=m>=12?sc.val:Math.round(Math.max(sc.val?1:0,sc.val*(0.03+0.97*S(m))));odoSet(el.querySelector('[data-odo="v"]'),vw);odoSet(el.querySelector('[data-odo="y"]'),sc.id==='views'?(m>=12?sc.val*365:vw*365):0);
    var a=el.querySelector('[data-sb="a"]'),mo=el.querySelector('[data-sb="m"]'),mu=el.querySelector('[data-sb="mu"]'),mr=Math.max(1,Math.floor(m+1e-6));
    if(a)a.textContent=m>=12?'About 600':Math.round(pages(m));if(mo)mo.textContent=mr;if(mu)mu.textContent=mr===1?'month':'months'}

  /* Seen = on screen and not under the intro video (the genie layer lets taps through, so it is checked by name), a sheet or the splash */
  function seen(el){var r=el.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||document.hidden||document.getElementById('sgx'))return false;var x=r.left+r.width/2,ys=[r.top+r.height*.35,r.top+r.height*.7];
    for(var i=0;i<ys.length;i++){if(ys[i]<0||ys[i]>innerHeight)continue;var h=document.elementFromPoint(x,ys[i]);if(h&&el.contains(h))return true}return false}
  /* Starts once the card has been clearly seen for 0.6 s; if something covers it mid-draw, it resets and waits to be seen again */
  function run(el){if(el.__sbDone||el.__sbRun)return;if(RM){el.__sbDone=1;paint(el,12);return}
    el.__sbRun=1;var t0=null,D=3000,live=true,last=0,gen=el.__rpGen||0;paint(el,1);
    function stop(){live=false;el.__sbRun=0;paint(el,1);wait(el)}
    function f(ts){if(!live)return;if(!el.isConnected||el.__rpGen!==gen){live=false;return}if(t0===null)t0=ts;
      if(ts-last>300){last=ts;if(!seen(el))return stop()}
      var t=Math.min(1,(ts-t0)/D),e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;paint(el,1+11*e);if(t<1)requestAnimationFrame(f);else{el.__sbDone=1;el.__sbRun=0;if(io)io.unobserve(el)}}
    requestAnimationFrame(f)}
  function wait(el){if(el.__sbW||el.__sbDone)return;var ok=0;el.__sbW=setInterval(function(){if(!el.isConnected||el.__sbDone){clearInterval(el.__sbW);el.__sbW=0;return}
    if(el.__sbIn!==false&&seen(el))ok++;else ok=0;if(ok>=3){clearInterval(el.__sbW);el.__sbW=0;run(el)}},200)}
  var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){e.target.__sbIn=e.isIntersecting&&e.intersectionRatio>=.6;if(e.target.__sbIn)wait(e.target)})},{threshold:[0,.6,1]}):null;
  function arm(root){var cs=(root||document).querySelectorAll('.ctsb:not([data-sba])');for(var i=0;i<cs.length;i++){var c=cs[i];c.setAttribute('data-sba','1');if(!c.querySelector('[data-ctg]'))continue;if(RM){paint(c,12);c.__sbDone=1;continue}paint(c,1);if(io)io.observe(c);else wait(c)}}
  new MutationObserver(function(){arm()}).observe(document.documentElement,{childList:true,subtree:true});
  arm();

  /* ---------- Live chat feed, sample only (the card exists only in the sample). ---------- */
  var POOL=[
    {n:'Maria',c:'Kissimmee',t:'roof leak',s:'Sent 3 photos of the ceiling',k:'#B7791F'},
    {n:'Dan',c:'Orlando',t:'kitchen water',s:'Sent 2 photos',k:'#2F7D6D'},
    {n:'Lisa',c:'Winter Park',t:'A/C leak',s:'Asked about her letter',k:'#7A4FA0'},
    {n:'Carlos',c:'Sanford',t:'burst pipe',s:'Asked if it’s covered',k:'#2D6CA8'},
    {n:'Janet',c:'Clermont',t:'ceiling stain',s:'Booked a visit Thursday',k:'#A8445B'},
    {n:'Tony',c:'Lake Mary',t:'hail on the roof',s:'Sent a video',k:'#5B7A2E'},
    {n:'Grace',c:'Oviedo',t:'laundry leak',s:'Asked about her estimate',k:'#9A5B2A'},
    {n:'Ray',c:'Apopka',t:'wind damage',s:'Asked what you charge',k:'#4E5D9C'}];
  var ST=window.__lcS||(window.__lcS={rows:[{i:0,a:0,ty:1},{i:1,a:1},{i:2,a:3}],nx:3});
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function stHtml(r,o){return r.ty?'<span class="ctlc-ty"><span class="ctlc-tyd"><i></i><i></i><i></i></span>is typing</span>':'<span>'+esc(o.s)+'</span>'}
  function ago(a){return a?a+'m':'now'}
  window.__lcPool=POOL;
  function row(r,cls){var o=POOL[r.i];var mh=o.tid&&window.__ctMsg&&window.__ctMsg.rowHtml?window.__ctMsg.rowHtml(o.tid,!!r.ty):'';if(mh)return '<div class="ctlc-b ctlc-m msr'+(cls?' '+cls:'')+'" data-lcp="'+r.i+'" role="button" tabindex="0" aria-label="Open '+esc(o.n)+'\'s conversation">'+mh+'</div>';return '<div class="ctlc-b'+(cls?' '+cls:'')+'" data-lcp="'+r.i+'" role="button" tabindex="0" aria-label="Open '+esc(o.n)+'\'s conversation"><span class="ctlc-a" style="background:'+o.k+'">'+o.n.charAt(0)+'</span><div><b>'+esc(o.n)+' <span>· '+esc(o.c)+' ·</span> <em>'+esc(o.t)+'</em></b><small>'+stHtml(r,o)+(o.tag?'<span class="ctlc-src">'+esc(o.tag)+'</span>':'')+(r.ty?'<time class="ctlc-pill">TYPING NOW</time>':'<time>'+ago(r.a)+'</time>')+'</small></div></div>'}
  (function(){var c=document.createElement('style');c.textContent='.ctfd{margin:0 0 8px;padding:6px 10px 4px}.ctfd-h{display:flex;align-items:center;gap:8px;min-height:40px;font:700 14px/1.2 Inter,system-ui}.ctfd-h b{color:var(--gr)}.ctfd-h .d{width:9px;height:9px;border-radius:50%;background:var(--gr);flex:none}.ctfd .msq input{width:100%;box-sizing:border-box;min-height:44px;font:500 14px Inter,system-ui}.ctfd .seg.msf{display:flex;gap:6px}.ctfd .seg.msf span{flex:1;min-height:40px;display:flex;align-items:center;justify-content:center;gap:4px;font:700 13px/1 Inter,system-ui;white-space:nowrap}.ctfd .seg.msf em{font:800 13px/18px Inter,system-ui;min-width:18px;text-align:center}.ctfd .mtgc,.ctfd [data-mtf]{min-height:36px;font-size:13px}.ctfd .mse{font-size:13px}.ctlc-m.msr{margin:0}.ctlc-m .msi{border-top:1px solid var(--ln)}.ctlc-m .msi:first-child{border-top:0}.ctlc-m .msi:has(.mlat.ty){background:linear-gradient(90deg,rgba(48,164,108,.16),rgba(48,164,108,0) 75%);border-radius:12px}.ctlc-m .msi.ctlc-all{justify-content:center;min-height:48px;font:800 14px/1 Inter,system-ui;color:var(--go)}.ctlc-m .msi{min-height:56px;padding:8px 4px}.ctlc-f{height:auto!important;max-height:none!important;overflow:visible!important;min-height:0}.ctlc-b.ctlc-m{display:block;height:auto;margin:0;padding:0;border:0;border-top:1px solid var(--ln);border-radius:0;background:none;overflow:visible}.ctlc-b.ctlc-m.ctlc-nw{background:linear-gradient(90deg,rgba(48,164,108,.14),rgba(48,164,108,0) 75%)}.ctlc-b.ctlc-m.ctlc-typ{border:2px solid #30A46C!important;border-radius:12px}.ctlc-m .msi{padding:8px 4px;min-height:56px}.ctlc-m .msb b{display:block;font:700 13px/17px Inter,system-ui}.ctlc-m .msb p{font:500 13px/17px Inter,system-ui;margin:1px 0}.ctlc-m .msb small{display:block;font:500 13px/17px Inter,system-ui;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ctlc-m .msb>div>small{display:inline;flex:none}.ctlc-m .mlat{font:800 13px/18px Inter,system-ui;letter-spacing:.3px}.ctlc-m .mlat.ty{background:#30A46C;color:#fff}.ctlc-b.ctlc-m.ctlc-in{animation:ctlcinm .5s ease both}.ctlc-b.ctlc-m.ctlc-out{animation:ctlcoutm .4s ease-in both}@keyframes ctlcinm{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}@keyframes ctlcoutm{to{opacity:0}}.ctlc-b small span.ctlc-src{flex:none;max-width:48%;overflow:hidden;text-overflow:ellipsis;font:800 13px/16px Inter,system-ui;letter-spacing:.04em;color:#B7791F;white-space:nowrap}';document.head.appendChild(c)})();
  function homeMode(){try{return !!(window.__ctMsg&&window.__ctMsg.homeRows&&window.__ctMsg.sample&&window.__ctMsg.sample())}catch(e){return false}}
  window.ctLcRows=function(){if(homeMode()){var r0=ST.rows[0],tid=r0&&r0.ty&&POOL[r0.i]?POOL[r0.i].tid:null;return window.__ctMsg.homeRows(8,tid)}return ST.rows.map(function(r,j){return row(r,r.ty?'ctlc-nw ctlc-typ':'')}).join('')};
  /* first paint can come before the Front Desk list is ready: swap the real list in as soon as it is */
  (function(){var tries=0,iv=setInterval(function(){if(++tries>60)return clearInterval(iv);if(!homeMode())return;if(document.querySelector('[data-hmfd]')){window.__ctMsg.paintHome();return}var fs=document.querySelectorAll('[data-lcf]');if(!fs.length)return;for(var i=0;i<fs.length;i++)fs[i].innerHTML=window.ctLcRows();var ns=document.querySelectorAll('[data-lcn]'),N=window.ctLcN?window.ctLcN():0;for(var k=0;k<ns.length;k++)ns[k].textContent=N;if(tries>12)clearInterval(iv)},500)})();
  function feedSeen(f){var r=f.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.width>0}
  function arrivalsOn(){try{return !!(window.ctArr&&window.ctArr.state.pool.length&&(!window.ctSmpOn||window.ctSmpOn()))}catch(e){return false}}
  function tick(){var fs=document.querySelectorAll('[data-lcf]'),vis=false;for(var q=0;q<fs.length;q++)if(feedSeen(fs[q]))vis=true;
    if(vis&&!document.hidden&&!arrivalsOn()&&!homeMode()){
      var on={};ST.rows.forEach(function(r){on[r.i]=1});var ni=ST.nx,g=0;while(on[ni]&&g++<POOL.length)ni=(ni+1)%POOL.length;ST.nx=(ni+1)%POOL.length;
      ST.rows.forEach(function(r){r.ty=0;r.a+=1+(Math.random()<.4?1:0)});
      var nr={i:ni,a:0,ty:1};ST.rows.unshift(nr);ST.rows=ST.rows.slice(0,3);
      for(var j=0;j<fs.length;j++){var f=fs[j],bs=f.querySelectorAll('.ctlc-b:not(.ctlc-out)');
        if(RM){f.innerHTML=window.ctLcRows();continue}
        /* the one that was typing now shows what they did; everyone gets a minute older */
        for(var b=0;b<bs.length;b++){var r=ST.rows[b+1];if(!r)continue;bs[b].classList.remove('ctlc-nw','ctlc-in','ctlc-typ');var sm=bs[b].querySelector('small');if(sm)sm.innerHTML=stHtml(r,POOL[r.i])+'<time>'+ago(r.a)+'</time>'}
        if(bs.length>=3){var old=bs[bs.length-1];old.classList.add('ctlc-out');setTimeout(function(o){return function(){if(o.parentNode)o.parentNode.removeChild(o)}}(old),520)}
        f.insertAdjacentHTML('afterbegin',row(nr,'ctlc-in ctlc-nw ctlc-typ'))}
      var ns=document.querySelectorAll('[data-lcn]');for(var c=0;c<ns.length;c++)ns[c].textContent=ST.rows.length}
    setTimeout(tick,6000+Math.random()*3000)}
  setTimeout(tick,6000+Math.random()*3000);

  /* ---------- Real accounts (Dec 9): the live chat card reads Live now. Freemium: only that someone is on the site, never a name. Pro: who, from where, about what. ---------- */
  function rlcPro(){try{if(typeof window.ctPro==='function')return window.ctPro()}catch(e){}return !!(window.__ctLN&&window.__ctLN.pro)}
  function rlcFill(){var L=window.__ctLN,cs=document.querySelectorAll('[data-rlc]');if(!cs.length)return;var live=(L&&L.live)||[],n=live.length,pro=rlcPro(),t,f;
    if(!n){t='No one on your site right&nbsp;now';f='<div class="ctrl-e">When a homeowner arrives on your site, you see it here.</div>'}
    else if(!pro){t='Someone is on your site right&nbsp;now';f='<div class="ctlc-b ctlc-nw"><span class="ctlc-a" style="background:#3A3F49">?</span><div><b>A homeowner is on your site</b><small><span>ClaimTract shows who it is</span><time>now</time></small></div></div>'}
    else{t='<b>'+n+'</b> '+(n===1?'homeowner':'homeowners')+' on your site right&nbsp;now';f=live.slice(0,3).map(function(r,j){var nm=r.who||(r.topic?String(r.topic).charAt(0).toUpperCase()+String(r.topic).slice(1):'A homeowner'),tp=r.who&&r.topic?r.topic:'',m=+r.mins||0;
      return '<div class="ctlc-b'+(j===0?' ctlc-nw':'')+(r.typing?' ctlc-typ':'')+'" data-lcsid="'+esc(r.sid||'')+'" role="button" tabindex="0"><span class="ctlc-a" style="background:'+POOL[j%POOL.length].k+'">'+esc(String(nm).charAt(0))+'</span><div><b>'+esc(nm)+(r.town?' <span>· '+esc(r.town)+'</span>':'')+(tp?' <em>'+esc(tp)+'</em>':'')+'</b><small><span>'+(r.asked?'Asked for you':r.photos?r.photos+' photo'+(r.photos>1?'s':''):'Reading your site')+'</span><time>'+(m<1?'now':m+'m')+'</time></small>'+(r.photo_urls&&r.photo_urls.length?'<span style="display:flex;gap:4px;margin-top:4px">'+r.photo_urls.slice(0,4).map(function(u){return '<img src="'+esc(u)+'" alt="" style="width:40px;height:40px;border-radius:6px;object-fit:cover">'}).join('')+'</span>':'')+'</div></div>'}).join('')}
    var sig=n+'|'+pro+'|'+f;for(var i=0;i<cs.length;i++){var c=cs[i];if(c.__rlc===sig)continue;c.__rlc=sig;var tt=c.querySelector('[data-rlct]'),ff=c.querySelector('[data-rlcf]'),d=c.querySelector('.ctlc-d');if(tt)tt.innerHTML=t;if(ff)ff.innerHTML=f;if(d)d.classList.toggle('off',!n)}}
  window.addEventListener('ct-ln',rlcFill);new MutationObserver(function(){if(document.querySelector('[data-rlc]'))rlcFill()}).observe(document.documentElement,{childList:true,subtree:true});

  /* Referral Share button: same share sheet the app uses elsewhere; falls back to copying the link. Never opens the card behind it. */
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-act="refshare"]');if(!b)return;e.preventDefault();e.stopPropagation();
    var url='https://claimtract.com/r/cedric',txt='I use ClaimTract to keep my website growing so homeowners find me. See how it works:';
    function copied(){if(typeof toast==='function')toast('Link copied','Paste it to every public adjuster you know.');b.lastChild.textContent='Copied';setTimeout(function(){b.lastChild.textContent='Share'},2200)}
    function copy(){try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt+' '+url).then(copied,copied);return}}catch(x){}copied()}
    if(navigator.share){navigator.share({title:'ClaimTract',text:txt,url:url}).catch(function(x){if(!x||x.name!=='AbortError')copy()})}else copy()},true);
})();

/* Dec 11 (founder, top priority): someone typing right now must look different at a glance. Green glow that breathes, green ring on the face, a TYPING NOW tag. Same look on Home and in Messages > Live now. */
(function(){var c=document.createElement('style');c.textContent='.ctlc-b.ctlc-typ{border:2px solid #30A46C!important;background:linear-gradient(90deg,rgba(48,164,108,.30),rgba(48,164,108,.08)),var(--cd2)!important;animation:ctTyGlow 1.6s ease-in-out infinite}.ctlc-b.ctlc-typ .ctlc-a{box-shadow:0 0 0 2px #30A46C,0 0 10px 2px rgba(48,164,108,.7)}.ctlc-b.ctlc-typ b{font-weight:800}.ctlc-pill{flex:none;opacity:1!important;font:800 9.5px/1 Inter,system-ui;letter-spacing:.06em;color:#fff!important;background:#30A46C;border-radius:99px;padding:4px 7px}.lti.lti-typ{border:2px solid #30A46C;border-radius:12px;margin:4px 6px;background:linear-gradient(90deg,rgba(48,164,108,.28),rgba(48,164,108,.06));animation:ctTyGlow 1.6s ease-in-out infinite}.lti.lti-typ .lta{box-shadow:0 0 0 2px #30A46C,0 0 10px 2px rgba(48,164,108,.7)}@keyframes ctTyGlow{0%,100%{box-shadow:0 0 0 0 rgba(48,164,108,.0)}50%{box-shadow:0 0 14px 2px rgba(48,164,108,.55)}}@media (prefers-reduced-motion:reduce){.ctlc-b.ctlc-typ,.lti.lti-typ{animation:none;box-shadow:0 0 10px 1px rgba(48,164,108,.5)}}';document.head.appendChild(c)})();
