/* One message block for every phone and the adjuster's own chat (Dec 21).
   Markup: <div class="mbx"><textarea></textarea><button class="mbb mbm">mic</button><button class="mbb mbs" hidden>send</button></div>
   Mic shows while the box is empty, send takes the same slot once there is text. The box grows upward to about four lines, then scrolls inside.
   data-nomic on .mbx: no microphone, send always shows. Colours come from --mbc (icons) and --mbl (outline). */
(function(){
 var css=document.createElement('style');css.textContent=
 '.mbx{position:relative;flex:1;min-width:0;display:flex;align-items:flex-end;border:1px solid var(--mbl,rgba(255,255,255,.32));border-radius:22px;background:var(--mbg,rgba(255,255,255,.1));color:inherit}'+
 '.mbx textarea{flex:1;min-width:0;height:40px;max-height:108px;box-sizing:border-box;border:0!important;background:none!important;box-shadow:none!important;color:inherit;font:inherit;font-size:16px;line-height:22px;padding:8px 2px 8px 14px;margin:0;resize:none;outline:0;overflow-y:auto;border-radius:0!important}'+
 '.mbx textarea:placeholder-shown{height:40px!important}'+
 '.mbx textarea::placeholder{color:var(--mbp,#B8C2CC);font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '.mbx .mbb,.mbc{flex:none;width:44px;height:40px;min-width:44px;padding:0!important;margin:0;display:flex;align-items:center;justify-content:center;background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;color:var(--mbc,#7FF0DC)!important;cursor:pointer}'+
 '.mbx .mbb.on{color:#FCA5A5!important}.mbx [hidden]{display:none!important}.mbx svg,.mbc svg{width:24px;height:24px}'+
 '.mbx:hover,.mbx:focus-within,.mbx:active{background:var(--mbg,rgba(255,255,255,.1));border-color:var(--mbl,rgba(255,255,255,.32));color:inherit}'+
 '.mbx textarea:hover,.mbx textarea:focus,.mbx textarea:active{background:none!important;color:inherit;-webkit-text-fill-color:currentColor;box-shadow:none!important;outline:0}'+
 '.mbx .mbb:focus-visible,.mbc:focus-visible{outline:2px solid #F5A524;outline-offset:-2px}';
 document.head.appendChild(css);
 function sync(b){var ta=b.querySelector('textarea'),m=b.querySelector('.mbm'),s=b.querySelector('.mbs');if(!ta)return;
  /* Dec 24: an empty box is always one line. The placeholder must never make it grow; and only touch the height when it truly changes, so the box never flickers. */var want=40;if(ta.value!==''){var cur=ta.style.height;ta.style.height='40px';want=Math.max(40,Math.min(ta.scrollHeight,108));ta.style.height=cur}if(ta.style.height!==want+'px')ta.style.height=want+'px';
  var has=ta.value.trim()!=='',rec=m&&m.classList.contains('on'),nomic=b.hasAttribute('data-nomic'),showSend=nomic||(has&&!rec);
  if(s)s.hidden=!showSend;if(m)m.hidden=nomic||showSend}
 function all(){var l=document.querySelectorAll('.mbx');for(var i=0;i<l.length;i++)sync(l[i]);height()}
 function height(){var el=document.querySelector('.bar,.lip'),h=el?el.offsetHeight:0;if(h&&document.documentElement.getAttribute('data-mbh')!==String(h)){document.documentElement.setAttribute('data-mbh',h);document.documentElement.style.setProperty('--mbh',h+'px')}}
 document.addEventListener('input',function(e){var b=e.target.closest&&e.target.closest('.mbx');if(b){sync(b);height()}},true);
 document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.mbx'))setTimeout(all,0)},true);
 document.addEventListener('keydown',function(e){var t=e.target;if(t&&t.closest&&t.closest('.mbx'))setTimeout(all,0)},true);
 setInterval(all,300);document.addEventListener('DOMContentLoaded',all);window.addEventListener('resize',all);
 window.CTMsgBar={sync:all};
})();
