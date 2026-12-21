/* One call switcher for the homeowner phone and the contractor phone (Dec 21).
   CTCallSw.open(button, [{id,label}], onPick, kind): a small bare list under the icon. Tap a row to pick, tap anywhere else or press Escape to close. */
(function(){
 var ICON={call:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',video:'<path d="M23 7l-7 5 7 5z"/><rect x="1" y="5" width="15" height="14" rx="2"/>'};
 var css=document.createElement('style');css.textContent='.ctsw{position:fixed;z-index:60;min-width:220px;max-width:calc(100vw - 16px);background:#14181C;border:1px solid rgba(255,255,255,.22);border-radius:12px;padding:4px;box-shadow:0 8px 28px rgba(0,0,0,.6)}.ctsw button{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;height:auto;padding:0 12px;background:none;border:0;border-radius:8px;color:#F2F5F7;font:600 15px/1.2 Inter,-apple-system,"Segoe UI",Arial,sans-serif;text-align:left;cursor:pointer}.ctsw button svg{flex:none;color:#7FF0DC}.ctsw button:focus-visible{outline:2px solid #F5A524;outline-offset:-2px}.ctsw button+button{border-top:1px solid rgba(255,255,255,.1)}';
 document.head.appendChild(css);
 var cur=null;
 function close(){if(cur){cur.remove();cur=null;document.removeEventListener('pointerdown',away,true);document.removeEventListener('keydown',key,true)}}
 function away(e){if(cur&&!cur.contains(e.target))close()}
 function key(e){if(e.key==='Escape')close()}
 function open(btn,opts,pick,kind){
  close();var m=document.createElement('div');m.className='ctsw';m.setAttribute('role','menu');
  opts.forEach(function(o){var b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');
   b.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICON[kind==='video'?'video':'call'])+'</svg><span></span>';
   b.lastChild.textContent=o.label;b.onclick=function(){close();pick(o)};m.appendChild(b)});
  document.body.appendChild(m);var r=btn.getBoundingClientRect(),w=m.offsetWidth;
  m.style.top=(r.bottom+2)+'px';m.style.left=Math.max(8,Math.min(r.left,window.innerWidth-w-8))+'px';
  cur=m;document.addEventListener('pointerdown',away,true);document.addEventListener('keydown',key,true);
  var f=m.querySelector('button');if(f)f.focus();
 }
 window.CTCallSw={open:open,close:close};
})();
