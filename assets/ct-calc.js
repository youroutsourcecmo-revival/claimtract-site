/* Dec 24 (Ezekiel): the projection calculator engine. Pure math, no screen. Two answers drive everything: claims a month today (C0) and tickets a working day (D).
   Growth is never typed in: it comes out of the funnel and compounds (every claim brings 12 articles, articles bring views, contacts bring shares, contacts bring claims),
   and is capped by what one adjuster can handle. Every figure is an ESTIMATE; the stage rates are assumptions from two outside brains and his own field pace, to be replaced by real data. */
(function(){
var W=21.67; /* working days a month, 5-day week */
/* Ticket response presets. scan, chat, contact, book, show, write = share of the previous stage. */
var PRE={
 cautious:{n:'Cautious',scan:.10,chat:.40,contact:.55,book:.60,show:.80,write:.55,art:.002},
 middle:{n:'Middle',scan:.10,chat:.55,contact:.70,book:.65,show:.80,write:.55,art:.00375},
 founder:{n:'Founder pace',scan:.22,chat:.70,contact:.75,book:.70,show:.85,write:.85,art:.006}};
/* views per article per day by age in months (1 = month it is written) */
var VIEW=[0,0,.02,.05,.08,.11,.13,.145,.155,.165,.17];
var SH={s0:.15,s1:.10,s2:.08,s3:.065,conv:.1875}; /* viewers per contact (S0), then per viewer of the level before; viewer to contact */
var OPEN=.02; /* article views that open the video */
function vr(age){return VIEW[Math.min(age,VIEW.length-1)]}
/* run(c0, d, preset, opt) -> {rows:[month 0..12], growth, cap}. Month 0 is today. */
function run(c0,d,preset,opt){opt=opt||{};var P=PRE[preset]||PRE.middle,cap=opt.cap||Math.max(15,3*c0),T=d*W,rows=[],A=[0],C=[c0],B=[0],I=[0],S0=[0],S1=[0],S2=[0],S3=[0];
 rows.push({m:0,claims:c0,added:0,contacts:0,booked:0,inspections:0,scans:0,scansDay:0,s0:0,s1:0,s2:0,s3:0,doors:0,articles:12*c0,views:0,growth:0});
 for(var m=1;m<=12;m++){
  var scans=T*P.scan,Nt=scans*P.chat*P.contact;
  A[m]=12*C[m-1]; /* articles written this month come from last month's claims (month 1 uses today's) */
  var views=0;for(var k=1;k<=m;k++)views+=A[k]*vr(m-k+1);
  var viewsMonth=views*30,Na=viewsMonth*OPEN*.25*.75*(P.art/.00375);
  var seed=Nt+Na;S0[m]=seed*SH.s0;S1[m]=(S0[m-1]||0)*SH.s1/SH.s0*SH.s0;S1[m]=(S0[m-1]||0)*SH.s1;S2[m]=(S1[m-1]||0)*SH.s2;S3[m]=(S2[m-1]||0)*SH.s3;
  var shareViewers=S0[m]+S1[m]+S2[m]+S3[m],Ns=shareViewers*SH.conv*(P.art/.00375);
  var N=Nt+Na+Ns;B[m]=N*P.book;I[m]=P.show*(.5*B[m]+.5*(B[m-1]||0));
  var Q=Math.min(cap-c0,I[m]*P.write);C[m]=c0+Q;
  var doors=scans+shareViewers+viewsMonth*OPEN;
  rows.push({m:m,claims:C[m],added:Q,contacts:N,booked:B[m],inspections:I[m],scans:scans,scansDay:scans/W,s0:S0[m],s1:S1[m],s2:S2[m],s3:S3[m],doors:doors,articles:12*C[m],views:views,growth:C[m]/C[m-1]-1});
 }
 var g=Math.pow(rows[12].claims/c0,1/12)-1;return {rows:rows,growth:g,cap:cap,preset:preset}}
var API={run:run,presets:PRE,days:W};if(typeof window!=="undefined")window.ctCalc=API;
if(typeof module!=="undefined")module.exports=API;
})();
