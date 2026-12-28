/* Desktop guided tour (Ezekiel Dec 11): on a laptop the left card beside the phone is where the adjuster learns and interacts.
   Esther's face and her search stay at the top; under them, the same 94-stop tour as the sales page (/scratch/v/9/), with chapter chips,
   Ezekiel's voice, "N of 94", Back and Next. A gold ring sits on the part of the phone being explained.
   Same engine as v9, adapted: the app is on this page (not in a frame), so the tour taps the app's own buttons directly.
   The X only stops the guide (ring and dimming go, the phone goes home and is theirs); the box and the counter stay; Next, Back or a chapter resumes.
   Tapping inside the phone or using Esther's search also stops the guide, without undoing what they opened.
   Desktop and laptop only (the wide layout); phones keep the plain app. Steps live in /scratch/v/9/tour-steps.json, one list for both pages. */
(function(){"use strict";
if(window.top!==window||window.__ctDeskTour)return;window.__ctDeskTour=1;
var MQ=matchMedia("(min-width:760px)"),H=document.documentElement,RM=matchMedia("(prefers-reduced-motion:reduce)").matches,BEH=RM?"auto":"smooth";
function $(s,r){return (r||document).querySelector(s)}
function ready(f){if(document.readyState!=="loading")f();else document.addEventListener("DOMContentLoaded",f)}
ready(function(){
var BOX=$("#deskx-left .dke"),APP=$("#app");if(!BOX||!APP)return;
(function(){function ps(){if(!MQ.matches)return;H.style.setProperty("--ps",Math.min(1,Math.max(.5,(innerHeight-64-56)/868)).toFixed(3))}addEventListener("resize",ps);ps();setTimeout(ps,600)})();

/* ---------- the box ---------- */
var css=document.createElement("style");css.id="ct-desktour-css";css.textContent=[
"#deskx .lft{top:80px!important}",
"#deskx .dke.dkt{padding:0;overflow:hidden;display:flex;flex-direction:column;max-height:calc(100vh - 80px - var(--dkqh,0px) - 64px);transition:box-shadow .4s}",
".dkt .dkeh{position:relative;padding:12px 52px 0 14px;gap:10px}.dkt .dkeh img{width:42px;height:42px}.dkt .dkeh b{font-size:15.5px}.dkt .dkeh small{font-size:12px}",
".dkt .dkes{margin:10px 14px 0}.dkt .dkes input{padding:9px 13px;font-size:14px}",
".dkt .tx{position:absolute;top:8px;right:8px;width:36px;height:36px;padding:0;display:grid;place-items:center;border-radius:50%;background:rgba(255,255,255,.08);color:#C9D1DC;border:0;cursor:pointer}",
".dkt .tx::after{content:'';position:absolute;inset:-4px}.dkt .tx:hover{color:#fff;background:rgba(255,255,255,.16)}.dkt.off .tx{display:none}",
".dkt .tpb{height:3px;background:rgba(255,255,255,.08);margin:12px 0 0;flex:none}.dkt .tpb i{display:block;height:100%;width:0;background:#F5A524;transition:width .35s}",
".dkt .tch{display:flex;flex-wrap:wrap;gap:5px;padding:9px 14px 0;flex:none}",
".dkt .tch button{min-height:28px;padding:0 10px;border-radius:999px;background:rgba(255,255,255,.07);color:#C9D1DC;font:700 12px/1 Inter,system-ui,sans-serif;border:1px solid rgba(255,255,255,.1);white-space:nowrap;cursor:pointer}",
".dkt .tch button:hover{color:#fff;border-color:rgba(245,165,36,.5)}.dkt .tch button.on{background:rgba(245,165,36,.16);color:#F5C451;border-color:rgba(245,165,36,.55)}",
".dkt .tch button.gold{color:#F5C451;border-color:rgba(245,196,81,.5)}.dkt .tch button.gold.on{background:rgba(245,196,81,.22);box-shadow:0 0 10px rgba(245,196,81,.45)}",
".dkt .tbx{padding:11px 16px 2px;overflow:auto;min-height:0;flex:1 1 auto}",
".dkt .tbx p{margin:0 0 7px;color:#D6DCE5;font-size:15px;line-height:1.45}.dkt .tbx .tti{color:#F5C451;font-weight:800}.dkt .tbx .tq b{color:#fff;font-weight:800}",
".dkt .tnv{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px 10px;border-top:1px solid rgba(255,255,255,.1);flex:none}",
".dkt .tnv>button{display:inline-flex;align-items:center;gap:4px;min-height:40px;padding:0 14px;border-radius:999px;font:800 14px Inter,system-ui,sans-serif;border:0;cursor:pointer}",
".dkt .tbk{color:#F5C451;background:rgba(255,255,255,.08)}.dkt .tbk:hover{background:rgba(255,255,255,.14)}",
".dkt .tnx{background:#F5A524;color:#111;box-shadow:0 6px 16px rgba(245,165,36,.3)}.dkt .tnx:hover{background:#FFB840}",
".dkt .tmd{display:inline-flex;align-items:center;gap:6px}.dkt .tn{font:800 12.5px/1 Inter,sans-serif;letter-spacing:.05em;color:#9AA4B2;white-space:nowrap}",
".dkt .tsn{width:38px;height:38px;padding:0;display:grid;place-items:center;border-radius:50%;border:0;background:rgba(255,255,255,.08);color:#F5C451;cursor:pointer}",
".dkt .tsn .m{display:none}.dkt .tsn.off{color:#9AA4B2}.dkt .tsn.off .m{display:inline}.dkt .tsn.off .w{display:none}",
".dkt.gold{box-shadow:0 20px 50px rgba(0,0,0,.35),0 0 0 2px rgba(245,196,81,.75),0 0 26px 4px rgba(245,196,81,.45);animation:dktg 1.8s ease-in-out infinite}",
"@keyframes dktg{0%,100%{box-shadow:0 20px 50px rgba(0,0,0,.35),0 0 0 2px rgba(245,196,81,.6),0 0 16px 2px rgba(245,196,81,.3)}50%{box-shadow:0 20px 50px rgba(0,0,0,.35),0 0 0 2px rgba(245,196,81,.95),0 0 32px 8px rgba(245,196,81,.55)}}",
"@media (prefers-reduced-motion:reduce){.dkt.gold{animation:none}}",
/* the ring lives in a clip the shape of the phone, so the dimming stays on the phone and never on the box */
"#ctdtR{position:fixed;z-index:6;pointer-events:none;overflow:hidden;display:none}",
"#ctdtR i{position:absolute;display:none;border:3px solid #F5A524;border-radius:14px;box-shadow:0 0 0 9999px rgba(8,12,22,.55),0 0 18px rgba(245,165,36,.65);transition:left .4s,top .4s,width .4s,height .4s;font-style:normal}",
"#ctdtR i b{position:absolute;left:-14px;top:-14px;min-width:28px;height:28px;padding:0 5px;box-sizing:border-box;border-radius:14px;background:#F5A524;color:#111;font:900 13px/28px Inter,system-ui,sans-serif;text-align:center;box-shadow:0 0 0 3px #fff}",
"#ctdtR i.gold{border-color:#F5C451;animation:ctdtg 1.8s ease-in-out infinite}",
"@keyframes ctdtg{0%,100%{box-shadow:0 0 0 9999px rgba(8,12,22,.55),0 0 14px 2px rgba(245,196,81,.55)}50%{box-shadow:0 0 0 9999px rgba(8,12,22,.55),0 0 30px 9px rgba(245,196,81,.95)}}",
"@media (prefers-reduced-motion:reduce){#ctdtR i.gold{animation:none}}",
/* while the guide runs the phone faces them (no tilt), so the ring sits square on it */
"@media (min-width:1100px){html.ctdt-run #app.app{transform:translateY(-50%) scale(var(--ps,1))!important;box-shadow:0 0 0 10px #121316,0 0 0 12px #2a2c31,0 30px 90px rgba(0,0,0,.5)!important}}",
"html.ctdt-run #ctx-founder{display:none!important}",
/* the story captions move between the box and the phone; the phone code card sits small under the box */
"@media (min-width:1100px){#deskx #dkcap{left:calc(6vw + min(430px,calc(92vw - 390px - 6vw - 80px)) + 28px)!important;max-width:calc(100vw - 8vw - 390px * var(--ps,1) - 6vw - min(430px,calc(92vw - 390px - 6vw - 80px)) - 70px)!important;font-size:clamp(17px,1.35vw,24px)!important;bottom:72px!important}}",
"@media (min-width:760px){html.ctdt .dlv-qr{left:6vw!important;bottom:60px!important;top:auto!important;width:auto!important;max-width:min(430px,calc(92vw - 390px - 6vw - 80px));display:grid;grid-template-columns:84px auto;grid-template-rows:auto auto;align-content:center;column-gap:10px;padding:8px 28px 8px 8px!important;text-align:left!important;max-width:290px!important}html.ctdt .dlv-qr small{grid-column:2;align-self:start}html.ctdt .dlv-qr b{grid-column:2;align-self:end}",
"html.ctdt .dlv-qr img{width:84px!important;height:84px!important;margin:0!important;grid-row:1/3;grid-column:1}html.ctdt .dlv-qr b{margin:0 0 2px!important}}",
"@media (min-width:760px) and (max-width:1099px){html.ctdt .dlv-qr{left:24px!important}html.ctdt #deskx #dkcap{display:none!important}html.ctdt #deskx .lft{top:80px!important}}",
"@media (max-height:760px){.dkt .dkeh{padding-top:10px}.dkt .dkeh img{width:36px;height:36px}.dkt .tbx p{font-size:14px;line-height:1.4}.dkt .tch{padding-top:7px}.dkt .tch button{min-height:26px;font-size:11.5px;padding:0 9px}.dkt .tnv>button{min-height:38px}}"
,
/* Ezeke Dec 13: laptop layout flipped, phone on the left, Esther's walk-through on the right; Esther's face sits in the box where you type and beside what she says */
"@media (min-width:1100px){body #app.app,body #app.app:hover,body #app.app:focus-within,body #app.app.ctfocus{left:8vw!important;right:auto!important;transform:translateY(-50%) scale(var(--ps,1))!important;transform-origin:0 50%;transition:none!important;box-shadow:0 0 0 10px #121316,0 0 0 12px #2a2c31,0 30px 90px rgba(0,0,0,.5)!important}#deskx .lft{left:auto!important;right:6vw!important}#deskx #dkcap{left:calc(8vw + 390px * var(--ps,1) + 40px)!important;max-width:calc(100vw - 14vw - 390px * var(--ps,1) - min(430px,calc(92vw - 390px - 6vw - 80px)) - 80px)!important}html.ctdt .dlv-qr{left:auto!important;right:6vw!important}}",
"@media (min-width:760px) and (max-width:1099px){body #app.app{left:24px!important;right:auto!important}#deskx .lft{left:auto!important;right:24px!important}html.ctdt .dlv-qr{left:auto!important;right:24px!important}}",
".dkt .dkeh img{display:none}.dkt .dkeh{padding-left:16px}",
".dkt .dkes{position:relative}.dkt .dkes::before{content:'';position:absolute;left:7px;top:50%;width:28px;height:28px;margin-top:-14px;border-radius:50%;background:#1b1d22 url(/assets/esther-face.png) center/cover no-repeat;box-shadow:0 0 0 1.5px #F5A524;pointer-events:none;z-index:1}.dkt .dkes input{padding-left:44px!important}",
".dkt .tbx{position:relative;padding-left:66px!important}.dkt .tbx::before{content:'';position:absolute;left:16px;top:12px;width:38px;height:38px;border-radius:50%;background:#1b1d22 url(/assets/esther-face.png) center/cover no-repeat;box-shadow:0 0 0 2px #F5A524}",
/* Ezeke Dec 13: the greeting lives in the type box, so the panel starts at the box; the close X sits at the end of that row. Back office: no chapter tags, he is already inside the app */
".dkt .dkeh{position:static;padding:0!important;height:0;overflow:visible}.dkt .dkeh>div{display:none}.dkt .tx{top:14px!important;right:12px!important;width:34px;height:34px}.dkt .dkes{margin-top:14px!important;margin-right:56px!important}.dkt .dkes input::placeholder{color:#C9D1DC}.dkt{position:relative}",
".dkt .tch{display:none!important}",
/* Ezeke Dec 13: Esther's type bar is the only thing across the top, big, above the phone and the walk-through */
"#deskx>.dkrow{position:absolute;z-index:6;top:58px;left:3vw;right:3vw;display:flex;align-items:center;gap:10px}",
"#deskx .dkrow>.dkes.dkbar{position:relative;flex:1;min-width:0;margin:0!important}",
"#deskx .dkrow>button,#deskx .dkrow .tsn{flex:none;width:48px;height:48px;padding:0;display:grid;place-items:center;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(12,13,16,.8);backdrop-filter:blur(10px);color:#F5C451;cursor:pointer;box-shadow:0 14px 40px rgba(0,0,0,.35);font-size:0;gap:0}",
"#deskx .dkrow>button svg,#deskx .dkrow .tsn svg{width:28px;height:28px}#deskx .dkrow>button:hover,#deskx .dkrow .tsn:hover{background:rgba(40,42,48,.9);color:#fff}",
"#deskx .dkrow .tnx{background:#F5A524;color:#111;border-color:#F5A524}#deskx .dkrow .tnx:hover{background:#FFB840;color:#111}",
"#deskx .dkrow .tbk[style*=hidden]{display:none}#deskx .dkrow .tx{position:static;color:#C9D1DC}#deskx .dkrow .tx svg{width:24px;height:24px}",
"#deskx .dkrow .tmd{display:flex;flex-direction:column;align-items:center;gap:3px;flex:none}#deskx .dkrow .tmd .tsn{width:64px;height:48px}#deskx .dkrow .tn{font:700 11px/1 Inter,sans-serif;color:#C9D1DC;letter-spacing:.03em}",
"#deskx .dke.dkt:not(.dkopen){display:none!important}#deskx .dke.dkt.dkopen{animation:dkdrop .35s cubic-bezier(.2,.8,.2,1)}@keyframes dkdrop{from{opacity:0;transform:translateY(-14px)}to{opacity:1;transform:none}}#deskx .dkrow.off .tx{display:none!important}.dkt .tnv{display:none!important}",
"#deskx .dkrow .dkes.dkbar::before{content:'';position:absolute;left:7px;top:50%;width:34px;height:34px;margin-top:-17px;border-radius:50%;background:#1b1d22 url(/assets/esther-face.png) center/cover no-repeat;box-shadow:0 0 0 2px #F5A524;pointer-events:none;z-index:1}",
"#deskx .dkrow .dkes.dkbar input{height:48px;padding:0 16px 0 52px!important;font:500 17px Inter,system-ui,sans-serif!important;border-radius:14px!important;background:rgba(12,13,16,.8)!important;border:1px solid rgba(245,165,36,.55)!important;backdrop-filter:blur(10px);box-shadow:0 14px 40px rgba(0,0,0,.35)}#deskx .dkrow .dkes.dkbar input::placeholder{color:#D7DAE0}#deskx .dkrow .dkes.dkbar #dkr button{font-size:15px;padding:12px 18px}",
"#deskx .lft{top:118px!important}#deskx .dke.dkt{max-height:calc(100vh - 118px - var(--dkqh,0px) - 64px)!important}.dkt .tx{top:10px!important;right:10px!important}.dkt .tbx{padding-right:16px!important;padding-bottom:16px!important}",
"@media (min-width:760px){html.ctdt body #app.app{top:calc(50% + 32px)!important}}", /* Dec 14: laptops only; on a phone this pushed the whole app halfway down the screen */
"@media (min-width:760px) and (max-width:1099px){#deskx>.dkrow{left:16px;right:16px;gap:8px}}",
"#deskx>.dkrow{left:50%!important;right:auto!important;width:min(880px,94vw);transform:translateX(-50%)}@media (max-width:1099px){#deskx>.dkrow{width:calc(100vw - 32px)}}",
"@media (min-width:1100px){#deskx>.dkrow{left:auto!important;right:3vw!important;transform:none;width:min(820px,calc(89vw - 390px * var(--ps,1) - 60px))}}#deskx footer{display:none!important}",
"html.ctdt body #app.app{transition:margin-left .45s cubic-bezier(.2,.8,.2,1),opacity .35s,transform .4s,box-shadow .4s!important}@media (max-width:1099px){html.ctsrch body #app.app{margin-left:-110vw!important;opacity:0;pointer-events:none}}#ctws{transition:opacity .3s}html.ctsrch #ctws{opacity:0;pointer-events:none}",
/* workspace window, browser style */
"#ctws{position:absolute;z-index:5;display:none;flex-direction:column;background:#0f1013;border:1px solid rgba(255,255,255,.14);border-radius:14px;box-shadow:0 24px 70px rgba(0,0,0,.55);overflow:hidden}html.ctws #ctws{display:flex}#ctws .wsc{position:absolute;top:0;right:0;height:28px;display:flex;z-index:4;background:#1a1c21}#ctws .wsc button{width:40px;height:28px;border:0;background:none;color:#D5DAE1;display:grid;place-items:center;cursor:pointer;padding:0}#ctws .wsc button:hover{background:rgba(255,255,255,.1)}#ctws .wsc button[data-w=x]:hover{background:#c0392b;color:#fff}#ctws .wst{padding-right:124px}#ctws.wmin .wsb,#ctws.wmin .wsr{display:none}html.ctws #deskx #dkcap{display:none!important}",
"#ctws .wst{display:flex;align-items:flex-end;gap:2px;padding:2px 4px 0;background:#1a1c21;overflow-x:auto;scrollbar-width:none;flex:none}#ctws .wst::-webkit-scrollbar{display:none}",
"#ctws .wtab{position:relative;display:flex;align-items:center;gap:6px;min-width:92px;max-width:190px;flex:0 1 190px;height:24px;padding:0 3px 0 9px;border-radius:7px 7px 0 0;background:rgba(255,255,255,.04);color:#AEB4BE;font:600 12px Inter,system-ui,sans-serif;cursor:pointer;user-select:none}",
"#ctws .wtab:hover{background:rgba(255,255,255,.08);color:#fff}#ctws .wtab.on{background:#0f1013;color:#fff}#ctws .wtab.on::before{content:'';position:absolute;left:10px;right:10px;top:0;height:2px;border-radius:2px;background:#F5A524}",
"#ctws .wtt{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}",
"#ctws .wbg{flex:none;min-width:20px;height:20px;padding:0 6px;box-sizing:border-box;border-radius:10px;background:#E5484D;color:#fff;font:800 11.5px/20px Inter,sans-serif;font-style:normal;text-align:center;animation:wbp 1.4s ease-in-out 3}@keyframes wbp{50%{transform:scale(1.25);box-shadow:0 0 0 5px rgba(229,72,77,.25)}}",
"#ctws .wx{flex:none;width:22px;height:22px;padding:0;border:0;border-radius:50%;display:grid;place-items:center;background:none;color:inherit;opacity:.65;cursor:pointer}#ctws .wx:hover{opacity:1;background:rgba(255,255,255,.12)}#ctws .wx svg{width:12px;height:12px}",
"#ctws .wsb{position:relative;flex:1;min-height:0;background:#0f1013}#ctws .wsb iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:none;background:#0f1013}",
"#ctws.drag{box-shadow:0 0 0 3px #F5A524,0 24px 70px rgba(0,0,0,.55)}",
"#dkr .dkav{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#F5A524;color:#111;font:800 11px Inter,sans-serif;font-style:normal;margin-right:10px;vertical-align:middle;flex:none}#ctws .wsr{position:absolute;right:0;bottom:0;width:20px;height:20px;display:grid;place-items:center;color:#F5A524;background:rgba(15,16,19,.85);border-top-left-radius:10px;cursor:nwse-resize;z-index:3;touch-action:none}#ctws .wsr:hover{color:#fff;background:#F5A524}#ctws .wst{cursor:move}#ctws .wtab{cursor:pointer}#ctws.mv iframe{pointer-events:none}#ctws.mv{user-select:none;transition:none}"
].join("\n");document.head.appendChild(css);

var SVGX='<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>';
BOX.classList.add("dkt");BOX.setAttribute("role","group");BOX.setAttribute("aria-label","Esther and the tour of your system");
var old=$(".dkec",BOX);if(old)old.remove();
var hd=$(".dkeh",BOX),txb=document.createElement("button");txb.type="button";txb.className="tx";txb.setAttribute("aria-label","Stop the guide");txb.title="Stop the guide";txb.innerHTML=SVGX;hd.appendChild(txb);
var wrap=document.createElement("div");wrap.innerHTML='<div class="tpb" aria-hidden="true"><i></i></div><div class="tch" role="toolbar" aria-label="Jump to a part of the tour"></div>'+
 '<div class="tbx" aria-live="polite"><p class="ttx"><b class="tti"></b> <span class="tbd"></span></p><p class="tq"><b></b></p></div>'+
 '<div class="tnv"><button type="button" class="tbk" aria-label="Back one step"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>Back</button>'+
 '<span class="tmd"><button type="button" class="tsn" aria-pressed="true" aria-label="Voice on. Tap to mute"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path class="w" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/><path class="m" d="M16 9l6 6M22 9l-6 6"/></svg></button><span class="tn">1 of 93</span></span>'+
 '<button type="button" class="tnx" aria-label="Next step">Next<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg></button></div>';
while(wrap.firstChild)BOX.appendChild(wrap.firstChild);
H.classList.add("ctdt");
var TB=BOX,tti=$(".tti",TB),tbd=$(".tbd",TB),tq=$(".tq b",TB),tbk=$(".tbk",TB),tnx=$(".tnx",TB),tnn=$(".tn",TB),tbx=$(".tbx",TB),tch=$(".tch",TB),tpb=$(".tpb i",TB),tsn=$(".tsn",TB);
/* Ezeke Dec 13: one line across the top: back, Esther's box, next arrow, voice, X */
/* Ezeke Dec 13: the adjuster already has the app, so the phone QR card goes; each notification that drops on the phone also shows bottom right, tap opens it */
(function(){var D=document,T=D.getElementById("toast");if(!D.getElementById("deskx")||!T)return;
var st=D.createElement("style");st.textContent="@media (min-width:760px){.dlv-qr{display:none!important}}#ctnt{position:fixed;right:3vw;bottom:96px;z-index:30;display:flex;flex-direction:column;gap:10px;width:330px;pointer-events:none}#ctnt .ctn{zoom:var(--tz,1)}#deskx header{height:48px!important}#deskx video{top:48px!important;height:calc(100% - 48px)!important}#deskx .scrim{top:48px!important}#deskx header nav>a,#deskx header span.lgw>a.lg{min-height:32px!important}#deskx header span.tz>button{min-height:30px!important;min-width:32px!important;padding-top:2px!important;padding-bottom:2px!important}html.ctdt #tysh{top:118px!important}html.ctdt #tysh>*{zoom:var(--tz,1)}@media (max-width:759px){#ctnt{display:none}}html.ctnb #ctnt .ctn:not(:last-child){display:none}.ctn{pointer-events:auto;display:flex;gap:10px;align-items:center;background:rgba(22,24,30,.94);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:11px 12px;box-shadow:0 18px 50px rgba(0,0,0,.45);color:#fff;cursor:pointer;font-family:Inter,system-ui,sans-serif;animation:ctnin .45s cubic-bezier(.2,.9,.2,1);transition:opacity .5s,transform .5s}.ctn:hover{background:rgba(40,43,50,.96)}.ctn.out{opacity:0;transform:translateX(30px)}@keyframes ctnin{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}.ctn img{width:34px;height:34px;border-radius:9px;flex:none}.ctn>div{flex:1;min-width:0}.ctn b{display:block;font-size:14px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ctn small{font-size:12.5px;line-height:1.35;color:#C9D1DC;margin-top:2px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.ctn time{font-size:11px;color:#9aa3af;align-self:flex-start;flex:none}";D.head.appendChild(st);
T.addEventListener("click",function(){var f=T._fn;T._fn=null;if(f){f();T.classList.remove("on")}});var W=D.createElement("div");W.id="ctnt";D.body.appendChild(W);var NXT=null,was=false;
function show(a,b,fn,lv){if(!a)return;var key=a+"|"+(b||""),ex=[].filter.call(W.children,function(x){return x._key===key&&!x.classList.contains("out")})[0];if(ex){ex._c=(ex._c||1)+1;var bg=ex.querySelector(".ctbg");if(!bg){bg=D.createElement("s");bg.className="ctbg";ex.appendChild(bg)}bg.textContent=ex._c;if(ex._t){clearTimeout(ex._t);ex._t=setTimeout(function(){ex.classList.add("out");setTimeout(function(){ex.remove()},500)},7000)}return}var n=D.createElement("div");n._key=key;n.className="ctn lv-"+(lv||"b");n.setAttribute("role","button");n.innerHTML='<img src="/assets/brand/ct-mark-dark.png" alt=""><div><b></b><small></small></div><time>now</time>';n.querySelector("b").textContent=a;n.querySelector("small").textContent=b||"";
 function gone(){n.classList.add("out");setTimeout(function(){n.remove()},500)}
 n.onclick=function(){try{if(fn)fn()}catch(e){}clearTimeout(n._esc);gone()};W.appendChild(n);
 /* Ezeke Dec 13: a client's message stays up in blue until it is opened; after 15 minutes it turns gold */
 if(lv==="cl"){n.classList.add("lv-b","sticky");n._id=fn&&fn._id;n._esc=setTimeout(function(){n.classList.remove("lv-b");n.classList.add("lv-p");var tm=n.querySelector("time");if(tm)tm.textContent="15 min"},9e5)}
 while(W.children.length>3){var old=[].filter.call(W.children,function(x){return !x.classList.contains("sticky")})[0]||W.firstChild;old.remove()}if(lv!=="cl")n._t=setTimeout(gone,7000)}
setInterval(function(){try{var M=window.__ctMsg,cv=window.__ct.cur(),id=cv==="thread"&&M&&M.cur&&M.cur();[].forEach.call(W.querySelectorAll(".ctn.sticky"),function(x){if(id&&x._id===id){clearTimeout(x._esc);x.classList.add("out");setTimeout(function(){x.remove()},500)}})}catch(e){}},3000);
var NLV=null;new MutationObserver(function(){var on=T.classList.contains("on");if(on&&!was){var f=NXT,l=NLV;NXT=null;NLV=null;if(!f)T._fn=null;show((D.getElementById("tt")||{}).textContent,(D.getElementById("ts")||{}).textContent,f,l)}was=on}).observe(T,{attributes:true,attributeFilter:["class"]});
/* Ezeke Dec 13: a notification that opens something of its own (an article Sophia rewrote, for one) */
window.__ctNotifyFn=function(a,b,fn,lv){NXT=fn;NLV=lv||"b";T._fn=fn;try{window.__ct.toast(a,b)}catch(e){}};
/* Ezeke Dec 13: three colours, readable across the room. Gold (p) = needs him now: a prospect wrote or left their details. Dark blue (b) = can wait: articles, website activity. A client starts blue and turns gold after 15 minutes unopened (cl). White (i) = insurance companies and their adjusters. */
window.__ctLevel=function(id){try{var p=(window.__ctMsg.all()||[]).filter(function(x){return x.id===id})[0];return p&&p.kind==="client"?"cl":"p"}catch(e){return "p"}};
if(!(/[?&]demo=1\b/.test(location.search)||/^\/backoffice\/sampleadjuster/.test(location.pathname)))return;
function th(id,ws){var f=function(){try{if(window.__ctMsg)window.__ctMsg.openThread(id)}catch(e){}if(ws)try{if(window.__ctWS)window.__ctWS.open({k:"th",v:id})}catch(e){}};f._id=id;return f}
window.__ctNotify=function(a,b,id){NXT=th(id,true);NLV=window.__ctLevel(id);T._fn=th(id,true);try{window.__ct.toast(a,b)}catch(e){}};
var F=[["Citizens Property Insurance · Gloria Grant's claim","Email: their field adjuster will reinspect the ceiling Friday at 1.","m4","i"],["Gloria Grant · Atlantic Beach","The insurance adjuster is coming Friday at 1.","m4","i"],["Jane Ortiz · Jacksonville Beach","Gloria sent me. My water heater leaked into the garage.","m2"],["Mary Collins · Ponte Vedra","Sent a photo of the ceiling","m1"],["Mike Brennan · Neptune Beach","Yes, Thursday at 10 works.","m3"]],fi=0;
function next(){if(!D.hidden&&window.__ct&&window.__ct.toast){var it=F[fi++%F.length];NXT=th(it[2],true);NLV=it[3]||window.__ctLevel(it[2]);T._fn=th(it[2],true);window.__ct.toast(it[0],it[1])}setTimeout(next,40000)}
setTimeout(next,15000)})();
(function(){var r=document.getElementById("dkr");if(!r||!window.MutationObserver)return;function f(){document.documentElement.classList.toggle("ctsrch",r.classList.contains("on"))}new MutationObserver(f).observe(r,{attributes:true,attributeFilter:["class"]});f()})();
(function(){var dx=$("#deskx"),bar=$(".dkes",BOX);if(!dx||!bar)return;var row=document.createElement("div");row.className="dkrow";bar.classList.add("dkbar");row.appendChild(tbk);row.appendChild(bar);row.appendChild(tnx);var md=$(".tmd",BOX);if(md)row.appendChild(md);row.appendChild(txb);dx.appendChild(row);tnx.setAttribute("title","Next");tbk.setAttribute("title","Back");
function sync(){row.classList.toggle("off",TB.classList.contains("off"))}new MutationObserver(sync).observe(TB,{attributes:true,attributeFilter:["class"]});sync()})();
/* Ezeke Dec 13: the workspace beside the phone. Whatever Esther opens also opens here as a browser-style tab, the real working screen: type, talk, drop photos in, drag photos out. A tab that gets an answer while you're in another one shows a count and plays a soft ding (speaker on). */
(function(){var dx=$("#deskx");if(!dx)return;
var WS=document.createElement("div");WS.id="ctws";WS.setAttribute("role","region");WS.setAttribute("aria-label","Your workspace");WS.innerHTML='<div class="wst" role="tablist" title="Drag here to move your workspace"></div><div class="wsb"></div><div class="wsr" role="separator" aria-label="Drag to resize your workspace" title="Drag to resize"><svg width="14" height="14" viewBox="0 0 14 14"><path d="M13 5L5 13M13 9l-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></div>';var WC=document.createElement("div");WC.className="wsc";WC.innerHTML='<button type="button" data-w="min" aria-label="Minimize" title="Minimize"><svg width="14" height="14" viewBox="0 0 14 14"><path d="M2 10h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button><button type="button" data-w="max" aria-label="Maximize" title="Maximize"><svg width="14" height="14" viewBox="0 0 14 14"><rect x="2.5" y="2.5" width="9" height="9" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button><button type="button" data-w="x" aria-label="Close" title="Close"><svg width="14" height="14" viewBox="0 0 14 14"><path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>';WS.appendChild(WC);var MIND=false,MAXD=false;WC.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var k=b.getAttribute("data-w");if(k==="min"){MIND=!MIND;MAXD=false}else if(k==="max"){MAXD=!MAXD;MIND=false}else{MIND=MAXD=false;TABS.slice().forEach(function(t){close(t)});return}WS.classList.toggle("wmin",MIND);lay()});dx.appendChild(WS);
var TL=$(".wst",WS),BD=$(".wsb",WS),TABS=[],ACT=null,estU=0,pend=null,pt=0;
$(".wsr",WS).addEventListener("pointerdown",function(e){drag(e,"r")});TL.addEventListener("pointerdown",function(e){if(e.target.closest(".wtab"))return;drag(e,"m")});
var NM={sophia:"Sophia's office",setup:"Set up",messages:"Front Desk",mypage:"My website",share:"Share",qr:"QR code",doors:"Marketing codes",articles:"Articles",book:"Bookings",binders:"Claim folders",tools:"Homeowner tools",insights:"What's working",letters:"Text a homeowner",card:"Contact card",earn:"Referrals",plans:"Your system",logo:"Your logo",hours:"Working hours",edit:"Your details",asst:"Your assistant",found:"Get found on Google",activity:"Activity",people:"Prospects",clients:"Clients",live:"Live now",photo:"Your photo",vids:"Your videos",thread:"Conversation",inbox:"Inbox",ibset:"Saved replies",activity:"Activity",setup:"Finish your setup",edit:"Settings"};
function cap(t){t=String(t||"").trim();return t.charAt(0).toUpperCase()+t.slice(1)}
function base(){var p=location.pathname.replace(/[^\/]*$/,"");return p+"?stage=1&b=1213s"+(new URLSearchParams(location.search).has("demo")?"&demo=1":"")}
function W(t){try{return t.f.contentWindow}catch(e){return null}}
function ding(){try{if(typeof tSnd!=="undefined"&&!tSnd)return;var A=window.AudioContext||window.webkitAudioContext;if(!A)return;var c=ding.c||(ding.c=new A());if(c.state==="suspended")c.resume();var t=c.currentTime;[[880,0],[1318.5,.12]].forEach(function(n){var o=c.createOscillator(),g=c.createGain();o.type="sine";o.frequency.value=n[0];g.gain.setValueAtTime(0,t+n[1]);g.gain.linearRampToValueAtTime(.12,t+n[1]+.02);g.gain.exponentialRampToValueAtTime(.0001,t+n[1]+.5);o.connect(g);g.connect(c.destination);o.start(t+n[1]);o.stop(t+n[1]+.55)})}catch(e){}}
function lay(){if(!TABS.length){H.classList.remove("ctws","ctnb");var n0=document.getElementById("ctnt");if(n0)n0.style.top=n0.style.bottom=n0.style.left=n0.style.right=n0.style.width="";return}H.classList.add("ctws");var r=APP.getBoundingClientRect(),L=Math.round(r.right+28),T=118,vw=innerWidth,maxR=vw-Math.round(vw*.03);if(BOX.classList.contains("dkopen")&&BOX.offsetParent){var b=BOX.getBoundingClientRect();if(b.left>L+300)maxR=Math.round(b.left-20)}var w=Math.min(Math.round(vw*.34),maxR-L);if(w<340)w=maxR-L;w=Math.min(w,580);var h=Math.max(320,Math.min(600,innerHeight-T-100));w=Math.max(300,w);if(POS){w=Math.min(Math.max(320,POS.w),innerWidth-20);h=Math.min(Math.max(300,POS.h),innerHeight-80);L=Math.min(Math.max(10,POS.l),innerWidth-w-10);T=Math.min(Math.max(56,POS.t),innerHeight-h-10)}if(innerWidth-(L+w)-16<300){var mx=innerHeight-T-80;if(mx>=300)h=Math.min(h,mx);else{h=Math.min(h,Math.max(300,mx));T=Math.max(56,innerHeight-80-h)}}if(MAXD){L=10;T=56;w=innerWidth-20;h=innerHeight-70}if(MIND)h=30;WS.style.left=L+"px";WS.style.top=T+"px";WS.style.width=w+"px";WS.style.height=h+"px";nfy(L,T,w,h)}
/* Ezeke Dec 13: notifications never cover the workspace: to its right if there is room, else in the space under it, one at a time */
function nfy(L,T,w,h){var n=document.getElementById("ctnt");if(!n)return;var rr=innerWidth-(L+w)-16,bl=innerHeight-(T+h)-8;H.classList.remove("ctnb");n.style.top=n.style.bottom=n.style.left=n.style.right=n.style.width="";if(rr>=300){n.style.left=(L+w+16)+"px";n.style.width=Math.min(330,rr-12)+"px";n.style.bottom="96px"}else{/* Ezeke Dec 13: toasts sit bottom right, beside Esther, never under or over the workspace */H.classList.add("ctnb");n.style.right="88px";n.style.width=Math.min(300,innerWidth-104)+"px";n.style.bottom="10px"}}
/* Ezeke Dec 13: grab the top to move the workspace, the corner to make it bigger; it stays that way for the visit */
var POS=null;try{POS=JSON.parse(sessionStorage.getItem("ctwsPos3")||"null")}catch(e){}
function drag(e,mode){if(e.button!==undefined&&e.button!==0)return;e.preventDefault();var r=WS.getBoundingClientRect(),x0=e.clientX,y0=e.clientY;WS.classList.add("mv");
 function mvf(ev){var dx=ev.clientX-x0,dy=ev.clientY-y0;POS=mode==="m"?{l:r.left+dx,t:r.top+dy,w:r.width,h:r.height}:{l:r.left,t:r.top,w:r.width+dx,h:r.height+dy};lay()}
 function up(){WS.classList.remove("mv");removeEventListener("pointermove",mvf);removeEventListener("pointerup",up);try{sessionStorage.setItem("ctwsPos3",JSON.stringify(POS))}catch(x){}}
 addEventListener("pointermove",mvf);addEventListener("pointerup",up)}
function paint(){TL.innerHTML="";TABS.forEach(function(t){var b=document.createElement("div");b.className="wtab"+(t===ACT?" on":"");b.setAttribute("role","tab");b.setAttribute("aria-selected",t===ACT?"true":"false");b.tabIndex=0;b.title=t.title;b.innerHTML='<span class="wtt"></span>'+(t.badge?'<em class="wbg" aria-label="'+t.badge+' new">'+t.badge+'</em>':'')+'<button type="button" class="wx" aria-label="Close this workspace">'+SVGX+'</button>';$(".wtt",b).textContent=t.title;b.onclick=function(e){if(e.target.closest(".wx")){close(t);return}act(t,true)};b.onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();act(t,true)}};TL.appendChild(b)});lay()}
function act(t,user){ACT=t;t.badge=0;TABS.forEach(function(x){x.f.style.display=x===t?"block":"none"});paint();if(user)phone(t)}
function phone(t){var w=W(t),c=window.__ct,M=window.__ctMsg;if(!w||!c)return;try{var v=w.__ct&&w.__ct.cur();if(v==="thread"&&w.__ctMsg&&M&&M.openThread){var id=w.__ctMsg.cur();if(id&&M.cur()!==id)M.openThread(id)}else if(v&&v!=="home"&&v!==c.cur())c.go(v)}catch(e){}}
function close(t){var i=TABS.indexOf(t);if(i<0)return;TABS.splice(i,1);t.f.remove();if(ACT===t)ACT=TABS[Math.min(i,TABS.length-1)]||null;if(ACT)act(ACT);else paint()}
function whenReady(t,fn,n){n=n||0;var w=W(t);if(w&&w.__ct&&w.__ct.cur&&w.__ct.cur()&&(w.__ctMsg||n>20)){try{fn(w)}catch(e){}return}if(n<60)setTimeout(function(){whenReady(t,fn,n+1)},250)}
/* Ezeke Dec 13: Sophia's office lives on the phone only, never in a workspace */
function sph(){try{var c=window.__ct;if(c&&c.cur&&c.cur()!=="sophia")c.go("sophia")}catch(e){}}
function open(sp){if((sp.k==="go"||sp.k==="tab")&&sp.v==="sophia"){sph();return}var key=sp.k+":"+sp.v+":"+(sp.x||"").toLowerCase();for(var i=0;i<TABS.length;i++)if(TABS[i].key===key){act(TABS[i]);return}
 if(TABS.length>=6){var old=TABS.filter(function(x){return x!==ACT})[0];if(old)close(old)}
 var t={key:key,sp:sp,badge:0,seen:-1,title:sp.k==="ms"?"Front Desk":(NM[sp.v]||cap(sp.v))};var f=document.createElement("iframe");f.title=t.title;f.setAttribute("allow","microphone; clipboard-write");var h=sp.k==="go"||sp.k==="tab"?"#"+sp.v:sp.k==="th"?"":"#messages";f.src=sp.k==="url"?sp.u:base()+h;if(sp.k==="url")t.title=f.title=sp.t||"Page";t.f=f;BD.appendChild(f);TABS.push(t);act(t);if(sp.k==="url")return;
 whenReady(t,function(w){if(sp.k==="go"&&sp.v==="messages"&&w.__ctMsg&&w.__ctMsg.clear){w.__ctMsg.clear();w.__ct.go("messages")}else if(sp.k==="ms"&&w.__ctMsg)w.__ctMsg.search(sp.x);else if(sp.k==="mf"&&w.__ctMsg)w.__ctMsg.filter(sp.v);else if(sp.k==="su"&&w.__ctSetup)w.__ctSetup.open(sp.v);else if(sp.k==="th"&&w.__ctMsg)w.__ctMsg.openThread(sp.v)})}
var tapT=0;document.addEventListener("pointerdown",function(e){if(e.target.closest&&e.target.closest("#app"))tapT=Date.now()},true);
function want(sp,pr){if(window.__ctNoWin>Date.now())return;if(Date.now()>estU&&Date.now()-tapT>2500)return;if(!pend||pr>=pend.pr)pend={sp:sp,pr:pr};clearTimeout(pt);pt=setTimeout(function(){var p=pend;pend=null;if(p)open(p.sp)},80)}
function wrap(o,k,fn){if(!o||!o[k]||o[k]._ws)return;var f=o[k],g=function(){fn.apply(null,arguments);return f.apply(this,arguments)};g._ws=1;o[k]=g}
function hook(){var c=window.__ct,M=window.__ctMsg,S=window.__ctSetup;wrap(c,"go",function(v){if(v==="home")return;if(v==="thread"){var M3=window.__ctMsg,id=M3&&M3.cur&&M3.cur();if(id)want({k:"th",v:id},3);return}want({k:"go",v:v},1)});wrap(c,"tab",function(v){want({k:"tab",v:v},1)});wrap(M,"search",function(x){want({k:"ms",v:"messages",x:x},2)});wrap(M,"filter",function(v){want({k:"mf",v:v},2)});wrap(S,"open",function(v){want({k:"su",v:v},2)});wrap(M,"openThread",function(id){want({k:"th",v:id},3)});wrap(M,"openBinder",function(id){want({k:"th",v:id},3)})}
/* Ezeke Dec 13: a name typed to Esther opens that person, not a list where someone else mentions them */
function who(x){var M=window.__ctMsg;if(!M||!M.find)return null;var r=M.find(x);return r.length===1?r[0]:null}
setInterval(hook,1000);
/* Ezeke Dec 13: every screen a tap opens on the phone (QR code included, however the app got there) opens or focuses its workspace tab */
var pvV="";setInterval(function(){try{var c=window.__ct,v=c&&c.cur&&c.cur();if(!v||v===pvV)return;pvV=v;if(v==="home"||v==="loading"||Date.now()-tapT>2500)return;if(v==="thread"){var M4=window.__ctMsg,id=M4&&M4.cur&&M4.cur();if(id)want({k:"th",v:id},3)}else want({k:"go",v:v},1)}catch(e){}},300);
function arm(){hook();estU=Date.now()+900}
document.addEventListener("mousedown",function(e){if(e.target.closest&&e.target.closest("#dkr button"))arm()},true);
document.addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target&&e.target.id==="dkq")arm()},true);
/* the phone opens a conversation that Esther's search found: the tab follows and takes the person's name */
var lastV="";setInterval(function(){if(!TABS.length)return;lay();var c=window.__ct,M=window.__ctMsg;try{var v=c&&c.cur();if(v!==lastV){lastV=v}}catch(e){}
 TABS.slice().forEach(function(t){if(TABS.indexOf(t)<0)return;var w=W(t);if(!w||!w.__ct)return;try{var cv=w.__ct.cur(),M2=w.__ctMsg,nm=cv==="thread"&&M2&&M2.name?M2.name():"";if(cv==="sophia"){sph();if(t.lv&&t.lv!=="sophia"&&t.lv!=="home")w.__ct.go(t.lv);else close(t);return}/* Ezeke Dec 13: a workspace never shows the home dashboard; a person tab goes back to that person */if(cv==="home"){if((!t.lv||t.lv==="thread")&&(t.tid0||t.sp.k==="th")&&M2&&M2.openThread)M2.openThread(t.tid0||t.sp.v);else if(t.lv&&t.lv!=="home")w.__ct.go(t.lv);return}if(cv&&cv!=="loading"){t.lv=cv;if(cv==="thread"&&M2&&M2.cur&&M2.cur())t.tid0=M2.cur()}var bn=cv==="book"&&w.ctLiveTab&&w.ctLiveTab.formName?w.ctLiveTab.formName():"";var ti=nm?nm:bn?bn+" · Booking":cv==="messages"?"Front Desk":(NM[cv]||t.title);if(cv&&cv!=="home"&&ti!==t.title){/* Ezeke Dec 13: never two tabs for the same thing */var dup=TABS.filter(function(x){return x!==t&&x.title===ti})[0];if(dup){var wasA=t===ACT;close(t);if(wasA)act(dup);return}t.title=ti;t.f.title=ti;paint()}
  var n=cv==="thread"&&M2&&M2.inCount?M2.inCount():-1,id2=cv==="thread"&&M2?M2.cur():null;if(id2!==t.tid){t.tid=id2;t.seen=n;return}if(n>t.seen&&t.seen>=0){var add=n-t.seen;t.seen=n;if(t!==ACT){t.badge+=add;paint();ding()}else if(document.hidden)ding()}else if(n>=0)t.seen=n}catch(e){}})},700);
