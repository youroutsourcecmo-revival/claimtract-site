/* CT-WALL: the benefits wall as a live layer over Sophia (Ezekiel 11/29). Not timed to her voice; it just has to look beautiful.
   ctWall(host, opts) -> {show(), hide(cb)}. host is position:relative/absolute; the layer covers its top part. */
(function(){
var G=[
 ['Gets you found',[['13-page website'],['Get found'],['Google profile kit'],['Search'],['Video hero'],['Read it to me']]],
 ['Wins the homeowner',[['Click to call'],['Text and email me'],['Live chat'],['After-hours replies'],['Bookings'],['Meet links'],['Contact card'],['License Verified badge'],['3 a.m. mode'],['Save to home screen'],['Homeowner tools'],['Claim binder'],['Photo hints'],['"Did this help?"'],['Ask Cedric a question','new','pro'],['Memory jogger','new']]],
 ['Spreads the word',[['Text a homeowner'],['Share card'],['Referrals'],['QR code'],['Door ticketing'],['Print a handout'],['Before-visit text'],['Your videos']]],
 ['Runs your day',[['Edit website'],['What\'s working'],['Email alerts'],['Activity alerts'],['Sophia, your assistant'],['Carrier booking link','new']]]
];
var PAL=['#F59E0B','#EF4444','#8B5CF6','#3B82F6','#10B981','#EC4899','#0F172A'];
var N=G.reduce(function(a,g){return a+g[1].length},0);
var CSS='.ctw{position:absolute;left:0;right:0;top:0;z-index:3;padding:9% 4% 0;pointer-events:none;font-family:Inter,system-ui,sans-serif;opacity:0;transition:opacity .5s}'+
'.ctw.bh{z-index:1;bottom:0}.ctw.bh{padding:0}.ctw.bh .ctw-p{min-height:100%;box-sizing:border-box;border-radius:0;border:0;box-shadow:none;background:#fff;backdrop-filter:none;-webkit-backdrop-filter:none;padding:9% 4% 3%}'+
'.ctw.in{opacity:1}.ctw.out{opacity:0;transform:translateY(-8px);transition:opacity .35s,transform .35s}'+
'.ctw-p{background:rgba(255,255,255,.78);backdrop-filter:blur(14px) saturate(1.3);-webkit-backdrop-filter:blur(14px) saturate(1.3);border:1px solid rgba(255,255,255,.9);border-radius:1.6em;box-shadow:0 1.6em 3.6em rgba(15,23,42,.14);padding:1em .9em .9em}'+
'.ctw-h{display:flex;align-items:baseline;gap:6px;margin:0 .2em .3em}.ctw-n{font:800 2.3em/1 Inter;color:#0F172A;font-variant-numeric:tabular-nums;letter-spacing:-.02em}'+
'.ctw-t{font:800 1.3em/1.1 Inter;color:#0F172A}.ctw-t em{font-style:normal;background:linear-gradient(90deg,#F5A524,#E07B00);-webkit-background-clip:text;background-clip:text;color:transparent}'+
'.ctw-g{margin-top:.35em}.ctw-gl{font:800 .72em/1 Inter;letter-spacing:.12em;text-transform:uppercase;color:#B7791F;margin:0 .2em .4em;opacity:0;transition:opacity .4s}.ctw-gl.in{opacity:1}'+
'.ctw-c{display:block}.ctw-c .ctw-i{margin:0 .28em .18em 0;vertical-align:top}.ctw-f{float:right;clear:right}'+
'.ctw-i{display:inline-flex;align-items:center;gap:.3em;padding:.28em .55em .28em .32em;border-radius:99px;background:#fff;border:1px solid #ECEAE4;box-shadow:0 1px 2px rgba(15,23,42,.06);font:600 .92em/1.15 Inter;color:#1F2937;white-space:nowrap;opacity:0;transform:translateY(8px) scale(.94);transition:opacity .35s,transform .45s cubic-bezier(.2,1.4,.4,1)}'+
'.ctw-i.in{opacity:1;transform:none}'+
'.ctw-i b{width:1.1em;height:1.1em;border-radius:50%;background:linear-gradient(135deg,#FBBF24,#F59E0B);display:grid;place-items:center;flex:none}'+
'.ctw-i b:after{content:"";width:.24em;height:.48em;border-right:.15em solid #fff;border-bottom:.15em solid #fff;transform:rotate(45deg) translate(-.5px,-.5px)}'+
'.ctw-i s{text-decoration:none;font:800 .62em/1 Inter;letter-spacing:.06em;padding:.25em .4em;border-radius:.4em;background:#0F172A;color:#fff}'+
'.ctw-n{display:inline-block;transform-origin:50% 70%}.ctw-n.pop{animation:ctwpop .32s ease-out}@keyframes ctwpop{0%{transform:scale(1)}45%{transform:scale(1.55)}100%{transform:scale(1)}}'+
'.ctw-i.ctw-nw{border-color:#F5A524;box-shadow:0 0 0 2px rgba(245,165,36,.18)}';
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
window.ctWall=function(host,o){o=o||{};if(!document.getElementById('ctw-css')){var s=el('style');s.id='ctw-css';s.textContent=CSS;document.head.appendChild(s)}
 var F=[];var fit=function(){var H=host.clientHeight,W=host.clientWidth;if(!H)return;p.style.minHeight='0';if(o.wrap&&!F.length){for(var q=0;q<3;q++){var f=el('div','ctw-f');F.push(f);p.insertBefore(f,p.firstChild.nextSibling)}F.reverse()}
 if(F.length){var pt=parseFloat(getComputedStyle(p).paddingTop)||0,top=H*0.57-pt,h1=H*0.2,h2=H*0.98-pt-top-h1;F[0].style.cssText='width:0;height:'+top+'px';F[1].style.cssText='width:'+(W*0.44)+'px;height:'+h1+'px';F[2].style.cssText='width:'+(W*0.5)+'px;height:'+Math.max(0,h2)+'px'}var lo=W/60,hi=W/8;for(var k=0;k<14;k++){var m=(lo+hi)/2;w.style.fontSize=m+'px';var lc=p.lastElementChild,bt=lc?lc.getBoundingClientRect().bottom-host.getBoundingClientRect().top:p.scrollHeight;if(bt<=H*0.97)lo=m;else hi=m}w.style.fontSize=lo+'px';p.style.minHeight=''};
 var w=el('div','ctw'),fz=function(){w.style.fontSize=(host.clientWidth/(o.size||37)).toFixed(2)+'px'},p=el('div','ctw-p'),h=el('div','ctw-h','<span class="ctw-n">0</span><span class="ctw-t">tools. <em>Freemium.</em></span>');p.appendChild(h);
 var chips=[];G.forEach(function(g){var gw=el('div','ctw-g'),gl=el('div','ctw-gl',g[0]),c=el('div','ctw-c');gw.appendChild(gl);gw.appendChild(c);p.appendChild(gw);
  g[1].forEach(function(t,i){var x=el('span','ctw-i'+(t[1]?' ctw-nw':''),'<b></b>'+t[0].replace(/</g,'&lt;')+(t[1]?' <s>NEW</s>':'')+(t[2]?' <span title="Pro">&#128081;</span>':''));c.appendChild(x);chips.push([x,i===0?gl:null])})});
 if(o.behind)w.classList.add('bh');w.appendChild(p);host.appendChild(w);fz();if(o.fill)fit();addEventListener('resize',function(){fz();if(o.fill)fit()});var n=h.querySelector('.ctw-n'),tm=[];
 return{el:w,show:function(){w.classList.add('in');var step=o.step||95;chips.forEach(function(c,i){tm.push(setTimeout(function(){if(c[1])c[1].classList.add('in');c[0].classList.add('in');n.textContent=i+1;n.style.color=PAL[i%PAL.length];n.classList.remove('pop');void n.offsetWidth;n.classList.add('pop')},350+i*step))});tm.push(setTimeout(function(){n.style.color='#0F172A';n.classList.remove('pop');void n.offsetWidth;n.classList.add('pop')},350+chips.length*step+250))},
  hide:function(cb){tm.forEach(clearTimeout);w.classList.add('out');setTimeout(function(){w.remove();cb&&cb()},360)}}};
window.ctWall.count=N;
})();
