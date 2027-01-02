(function(){if(!/[?&]edit=1/.test(location.search))return;
var K="ctTilesEdits",S={};try{S=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
var els=[].slice.call(document.querySelectorAll("main h1,main h2,main h3,main p,main summary,main .eye,main .six b,main .six span,main .price b,main .price span"));
var bar=document.createElement("div");bar.className="edbar";
bar.innerHTML='<b>Type on any words. It saves itself.</b><button type="button">Undo all</button>';
var say=bar.firstChild;
function save(){try{localStorage.setItem(K,JSON.stringify(S));say.textContent="Saved. Keep going."}catch(e){say.textContent="Not saved. Tell Claude."}}
[].forEach.call(document.querySelectorAll("details"),function(d){d.open=true});
els.forEach(function(el){var was=el.innerText.trim();if(S[was])el.innerText=S[was];
 el.setAttribute("contenteditable","true");el.classList.add("ed");
 el.addEventListener("input",function(){var now=el.innerText.trim();if(now===was)delete S[was];else S[was]=now;save()})});
document.addEventListener("click",function(e){if(e.target.closest("main a,main summary"))e.preventDefault()},true);
document.addEventListener("keyup",function(e){if(e.key===" "&&e.target.closest("summary"))e.preventDefault()},true);
bar.lastChild.addEventListener("click",function(){if(confirm("Put every word back the way it was?")){localStorage.removeItem(K);location.reload()}});
document.body.appendChild(bar);
})();
