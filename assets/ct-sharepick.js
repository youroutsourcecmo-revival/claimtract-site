/* Share picker (founder, Dec 21): pick the card, then send it. Text, Email, QR, and the phone's own share sheet.
   Used by the Share screen of the back office, sample and real. One helper, one place. */
(function(){
'use strict';
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function b64(t){return btoa(unescape(encodeURIComponent(t))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
var STATE={sel:'thanks',cards:[]};
function build(o){
 var fn=o.first||'your adjuster',base=o.base,q=base.indexOf('?')<0?'?':'&',web=o.web||base;
 var L=function(u,ch){return u+(u.indexOf('?')<0?'?':'&')+'s='+ch};
 return [
  {k:'thanks',n:'Thanks for meeting',s:'After the visit',best:1,
   t:'Hi, this is '+fn+'. Thanks for having me out today. I will be in touch as soon as I hear back.',
   u:base+q+'m=thanks&t='+b64('Thanks for having me out today. I will be in touch as soon as I hear back.')},
  {k:'before',n:'Before the visit',s:'What to expect',
   t:'Hi, this is '+fn+'. Just a reminder about our inspection. This short video shows what to expect and what to have ready.',
   u:base+q+'watch=video&m=before'},
  {k:'late',n:'Running late',s:'One tap, on the way',
   t:'Hi, this is '+fn+'. I am running a few minutes late, but I am on my way. Thanks for your patience.',
   u:base+q+'m=late&t='+b64('Running about 15 minutes behind. See you shortly.')},
  {k:'check',n:'Checking in',s:'A week later',
   t:'Hi, this is '+fn+', checking in on your claim. Anything new from your insurance company? You can also send me letters and questions right from my website.',
   u:L(web,'text')},
  {k:'ref',n:'Ask for a referral',s:'After the claim closes',
   t:'Hi, this is '+fn+'. I was glad to help with your claim. Please pass my website along to every homeowner you know.',
   u:L(web,'referral')},
  {k:'web',n:'My website',s:'Meet and check my license',
   t:'Hi, this is '+fn+'. It was good meeting you today. Here is my website so you can check my license and see how I work.',
   u:L(web,'share')}
 ];
}
function cur(){for(var i=0;i<STATE.cards.length;i++)if(STATE.cards[i].k===STATE.sel)return STATE.cards[i];return STATE.cards[0]}
function note(){var n=document.querySelector('#shpk .shpk-n');return n?n.value.trim():''}
function bodyOf(c){var t=note();return t?t+' '+c.u:c.u}
function links(c,o){
 var body=bodyOf(c);
 return {sms:'sms:?&body='+encodeURIComponent(body),mail:'mailto:?subject='+encodeURIComponent(o.subject||'My page')+'&body='+encodeURIComponent(body)};
}
function paint(){
 var box=document.getElementById('shpk');if(!box)return;
 var o=STATE.o,c=cur(),l=links(c,o);
 [].forEach.call(box.querySelectorAll('[data-shpick]'),function(b){var on=b.dataset.shpick===c.k;b.setAttribute('aria-pressed',on?'true':'false');b.style.borderColor=on?'#F5A524':'';b.style.background=on?'rgba(245,165,36,.14)':''});
 var ttl=box.querySelector('.shpk-t');if(ttl)ttl.textContent=o.title||'My page';
 var ds=box.querySelector('.shpk-d');if(ds)ds.textContent=c.n+' · '+c.s;
 var nn=box.querySelector('.shpk-n');if(nn)nn.setAttribute('placeholder','Add a note (optional). Leave empty and the card goes alone.');
 var lk=box.querySelector('.shpk-l');if(lk)lk.textContent=c.u.replace(/^https?:\/\//,'').replace(/\?.*$/,'');
 var a=box.querySelector('[data-shs="sms"]');if(a)a.setAttribute('href',l.sms);
 var m=box.querySelector('[data-shs="mail"]');if(m)m.setAttribute('href',l.mail);
}
window.ctSharePick=function(o){
 STATE.o=o;STATE.cards=build(o);var I=o.I||function(){return ''};
 var chips=STATE.cards.map(function(c){
  return '<button type="button" class="shpk-c" data-shpick="'+c.k+'" aria-pressed="false" style="flex:0 0 auto;min-width:112px;min-height:56px;text-align:left;border:1px solid var(--ln,#333);background:var(--cd,#1b1b1b);color:#fff;border-radius:12px;padding:8px 10px;cursor:pointer;font:700 13px Inter,sans-serif"><span style="display:block">'+esc(c.n)+'</span><small style="display:block;font:500 11.5px Inter,sans-serif;color:#aaa;margin-top:2px">'+esc(c.best?'Best fit now':c.s)+'</small></button>'}).join('');
 var c=cur(),l=links(c,o);
 var html='<div id="shpk"><p class="lb">Pick a card</p>'+
  '<div class="shpk-r" style="display:flex;gap:8px;overflow-x:auto;padding:2px 0 8px;scrollbar-width:none">'+chips+'</div>'+
  '<p class="lb">What they see</p>'+
  '<div class="shpk-card" style="border-radius:12px;overflow:hidden;border:1px solid var(--ln,#333);background:var(--cd,#1b1b1b)"><div style="position:relative;aspect-ratio:16/9;background:#000 url(/assets/card/ah-poster.jpg) center/cover"><span style="position:absolute;left:50%;top:50%;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;background:#F5A524"></span><svg viewBox="0 0 24 24" width="22" height="22" style="position:absolute;left:50%;top:50%;margin:-11px 0 0 -9px"><path d="M8 5v14l11-7z" fill="#000"/></svg></div>'+
  '<div style="padding:8px 10px"><b class="shpk-t" style="display:block;font:700 14px Inter,sans-serif;color:#fff">'+esc(o.title||'My page')+'</b><span class="shpk-d" style="display:block;font:500 13px Inter,sans-serif;opacity:.8"></span><span style="display:block;font:500 12px Inter,sans-serif;opacity:.6">claimtract.app</span></div></div>'+
  '<textarea class="shpk-n" rows="2" aria-label="Note under the card" style="width:100%;box-sizing:border-box;margin-top:6px;min-height:48px;border:1px solid var(--ln,#333);background:var(--cd,#1b1b1b);color:#fff;border-radius:12px;padding:10px;font:500 14px Inter,sans-serif;resize:none"></textarea>'+
  '<div class="lnk" style="margin-top:6px">'+(I('shield',14)||'')+'<em class="shpk-l">'+esc(c.u.replace(/^https?:\/\//,'').replace(/\?.*$/,''))+'</em></div>'+
  '<div class="b2" style="grid-template-columns:repeat(4,1fr)">'+
   '<a class="rxb" data-shs="sms" data-ch="text" href="'+esc(l.sms)+'">'+I('msg',17)+'Text</a>'+
   '<a class="rxb" data-shs="mail" data-ch="link" href="'+esc(l.mail)+'">'+I('mail',17)+'Email</a>'+
   '<button type="button" data-shnative="1">'+I('share',17)+'Share</button>'+
   '<button type="button" data-go="qr">'+I('qr',17)+'QR</button></div></div>';
 setTimeout(paint,0);
 return html;
};
document.addEventListener('input',function(e){if(e.target.classList&&e.target.classList.contains('shpk-n'))paint()},false);
document.addEventListener('click',function(e){
 var p=e.target.closest&&e.target.closest('[data-shpick]');
 if(p){STATE.sel=p.dataset.shpick;paint();return}
 var n=e.target.closest&&e.target.closest('[data-shnative]');
 if(n){var c=cur(),o=STATE.o||{};
  var nt=note(),data={title:o.title||'My page',url:c.u};if(nt)data.text=nt;
  if(navigator.share){navigator.share(data).catch(function(){})}
  else{var t=bodyOf(c);try{navigator.clipboard.writeText(t);n.lastChild.textContent='Copied';setTimeout(function(){n.lastChild.textContent='Share'},1500)}catch(_){prompt('Copy this:',t)}}
  try{if(o.track)o.track('page_shared',{channel:'link'})}catch(_){}
 }
},false);
})();