addEventListener("resize",lay);new MutationObserver(lay).observe(BOX,{attributes:true,attributeFilter:["class"]});
WS.addEventListener("dragover",function(e){if(e.dataTransfer&&[].indexOf.call(e.dataTransfer.types||[],"Files")>=0){e.preventDefault();WS.classList.add("drag")}});WS.addEventListener("dragleave",function(e){if(!WS.contains(e.relatedTarget))WS.classList.remove("drag")});
WS.addEventListener("drop",function(e){WS.classList.remove("drag");if(!e.dataTransfer||!e.dataTransfer.files.length)return;e.preventDefault();var w=ACT&&W(ACT);if(w&&w.__ctDrop)w.__ctDrop(e.dataTransfer.files)});
window.__ctWS={open:open,tabs:function(){return TABS.map(function(t){return {title:t.title,badge:t.badge,on:t===ACT}})}};
})();

/* "Hi The adjuster" (the sample's stand-in name) reads wrong: no name, just "Hi, where to?" */
/* on the delivery page (a signed-in adjuster, not the sample) the name is theirs: first name from their account, never the sample's "Cedric"; none yet = "Hi, where to?" */
function st(){try{return window.__ct&&window.__ct.state&&window.__ct.state()}catch(x){return null}}
function realName(){var s=st();if(!s||!s.R)return null;var M=s.ME,p=M&&M.profile||{},n=(p.first_name||"").trim();if(!n){var f="";try{f=window.__ct.fullName()}catch(x){}n=(f||p.name||(M&&M.name)||"").trim().split(/\s+/)[0]||""}return n}
var fn=$(".dkfn",BOX);function fixName(){if(!fn)return;var rn=realName();if(rn!==null&&(fn.textContent||"").trim()!==rn){fn.textContent=rn;return}var v=(fn.textContent||"").trim(),bad=!v||/^(the adjuster|your name|your|adjuster)$/i.test(v);var b=fn.parentNode,first=b&&b.firstChild;if(first&&first.nodeType===3)first.nodeValue=bad?"Hi":"Hi ";fn.style.display=bad?"none":"";var q=document.getElementById("dkq");if(q)q.placeholder="Search people, screens, articles, conversations";try{window.__ctFirst=bad?"":v}catch(e){}}
if(fn){fixName();new MutationObserver(fixName).observe(fn,{childList:true,characterData:true,subtree:true});var fnN=0,fnI=setInterval(function(){fixName();if(++fnN>90)clearInterval(fnI)},1000)}
/* the phone code card: measured so the box never runs under it */
function qrRoom(){var q=$(".dlv-qr"),h=q&&q.offsetParent?q.offsetHeight+12:0;H.style.setProperty("--dkqh",h+"px")}
setInterval(qrRoom,1500);addEventListener("resize",qrRoom);

