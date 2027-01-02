(function(){
var host=document.getElementById('typer');if(!host)return;
var Q='water coming through my ceiling',T=host.querySelector('.tp-q'),scr=host.querySelector('.tp-scr');
var rows=['qwertyuiop','asdfghjkl','zxcvbnm'],kb=host.querySelector('.tp-kb'),keys={};
rows.forEach(function(r,i){var d=document.createElement('div');d.className='tp-row';if(i===2)d.appendChild(k('\u21e7','fn'));r.split('').forEach(function(c){var e=k(c.toUpperCase());keys[c]=e;d.appendChild(e)});if(i===2)d.appendChild(k('\u232b','fn'));kb.appendChild(d)});
var last=document.createElement('div');last.className='tp-row';keys[' ']=k('space','sp');var go=k('go','go');last.appendChild(k('123','fn'));last.appendChild(keys[' ']);last.appendChild(go);kb.appendChild(last);
function k(t,c){var e=document.createElement('span');e.className='tp-k'+(c?' '+c:'');e.textContent=t;return e}
function hit(e){e.classList.add('hit');setTimeout(function(){e.classList.remove('hit')},110)}
var timers=[],running=false;
function at(ms,f){timers.push(setTimeout(f,ms))}
function stop(){timers.forEach(clearTimeout);timers=[];running=false}
function play(){stop();running=true;scr.className='tp-scr';T.textContent='';
 var t=700;Q.split('').forEach(function(c,i){t+=(c===' '?190:95)+((i*37)%50);at(t,function(){T.textContent=Q.slice(0,i+1);hit(keys[c])})});
 at(t+450,function(){hit(go)});at(t+750,function(){scr.classList.add('res')});
 for(var n=1;n<=4;n++)(function(n){at(t+750+n*600,function(){scr.classList.add('r'+n)})})(n);
 at(t+4000,function(){scr.classList.add('r5')});at(t+7800,play)}
new IntersectionObserver(function(e){if(e[0].isIntersecting){if(!running)play()}else stop()},{threshold:.35}).observe(host);
})();
