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
  var W=320,BASE=142,VH=150;
  /* Dec 22: the slider. One chart model per card: T = Today's month, N = last month on the track (a year ahead of Today).
     Sample = Cedric a year in (T 12, N 24). A real account starts at its sign-up month at zero; the future follows the year-ahead rule:
     publishing rises, stopped flattens, stopped long falls (window.ctPubMode(): 'pub' | 'stopped' | 'long'). */
  var GH={7:0.78,10:1.12}; /* sample only: months that were projected and have now passed, projected as a share of the actual */
  function isSampleCard(){try{return !isReal()}catch(e){return true}}
  function isReal(){try{return typeof smpHasPages==='function'&&smpHasPages()}catch(e){return false}}
  function sinceMs(){try{var x=ME&&(ME.created_at||ME.created||ME.since||ME.joined_at||ME.signup_at||ME.start);var t=x?new Date(x).getTime():0;return t>0?t:0}catch(e){return 0}}
  function model(){var real=isReal(),T=12,mode='pub';try{if(window.ctPubMode)mode=window.ctPubMode()||'pub'}catch(e){}
    if(real){var t0=sinceMs()||Date.now(),d=new Date(t0),n=new Date();T=Math.max(1,(n.getFullYear()-d.getFullYear())*12+n.getMonth()-d.getMonth()+1)}
    var M={sample:!real,T:T,N:T+12,mode:mode,f0:real?0:0.03};
    var mx=1;for(var m=1;m<=M.N;m+=1)mx=Math.max(mx,Pm(m,M));M.pmax=mx;return M}
  function Rf(m,M){var x=(m-M.T)/12;return M.mode==='stopped'?1:M.mode==='long'?Math.max(0.2,1-0.5*x):1+0.8*x}
  function Pm(m,M){if(m>M.T+1e-6)return Rf(m,M);if(M.T<=1)return 1;var u=1+11*(Math.max(1,m)-1)/(M.T-1);return M.f0+(1-M.f0)*S(u)}
  function X(m,M){return 12+(m-1)*296/(M.N-1)}
  function Y(m,M){return 126-104*Pm(m,M)/M.pmax}
  var NS='http://www.w3.org/2000/svg',uid=0;

  /* ---------- odometer ---------- */
  function odoBuild(el,digits,commaAfter){var h='';for(var i=digits-1;i>=0;i--){var s='';for(var d=0;d<=10;d++)s+='<b>'+(d%10)+'</b>';h+='<span class="ctg-od" data-p="'+i+'"><i>'+s+'</i></span>';if(commaAfter!=null&&i===commaAfter)h+='<span class="ctg-od ctg-cm" data-c="'+i+'"><i><b>,</b></i></span>'}
    el.innerHTML=h;el.__odo=[].slice.call(el.querySelectorAll('.ctg-od[data-p]'));el.__cm=el.querySelector('.ctg-od.ctg-cm')}
  function odoSet(el,v){if(!el||!el.__odo)return;for(var j=0;j<el.__odo.length;j++){var sp=el.__odo[j],i=+sp.getAttribute('data-p'),p10=Math.pow(10,i),pos;
      if(i===0)pos=v%10;else{var base=Math.floor(v/p10)%10,rem=v%p10,carry=rem>p10-1?rem-(p10-1):0;pos=base+carry}
      sp.firstChild.style.transform='translateY('+(-pos).toFixed(3)+'em)';sp.classList.toggle('ctg-lz',i>0&&v<p10)}
    if(el.__cm)el.__cm.classList.toggle('ctg-lz',v<Math.pow(10,+el.__cm.getAttribute('data-c')))}

  /* ---------- the chart ---------- */
  function build(el){var host=el.querySelector('[data-ctg]');if(!host)return;var M=model(),sig=M.T+'|'+M.N+'|'+M.mode;if(host.__b&&host.__sig===sig)return;host.__b=1;host.__sig=sig;var id='ctg'+(++uid);
    function path(a,z,st){var d='';for(var m=a,f=1;m<=z+1e-6;m+=st,f=0)d+=(f?'M':'L')+X(m,M).toFixed(2)+' '+Y(m,M).toFixed(2);return d}
    var dA=M.T>1?path(1,M.T,0.1):'M'+X(1,M).toFixed(2)+' '+Y(1,M).toFixed(2),dP=path(M.T,M.N,0.25);
    var area=path(1,M.N,0.25)+'L'+X(M.N,M).toFixed(2)+' '+BASE+'L'+X(1,M).toFixed(2)+' '+BASE+'Z',sheets='';
    for(var mo=1;mo<=M.T;mo++){var avail=BASE-Y(mo,M)-6,n=Math.max(1,Math.min(7,Math.floor((avail-11)/4)+1));
      for(var k=0;k<n;k++){var sx=X(mo,M)-4.5+(k%2?0.9:-0.6)*(k?1:0),sy=BASE-1-11-k*4,rot=k?(k%2?-4:3):0,top=k===n-1;
        sheets+='<path class="ctg-pg" data-m="'+mo+'" style="transition-delay:'+(k*55)+'ms" transform="rotate('+rot+' '+(sx+4.5).toFixed(2)+' '+(sy+11).toFixed(2)+')" d="M'+sx.toFixed(2)+' '+sy.toFixed(2)+'h6l3 3v8h-9z" fill="'+(top?'rgba(245,165,36,.28)':'#141519')+'" stroke="'+(top?'#F5A524':'rgba(245,165,36,.40)')+'" stroke-width=".8" stroke-linejoin="round"/>'}}
    var gh='';if(M.sample)for(var g in GH){g=+g;var gx=X(g,M),ga=Y(g,M),gp=126-104*Pm(g,M)*GH[g]/M.pmax;gh+='<g class="ctg-gh" data-m="'+g+'"><line x1="'+gx.toFixed(2)+'" x2="'+gx.toFixed(2)+'" y1="'+ga.toFixed(2)+'" y2="'+gp.toFixed(2)+'" stroke="#FFE3A6" stroke-opacity=".5" stroke-width="1" stroke-dasharray="2 2"/><circle cx="'+gx.toFixed(2)+'" cy="'+gp.toFixed(2)+'" r="3.4" fill="#0b0c0f" stroke="#FFE3A6" stroke-width="1.4" stroke-dasharray="2 1.4"/></g>'}
    var tx=X(M.T,M).toFixed(2);
    host.innerHTML='<svg viewBox="0 0 '+W+' '+VH+'" aria-hidden="true"><defs><linearGradient id="'+id+'l" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#B8770F"/><stop offset=".6" stop-color="#F5A524"/><stop offset="1" stop-color="#FFE09A"/></linearGradient>'+
      '<linearGradient id="'+id+'a" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F5A524" stop-opacity=".30"/><stop offset="1" stop-color="#F5A524" stop-opacity="0"/></linearGradient>'+
      '<filter id="'+id+'g" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="3"/></filter><clipPath id="'+id+'c"><rect x="0" y="0" width="0" height="'+VH+'"/></clipPath></defs>'+
      '<g stroke="rgba(255,255,255,.05)" stroke-width="1"><line x1="8" x2="312" y1="50" y2="50"/><line x1="8" x2="312" y1="88" y2="88"/></g><line x1="8" x2="312" y1="'+BASE+'" y2="'+BASE+'" stroke="#2a2e36" stroke-width="1"/>'+
      '<line x1="'+tx+'" x2="'+tx+'" y1="10" y2="'+BASE+'" stroke="#FFE3A6" stroke-opacity=".28" stroke-width="1" stroke-dasharray="3 3"/>'+
      '<g stroke="#3a3f49" stroke-width="1"><line x1="'+X(1,M)+'" x2="'+X(1,M)+'" y1="'+BASE+'" y2="'+(BASE+3)+'"/><line x1="'+tx+'" x2="'+tx+'" y1="'+BASE+'" y2="'+(BASE+3)+'"/><line x1="'+X(M.N,M)+'" x2="'+X(M.N,M)+'" y1="'+BASE+'" y2="'+(BASE+3)+'"/></g>'+
      '<path d="'+area+'" fill="url(#'+id+'a)" clip-path="url(#'+id+'c)"/><g>'+sheets+'</g>'+
      '<g clip-path="url(#'+id+'c)"><path class="ctg-gl" d="'+dA+'" fill="none" stroke="#F5A524" stroke-opacity=".7" stroke-width="5" stroke-linecap="round" filter="url(#'+id+'g)"/>'+
      '<path class="ctg-ln" d="'+dA+'" fill="none" stroke="url(#'+id+'l)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'+
      '<path class="ctg-pj" d="'+dP+'" fill="none" stroke="#FFE09A" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="5 5"/>'+gh+'</g>'+
      '<g class="ctg-hd"><circle r="9" fill="#F5A524" opacity=".22"/><circle r="5" fill="#F5A524" opacity=".35" filter="url(#'+id+'g)"/><circle class="ctg-hc" r="3.4" fill="#FFF3D6" stroke="#F5A524" stroke-width="0"/></g></svg>';
    var svg=host.firstChild;el.__g={M:M,cr:svg.querySelector('clipPath rect'),hd:svg.querySelector('.ctg-hd'),hc:svg.querySelector('.ctg-hc'),gh:[].slice.call(svg.querySelectorAll('.ctg-gh')),pg:[].slice.call(svg.querySelectorAll('.ctg-pg'))};
    var ax=el.querySelector('.ctg-x');if(ax){var pc=function(m){return (X(m,M)/W*100).toFixed(2)+'%'};ax.innerHTML='<span style="left:'+pc(1)+'">Month 1</span>'+(M.T>=4?'<span style="left:'+pc(M.T)+'">'+M.T+'</span>':'')+'<span style="left:'+pc(M.N)+'">'+M.N+'</span>'}
    var v=el.querySelector('[data-odo="v"]'),yr=el.querySelector('[data-odo="y"]');if(v&&!v.__odo)odoBuild(v,4);if(yr&&!yr.__odo)odoBuild(yr,5,3)}

  /* Dec 22: tabs. One analytic at a time; the list comes from window.ctSeries() (index.html), so a new analytic added there is a new tab. Month 12 = the tile's number. */
  function serList(){try{return window.ctSeries?window.ctSeries():[]}catch(e){return []}}
  function serI(el){var l=serList(),i=el.__si;if(i==null)i=window.__ctSerI||0;return Math.max(0,Math.min(i,l.length-1))}
  function serCur(el){var i=serI(el);if(!el.__cur||el.__curI!==i){var s=serList()[i]||{id:'views',label:'Website views',unit:'a day',val:100};el.__cur=s;el.__curI=i;labels(el,s,i)}return el.__cur}
  function labels(el,s,i){var q=function(k){return el.querySelector('[data-sb="'+k+'"]')},a=q('lb'),u=q('u'),y=q('yr');if(a)a.textContent=s.label;if(u)u.textContent=s.unit||'';if(y)y.style.display=s.id==='views'?'':'none';var sb=q('sub');if(sb){sb.textContent=s.sub||'';sb.style.display=s.sub?'':'none'}
    var tb=el.querySelectorAll('[data-ctab]');for(var k=0;k<tb.length;k++){var on=+tb[k].getAttribute('data-ctab')===i;tb[k].setAttribute('aria-selected',on?'true':'false');tb[k].tabIndex=on?0:-1;tb[k].classList.toggle('on',on);if(on){var bar=tb[k].parentNode,left=tb[k].offsetLeft-(bar.clientWidth-tb[k].offsetWidth)/2;if(bar.scrollTo)bar.scrollTo({left:left,behavior:RM?'auto':'smooth'});else bar.scrollLeft=left}}
    var g=el.querySelector('.ctg');if(g)g.setAttribute('aria-label','Sample growth over 12 months: '+s.label+', '+s.val+(s.unit?' '+s.unit:'')+' by month 12');try{pdBox(el,s.id==='pieces'&&isSampleCard())}catch(e){}}
  function pick(el,i){var l=serList();if(!l.length)return;i=Math.max(0,Math.min(i,l.length-1));window.__ctSerI=i;el.__si=i;el.__cur=null;el.__sbDone=1;el.__rpGen=(el.__rpGen||0)+1;serCur(el);build(el);var T=el.__g?el.__g.M.T:12;window.__ctSlM=null;
    if(RM){paint(el,T);return}
    var g=el.__rpGen,t0=null,D=900;function f(ts){if(el.__rpGen!==g||!el.isConnected)return;if(t0===null)t0=ts;var t=Math.min(1,(ts-t0)/D),e=1-Math.pow(1-t,3);paint(el,1+(T-1)*e);if(t<1)requestAnimationFrame(f)}paint(el,1);requestAnimationFrame(f)}
  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-ctab]');if(!t)return;e.stopPropagation();e.preventDefault();var el=t.closest('.ctsb');if(el)pick(el,+t.getAttribute('data-ctab'))},true);
  /* Dec 22: tap the middle of the card (anything but the tabs, EEAT, FOUND and the Your website row) to go to the next analytic, wrapping around */
  function nextSer(e){var t=e.target;if(!t.closest)return;var c=t.closest('.ctbd-go');if(!c||t.closest('[data-ctab],[data-eeat],[data-found],[data-sl],[data-cn],[data-pd],.ctcn,.ctsb-h,a'))return;var el=c.closest('.ctsb'),n=serList().length;if(!el||!n)return;e.stopPropagation();e.preventDefault();pick(el,(serI(el)+1)%n)}
  document.addEventListener('click',nextSer,true);
  document.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('ctbd-go'))nextSer(e)},true);
  document.addEventListener('keydown',function(e){var t=e.target.closest&&e.target.closest('[data-ctab]');if(!t||(e.key!=='ArrowRight'&&e.key!=='ArrowLeft'))return;e.preventDefault();var el=t.closest('.ctsb'),n=serList().length,i=(+t.getAttribute('data-ctab')+(e.key==='ArrowRight'?1:n-1))%n;if(el){pick(el,i);var nb=el.querySelector('[data-ctab="'+i+'"]');if(nb)nb.focus()}},true);
  /* FOUND strip: a legend for now (no numbers). Tap a letter to see its word; tap it again to go back to the whole line. */
  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-found]');if(!t)return;e.stopPropagation();e.preventDefault();var w=t.closest('.ctfound'),c=w&&w.querySelector('.ctfound-c'),on=t.getAttribute('aria-pressed')!=='true';if(!w||!c)return;
    [].forEach.call(w.querySelectorAll('[data-found]'),function(b){b.setAttribute('aria-pressed','false')});
    if(on){t.setAttribute('aria-pressed','true');c.innerHTML='<b>'+t.getAttribute('data-l')+'</b> is for <b>'+t.getAttribute('data-w')+'</b>';c.classList.add('on');try{window.ctFoundToast&&window.ctFoundToast.open(t.getAttribute('data-l'))}catch(_){}}else{c.innerHTML=c.getAttribute('data-all');c.classList.remove('on')}},true);

  function nf(n){return Math.round(n).toLocaleString('en-US')}
  function clientsN(){var n=0;try{n=window.__ctMsg&&window.__ctMsg.nClients?window.__ctMsg.nClients():0}catch(e){}return n}
  function serVal(id){var l=serList();for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i].val;return 0}
  /* the three counts at month m: Claims = the Clients you have, Websites = pages out, Doors = every way in (5 a website) */
  function counts(M,m){var P=Pm(m,M),CT=M.sample?clientsN():clientsN(),WT=M.sample?590:serVal('articles'),w;
    if(m>M.T+1e-6)w=WT*P;else w=M.sample?16+(WT-16)*S(1+11*(Math.max(1,m)-1)/Math.max(1,M.T-1)):WT*P;
    var D=(window.CT_COUNTS&&CT_COUNTS.doorsPerSite)||5,SP=(window.CT_COUNTS&&CT_COUNTS.sitesPerClaim)||14,ST=(window.CT_COUNTS&&CT_COUNTS.starterSites)||16;
    /* Dec 22 (founder): one claim makes about 14 websites, on top of the 16 starter pages. In the sample the claims follow from the websites, so 590 websites = 41 claims, never 1 claim. */
    var cl=M.sample?Math.max(0,Math.round((w-ST)/SP)):Math.round(CT*P);return {claims:cl,sites:Math.round(w),doors:Math.round(w)*D}}
  function paint(el,m){build(el);var g=el.__g;if(!g)return;var M=g.M;m=Math.max(1,Math.min(M.N,m));
    g.cr.setAttribute('width',X(m,M).toFixed(2));
    var hx=X(m,M).toFixed(2),hy=Y(m,M).toFixed(2),prj=m>M.T+1e-6;g.hd.setAttribute('transform','translate('+hx+' '+hy+')');if(g.hc){g.hc.setAttribute('fill',prj?'#0b0c0f':'#FFF3D6');g.hc.setAttribute('stroke-width',prj?'1.6':'0')}
    for(var k=0;k<g.pg.length;k++){var p=g.pg[k];p.classList.toggle('on',m>=+p.getAttribute('data-m')-0.05)}
    var sc=serCur(el),norm=Pm(m,M),vw=Math.round(sc.val*norm);if(m>=M.T-1e-6&&!prj)vw=sc.val;else if(M.sample&&sc.val&&vw<1)vw=1;
    odoSet(el.querySelector('[data-odo="v"]'),vw);odoSet(el.querySelector('[data-odo="y"]'),sc.id==='views'?vw*365:0);
    var lb=el.querySelector('[data-sb="lb"]');if(lb)lb.textContent=sc.label+(prj?' · Projected':'');
    /* the counts */
    var c=counts(M,m);for(var key in c){var ce=el.querySelector('[data-cnv="'+key+'"]');if(ce)ce.textContent=nf(c[key])}
    var ag=el.querySelector('[data-cn-age]');if(ag)ag.textContent=M.T===1?'1 month':M.T+' months';
    /* the slider */
    var f=(m-1)/(M.N-1),ft=(M.T-1)/(M.N-1),cal=function(x){return 'calc(22px + (100% - 44px) * '+x.toFixed(4)+')'},q=function(k2){return el.querySelector('['+k2+']')},
      kn=q('data-sl-k'),ra=q('data-sl-ra'),rp=q('data-sl-rp'),td=q('data-sl-td'),tb=q('data-sl-today'),gw=q('data-sl-gh');
    if(kn){kn.style.left=cal(f);kn.classList.toggle('p',prj);kn.setAttribute('aria-valuemin','1');kn.setAttribute('aria-valuemax',M.N);var mr=Math.round(m);kn.setAttribute('aria-valuenow',mr);kn.setAttribute('aria-valuetext','Month '+mr+(mr>M.T?', projected':', actual'))}
    if(ra){ra.style.left='22px';ra.style.width='calc((100% - 44px) * '+ft.toFixed(4)+')'}
    if(rp){rp.style.left=cal(ft);rp.style.width='calc((100% - 44px) * '+(1-ft).toFixed(4)+')'}
    if(td)td.style.left=cal(ft);if(tb)tb.style.left=cal(ft);
    if(gw&&gw.__sig!==M.sample+'|'+M.N){gw.__sig=M.sample+'|'+M.N;var h='';if(M.sample)for(var gk in GH)h+='<i class="ctsl-g" style="left:'+cal((+gk-1)/(M.N-1))+'"></i>';gw.innerHTML=h}
    var mi=Math.round(m),t=q('data-sl-t'),ch=q('data-sl-c');
    if(t){var txt=!prj&&mi===M.T&&Math.abs(m-M.T)<.05?'Today · month '+M.T:'Month '+mi;
      if(M.sample&&GH[mi]&&Math.abs(m-mi)<.05&&mi<M.T&&sc.val){txt+=' · Projected '+nf(vw*GH[mi])+' · Actual '+nf(vw)}t.textContent=txt}
    if(ch){ch.textContent=prj?'Projected':'Actual';ch.className=prj?'p':'a'}
    var all=el.querySelectorAll('.ctg-gh');for(var z=0;z<all.length;z++)all[z].style.opacity=m>=+all[z].getAttribute('data-m')-0.05?1:0}
  function tOf(el){build(el);return el.__g?el.__g.M.T:12}
  /* the slider: touch drag, mouse drag, a tap on the track, keys. It snaps to whole months and stops any intro animation. */
  function slSet(el,m){var g=el.__g;if(!g)return;m=Math.max(1,Math.min(g.M.N,Math.round(m)));el.__sbDone=1;el.__rpGen=(el.__rpGen||0)+1;window.__ctSlM=m===g.M.T?null:m;paint(el,m)}
  function slX(tr,e,el){var g=el.__g;if(!g)return 1;var r=tr.getBoundingClientRect(),w=r.width-44,f=w>0?(e.clientX-r.left-22)/w:0;return 1+Math.max(0,Math.min(1,f))*(g.M.N-1)}
  var drag=null;
  document.addEventListener('pointerdown',function(e){var t=e.target.closest&&e.target.closest('[data-sl-track]');if(!t||e.target.closest('[data-sl-today]'))return;if(e.pointerType==='mouse'&&e.button!==0)return;var el=t.closest('.ctsb');if(!el)return;e.stopPropagation();e.preventDefault();drag={el:el,tr:t,id:e.pointerId};try{t.setPointerCapture(e.pointerId)}catch(x){}slSet(el,slX(t,e,el));},true);
  document.addEventListener('pointermove',function(e){if(!drag||e.pointerId!==drag.id)return;e.stopPropagation();slSet(drag.el,slX(drag.tr,e,drag.el))},true);
  function slEnd(e){if(drag&&e.pointerId===drag.id){e.stopPropagation();drag=null}}
  document.addEventListener('pointerup',slEnd,true);document.addEventListener('pointercancel',slEnd,true);
  ['touchstart','touchmove'].forEach(function(n){document.addEventListener(n,function(e){if(e.target.closest&&e.target.closest('[data-sl-track]'))e.stopPropagation()},{capture:true,passive:true})});
  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-sl-track],[data-sl-today]');if(!t)return;e.stopPropagation();e.preventDefault();var b=e.target.closest('[data-sl-today]');if(b){var el=b.closest('.ctsb');if(el)slSet(el,tOf(el))}},true);
  document.addEventListener('keydown',function(e){var k=e.target.closest&&e.target.closest('[data-sl-k]');if(!k)return;var el=k.closest('.ctsb'),g=el&&el.__g;if(!g)return;var cur=window.__ctSlM||g.M.T,n=null;
    if(e.key==='ArrowLeft'||e.key==='ArrowDown')n=cur-1;else if(e.key==='ArrowRight'||e.key==='ArrowUp')n=cur+1;else if(e.key==='Home')n=1;else if(e.key==='End')n=g.M.N;if(n===null)return;e.preventDefault();e.stopPropagation();slSet(el,n)},true);
  /* Counts: tap one to see what it is, in one line under them (same as the FOUND strip). Tap it again, or another one, to change; nothing hides by itself. */
  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-cn]');if(!t)return;e.stopPropagation();e.preventDefault();var cnk=t.getAttribute('data-cn'),cnf={doors:window.ctDoorsSheet,claims:window.ctClaimsSheet,sites:window.ctSitesSheet}[cnk];if(cnf){cnf();return}var w=t.closest('.ctsb'),c=w&&w.querySelector('[data-cn-l]'),on=t.getAttribute('aria-pressed')!=='true';if(!w||!c)return;
    [].forEach.call(w.querySelectorAll('[data-cn]'),function(b){b.setAttribute('aria-pressed','false')});
    if(on){t.setAttribute('aria-pressed','true');c.textContent=t.getAttribute('data-w');c.classList.add('on')}else{c.textContent=c.getAttribute('data-all');c.classList.remove('on')}},true);

  /* Dec 22: DOORS sheet + PIECES A DAY per code (sample only). A door ticket is useful the day it is handed out or the next, so pieces are per day.
     Up to five named codes, each with a daily number (step 5). Any day can be planned on its own from the two-week strip. State lives in memory only; sample names, no real data. */
  var PD=window.__ctPd=window.__ctPd||{codes:[['Maple Heights',5],['Riverside',5],['Associate Dana',5],['Pine Ridge',5],['Associate Sam',0]],ov:{}};
  function pdKey(d){return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
  function pdDay(o){var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+o);return d}
  function pdVal(o,i){var k=pdKey(pdDay(o)),v=PD.ov[k];if(v&&v[i]!=null)return v[i];var b=PD.codes[i][1];if(o<0)return Math.max(0,b+5*(((-o)*2+i*7)%3-1));return b}
  function pdTot(o){var t=0;for(var i=0;i<PD.codes.length;i++)t+=pdVal(o,i);return t}
  function pdSet(o,i,v){var k=pdKey(pdDay(o));v=Math.max(0,Math.min(500,v));if(o===null){PD.codes[i][1]=v;return}var a=PD.ov[k];if(!a){a=PD.ov[k]={};for(var j=0;j<PD.codes.length;j++)a[j]=pdVal(o,j)}a[i]=v}
  try{Object.defineProperty(window.ctSeriesX=window.ctSeriesX||{},'pieces',{get:function(){return pdTot(0)},set:function(){},configurable:true,enumerable:true})}catch(e){}
  var WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  (function(){if(document.getElementById('ct-pd-css'))return;var s=document.createElement('style');s.id='ct-pd-css';s.textContent=
   '.pd{margin:8px 0 2px;color:#F4F4F5;font-family:Inter,system-ui,sans-serif;cursor:default}.pd *{box-sizing:border-box}.pd-h{font:800 14px/1.3 Inter,system-ui;margin:6px 0 2px}.pd-n{margin:0 0 6px;font:500 13px/1.35 Inter,system-ui;color:#A9AEB7}'+
   '.pd-g{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;margin-bottom:3px}.pd-g button{min-height:62px;min-width:0;padding:3px 0;border:1px solid #2a2e36;border-radius:8px;background:#141519;color:#F4F4F5;font:600 13px/1.2 Inter,system-ui;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}'+
   '.pd-g button small{font:600 13px/1.1 Inter,system-ui;color:#A9AEB7}.pd-g button b{font:800 15px/1.1 Inter,system-ui;color:#fff}.pd-g button.past{opacity:.7}.pd-g button.pdlive{border-color:#F5A524;box-shadow:inset 0 0 0 1px #F5A524;background:rgba(245,165,36,.12)}.pd-g button.pdlive em{font:700 13px/1 Inter,system-ui;font-style:normal;color:#FFE09A}'+
   '.pd-r{display:flex;align-items:center;gap:4px;min-height:44px}.pd-r>span{flex:1;min-width:0;font:600 14px/1.2 Inter,system-ui;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pd-r>b{min-width:34px;text-align:center;font:800 16px Inter,system-ui}'+
   '.pd-r button{flex:none;width:44px;height:44px;padding:0;border:0;background:none;color:#F5A524;font:700 26px/1 Inter,system-ui;cursor:pointer}.pd-r button:disabled{opacity:.3;cursor:default}.pd-t{display:flex;justify-content:space-between;padding:6px 4px 2px;border-top:1px solid #2a2e36;font:800 14px Inter,system-ui}'+
   '.ssh .pd-r>b{font-size:18px}.ssh .pd-r button{color:#B7770A}.ssh .pd-t{border-color:#E3E3DD}.ssh .pd-r>span{font-size:15px}.ssh .four2{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:10px 0 2px;text-align:center}.ssh .four2 span{display:flex;flex-direction:column;align-items:center;gap:4px;min-height:56px;font:700 13px/1.2 Inter,system-ui;color:#3A3F4A}'+
   '.ssh.pdsh .ssx{background:none;box-shadow:none}.ssh .dn{width:100%;min-height:44px;margin-top:8px;border:0;border-radius:12px;background:#F5A524;color:#111;font:800 15px Inter,system-ui;cursor:pointer}.ssh .rs{display:block;min-height:44px;margin:4px auto 0;padding:0 12px;border:0;background:none;color:#5C6170;font:600 14px Inter,system-ui;cursor:pointer;text-decoration:underline}.ssh .pdx{font:600 14px/1.4 Inter,system-ui}'+
   'body:has(.ssh.in)>button.dlv-pop{opacity:0;pointer-events:none}';
   document.head.appendChild(s)})();
  function pdSheet(inner,cb){var o=document.createElement('div');o.className='ssh pdsh';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
    function paint2(){o.innerHTML='<div class="b"><i class="g"></i><button class="ssx" type="button" aria-label="Close" data-pdx>&times;</button>'+inner()+'</div>'}
    paint2();(document.getElementById('app')||document.body).appendChild(o);requestAnimationFrame(function(){o.classList.add('in')});
    function cl(){o.classList.remove('in');document.removeEventListener('keydown',kd,true);setTimeout(function(){o.remove()},250)}
    function kd(e){if(e.key==='Escape'){e.stopPropagation();cl()}}document.addEventListener('keydown',kd,true);
    o.addEventListener('click',function(e){e.stopPropagation();if(e.target===o||e.target.closest('[data-pdx],[data-pddone]'))return cl();if(cb&&cb(e,paint2))return});o.__cl=cl;return o}
  window.ctDoorsSheet=function(){var ic=function(d){return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#B7770A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'};
    pdSheet(function(){return '<b class="t">What is a door?</b><p class="pdx" style="font-size:15px;color:#15171C;margin:8px 0">A door is how a homeowner gets in front of your video. Every answer, ticket, QR code, and share that opens it is one door.</p>'+
     '<div class="four2"><span>'+ic('<path d="M5 3h9l5 5v13H5z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>')+'Answers</span><span>'+ic('<path d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/><path d="M13 6v12" stroke-dasharray="2 2"/>')+'Tickets</span><span>'+ic('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h3v-3"/>')+'QR codes</span><span>'+ic('<path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>')+'Shares</span></div>'+
     '<button type="button" data-tk="lesson" class="pdwatch" style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:44px;margin:4px 0 0;padding:0;border:0;background:none;color:#B7770A;font:700 15px Inter,system-ui;cursor:pointer"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>Watch how it works</button>'+
     '<button class="dn" type="button" data-pddone>Got it</button>'})};
  /* Dec 22: same sheet for the other two counts */
  function ctCountSheet(title,body){pdSheet(function(){return '<b class="t">'+title+'</b><p class="pdx" style="font-size:15px;color:#15171C;margin:8px 0">'+body+'</p><button class="dn" type="button" data-pddone>Got it</button>'})}
  /* Watch how it works: the sheet steps aside, the existing marketing code video opens (same opener as Marketing codes), and closing it lands on Home */
  document.addEventListener('click',function(e){var w=e.target.closest&&e.target.closest('.pdsh .pdwatch');if(!w)return;var o=w.closest('.pdsh');if(o&&o.__cl)o.__cl()},true);
  window.ctClaimsSheet=function(){ctCountSheet('What is a claim?','A claim is a homeowner who said yes and became your client. Each one adds to your websites and your doors.')};
  window.ctSitesSheet=function(){ctCountSheet('What is a website?','A website here is really a blog post dressed up like a website. Each one is designed to attract one specific search term, one that is being searched on Google right now and has been searched historically. Once Google indexes it and recognizes you have the answer, the next time someone in your area searches that term, your website is served in the list as an option, right next to the plumber, the roofer and the attorney. Wouldn\'t you want to be on that list?')};
  /* the strip and the per-code settings, under the Pieces out graph */
  function pdBox(el,show){var b=el.querySelector('[data-pd]');if(!show){if(b)b.remove();return}
    if(!b){b=document.createElement('div');b.className='pd';b.setAttribute('data-pd','1');var a=el.querySelector('.ctsl');if(!a)return;a.parentNode.insertBefore(b,a)}pdPaint(b)}
  function pdPaint(b){var h='<p class="pd-h">Next two weeks</p><p class="pd-n">Tap a day to plan pieces by code. Gold outline: today and tomorrow, when scans arrive. Earlier days are actual.</p><div class="pd-g">';
    for(var o=-6;o<=7;o++){var d=pdDay(o),lv=o===0||o===1,ps=o<0;h+='<button type="button" data-pdd="'+o+'" class="'+(ps?'past ':'')+(lv?'pdlive':'')+'" aria-label="'+WD[d.getDay()]+' '+MO[d.getMonth()]+' '+d.getDate()+': '+pdTot(o)+' pieces'+(ps?', actual':lv?', live scan window':'')+'"><small>'+WD[d.getDay()]+' '+d.getDate()+'</small><b>'+pdTot(o)+'</b>'+(lv?'<em>'+(o?'Tmrw':'Today')+'</em>':'')+'</button>'}
    h+='</div><p class="pd-h">Pieces a day, by code</p><p class="pd-n">Up to five codes, named for a territory or an associate. Sample names.</p>'+pdRows(null)+'<div class="pd-t"><span>Total a day</span><span>'+pdTot(0)+'</span></div>';b.innerHTML=h}
  function pdRows(o){var h='',ro=o!==null&&o<0;for(var i=0;i<PD.codes.length;i++){var v=o===null?PD.codes[i][1]:pdVal(o,i);h+='<div class="pd-r"><span>'+PD.codes[i][0]+'</span>'+(ro?'':'<button type="button" data-pdm="'+i+'" aria-label="Fewer pieces, '+PD.codes[i][0]+'"'+(v<=0?' disabled':'')+'>&minus;</button>')+'<b>'+v+'</b>'+(ro?'':'<button type="button" data-pdp="'+i+'" aria-label="More pieces, '+PD.codes[i][0]+'">+</button>')+'</div>'}return h}
  function pdRefresh(){document.querySelectorAll('.ctsb').forEach(function(el){try{el.__cur=null;paint(el,window.__ctSlM||tOf(el))}catch(e){}})}
  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-pd]');if(!t)return;e.stopPropagation();e.preventDefault();var b;
    var dd=e.target.closest('[data-pdd]');if(dd){var o=+dd.getAttribute('data-pdd'),d=pdDay(o),ps=o<0;
      pdSheet(function(){return '<b class="t">'+WD[d.getDay()]+', '+MO[d.getMonth()]+' '+d.getDate()+'</b><p class="pdx" style="color:#3A3F4A;margin:4px 0 4px">'+(ps?'Actual. These pieces went out that day.':o<=1?'Live scan window. Pieces handed out today and tomorrow are the ones that get scanned.':'Plan how many pieces go out, by code.')+'</p>'+pdRows(o)+'<div class="pd-t"><span>Total this day</span><span>'+pdTot(o)+'</span></div>'+(!ps&&PD.ov[pdKey(d)]?'<button type="button" class="rs" data-pdrs>Use the daily setting</button>':'')+'<button class="dn" type="button" data-pddone>Done</button>'},
       function(ev,rep){var m=ev.target.closest('[data-pdm]'),p=ev.target.closest('[data-pdp]'),r=ev.target.closest('[data-pdrs]');if(!m&&!p&&!r)return false;
         if(r)delete PD.ov[pdKey(d)];else if(m){var i=+m.getAttribute('data-pdm');pdSet(o,i,pdVal(o,i)-5)}else{var j=+p.getAttribute('data-pdp');pdSet(o,j,pdVal(o,j)+5)}
         rep();pdRefresh();return true});return}
    var m=e.target.closest('[data-pdm]'),p=e.target.closest('[data-pdp]');if(m||p){var i=+(m||p).getAttribute(m?'data-pdm':'data-pdp');pdSet(null,i,PD.codes[i][1]+(m?-5:5));if(PD.codes[i][1]<0)PD.codes[i][1]=0;pdRefresh()}},true);
  /* Seen = on screen and not under the intro video (the genie layer lets taps through, so it is checked by name), a sheet or the splash */
  function seen(el){var r=el.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||document.hidden||document.getElementById('sgx'))return false;var x=r.left+r.width/2,ys=[r.top+r.height*.35,r.top+r.height*.7];
    for(var i=0;i<ys.length;i++){if(ys[i]<0||ys[i]>innerHeight)continue;var h=document.elementFromPoint(x,ys[i]);if(h&&el.contains(h))return true}return false}
  /* Starts once the card has been clearly seen for 0.6 s; if something covers it mid-draw, it resets and waits to be seen again */
  function run(el){if(el.__sbDone||el.__sbRun)return;if(RM){el.__sbDone=1;paint(el,window.__ctSlM||tOf(el));return}
    el.__sbRun=1;el.__rpGen=el.__rpGen||0;var t0=null,D=3000,live=true,last=0,gen=el.__rpGen;paint(el,1);
    function stop(){live=false;el.__sbRun=0;paint(el,1);wait(el)}
    function f(ts){if(!live)return;if(!el.isConnected||el.__rpGen!==gen){live=false;return}if(t0===null)t0=ts;
      if(ts-last>300){last=ts;if(!seen(el))return stop()}
      var t=Math.min(1,(ts-t0)/D),e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;paint(el,1+(tOf(el)-1)*e);if(t<1)requestAnimationFrame(f);else{el.__sbDone=1;el.__sbRun=0;if(io)io.unobserve(el)}}
    requestAnimationFrame(f)}
  function wait(el){if(el.__sbW||el.__sbDone)return;var ok=0;el.__sbW=setInterval(function(){if(!el.isConnected||el.__sbDone){clearInterval(el.__sbW);el.__sbW=0;return}
    if(el.__sbIn!==false&&seen(el))ok++;else ok=0;if(ok>=3){clearInterval(el.__sbW);el.__sbW=0;run(el)}},200)}
  var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){e.target.__sbIn=e.isIntersecting&&e.intersectionRatio>=.6;if(e.target.__sbIn)wait(e.target)})},{threshold:[0,.6,1]}):null;
  function arm(root){var cs=(root||document).querySelectorAll('.ctsb:not([data-sba])');for(var i=0;i<cs.length;i++){var c=cs[i];c.setAttribute('data-sba','1');if(!c.querySelector('[data-ctg]'))continue;if(window.__ctSlM){c.__sbDone=1;paint(c,window.__ctSlM);continue}if(RM){paint(c,tOf(c));c.__sbDone=1;continue}paint(c,1);if(io)io.observe(c);else wait(c)}}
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