/* the Seeds teaser for visitors and the tokens sheet open on the whole window; on the desktop they belong inside the phone, like every other sheet */
new MutationObserver(function(ms){if(!MQ.matches)return;ms.forEach(function(m){m.addedNodes.forEach(function(n){if((n.id==="ctveil"||(n.classList&&n.classList.contains("tks")))&&n.parentNode===document.body){n.style.position="absolute";n.style.zIndex="400";APP.appendChild(n)}})})}).observe(document.body,{childList:true});

/* ---------- the engine ---------- */
var TS=[{chapter:"",title:"Your board.",read:"This is your office. Everything about getting found lives on this one board.",ask:"",ring:null}];
var tExited=false,ti=0,tRing=null,tClip=null,tRaf=0,tReady=false,tScene=null,tTok=0,tHeard=false,tLoaded=false,tChips=[];
function wide(){return MQ.matches}
function own(e){return e&&!e.closest("#deskx,.dlv-qr,#ctdtR")}
function tv(e){if(!e||!own(e))return null;var r=e.getBoundingClientRect();return r.width>2&&r.height>2?e:null}
function rects(els){var r=null;els.forEach(function(e){if(!e)return;var b=e.getBoundingClientRect();if(!b.width)return;r=r?{l:Math.min(r.l,b.left),t:Math.min(r.t,b.top),r:Math.max(r.r,b.right),b:Math.max(r.b,b.bottom)}:{l:b.left,t:b.top,r:b.right,b:b.bottom}});return r}
function tFind(R){if(!R)return [];var L;try{L=[].slice.call(document.querySelectorAll(R.sel)).filter(tv)}catch(x){return []}
 if(R.not)L=L.filter(function(e){return !e.matches(R.not)});if(R.minw)L=L.filter(function(e){return e.getBoundingClientRect().width>=R.minw});
 if(R.text){var re=new RegExp(R.text,"i");L=L.filter(function(e){return re.test(e.textContent)})}
 /* on the desktop every screen of the app is in one page: skip copies that sit off to the side or under another screen */
 var A=appR(),V=L.filter(function(e){var r=e.getBoundingClientRect(),cx=(r.left+r.right)/2,cy=(r.top+r.bottom)/2;if(cx<A.left||cx>A.right)return false;if(cy<A.top||cy>A.bottom)return true;var h=topAt(cx,cy);return !h||e===h||e.contains(h)||h.contains(e)});if(V.length)L=V;
 var o=R.all?L:(L[R.nth||0]?[L[R.nth||0]]:[]);if(R.up&&o[0]){var u=R.up==="parent"?o[0].parentElement:o[0].closest(R.up);if(u)o=[u]}
 if(R.plus&&o.length)o=o.concat([].slice.call(document.querySelectorAll(R.plus)).filter(tv));return o}
