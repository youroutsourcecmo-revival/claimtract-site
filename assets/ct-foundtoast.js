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
'.ctfz{position:absolute;left:8px;right:8px;z-index:2147483000;display:flex;align-items:flex-end;gap:8px;opacity:0;transform:translateY(12px);transition:opacity .25s,transform .25s;font:500 15px/1.4 Inter,system-ui,sans-serif;color:#F4F5F7}'+
'.ctfz.in{opacity:1;transform:none}.ctfz.fx{position:fixed}'+
'.ctfz-b{flex:1;min-width:0;display:flex;flex-direction:column;max-height:inherit;background:#141A26;border:1px solid #2B3550;border-radius:16px 16px 4px 16px;padding:10px 12px;box-shadow:0 6px 22px rgba(0,0,0,.45)}'+
'.ctfz-h{display:flex;align-items:center;gap:8px;font-weight:800;font-size:14px;color:#E9D6AE}.ctfz-h span{flex:1;min-width:0}'+
'.ctfz-h button{flex:none;min-width:44px;height:44px;margin:-8px -8px -8px 0;border:0;background:none;color:#fff;font:700 20px/1 Inter,system-ui;cursor:pointer;-webkit-tap-highlight-color:transparent}'+
'.ctfz-t{margin:2px 0 6px;flex:1 1 auto;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch}'+
'.ctfz-p{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;border:0;border-radius:22px;background:#F5A524;color:#111;font:800 14px/1 Inter,system-ui;cursor:pointer}'+
'.ctfz-p[hidden]{display:none}'+
'.ctfz-f{flex:none;width:56px;height:56px;border-radius:50%;object-fit:cover;object-position:center top;border:2px solid #F5A524;box-shadow:0 2px 8px rgba(0,0,0,.5);background:#0E1726}';
document.head.appendChild(s)}
function lift(host){if(host===document.body)return 10;var hr=host.getBoundingClientRect(),l=0;[].forEach.call(host.querySelectorAll('nav,#gnav,.nav,[data-bottombar]'),function(n){var r=n.getBoundingClientRect();if(r.width&&r.bottom>=hr.bottom-6&&r.width>=hr.width*.6)l=Math.max(l,hr.bottom-r.top)});return l+10}
function sndOn(){try{return typeof window.ctAppSound==='function'?!!window.ctAppSound():false}catch(e){return false}}
function close(){if(!cur)return;var c=cur;cur=null;try{c.au.pause();c.au.removeAttribute('src');c.au.load()}catch(e){}c.el.classList.remove('in');setTimeout(function(){c.el.remove()},260)}
function open(L){var d=T[L];if(!d)return;css();close();
 var host=document.getElementById('app');if(!host||!host.offsetWidth)host=document.body;
 var el=document.createElement('div');el.className='ctfz'+(host===document.body?' fx':'');el.setAttribute('role','status');
 el.innerHTML='<div class="ctfz-b"><div class="ctfz-h"><span></span><button type="button" aria-label="Close">\u2715</button></div><div class="ctfz-t"></div><button type="button" class="ctfz-p" hidden>\u25B6 Hear it</button></div><img class="ctfz-f" alt="Ezekiel" src="'+FACE+'">';
 el.querySelector('.ctfz-h span').textContent='Ezekiel \u00B7 '+d[0];el.querySelector('.ctfz-t').textContent=d[1];
 var lf=lift(host);el.style.bottom=lf+'px';host.appendChild(el);try{var hh=host===document.body?window.innerHeight:host.getBoundingClientRect().height;el.style.maxHeight=Math.max(220,hh-lf-24)+'px'}catch(_){};requestAnimationFrame(function(){el.classList.add('in')});
 var au=new Audio(),pb=el.querySelector('.ctfz-p'),x=el.querySelector('.ctfz-h button'),ok=true;au.preload='auto';au.src='/assets/found/found-'+L.toLowerCase()+'.mp3'+V;
 cur={el:el,au:au};
 au.onerror=function(){ok=false;pb.hidden=true};au.onplaying=function(){pb.hidden=true};au.onended=function(){pb.textContent='\u25B6 Hear it again';if(ok)pb.hidden=false};
 function go(){var p;try{p=au.play()}catch(e){}if(p&&p.catch)p.catch(function(){if(ok)pb.hidden=false})}
 pb.addEventListener('click',function(e){e.stopPropagation();pb.hidden=true;au.currentTime=0;go()});
 x.addEventListener('click',function(e){e.stopPropagation();close()});
 if(sndOn())go();else pb.hidden=false;
 pb.hidden=pb.hidden}
window.ctFoundToast={open:open,close:close}})();
