/* the home page avatar, same videos and same behaviour */
(function(){
"use strict";
var A="";
/* ---------- Ezekiel ---------- */
var ez=document.getElementById("ez"),v=document.getElementById("ezV"),cv=ez.querySelector("canvas");
var UA=navigator.userAgent,saf=/^((?!chrome|android|crios|fxios|edg).)*safari/i.test(UA)||/iP(hone|ad|od)/.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1);
var SRC=saf?{loop:A+"/assets/ezekiel-loop-packed.mp4",intro:A+"/assets/ezekiel-vsl1-packed.mp4"}:{loop:A+"/assets/ezekiel-loop.webm",intro:A+"/assets/ezekiel-vsl1.webm"};
v.crossOrigin="anonymous";v.src=SRC.loop;var pp=v.play();pp&&pp.catch&&pp.catch(function(){});
if(saf){var cx=cv.getContext("2d"),oc=document.createElement("canvas"),ox=oc.getContext("2d",{willReadFrequently:true}),bad=0;
 ez.classList.add("pk");
 (function draw(){requestAnimationFrame(draw);if(v.readyState<2||!v.videoWidth)return;var W2=v.videoWidth,H2=v.videoHeight>>1,k=Math.min(1,260/W2),w=Math.round(W2*k),h=Math.round(H2*k);if(cv.width!==w){cv.width=w;cv.height=h;oc.width=w;oc.height=h*2}
  try{ox.drawImage(v,0,0,w,h*2);var a=ox.getImageData(0,0,w,h),b=ox.getImageData(0,h,w,h),p=a.data,q=b.data;for(var i=0;i<p.length;i+=4)p[i+3]=q[i];cx.putImageData(a,0,0)}catch(e){if(++bad>3){ez.classList.remove("pk");ez.classList.add("still")}}})()}
v.addEventListener("error",function(){ez.classList.add("still")});
var talking=false;window.ctEz={done:false,talking:function(){return talking},pause:function(){if(talking&&!v.paused)v.pause()}};
function toggle(){if(talking&&v.paused&&!v.ended){var pr=v.play();pr&&pr.catch&&pr.catch(function(){});return}if(!talking){talking=true;ez.classList.add("talk");v.src=SRC.intro;v.loop=false;v.muted=false;var p=v.play();p&&p.catch&&p.catch(function(){v.muted=true;v.play()})}else{talking=false;ez.classList.remove("talk");v.muted=true;v.loop=true;v.src=SRC.loop;v.play()}}
v.addEventListener("ended",function(){if(talking){window.ctEz.done=true;toggle()}});
ez.addEventListener("click",toggle);ez.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();toggle()}});
/* he stays with the opening screen and steps aside for the tiles; keeps playing if he is talking */
var h=document.querySelector(".panel .txt");
if(h&&"IntersectionObserver" in window)new IntersectionObserver(function(e){ez.classList.toggle("away",!e[0].isIntersecting&&!talking)},{threshold:.25}).observe(h);
})();