function tEls(i){var S=TS[i];return S&&S.ring?tFind(S.ring):[]}
function NV(l){return ['#gnav [aria-label="'+l+'"]']}
var SCN={home:[],wrench:[["#wr"]],messages:[["#gnav [data-tab=messages]"]],thread:[["#gnav [data-tab=messages]"],["[data-msopen=m1]"]],binder:[["#gnav [data-tab=messages]"],["[data-msopen=m4]"]],
 binderopen:[["#gnav [data-tab=messages]"],["[data-msopen=m4]"],[".mbh"]],share:[NV("Share")],qr:[NV("Share"),["button","^\\s*show qr\\s*$"]],activity:[NV("Activity")],pages:[NV("Page")],
 viral:[[".card.row","^\\s*your viral engine"]],seeds:[["[data-seeds]"]],codes:[[".card.row","^\\s*marketing codes"]]};
function tTap(a){var e=tFind({sel:a[0],text:a[1]})[0];if(e){try{e.click()}catch(x){}}return !!e}
function appR(){return APP.getBoundingClientRect()}
function tReset(){var A=appR();
 function inview(e){var r=e&&own(e)&&e.getBoundingClientRect();return r&&r.width>2&&r.top>=A.top-5&&r.top<A.bottom&&r.left<A.right&&r.right>A.left}
 function vis(e){return own(e)&&e.getBoundingClientRect().width>2}
 var b=$("#mbp .mbcx");if(inview(b))try{b.click()}catch(x){}
 [].slice.call(document.querySelectorAll(".ssx")).filter(inview).forEach(function(x){try{x.click()}catch(y){}});
 var wx=$("#wrs.on .x");if(wx)try{wx.click()}catch(x){}
 [].slice.call(document.querySelectorAll(".ctsd [data-sdx],#ctveil .vx")).slice(0,2).forEach(function(x){try{x.click()}catch(y){}});[].forEach.call(document.querySelectorAll(".ctsd,#ctveil,#app>.tks"),function(e){e.remove()});
 ["#shX","#arX"].forEach(function(s){var e=$(s);if(inview(e))try{e.click()}catch(x){}});
 [].slice.call(document.querySelectorAll('.sbx,[data-a="x"],[role=dialog] [aria-label="Close"],[role=dialog] [aria-label="Close this"]')).filter(vis).forEach(function(x){try{x.click()}catch(y){}});
 [].forEach.call(document.querySelectorAll(".ssh"),function(e){if(own(e)&&e.getBoundingClientRect().height>2)try{e.dispatchEvent(new MouseEvent("click",{bubbles:true}))}catch(y){}});
 var c=window.__ct;try{c.tab("home")}catch(x){}try{c.go&&c.go("home")}catch(x){}
 [].forEach.call(APP.querySelectorAll(".scr"),function(s){try{s.scrollTop=0}catch(x){}})}
