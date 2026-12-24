/* FOUND letter toast (Ezekiel, Dec 24). Tap F, O, U, N or D on Home: a toast opens above the bottom bar with Ezekiel's round photo on the right and his words in the bubble.
   App sound ON (the speaker, top-left of the icon row): his voice plays on its own. App sound OFF: the words show with a tap-to-play button (plays once; does not turn app sound on).
   Words always shown. Only the X closes it. ctFoundToast.open('F') */
(function(){'use strict';
if(window.ctFoundToast)return;
var T={
F:['Found','F is for Found. Homeowners start finding you when they\u2019re searching their pain, at 3 a.m. or two in the afternoon, with a denial letter in their hands while the neighbor just got a new roof from the insurance carrier. They\u2019re asking about ACV versus RCV, and that\u2019s when you show up as the expert. Google shows you as the expert because you\u2019ve shown experience and expertise: that\u2019s the two E\u2019s. You publish authoritative content: that\u2019s the A. People start to trust you: that\u2019s the T. Fill the formula and you get found. Want to see what they\u2019re searching right now?'],
O:['Often','O is for Often. Every claim you work creates a case file article, about 2,000 words, dressed up to look like a website of its own. Say you get to a house with a roof leak, a kitchen water claim and an HVAC claim. That\u2019s three claims and three articles. And each article can spin off child articles, each one aimed at a homeowner searching their exact pain. The more claims you write, the more often you get found.'],
U:['Understood','U is for Understood. Everybody knows a roofer, a plumber, an attorney. Nobody knows what a public adjuster is. When a homeowner finally understands what you do, that you\u2019re licensed by the Florida Department of Financial Services and your job is to get her the repair money, the introduction gets a lot shorter. She already believes the insurance company pays as little as it can. Now she knows someone is on her side. Every page you publish teaches her that before she ever picks up the phone. Wouldn\u2019t you rather she already understood?'],
N:['Needed','N is for Needed. Once she understands what you do, something shifts. She stops asking whether she needs a public adjuster and realizes she does. The denial letter, the lowball number, the stain on the ceiling nobody mentioned. She sees her own situation in what you\u2019ve published, and your name is standing next to the answer. Isn\u2019t that better than trying to convince her?'],
D:['Decided','D is for Decided. She found you. She understands you. She needs you. Now she decides. And she decides on you, not the roofer, not the attorney, because you were there first with the answers. She raises her hand, and the contact is created automatically. No chasing. Doesn\u2019t it feel different when she picks you?']};
var FACE='/assets/ezekiel-sample-head.jpg',V='?v=3',cur=null;
function css(){if(document.getElementById('ctfzcss'))return;var s=document.createElement('style');s.id='ctfzcss';s.textContent=
'.ctfz{position:absolute;left:0;right:0;z-index:2147483000;opacity:0;transform:translateY(12px);transition:opacity .25s,transform .25s;font:500 15px/1.4 Inter,system-ui,sans-serif;color:var(--zt)}'+
'.ctfz.l{--zb:#FBF8F1;--zt:#1B2233;--zh:#8A5A00;--zl:#E3DCCB;--zx:#1B2233;--zs:rgba(0,0,0,.18)}.ctfz.d{--zb:#141A26;--zt:#F4F5F7;--zh:#E9D6AE;--zl:#2B3550;--zx:#fff;--zs:rgba(0,0,0,.45)}'+
'.ctfz.in{opacity:1;transform:none}.ctfz.fx{position:fixed}'+
'.ctfz-b{position:relative;box-sizing:border-box;width:100%;display:flex;flex-direction:column;max-height:inherit;background:var(--zb);border-top:1px solid var(--zl);border-radius:18px 18px 0 0;padding:14px 16px 14px;box-shadow:0 -8px 26px var(--zs)}'+
'.ctfz-h{display:flex;align-items:center;gap:6px;font-weight:800;font-size:15px;letter-spacing:.2px;color:var(--zh)}.ctfz-h span{flex:1;min-width:0}'+
'.ctfz-f{position:absolute;top:-26px;right:104px;width:52px;height:52px;border-radius:50%;box-shadow:0 3px 10px rgba(0,0,0,.35);object-fit:cover;object-position:center top;border:2px solid #F5A524;background:#0E1726}'+
'.ctfz-h button{flex:none;min-width:44px;height:44px;margin:0;border:0;background:none;color:var(--zx);font:700 20px/1 Inter,system-ui;cursor:pointer;-webkit-tap-highlight-color:transparent}'+
'.ctfz-h .ctfz-p{font-size:16px;color:var(--zh);min-width:40px}'+
'.ctfz-h .ctfz-p[hidden]{display:none}'+
'html.ctfz-open .pdsh .dn,html.ctfz-open .ssh .dn{visibility:hidden!important}'+
'.ctfz{z-index:2147483000}'+
'.ctfz-t{margin:4px 0 0;font-size:16px;line-height:1.5;flex:1 1 auto;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch}';
document.head.appendChild(s)}
function lift(host){if(host===document.body)return 10;var hr=host.getBoundingClientRect(),l=0;[].forEach.call(host.querySelectorAll('nav,#gnav,.nav,[data-bottombar]'),function(n){var r=n.getBoundingClientRect();if(r.width&&r.bottom>=hr.bottom-6&&r.width>=hr.width*.6)l=Math.max(l,hr.bottom-r.top)});return l}
function dark(host){try{var d=host.ownerDocument||document,r=host.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height*.45,L=d.elementsFromPoint(x,y)||[];for(var i=0;i<L.length;i++){var e=L[i];if(e.closest&&e.closest('.ctfz,.cetst,#toast'))continue;var m=(getComputedStyle(e).backgroundColor||'').match(/[\d.]+/g)||[];if(m.length>=3&&(m.length<4||+m[3]>.5))return(0.299*m[0]+0.587*m[1]+0.114*m[2])<140}return true}catch(e){return true}}
function sndOn(){try{return typeof window.ctAppSound==='function'?!!window.ctAppSound():false}catch(e){return false}}
function close(){if(!cur)return;var c=cur;cur=null;try{document.documentElement.classList.remove('ctfz-open')}catch(e){}try{c.au.pause();c.au.removeAttribute('src');c.au.load()}catch(e){}c.el.classList.remove('in');setTimeout(function(){c.el.remove()},260)}
function open(L){var d=T[L];if(!d)return;css();close();
 var host=document.getElementById('app');if(!host||!host.offsetWidth)host=document.body;
 var el=document.createElement('div');el.className='ctfz '+(dark(host)?'l':'d')+(host===document.body?' fx':'');el.setAttribute('role','status');
 el.innerHTML='<div class="ctfz-b"><div class="ctfz-h"><span></span><button type="button" class="ctfz-p" aria-label="Play" hidden>\u25B6</button><img class="ctfz-f" alt="Ezekiel" src="'+FACE+'"><button type="button" class="ctfz-x" aria-label="Close">\u2715</button></div><div class="ctfz-t"></div></div>';
 el.querySelector('.ctfz-h span').textContent='Ezekiel \u00B7 '+d[0];el.querySelector('.ctfz-t').textContent=d[1];
 var lf=lift(host);el.style.bottom=lf+'px';host.appendChild(el);try{document.documentElement.classList.add('ctfz-open')}catch(_){}try{var hh=host===document.body?window.innerHeight:host.getBoundingClientRect().height;el.style.maxHeight=Math.round(hh*0.25)+'px'}catch(_){};requestAnimationFrame(function(){el.classList.add('in')});
 var au=new Audio(),pb=el.querySelector('.ctfz-p'),x=el.querySelector('.ctfz-x'),ok=true;au.preload='auto';au.src='/assets/found/found-'+L.toLowerCase()+'.mp3'+V;
 cur={el:el,au:au};
 au.onerror=function(){ok=false;pb.hidden=true};au.onplaying=function(){pb.hidden=true};au.onended=function(){pb.textContent='\u25B6';if(ok)pb.hidden=false};
 function go(){var p;try{p=au.play()}catch(e){}if(p&&p.catch)p.catch(function(){if(ok)pb.hidden=false})}
 pb.addEventListener('click',function(e){e.stopPropagation();pb.hidden=true;au.currentTime=0;go()});
 x.addEventListener('click',function(e){e.stopPropagation();close()});
 go();
 pb.hidden=pb.hidden}
window.ctFoundToast={open:open,close:close}})();
