/* Dec 24 (Ezekiel): the projection calculator engine. Pure math, no screen.
   Two answers drive it: claims a month today (C0) and door tickets per working day (D). Growth is never typed in: it comes out of the funnel.
   Rates: ChatGPT's second pass (given the ticket words and why the ticket works), the founder's own pace (about 6 claims per 100 tickets), and his 590-page data (0.17 real views per page a day).
   Every figure is an ESTIMATE; the stage rates are assumptions to be replaced by the adjuster's own results. */
(function(){
var W=21.67;
/* three settings of the ticket path: scan, chat, contact (photo or number), booked, inspected, claim written. Product = ticket to claim. */
var PRE={
 careful:{n:'Careful',scan:.25,chat:.75,contact:.70,book:.55,show:.75,write:.40,s0:.25,s1:.15,s2:.10,s3:.05,sh:.10,art:.08,idx:[.0,.05,.20,.45,.70,.90]},
 likely:{n:'Likely',scan:.35,chat:.85,contact:.75,book:.65,show:.85,write:.50,s0:.60,s1:.35,s2:.25,s3:.15,sh:.25,art:.17,idx:[.10,.30,.60,.85,1]},
 strong:{n:'Strong',scan:.38,chat:.90,contact:.80,book:.65,show:.85,write:.50,s0:1.0,s1:.50,s2:.35,s3:.25,sh:.35,art:.25,idx:[.20,.50,.80,1]}};
var SHARE_CONTACT=.70, ART_CONTACT=.003, OPEN=.30, RAMP=[.6,.8]; /* ticket results build over the first two months */
function idx(P,age){var a=P.idx;return age<a.length?a[age]:1}
function run(c0,d,preset,opt){opt=opt||{};var P=PRE[preset]||PRE.likely,cap=opt.cap||Math.max(30,Math.round(c0*3)),capSys=Math.max(0,cap-c0),T=d*W,rows=[],C=[c0],A=[];
 rows.push({m:0,claims:c0,added:0,demand:0,waiting:0,contacts:0,booked:0,inspections:0,scans:0,scansDay:0,cT:0,cA:0,cS:0,s0:0,s1:0,s2:0,s3:0,doors:0,articles:12*c0,newArticles:0,views:0,growth:0,capped:false});
 var tp=P.scan*P.chat*P.contact*P.book*P.show*P.write;
 for(var m=1;m<=12;m++){
  var ramp=m<=RAMP.length?RAMP[m-1]:1,tickets=T*ramp,scans=tickets*P.scan,Nt=scans*P.chat*P.contact;
  A[m]=12*C[m-1]; /* articles published this month come from the claims of last month (month 1: today's) */
  var vday=0;for(var k=1;k<=m;k++)vday+=A[k]*P.art*idx(P,m-k);
  var vmo=vday*30,Na=vmo*ART_CONTACT;
  var s0=C[m-1]*P.s0,s1=s0*P.s1,s2=s1*P.s2,s3=s2*P.s3,opens=s0+s1+s2+s3,Ns=opens*P.sh*SHARE_CONTACT;
  var N=Nt+Na+Ns,booked=N*P.book,insp=booked*P.show,raw=insp*P.write,sys=Math.min(capSys,raw);
  C[m]=c0+sys;
  var served=raw>0?N*(sys/raw):0;
  rows.push({m:m,claims:C[m],added:sys,demand:raw,waiting:Math.max(0,N-served),contacts:N,cT:Nt,cA:Na,cS:Ns,booked:raw>0?booked*(sys/raw):0,inspections:raw>0?insp*(sys/raw):0,scans:scans,scansDay:scans/W,s0:s0,s1:s1,s2:s2,s3:s3,doors:scans+opens+vmo*OPEN,articles:12*C[m],newArticles:A[m],views:vday,growth:C[m]/C[m-1]-1,capped:raw>capSys+1e-9,ticketsCanStop:raw>capSys&&T>0?d*(1-capSys/raw):0});
 }
 return {rows:rows,growth:Math.pow(rows[12].claims/c0,1/12)-1,cap:cap,preset:preset,perHundred:tp*100}}
var API={run:run,presets:PRE,days:W};
if(typeof window!=="undefined")window.ctCalc=API;
if(typeof module!=="undefined")module.exports=API;
})();