function tEnter(sc,tok,done){tReset();tScene=null;var A=(SCN[sc]||[]).slice(),k=0;
 (function nx(){if(tok!==tTok)return;if(k>=A.length){tScene=sc;done();return}var a=A[k++],tw=0;setTimeout(function tr(){if(tok!==tTok)return;if(!tTap(a)&&tw++<12){setTimeout(tr,220);return}nx()},k===1?260:420)})()}
function tPrep(){if(tRing&&tRing.isConnected)return tRing;tClip=document.getElementById("ctdtR");if(!tClip){tClip=document.createElement("div");tClip.id="ctdtR";tClip.setAttribute("aria-hidden","true");tClip.innerHTML="<i><b>1</b></i>";document.body.appendChild(tClip)}tRing=tClip.firstChild;return tRing}
function ringOff(){if(tRing)tRing.style.display="none";if(tClip)tClip.style.display="none"}
function tScroll(el){if(!el||getComputedStyle(el).position==="fixed"||el.closest("#gnav"))return;var sc=el.parentElement;while(sc&&sc!==APP&&sc!==document.body){var o=getComputedStyle(sc).overflowY;if((o==="auto"||o==="scroll")&&sc.scrollHeight>sc.clientHeight+4)break;sc=sc.parentElement}
 if(!sc||sc===APP||sc===document.body)return;
 var r=el.getBoundingClientRect(),sr=sc.getBoundingClientRect(),k=sr.height/(sc.clientHeight||sr.height)||1,top=sc.scrollTop+(r.top-sr.top)/k-Math.max(8,(sc.clientHeight-r.height/k)/2);sc.scrollTo({top:Math.max(0,top),behavior:BEH})}
