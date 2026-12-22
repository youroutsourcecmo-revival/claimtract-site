/* ClaimTract sample cast (DRAFT, not wired to anything live). One source for every sample number.
   Demo data only: estimate, never a promise. 30-day window, month 12, middle case, merged from Gemini and ChatGPT research. */
(function(root){
var TODAY='2026-12-22';
var ADJ={name:'Sample Adjuster',license:'W123456',city:'Jacksonville',state:'FL'};
/* the 12 named people (open conversations at the Front Desk) */
var NAMED=[
['H01','Maria Lopez','Jacksonville','32210','Roof leak','code','Prospect',0,'Sent a photo','Dec 22'],
['H02','James Carter','Jacksonville','32216','Burst pipe','website','Active claim',0,'','Dec 21'],
['H03','Susan Miller','Orange Park','32073','A/C leak','share','Booked',0,'','Dec 20'],
['H04','David Wilson','Jacksonville','32205','Wind damage','text','Prospect',0,'Asked for a human','Dec 21'],
['H05','Angela Davis','Jacksonville','32211','Ceiling stain','website','Prospect',1,'Typing now','Dec 22'],
['H06','Robert Taylor','Jacksonville','32257','Water damage','code','Active claim',0,'','Dec 22'],
['H07','Linda Martinez','Middleburg','32068','Roof damage','share','Prospect',0,'','Dec 19'],
['H08','Michael Brown','Jacksonville','32207','Denied water damage','website','Prospect',0,'','Dec 20'],
['H09','Patricia Johnson','Jacksonville','32225','Roof leak','text','Prospect',0,'','Dec 22'],
['H10','Christopher Garcia','Fleming Island','32003','Plumbing leak','share','Booked',0,'','Dec 21'],
['H11','Barbara Anderson','Jacksonville','32244','Interior water damage','website','Active claim',0,'','Dec 22'],
['H12','Kevin Thomas','Jacksonville','32218','Hail or wind concern','code','Prospect',0,'','Dec 22']];
var CONTRACTORS=[
['C01','Atlantic Roof & Restoration','Roofing','H01'],['C02','First Coast Drying','Water mitigation','H02'],
['C03','Orange Park Mechanical','A/C','H03'],['C04','River City Roofing','Roofing','H07'],['C05','Coastal Air Assessment','Air quality','H06']];
/* 30-day totals that the tiles show (month 12, middle case) */
var T={pieces:400,views:1800,viewsPerDay:60,calls:26,booked:12,scans:12,leads:27,textOpens:14,s1:12,s2:5,s3:1,articles:600,facebook:600,instagram:600,google:600};
/* who was found, first door: website 25, codes 11, text cards 13, shares 18 = 67. Assisted touches: website 2, codes 1, text 1 (four people who came through a second door) */
var FIRST={website:25,code:11,text:13,share:18};
var ASSIST={website:2,code:1,text:1,share:0};
/* twelve-month history, month 12 equals the tiles */
var S={
 viewsPerDay:[3,6,10,15,21,27,33,39,45,51,56,60],
 pieces:[300,350,400,400,400,400,400,400,400,400,400,400],
 scans:[9,10,12,12,12,12,12,12,12,12,12,12],
 leads:[2,4,6,8,11,14,17,20,22,24,26,27],
 textOpens:[7,9,10,11,12,12,13,13,14,14,14,14],
 shares:[2,4,6,8,10,11,13,14,15,16,17,18],
 calls:[3,5,7,10,12,15,17,20,22,24,25,26],
 booked:[1,2,3,4,5,6,8,9,10,11,12,12]};
function found(){return FIRST.website+FIRST.code+FIRST.text+FIRST.share}
function tiles(){var f=found();return {found:f,foundByDoor:{website:FIRST.website,code:FIRST.code,text:FIRST.text,share:FIRST.share},
 views:T.views,viewsPerDay:T.viewsPerDay,calls:T.calls,booked:T.booked,scans:T.scans,pieces:T.pieces,leads:T.leads,textOpens:T.textOpens,
 s1:T.s1,s2:T.s2,s3:T.s3,articles:T.articles,facebook:T.facebook,instagram:T.instagram,google:T.google}}
function frontDesk(){var all=NAMED.length,live=NAMED.filter(function(p){return p[7]===1}).length,pros=NAMED.filter(function(p){return p[6]==='Prospect'}).length;
 return {all:all,live:live,prospects:pros,typing:NAMED.filter(function(p){return p[8]==='Typing now'}).length,photo:NAMED.filter(function(p){return p[8]==='Sent a photo'}).length,human:NAMED.filter(function(p){return p[8]==='Asked for a human'}).length}}
var api={TODAY:TODAY,ADJ:ADJ,NAMED:NAMED,CONTRACTORS:CONTRACTORS,T:T,FIRST:FIRST,ASSIST:ASSIST,S:S,found:found,tiles:tiles,frontDesk:frontDesk};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ctCast=api})(typeof window!=='undefined'?window:this);
