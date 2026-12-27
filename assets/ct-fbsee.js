/* Dec 24 (Ezekiel): "See what they see" for Facebook. The post as the adjuster's neighbors see it, so he gets excited and starts dropping voice notes. */
(function(){
var FACE='/assets/ezekiel-sample-head.jpg';
function open(){
 var host=document.getElementById('app');if(!host||!host.offsetWidth)host=document.body;
 var old=document.getElementById('ctfbs');if(old)old.remove();
 var o=document.createElement('div');o.id='ctfbs';
 o.innerHTML='<style>#ctfbs{position:'+(host===document.body?'fixed':'absolute')+';inset:0;z-index:2147482000;background:#F0F2F5;display:flex;flex-direction:column;font-family:Inter,system-ui,sans-serif;color:#050505}'+
 '#ctfbs .h{flex:none;display:flex;align-items:center;gap:8px;height:56px;padding:0 6px 0 16px;background:#fff;border-bottom:1px solid #DADDE1}#ctfbs .h b{flex:1;font:800 22px Inter,system-ui;color:#1877F2}'+
 '#ctfbs .x{width:48px;height:48px;border:0;background:none;font:400 32px Inter;color:#050505;cursor:pointer}'+
 '#ctfbs .sc{flex:1;overflow:auto;padding:10px 0 20px}#ctfbs .nt{margin:0 14px 10px;font:600 14px/1.35 Inter;color:#65676B}'+
 '#ctfbs .p{background:#fff;border-top:1px solid #DADDE1;border-bottom:1px solid #DADDE1}#ctfbs .w{display:flex;gap:10px;align-items:center;padding:12px 14px 6px}'+
 '#ctfbs .w img{width:44px;height:44px;border-radius:50%;object-fit:cover}#ctfbs .w b{display:block;font:700 15px Inter}#ctfbs .w small{font:500 13px Inter;color:#65676B}'+
 '#ctfbs .t{padding:4px 14px 12px;font:400 16px/1.4 Inter}'+
 '#ctfbs .lk{margin:0;background:#F0F2F5;border-top:1px solid #DADDE1}#ctfbs .lk i{position:relative;display:block;height:150px;background:linear-gradient(135deg,#0E1116,#2D6CA8)}#ctfbs .lk i::after{content:"";position:absolute;left:50%;top:50%;margin:-26px 0 0 -18px;border-style:solid;border-width:26px 0 26px 44px;border-color:transparent transparent transparent #fff;opacity:.9}#ctfbs .lk div{padding:10px 14px}#ctfbs .lk small{display:block;font:600 13px Inter;color:#65676B;text-transform:uppercase}#ctfbs .lk b{display:block;font:700 16px/1.3 Inter;margin-top:2px}'+
 '#ctfbs .c{display:flex;justify-content:space-between;padding:10px 14px;font:500 14px Inter;color:#65676B;border-bottom:1px solid #DADDE1}'+
 '#ctfbs .bar{display:flex}#ctfbs .bar button{flex:1;height:48px;border:0;background:none;font:700 15px Inter;color:#65676B;cursor:pointer}#ctfbs .bar button.on{color:#1877F2}'+
 '#ctfbs .cm{display:flex;gap:8px;padding:12px 14px}#ctfbs .cm span{width:36px;height:36px;border-radius:50%;background:#C9CED6;flex:none}#ctfbs .cm div{background:#F0F2F5;border-radius:16px;padding:8px 12px;font:400 15px/1.35 Inter}#ctfbs .cm b{display:block;font:700 14px Inter}</style>'+
 '<div class="h"><b>facebook</b><button class="x" type="button" aria-label="Close">&times;</button></div>'+
 '<div class="sc"><p class="nt">This is what your neighbors see in their feed. One tap on the video and they land on your Attention Homeowner video, then straight into your CRM.</p>'+
 '<div class="p"><div class="w"><img src="'+FACE+'" alt=""><div><b>Sample Adjuster</b><small>Just now &middot; &#127760;</small></div></div>'+
 '<div class="t">Neighbors, if your roof leaked after the last storm and your insurance company said no, don&rsquo;t give up yet. Here&rsquo;s what to check before you sign anything.</div>'+
 '<div class="lk"><i></i><div><small>claimtract.app &middot; video</small><b>Homeowner, watch this before you sign anything</b></div></div>'+
 '<div class="c"><span>&#128077; 12</span><span>3 comments</span></div>'+
 '<div class="bar"><button type="button" data-l>&#128077; Like</button><button type="button" data-l>&#128172; Comment</button><button type="button" data-l>&#8599; Share</button></div></div>'+
 '<div class="p" style="border-top:0"><div class="cm"><span></span><div><b>A neighbor</b>Needed this. Who do I talk to?</div></div></div></div>';
 host.appendChild(o);
 o.addEventListener('click',function(e){if(e.target.closest('.x')){o.remove();return}var l=e.target.closest('[data-l]');if(l)l.classList.toggle('on')});
}
window.ctFbSee=open;
})();