function splashUp(){var s=document.getElementById("spl");return !!(s&&!s.classList.contains("off")&&s.getBoundingClientRect().height>2)}
var wasSpl=false,wasLive=true;
function live(){var s=st();return !s||!s.R||!!s.ME}
function running(){return !tExited&&tReady&&wide()&&!document.hidden&&live()}
var tWhy="";
function tFollow(){cancelAnimationFrame(tRaf);(function f(){tRaf=requestAnimationFrame(f);var lv=live();if(lv!==wasLive){wasLive=lv;if(lv&&!tExited&&tLoaded){tScene=null;tShow(ti,1,true)}}H.classList.toggle("ctdt-run",running());if(!running()){ringOff();return}tPrep();var su=splashUp();if(su!==wasSpl){wasSpl=su;if(!su){tScene=null;tShow(ti,1,true)}}if(su){ringOff();return}
 if(!TS[ti].ring){ringOff();return}var L0=tEls(ti),r=rects(L0);if(!r){ringOff();return}
 if(tCover(L0,r)){tWhy="cover";ringOff();return}tWhy="ok";
 var A=appR(),p=5,L=Math.max(3,r.l-A.left-p),T=Math.max(3,r.t-A.top-p),R=Math.min(A.width-3,r.r-A.left+p),B=Math.min(A.height-3,r.b-A.top+p);if(B-T<12||R-L<12){ringOff();return}
 var rad=Math.round(40*(A.width/390));tClip.style.cssText="display:block;left:"+A.left+"px;top:"+A.top+"px;width:"+A.width+"px;height:"+A.height+"px;border-radius:"+rad+"px";
 tRing.style.display="block";tRing.style.left=L+"px";tRing.style.top=T+"px";tRing.style.width=(R-L)+"px";tRing.style.height=(B-T)+"px";var bd=tRing.firstChild;bd.style.left=L<16?"6px":"-14px";bd.style.top=T<16?"6px":"-14px"})()}
