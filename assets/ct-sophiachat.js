/* Sophia's chat (Dec 9): once an adjuster has paid, the Sophia button in the bottom bar opens a chat with Sophia, the writer.
   Same look as Esther's chat sheet. Talks to the back-office Sofia service Atlas installed:
     GET  /api/app/sofia/history  -> {ok, messages:[{role:'user'|'sofia', text}]}
     POST /api/app/sofia/chat     {message} -> {ok, reply}
   While that service is switched off (503) or missing, or in the sample, the box is hidden and a plain line says
   Sophia will answer here once the Pro account is set up, so no message is ever silently dropped.
   "Your claims" (turn a claim into pages) stays pinned at the top of the chat. */
(function(){
'use strict';
function C(){return window.__ct||null}
function st(){try{return C().state()||{}}catch(e){return {}}}
function real(){var s=st();return !!(s.R&&s.ME)&&!/[?&]demo=/.test(location.search)}
function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function first(){var M=st().ME,p=M&&M.profile;var n=(p&&(p.first_name||String(p.name||'').split(' ')[0]))||(M&&M.adjuster&&String(M.adjuster.name||'').split(' ')[0])||'';return n||(real()?'':'Cedric')}
var OFF='Sophia will answer here once your Pro account is set up.';

var css=document.createElement('style');css.id='ctsc-css';css.textContent=
'.ctsc{flex:1;min-height:0;display:flex;flex-direction:column;background:#EFEAE2;color:#111;font-family:Inter,system-ui,sans-serif}'+
'.ctsc *{box-sizing:border-box}'+
'.ctsc-h{display:flex;align-items:center;gap:10px;padding:10px 12px;padding-top:max(34px,calc(env(safe-area-inset-top,0px) + 6px));background:#fff;border-bottom:1px solid #e5e5e5}'+
'.ctsc-h img{width:38px;height:38px;border-radius:10px;object-fit:cover;object-position:50% 30%;flex:none}'+
'.ctsc-h b{display:block;font-size:15px;color:#111}.ctsc-h small{display:block;font-size:13px;color:#666}'+
'.ctsc-pin{display:flex;align-items:center;gap:10px;width:100%;border:0;border-bottom:1px solid #e5e5e5;background:#FFF8E6;padding:9px 12px;text-align:left;cursor:pointer;color:#111;font-family:inherit}'+
'.ctsc-pin svg{flex:none;width:18px;height:18px;stroke:#9A6200;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
'.ctsc-pin span{flex:1;min-width:0}.ctsc-pin b{display:block;font-size:14px;color:#111}.ctsc-pin small{display:block;font-size:13px;color:#6B5A2E}.ctsc-pin i{font-style:normal;font-size:18px;color:#9A6200}'+
'.ctsc-m{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;padding:10px;display:flex;flex-direction:column;gap:6px;scrollbar-width:none}.ctsc-m>*{flex-shrink:0}'+
'.ctsc-b{max-width:84%;padding:7px 10px;border-radius:10px;font-size:14px;line-height:1.4;background:#fff;color:#111;align-self:flex-start;box-shadow:0 1px 1px rgba(0,0,0,.06);white-space:pre-wrap;overflow-wrap:anywhere}'+
'.ctsc-b.me{background:#D9FDD3;align-self:flex-end}.ctsc-b.tip{background:#FFF6D6}.ctsc-b.ty{color:#666;font-style:italic}'+
'.ctsc-go{display:inline-block;margin-top:6px;min-height:32px;padding:0 12px;border:0;border-radius:16px;background:#F5A524;color:#111;font:700 13px Inter,system-ui;cursor:pointer;white-space:normal}'+
'.ctsc-f{display:flex;gap:6px;padding:8px;background:#F0F0F0}.ctsc-f[hidden],.ctsc-off[hidden]{display:none!important}'+
'.ctsc-f input{flex:1;min-width:0;height:40px;border:0;border-radius:20px;padding:0 14px;font:500 16px Inter,system-ui;background:#fff;color:#111}'+
'.ctsc-f button{width:40px;height:40px;flex:none;border:0;border-radius:50%;background:#111;color:#fff;font-size:16px;cursor:pointer}.ctsc-f button:disabled{opacity:.45}'+
'body:has(.view [data-ctsc]) .dlv-pop.mini{display:none!important}body:has(.view [data-ctsc]) #wr{top:auto!important;bottom:calc(var(--gnh,58px) + 72px)!important}'+ /* same as an open Messages thread: the floating pop-out button would sit on the send button */
'.ctsc-off{padding:10px 14px;background:#F0F0F0;color:#444;font-size:13px;line-height:1.4;text-align:center;border-top:1px solid #e5e5e5}';
document.head.appendChild(css);

var SCAN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10"/></svg>';

/* The chat body. index.html adds the bottom bar after it. */
window.ctSophiaChat=function(){
 return '<div class="ctsc" data-ctsc><div class="ctsc-h"><img src="/assets/sophia-face.jpg" alt=""><div><b>Sophia</b><small>Your writer at ClaimTract</small></div></div>'+
  '<button type="button" class="ctsc-pin" data-ctscclaims>'+SCAN+'<span><b>Your claims</b><small>Turn a claim into pages</small></span><i>&rsaquo;</i></button>'+
  '<div class="ctsc-m" role="log" aria-live="polite"></div>'+
  '<form class="ctsc-f" hidden><input placeholder="Message Sophia" maxlength="1000" enterkeyhint="send" aria-label="Message Sophia"><button type="submit" aria-label="Send">&#10148;</button></form>'+
  '<div class="ctsc-off">'+OFF+'</div></div>'};

function claims(){try{if(real()&&window.__ctClaimEngine&&window.__ctClaimEngine.open){window.__ctClaimEngine.open();return}}catch(e){}try{C().go('claims')}catch(e){}}
function bub(root,t,cls,btn){var m=root.querySelector('.ctsc-m');if(!m)return null;var d=document.createElement('div');d.className='ctsc-b'+(cls?' '+cls:'');d.textContent=t;
 if(btn){d.appendChild(document.createElement('br'));var b=document.createElement('button');b.type='button';b.className='ctsc-go';b.setAttribute('data-ctscclaims','');b.textContent=btn;d.appendChild(b)}
 m.appendChild(d);m.scrollTop=m.scrollHeight;return d}
function off(root){var f=root.querySelector('.ctsc-f'),o=root.querySelector('.ctsc-off');if(f)f.hidden=true;if(o){o.hidden=false;o.textContent=OFF}}
function on(root){var f=root.querySelector('.ctsc-f'),o=root.querySelector('.ctsc-off');if(o)o.hidden=true;if(f)f.hidden=false}
function intro(root){var n=first();bub(root,'Hi'+(n?' '+n:'')+', I\'m Sophia, your writer. Tell me about a claim and I\'ll turn it into pages homeowners find when they search.','');
 bub(root,'Your claims are one tap away, pinned at the top of this chat.','','Turn a claim into pages ›')}

function init(root){if(root.__ctsc)return;root.__ctsc=1;
 root.addEventListener('click',function(e){if(e.target.closest('[data-ctscclaims]')){e.preventDefault();claims()}});
 var form=root.querySelector('.ctsc-f'),inp=form.querySelector('input'),btn=form.querySelector('button'),busy=false;
 form.addEventListener('submit',function(e){e.preventDefault();var v=inp.value.trim();if(!v||busy)return;busy=true;btn.disabled=true;inp.value='';
  var me=bub(root,v,'me'),ty=bub(root,'Sophia is writing…','ty'),done=false;
  var fail=function(msg,keep){if(done)return;done=true;busy=false;btn.disabled=false;if(ty)ty.remove();if(!keep&&me){me.remove();inp.value=v}bub(root,msg,'tip')};
  var t=setTimeout(function(){fail('Sophia is taking longer than usual. Your message is back in the box; send it again in a moment.')},60000);
  C().api('POST','/api/app/sofia/chat',{message:v.slice(0,1000)}).then(function(j){clearTimeout(t);if(done)return;
   if(j&&j.ok&&j.reply){done=true;busy=false;btn.disabled=false;if(ty)ty.remove();bub(root,String(j.reply),'');inp.focus();return}
   if(j&&j.__s===503){fail('This message was not sent. '+OFF);off(root);return}
   fail(j&&j.__s===429?'Sophia has had a lot of messages today. Your message is back in the box; send it again later.':'Sophia could not answer just now. Your message is back in the box; send it again in a moment.')
  }).catch(function(){clearTimeout(t);fail('No connection. Your message is back in the box; send it again in a moment.')})});
 if(!real()){intro(root);off(root);return}
 /* real adjuster: show the thread, open the box only when Sophia's service answers */
 var o=root.querySelector('.ctsc-off');if(o){o.hidden=false;o.textContent='Connecting to Sophia…'}
 C().api('GET','/api/app/sofia/history').then(function(j){
  var L=(j&&j.ok&&j.messages)||[];if(!L.length)intro(root);
  L.forEach(function(x){if(x&&x.text)bub(root,String(x.text),x.role==='user'?'me':'')});
  if(j&&j.ok)on(root);else off(root)}).catch(function(){intro(root);off(root)})}

function scan(){var a=document.querySelectorAll('[data-ctsc]');for(var i=0;i<a.length;i++)init(a[i])}
new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});scan();
/* if the Sophia tab was drawn before this file loaded, draw it again as the chat */
try{var c=C();if(c&&c.cur&&c.cur()==='sophia'&&st().plan!=='free'&&!document.querySelector('[data-ctsc]'))c.tab('sophia')}catch(e){}
})();