/* Dec 22: the three Home explanations (What is a claim / website / door) open on their own, one per landing on Home, until the adjuster taps Got it
   on each (or three showings in all). Order: Claims, Websites, Doors. Real accounts remember it in browser storage; the sample page forgets it on each fresh load.
   Never over a sheet, toast, Esther, intro or tour video, splash, or the Sophia walk. */
(function(){
  var KEYS=['claims','sites','doors'],FN={claims:'ctClaimsSheet',sites:'ctSitesSheet',doors:'ctDoorsSheet'},TT={'What is a claim?':'claims','What is a website?':'sites','What is a door?':'doors'};
  var mem={s:0,g:{}},last=null,landed=0,clearAt=0,pending=false,shown=false;
  try{if(/[?&]stage=/.test(location.search)||(window.frameElement&&window.frameElement.title==='Claim folder'))return}catch(e){}
  function real(){try{return typeof R!=='undefined'&&R&&typeof ME!=='undefined'&&ME}catch(e){return false}}
  function sk(){var id='anon';try{var m=ME;id=(m&&(m.id||m.email||(m.adjuster&&m.adjuster.email)||(m.profile&&(m.profile.slug||m.profile.email))))||'anon'}catch(e){}return 'ct_homehelp_'+id}
  function load(){if(!real())return mem;try{var v=JSON.parse(localStorage.getItem(sk())||'null');if(v&&typeof v==='object')return{s:+v.s||0,g:v.g||{}}}catch(e){}return{s:0,g:{}}}
  function save(st){if(!real()){mem=st;return}try{localStorage.setItem(sk(),JSON.stringify(st))}catch(e){mem=st}}
  var BL='.ssh,.avsh,#sgx,#wlk,#tko,#sx.on,.toast.on,.cetst,.spl:not(.off),[role="dialog"]';
  function blocked(){try{if(document.hidden||document.documentElement.classList.contains('ct-esther-talk'))return true;var n=document.querySelectorAll(BL);for(var i=0;i<n.length;i++){var r=n[i].getBoundingClientRect();if(r.width>0&&r.height>0)return true}}catch(e){return true}return false}
  function homeEl(){var v=document.querySelector('#app .view[data-v="home"]');return v&&v.isConnected?v:null}
  function next(st){if(st.s>=3)return null;for(var i=0;i<KEYS.length;i++)if(!st.g[KEYS[i]])return KEYS[i];return null}
  /* Got it on any of the three (auto-opened or tapped) means it is understood */
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.pdsh [data-pddone].dn');if(!b)return;var t=b.closest('.pdsh').querySelector('.t'),k=t&&TT[(t.textContent||'').trim()];if(!k)return;var st=load();st.g[k]=1;save(st)},true);
  setInterval(function(){
    var h=homeEl(),now=Date.now();
    if(!h){last=null;pending=false;shown=false;return}
    if(h!==last){if(last===null){pending=true;shown=false;landed=now;clearAt=0}last=h}/* a re-draw of Home while still on Home is the same landing */
    if(!pending||shown)return;
    if(blocked()){clearAt=0;return}
    if(!clearAt){clearAt=now;return}
    if(now-Math.max(clearAt,landed)<1200)return;
    var st=load(),k=next(st);pending=false;if(!k)return;
    if(typeof window[FN[k]]!=='function')return;
    shown=true;st.s++;save(st);try{window[FN[k]]()}catch(e){}
  },400);
})();