/* the tour must know what screen the phone is on: if the ringed part is covered, hide the ring, close what's open and open the right screen */
var tCv=0,tFixed={};
function topAt(x,y){var E;try{E=document.elementsFromPoint(x,y)}catch(z){return null}for(var k=0;k<E.length;k++){var e=E[k],cs=getComputedStyle(e);if(e.id==="tapgo"||e.closest("#ctdtR"))continue;if(!e.children.length&&!e.textContent.trim()&&/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor)&&cs.backgroundImage==="none"&&cs.backdropFilter==="none")continue;return e}return null}
var tOff=0;
function tCover(L0,r){var A=appR(),cy=(r.t+r.b)/2;
 /* still scrolling into view: not covered, just wait (and nudge the scroll now and then) */
 if(cy<A.top||cy>A.bottom){if(++tOff%40===0)tScroll(L0[0]);return true}tOff=0;
 var ok=L0.some(function(e){var b=e.getBoundingClientRect(),x=Math.max(A.left+4,Math.min(A.right-4,(b.left+b.right)/2)),y=Math.max(A.top+4,Math.min(A.bottom-4,(b.top+b.bottom)/2)),h=topAt(x,y);return !h||e===h||e.contains(h)||h.contains(e)});
 if(ok){tCv=0;return false}
 if(++tCv<24)return true;tCv=0;
 if(!tFixed[ti]){tFixed[ti]=1;tScene=null;tShow(ti,1,true);return true}
 return true}
