/* Full-viewport "How it spreads" loop. ctLoopFull.open() covers the whole screen with the loop; the X or Escape closes it. */
(function(){
  var box=null;
  function close(){if(!box)return;try{box.remove()}catch(e){}box=null;document.removeEventListener('keydown',key);window.removeEventListener('message',msg)}
  function key(e){if(e.key==='Escape')close()}
  function msg(e){if(e.origin===location.origin&&e.data&&e.data.ct==='loop-close')close()}
  window.ctLoopFull={open:function(){
    if(box)return;
    box=document.createElement('div');box.id='ctlf';box.setAttribute('role','dialog');box.setAttribute('aria-label','How it spreads');
    box.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;background:#0F1216';
    var f=document.createElement('iframe');f.src='/backoffice/loop/';f.title='How it spreads';
    f.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;border:0;background:#0F1216';
    box.appendChild(f);document.body.appendChild(box);
    document.addEventListener('keydown',key);window.addEventListener('message',msg);
  },close:close};
})();
