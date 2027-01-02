(function(){if(!/[?&]edit=1/.test(location.search))return;
var K="ctTilesEdits",S={};try{S=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
var els=[].slice.call(document.querySelectorAll("main h1,main h2,main h3,main p,main summary,main .eye,main .six b,main .six span,main .price b,main .price span"));
var bar=document.createElement("div");bar.className="edbar";
bar.innerHTML='<b>Type on any words. Tap any picture to change it.</b><button type="button">Undo all</button>';
var say=bar.firstChild;
function save(){try{localStorage.setItem(K,JSON.stringify(S));say.textContent="Saved. Keep going."}catch(e){say.textContent="Not saved. Tell Claude."}}
[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true});
els.forEach(function(el){var was=el.innerText.trim();if(S[was])el.innerText=S[was];
 el.setAttribute("contenteditable","true");el.classList.add("ed");
 el.addEventListener("input",function(){var now=el.innerText.trim();if(now===was)delete S[was];else S[was]=now;save()})});
document.addEventListener("click",function(e){if(e.target.closest("main a,main summary"))e.preventDefault()},true);
document.addEventListener("keyup",function(e){if(e.key===" "&&e.target.closest("summary"))e.preventDefault()},true);
bar.lastChild.addEventListener("click",function(){if(confirm("Put every word and picture back the way it was?")){localStorage.removeItem(K);localStorage.removeItem("ctTilesPics");location.reload()}});
/* tap any picture or sample phone to swap in one from his computer */
var PK="ctTilesPics",P={};try{P=JSON.parse(localStorage.getItem(PK))||{}}catch(e){}
[].forEach.call(document.querySelectorAll("main .sec > .vis"),function(v){
 var m=v.querySelector("img,iframe,#typer"),key=m.getAttribute("src")&&m.tagName==="IMG"?m.getAttribute("src"):(m.id||m.getAttribute("data-src"));
 var pick=document.createElement("input");pick.type="file";pick.accept="image/*";pick.hidden=true;
 var tap=document.createElement("button");tap.type="button";tap.className="edpic";tap.innerHTML="<span>Tap to change picture</span>";
 var back=document.createElement("button");back.type="button";back.className="edback";back.textContent="Put it back";back.hidden=true;
 var shown=null;
 function show(url){if(!shown){shown=document.createElement("img");shown.className="edshown";shown.alt="Your new picture";v.appendChild(shown)}shown.src=url;v.classList.add("swapped");back.hidden=false}
 v.classList.add("edslot");v.appendChild(tap);v.appendChild(back);v.appendChild(pick);
 tap.addEventListener("click",function(){pick.click()});
 back.addEventListener("click",function(){delete P[key];try{localStorage.setItem(PK,JSON.stringify(P))}catch(e){}shown.remove();shown=null;v.classList.remove("swapped");back.hidden=true});
 pick.addEventListener("change",function(){var f=pick.files[0];if(!f)return;var im=new Image(),u=URL.createObjectURL(f);
  im.onload=function(){var k=Math.min(1,1400/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
   var data=c.toDataURL("image/webp",.86);show(data);P[key]=data;try{localStorage.setItem(PK,JSON.stringify(P));say.textContent="Picture saved. Keep going."}catch(e){say.textContent="Picture shows but did not save. Tell Claude."}pick.value=""};
  im.onerror=function(){say.textContent="That file is not a picture I can open."};im.src=u});
 if(P[key])show(P[key]);
});
document.body.appendChild(bar);
})();
