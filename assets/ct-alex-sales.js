/* Alex — the sales-page chat. Separate from ct-alex.js, which despite its name is Esther
   (the in-app back-office explainer). Alex only talks to prospective adjusters, on the
   public marketing site, and only before they've signed up. */
(function(){
"use strict";
var API="https://claimtract.com/api/v1/public/alex/message";
var CALL_TEL="+19123359729";

/* ---------- session + known lead ---------- */
function sid(){
 var k="ct_alex_sid",v;
 try{v=sessionStorage.getItem(k)}catch(e){}
 if(!v){v="a"+Date.now().toString(36)+Math.random().toString(36).slice(2,10);try{sessionStorage.setItem(k,v)}catch(e){}}
 return v;
}
function known(){
 var Q=new URLSearchParams(location.search);
 function g(k){return (Q.get(k)||"").trim()}
 var lead={};try{if(Q.get("c")||Q.get("fn")||Q.get("ln"))lead=JSON.parse(localStorage.getItem("ct_lead")||"{}")||{}}catch(e){}
 var o={
  firstName:g("fn")||lead.fn||"",
  lastName:g("ln")||lead.ln||"",
  city:g("city")||lead.city||"",
  state:g("st")||lead.st||"",
  license:g("lic")||lead.lic||""
 };
 var out={};for(var k in o)if(o[k])out[k]=o[k];
 return Object.keys(out).length?out:null;
}

/* ---------- where on the page the visitor is, and what question (if any) they have open ---------- */
function currentPage(){
 var best=null,bd=1e9;
 document.querySelectorAll("section[id]").forEach(function(s){
  var d=Math.abs(s.getBoundingClientRect().top-80);
  if(d<bd){bd=d;best=s.id}
 });
 return best||"page";
}
function openDrawerQuestion(){
 var op=document.querySelector(".drw .fq.op > button");
 return op?op.textContent.trim():null;
}

/* ---------- styles ---------- */
var AV="/assets/alex-headshot.jpg";
var css="\
#alx-tab{position:fixed;right:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));z-index:71;width:56px;height:56px;border-radius:50%;padding:0;border:2px solid rgba(255,255,255,.22);background:#F5A524 url("+AV+") center/cover no-repeat;box-shadow:0 6px 18px rgba(0,0,0,.4);cursor:pointer;-webkit-tap-highlight-color:transparent;opacity:0;pointer-events:none;transform:scale(.7);transition:opacity .25s,transform .25s}\
#alx-tab.sh{opacity:1;pointer-events:auto;transform:scale(1)}\
#alx-tab .dot{position:absolute;right:-1px;bottom:-1px;width:14px;height:14px;border-radius:50%;background:#2ECC71;border:2px solid #0E1726}\
html.rail-on #alx-tab,html.ct-story-on #alx-tab,html.look-on #alx-tab,html.sheet-on #alx-tab,html.tour-on #alx-tab,html.alx-open #alx-tab{opacity:0!important;pointer-events:none!important}\
@media (max-width:899px){#alx-tab{bottom:calc(68px + env(safe-area-inset-bottom,0px))}}\
#alx-wrap{position:fixed;inset:0;z-index:90;display:none;pointer-events:none}\
#alx-wrap.op{display:block;pointer-events:auto}\
#alx-bd{position:absolute;inset:0;background:rgba(10,14,22,.55);opacity:0;transition:opacity .2s}\
#alx-wrap.op #alx-bd{opacity:1}\
#alx-pnl{position:absolute;right:14px;bottom:14px;width:360px;max-width:calc(100vw - 28px);height:520px;max-height:calc(100vh - 28px - env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;background:#0E1726;border:1px solid rgba(255,255,255,.12);border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.5);transform:translateY(16px);opacity:0;transition:transform .22s,opacity .22s;overflow:hidden}\
#alx-wrap.op #alx-pnl{transform:translateY(0);opacity:1}\
@media (max-width:640px){#alx-pnl{left:0;right:0;bottom:0;width:auto;max-width:none;height:min(78vh,620px);border-radius:18px 18px 0 0}}\
#alx-hd{display:flex;align-items:center;gap:10px;padding:12px 12px 12px 14px;background:#16233A;border-bottom:1px solid rgba(255,255,255,.1)}\
#alx-hd .av{width:32px;height:32px;border-radius:50%;background:#F5A524 url("+AV+") center/cover no-repeat;flex:none;border:1px solid rgba(255,255,255,.25)}\
#alx-hd .tt{flex:1 1 auto;min-width:0}\
#alx-hd .tt b{display:block;color:#fff;font:800 14px/1.2 Inter,sans-serif}\
#alx-hd .tt span{display:block;color:#93A1B5;font-size:12px}\
#alx-x{width:30px;height:30px;border-radius:50%;border:0;background:transparent;color:#93A1B5;cursor:pointer;flex:none;display:flex;align-items:center;justify-content:center}\
#alx-x:hover{color:#fff}\
#alx-log{flex:1 1 auto;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:7px;-webkit-overflow-scrolling:touch}\
.alx-row{display:flex;align-items:flex-end;gap:7px;max-width:88%}\
.alx-row.u{align-self:flex-end;flex-direction:row-reverse;max-width:84%}\
.alx-row.a{align-self:flex-start}\
.alx-row .ava{flex:none;width:22px;height:22px;border-radius:50%;background:#F5A524 url("+AV+") center/cover no-repeat;visibility:hidden}\
.alx-row .ava.show{visibility:visible}\
.alx-m{padding:8px 12px;border-radius:14px;font-size:14.5px;line-height:1.35;white-space:pre-wrap;word-wrap:break-word}\
.alx-m.a{background:#16233A;color:#fff;border-bottom-left-radius:4px}\
.alx-m.u{background:#F5A524;color:#111;border-bottom-right-radius:4px}\
.alx-dots{display:flex;gap:4px;padding:10px 12px;background:#16233A;border-radius:14px;border-bottom-left-radius:4px}\
.alx-dots i{width:6px;height:6px;border-radius:50%;background:#93A1B5;animation:alxb 1.1s infinite ease-in-out}\
.alx-dots i:nth-child(2){animation-delay:.15s}.alx-dots i:nth-child(3){animation-delay:.3s}\
@keyframes alxb{0%,60%,100%{opacity:.35;transform:translateY(0)}30%{opacity:1;transform:translateY(-2px)}}\
#alx-call{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;margin:2px 0 0 29px;padding:8px 14px;border-radius:999px;background:#F5A524;color:#111;font:800 13.5px/1 Inter,sans-serif;text-decoration:none}\
#alx-ft{display:flex;align-items:flex-end;gap:8px;padding:10px;border-top:1px solid rgba(255,255,255,.1);background:#0E1726}\
#alx-in{flex:1 1 auto;resize:none;max-height:90px;min-height:38px;padding:9px 12px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:#16233A;color:#fff;font:400 14.5px/1.3 Inter,sans-serif;outline:none}\
#alx-in::placeholder{color:#6B7688}\
#alx-sd{width:38px;height:38px;border-radius:50%;border:0;background:#F5A524;color:#111;flex:none;cursor:pointer;display:flex;align-items:center;justify-content:center}\
#alx-sd:disabled{opacity:.5;cursor:default}\
";
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

/* ---------- markup ---------- */
var tab=document.createElement("button");
tab.type="button";tab.id="alx-tab";tab.setAttribute("aria-haspopup","dialog");tab.setAttribute("aria-label","Chat with Alex");
tab.innerHTML='<span class="dot" aria-hidden="true"></span>';
document.body.appendChild(tab);
/* keep her off-screen in the hero (Ezekiel's there) — show once the visitor has scrolled past it */
var hero=document.getElementById("hero");
if(hero&&"IntersectionObserver" in window){
 new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)tab.classList.add("sh")})},{threshold:0}).observe(hero);
}else tab.classList.add("sh");