/* the voice: Ezekiel's, one file per step; silent until they've touched the tour */
var tAu=new Audio(),tSnd=true;try{tSnd=localStorage.getItem("ct_tour_snd")!=="0"}catch(x){}tAu.preload="none";tAu.addEventListener("error",function(){});
function tStop(){try{if(!tAu.paused)tAu.pause()}catch(x){}}
function tPlay(){tStop();var S=TS[ti];if(tExited||!tSnd||!tHeard||!S||!S.audio||!wide())return;try{tAu.src="/"+S.audio.replace(/^\/+/,"");var p=tAu.play();if(p&&p.catch)p.catch(function(){})}catch(x){}}
function tSndUI(){tsn.setAttribute("aria-pressed",tSnd?"true":"false");tsn.setAttribute("aria-label",tSnd?"Voice on. Tap to mute":"Voice off. Tap to hear it");tsn.title=tSnd?"Voice on":"Voice off";tsn.classList.toggle("off",!tSnd)}
tsn.addEventListener("click",function(){tHeard=true;tSnd=!tSnd;try{localStorage.setItem("ct_tour_snd",tSnd?"1":"0")}catch(x){}tSndUI();if(tSnd){if(tExited)tResume(ti);else tPlay()}else tStop()});tSndUI();
function tBuildChips(){tch.innerHTML="";tChips=[];var seen={};TS.forEach(function(S,i){if(!S.chapter||seen[S.chapter])return;seen[S.chapter]=1;var b=document.createElement("button");b.type="button";b.textContent=S.chapter;b.dataset.i=i;b.dataset.ch=S.chapter;if(S.glow)b.classList.add("gold");b.addEventListener("click",function(){tHeard=true;lift();if(tExited)tResume(i);else tShow(i,1)});tch.appendChild(b);tChips.push(b)});tch.hidden=!tChips.length}
function tChipOn(){var ch=TS[ti]&&TS[ti].chapter;tChips.forEach(function(b){var a=b.dataset.ch===ch;b.classList.toggle("on",a);b.setAttribute("aria-current",a?"step":"false")})}
function tText(i){var S=TS[i];tti.textContent=S.title;tbd.textContent=" "+S.read;tq.textContent=S.ask||"";tq.parentNode.hidden=!S.ask;
 tnn.textContent=(i+1)+" of "+TS.length;tpb.style.width=((i+1)/TS.length*100).toFixed(2)+"%";
 tbk.style.visibility=i>0?"visible":"hidden";TB.classList.toggle("gold",!!S.glow&&!tExited);var last=i>=TS.length-1;tnx.firstChild.nodeValue=last?"Start over":"Next";tnx.setAttribute("aria-label",last?"Start the tour over":"Next step");tChipOn()}
function tShow(i,dir,quiet,hops){i=Math.max(0,Math.min(TS.length-1,i));ti=i;if(tExited){tText(i);return}var S=TS[i],tok=++tTok;tText(i);if(!quiet)tPlay();
 if(!tReady||!tLoaded||!wide()||splashUp()||!live())return;tPrep();tRing.firstChild.textContent=i+1;ringOff();tRing.classList.toggle("gold",!!S.glow);if(!S.ring){if(tScene!==(S.scene||"home"))tEnter(S.scene||"home",tok,function(){});return}
 function go(){if(tok!==tTok)return;var t0=Date.now();(function look(){if(tok!==tTok)return;var e=tEls(i)[0];if(e){setTimeout(function(){tScroll(e)},40);return}
  if(Date.now()-t0<2600){setTimeout(look,150);return}
  /* this build doesn't show that part: skip it, the way they were going */
  hops=(hops||0)+1;if(hops>6)return;var j=i+(dir<0?-1:1);if(j>=0&&j<TS.length)tShow(j,dir,quiet,hops)})()}
 if(tScene===S.scene&&tEls(i).length)go();else tEnter(S.scene,tok,go)}
function lift(){if(splashUp()&&typeof window.ctSplashTap==="function"){var s=document.getElementById("spl");if(s.classList.contains("tap")){s.classList.remove("tap");window.ctSplashTap()}else if(window.ctSplashEnd)window.ctSplashEnd()}}
function tStep(dir){var first=!BOX.classList.contains("dkopen");BOX.classList.add("dkopen");if(first&&!tExited&&ti===0&&dir>0){tHeard=true;try{tShow(0,0)}catch(x){}return}tHeard=true;lift();if(tExited){var j=ti+dir;if(j>=TS.length)j=0;tResume(Math.max(0,j));return}if(dir>0&&ti>=TS.length-1){tShow(0,1);return}tShow(ti+dir,dir)}
tbk.addEventListener("click",function(){tStep(-1)});tnx.addEventListener("click",function(){tStep(1)});
document.addEventListener("keydown",function(e){if(!wide()||e.altKey||e.ctrlKey||e.metaKey)return;var t=e.target,tg=t&&t.tagName;if(tg==="INPUT"||tg==="TEXTAREA"||tg==="SELECT"||(t&&t.isContentEditable))return;
 if(t&&t.closest&&t.closest("#app")&&!tExited)return;
 if(e.key==="ArrowRight"){e.preventDefault();tStep(1)}else if(e.key==="ArrowLeft"){e.preventDefault();tStep(-1)}else if(e.key==="Escape"&&!tExited&&TB.contains(t)){tExit(true)}});
/* one height for the words (the tallest step), so Back and Next never jump; shrinks only when the window is short */
function tSize(){tbx.style.flex="";var c=tbx.cloneNode(true);c.style.cssText="position:absolute;visibility:hidden;left:0;top:0;min-height:0;max-height:none;overflow:visible;width:"+tbx.clientWidth+"px";TB.appendChild(c);var mx=0;
 TS.forEach(function(S){c.querySelector(".tti").textContent=S.title;c.querySelector(".tbd").textContent=" "+S.read;var q=c.querySelector(".tq");q.hidden=!S.ask;q.querySelector("b").textContent=S.ask||"";mx=Math.max(mx,c.offsetHeight)});c.remove();if(mx)tbx.style.flex="0 1 "+mx+"px"}
/* stop the guide: ring and dimming go; with the X, whatever the tour opened closes and the phone goes home and is theirs to tap */
function tExit(reset){if(tExited)return;tExited=true;tTok++;tStop();ringOff();H.classList.remove("ctdt-run");if(reset){try{tReset()}catch(x){}}tScene=null;
 try{var tg=document.getElementById("tapgo");if(tg){tg.remove();window.__ctTapped=1}}catch(x){}
 TB.classList.add("off");TB.classList.remove("gold");if(reset)setTimeout(function(){tnx.focus({preventScroll:true})},30)}
function tResume(i){tExited=false;tHeard=true;tFixed={};tCv=0;TB.classList.remove("off");tScene=null;tShow(i,1);setTimeout(function(){tnx.focus({preventScroll:true})},30)}
txb.addEventListener("click",function(){tExit(true)});
/* they tap the phone themselves, or ask Esther: the guide steps aside and leaves what they opened alone */
APP.addEventListener("pointerdown",function(e){if(e.isTrusted&&!tExited&&wide()&&!splashUp()&&!(e.target.closest&&e.target.closest("#spl,#tapgo")))tExit(false)},true);
var dkr=$("#dkr"),dkq=$("#dkq");if(dkr)dkr.addEventListener("mousedown",function(e){if(e.target.closest("button"))tExit(false)},true);
if(dkq)dkq.addEventListener("keydown",function(e){if(e.key==="Enter"&&dkr&&dkr.classList.contains("on"))tExit(false)},true);
/* Ezeke Dec 13: typing to Esther is working: the walk-through steps aside and the desk stays in the working state */
if(dkq)dkq.addEventListener("input",function(){if(!tExited)tExit(false)},true);
document.addEventListener("visibilitychange",function(){if(document.hidden)tStop()});
MQ.addEventListener&&MQ.addEventListener("change",function(){if(!wide()){tStop();ringOff()}else{tScene=null;tShow(ti,1,true)}});
addEventListener("resize",function(){clearTimeout(tSize._t);tSize._t=setTimeout(function(){if(tLoaded)tSize()},200)});
tText(0);
/* Ezeke Dec 13: in the back office the walk-through plays on the first two visits; from the third it opens straight to the working state, with the gold button there to play it again */
var boSkip=false;(function(){if(!/^\/backoffice\//.test(location.pathname))return;var k="ct_bo_visits",v=0;try{v=+localStorage.getItem(k)||0;if(!sessionStorage.getItem(k)){v++;localStorage.setItem(k,String(v));sessionStorage.setItem(k,"1")}}catch(x){}boSkip=v>2})();
var n=0,iv=setInterval(function(){n++;if((window.__ct&&window.__ct.go&&window.__ct.tab)||n>80){clearInterval(iv);setTimeout(function(){tReady=true;tScene=null;if(boSkip||(/(^|\.)claimtract\.app$/.test(location.hostname)&&document.getElementById("ctem1"))){tExit(false);tnx.firstChild.nodeValue="Play the walk-through";tnx.setAttribute("aria-label","Play the walk-through");tnx.title="Play the walk-through";return}tShow(ti,1,true);tFollow()},600)}},150);
fetch("/scratch/v/9/tour-steps.json",{cache:"no-cache"}).then(function(r){return r.ok?r.json():null}).then(function(j){if(!j||!j.steps||!j.steps.length)return;TS=j.steps;tLoaded=true;tBuildChips();tText(ti);tSize();if(tReady)tShow(ti,1,true)}).catch(function(){});
window.ctDeskTour={stop:function(){tExit(true)},go:function(i){tHeard=true;if(tExited)tResume(i);else tShow(i,1)},state:function(){return {why:tWhy,i:ti,n:TS.length,on:!tExited,scene:tScene,ready:tReady&&tLoaded}}};
});
})();
