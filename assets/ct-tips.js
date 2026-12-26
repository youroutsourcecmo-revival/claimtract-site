/* Dec 25 (Ezekiel): every control that opens, triggers, registers or moves explains itself in a toast, switched by the speaker button (Explainers).
   Tips live in ct-tipsdata.js as key -> [title, text]. A key is the control's own data attribute (go:mypage, act:dispsh, tog:xp ...) or lab:<label>.
   Voice: each tip points at /assets/tips/<slug>.mp3 (Esther). No file yet means no play button, nothing breaks. */
(function(){if(window.ctTips)return;
var ATT=['tip','tog','act','go','ctcs','pj','sbuild','ver','help','ctab','msopen','msmore','sx','ft','tab','k','q','msf','ccduty','cccalls'],SKIP={'tog:xp':1,'pj:rng':1,'v:cam':0},seen={},gaps={},pend=null,pendK=null,bypass=false;
var TIPS=window.ctTipsData||{};
function slug(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)}
function keyOf(el){var e=el;for(var i=0;e&&e!==document.body&&i<8;i++,e=e.parentElement){if(!e.getAttribute)continue;for(var j=0;j<ATT.length;j++){var v=e.getAttribute('data-'+ATT[j]);if(v!==null&&v!=='')return {k:ATT[j]+':'+v,el:e}}
 var tg=e.tagName;if(tg==='BUTTON'||tg==='A'||e.getAttribute('role')==='button'||e.getAttribute('role')==='tab'){var lb=e.getAttribute('aria-label')||e.textContent;if(lb&&lb.trim())return {k:'lab:'+slug(lb),el:e}}}
 return null}
function alias(k){if(TIPS[k])return k;if(/^msopen:/.test(k))return 'msopen:*';if(/^lab:.*-\d+$/.test(k))return 'chip:filter';if(/opened-your-website|read-for-over|reading-now|landed-on|started-your|checked-your|tapped-/.test(k))return 'feed:event';return k}
function on(){try{return typeof window.ctAppSound==='function'&&!!window.ctAppSound()}catch(_){return false}}
function persist(){try{return !(window.smpOn&&window.smpOn())}catch(_){return false}}
function wasSeen(k){if(seen[k])return true;if(persist()){try{return (localStorage.getItem('ct_tipseen')||'').split(',').indexOf(k)>=0}catch(_){}}return false}
function mark(k){seen[k]=1;if(persist()){try{var a=(localStorage.getItem('ct_tipseen')||'').split(',').filter(Boolean);if(a.indexOf(k)<0){a.push(k);localStorage.setItem('ct_tipseen',a.join(','))}}catch(_){}}}
function show(k,el,d){var F=window.ctFoundToast;if(!F||!F.add)return false;var id='TIP_'+slug(k)+'_'+Math.random().toString(36).slice(2,6);
 F.add(id,[d[0],d[1],'/assets/tips/'+(/-$/.test(k)?slug(k.slice(0,-1))+'-minus':slug(k))+'.mp3',0,[['Go ahead','tipgo']].concat(d[2]?[['How it works','tipxp:'+d[2]]]:[]),'/assets/esther-face.png','Esther']);pend=el;pendK=k;F.open(id);return true}
function onClick(e){if(bypass||!on())return;var t=e.target;if(!t||!t.closest)return;if(t.closest('.ctfz'))return;
 var tg=t.tagName;if(tg==='INPUT'||tg==='TEXTAREA'||tg==='SELECT')return;var r=keyOf(t);if(!r)return;var k=alias(r.k);if(SKIP[k])return;
 var d=TIPS[alias(k)];if(!d){gaps[k]=(gaps[k]||0)+1;return}
 if(/^ccduty:/.test(k)&&r.el){var _b=(r.el.textContent||'').trim();if(/^(on|off) duty$/i.test(_b))d=[_b,d[1],d[2]]}/* title is the switch's own state, not 'On duty, off duty' */
 if(wasSeen(k))return;mark(k);
 if(show(k,r.el,d)){e.stopImmediatePropagation();e.preventDefault()}}
window.addEventListener('click',onClick,true);
document.addEventListener('click',function(e){var s=e.target.closest&&e.target.closest('[data-tog="xp"]');if(!s)return;setTimeout(function(){var k=on()?'tog:xp:on':'tog:xp:off',d=TIPS[k];if(d)show(k,null,d)},120)},false);
var prevAct=window.ctToastAct;
function hook(){var p=window.ctToastAct;if(!p||p.__tip)return;var w=function(a){if(a==='tipgo'){var el=pend,pk=pendK;pend=null;if(el&&!document.contains(el)&&pk&&pk.indexOf('lab:')!==0){try{el=document.querySelector('[data-'+pk.split(':')[0]+'="'+pk.slice(pk.indexOf(':')+1)+'"]')}catch(_){el=null}}if(el&&document.contains(el)){bypass=true;try{el.click()}catch(_){}bypass=false}return}
  if(String(a).indexOf('tipxp:')===0){try{if(window.__ctXp)window.__ctXp(String(a).slice(6))}catch(_){}return}return p.apply(this,arguments)};w.__tip=1;window.ctToastAct=w}
hook();setInterval(hook,1500);
window.ctTips={keyOf:keyOf,has:function(k){return !!TIPS[alias(k)]},gaps:function(){return gaps},add:function(o){for(var k in o)TIPS[k]=o[k]},all:function(){return TIPS},reset:function(){seen={}}}})();