var wrap=document.createElement("div");wrap.id="alx-wrap";
wrap.innerHTML='<div id="alx-bd"></div><div id="alx-pnl" role="dialog" aria-modal="true" aria-label="Chat with Alex">'
+'<div id="alx-hd"><div class="av"></div><div class="tt"><b>Alex</b><span>ClaimTract — ask anything</span></div><button type="button" id="alx-x" aria-label="Close">'
+'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'
+'<div id="alx-log" aria-live="polite"></div>'
+'<div id="alx-ft"><textarea id="alx-in" rows="1" placeholder="Ask about pricing, how it works, anything…"></textarea><button type="button" id="alx-sd" aria-label="Send">'
+'<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M3 11l18-8-8 18-2.5-7.5L3 11z"/></svg></button></div>'
+'</div>';
document.body.appendChild(wrap);

var log=wrap.querySelector("#alx-log"),input=wrap.querySelector("#alx-in"),send=wrap.querySelector("#alx-sd"),bd=wrap.querySelector("#alx-bd"),x=wrap.querySelector("#alx-x");

var lastRole=null;
function bubble(role,text){
 var row=document.createElement("div");row.className="alx-row "+(role==="user"?"u":"a");
 var ava=document.createElement("div");ava.className="ava"+(role==="user"||lastRole===role?"":" show");
 var d=document.createElement("div");d.className="alx-m "+(role==="user"?"u":"a");d.textContent=text;
 row.appendChild(ava);row.appendChild(d);
 log.appendChild(row);log.scrollTop=log.scrollHeight;lastRole=role;return d;
}
function callBubble(){
 var row=document.createElement("div");row.className="alx-row a";
 var ava=document.createElement("div");ava.className="ava";
 var a=document.createElement("a");a.id="alx-call";a.href="tel:"+CALL_TEL;
 a.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 10.8c1.4 2.8 3.8 5.2 6.6 6.6l2.2-2.2c.3-.3.7-.4 1.1-.2 1.2.4 2.5.6 3.8.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.6.6 3.8.1.4 0 .8-.2 1.1L6.6 10.8z"/></svg>Call Ezekiel now';
 row.appendChild(ava);row.appendChild(a);log.appendChild(row);log.scrollTop=log.scrollHeight;lastRole="alex";
}
var dotsEl=null;
function dotsOn(){
 var row=document.createElement("div");row.className="alx-row a";
 var ava=document.createElement("div");ava.className="ava"+(lastRole==="alex"?"":" show");
 dotsEl=document.createElement("div");dotsEl.className="alx-dots";dotsEl.innerHTML="<i></i><i></i><i></i>";
 row.appendChild(ava);row.appendChild(dotsEl);log.appendChild(row);log.scrollTop=log.scrollHeight;dotsEl._row=row;
}
function dotsOff(){if(dotsEl){dotsEl._row.remove();dotsEl=null}}

var greeted=false,lastSeed=null,lastSeedAt=0;
function open(seed){
 var already=wrap.classList.contains("op");
 if(seed&&already&&seed===lastSeed&&Date.now()-lastSeedAt<1500){setTimeout(function(){input.focus()},50);return}
 wrap.classList.add("op");document.documentElement.classList.add("alx-open");
 if(seed){bubble("alex",seed);lastSeed=seed;lastSeedAt=Date.now()}
 else if(!greeted)bubble("alex","Hey — I'm Alex. Ask me anything about ClaimTract, or if you're ready, I can point you straight at the $1 trial.");
 greeted=true;
 setTimeout(function(){input.focus()},50);
}
function close(){wrap.classList.remove("op");document.documentElement.classList.remove("alx-open")}
window.ctAlexOpen=open;
/* After the sample Esther chat: open the real Alex and tell her what just happened so she does not re-ask. */
window.ctAlexHandoff=function(tr){
 greeted=true;open();
 if(busy)return;
 var lines=(tr||[]).map(function(t){return(t[0]==="h"?"Visitor: ":"Esther: ")+t[1]}).join("\n");
 var msg="[Hand-off, not typed by the visitor] The visitor is an adjuster who just played the ClaimTract demo: they acted as a homeowner chatting with Esther, the adjuster's chief of staff inside the product. You are Alex, the front desk, and you take over the conversation with this adjuster now. Esther is what they get inside the product; you are the person who talks with them here. Do not re-ask anything they already answered. Greet them in one or two short sentences, say you saw the demo, and ask what they want to know. What was said in the demo:\n"+lines;
 ask(msg,{handoff:"sample-chat-end"});
};
/* Dec 22: Esther in the sample back office hands a price or plan question to Alex. The question is carried over as if typed, so nobody re-asks. */
window.ctAlexAsk=function(q){q=String(q||"").trim().slice(0,500);greeted=true;open();if(!q||busy)return;bubble("user",q);ask(q,null)};
tab.addEventListener("click",function(){open()});
bd.addEventListener("click",close);
x.addEventListener("click",close);
addEventListener("keydown",function(e){if(e.key==="Escape"&&wrap.classList.contains("op"))close()});

input.addEventListener("input",function(){input.style.height="auto";input.style.height=Math.min(90,input.scrollHeight)+"px"});
input.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();go()}});
send.addEventListener("click",go);

var busy=false;
function go(){
 var msg=input.value.trim();if(!msg||busy)return;
 bubble("user",msg);input.value="";input.style.height="auto";
 ask(msg,null);
}
/* Real Alex, same endpoint. hidden = text sent to her that the visitor did not type (the demo hand-off). */
function ask(msg,extra){
 busy=true;send.disabled=true;dotsOn();
 var body={session:sid(),message:msg,page:currentPage()};
 if(extra)for(var xk in extra)body[xk]=extra[xk];
 var dq=openDrawerQuestion();if(dq)body.drawer=dq;
 var k=known();if(k)body.known=k;
 fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)})
  .then(function(r){return r.json().catch(function(){return{}})})
  .then(function(d){
   dotsOff();busy=false;send.disabled=false;
   bubble("alex",(d&&d.reply)||"Sorry — something glitched on my end. Try that again in a moment, or email ezekiel@claimtract.app.");
   if(d&&d.escalate)callBubble();
  })
  .catch(function(){
   dotsOff();busy=false;send.disabled=false;
   bubble("alex","I'm having trouble connecting right now. Email ezekiel@claimtract.app and he'll get right back to you.");
  });
}
})();
