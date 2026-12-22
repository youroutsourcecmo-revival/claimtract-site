const c=require('./ct-cast.js');let bad=0;function ok(n,x){if(!x){bad++;console.log('FAIL',n)}else console.log('ok  ',n)}
const t=c.tiles(),fd=c.frontDesk(),S=c.S,T=c.T;
ok('door split adds up to the headline',t.foundByDoor.website+t.foundByDoor.code+t.foundByDoor.text+t.foundByDoor.share===t.found);
ok('headline is 67',t.found===67);
ok('shares S1+S2+S3 equal the share door',T.s1+T.s2+T.s3===c.FIRST.share);
ok('first-touch plus assists equals each door tile (leads, scans, text opens)',c.FIRST.website+c.ASSIST.website===T.leads&&c.FIRST.code+c.ASSIST.code===T.scans&&c.FIRST.text+c.ASSIST.text===T.textOpens);
ok('views a day times 30 equals views',T.viewsPerDay*30===T.views);
ok('calls are 0.8 to 1.6 percent of views (skeptic check)',T.calls/T.views>=0.008&&T.calls/T.views<=0.016);
ok('scans are 1.5 to 5 percent of pieces out',T.scans/T.pieces>=0.015&&T.scans/T.pieces<=0.05);
ok('website leads are 1 to 3 percent of views',T.leads/T.views>=0.01&&T.leads/T.views<=0.03);
ok('bookings are no more than calls',T.booked<=T.calls);
ok('second share is under half of first, third under half of second',T.s2<=T.s1*0.5&&T.s3<=T.s2*0.5);
ok('articles equal posts on each network',T.articles===T.facebook&&T.facebook===T.instagram&&T.instagram===T.google);
ok('month 12 history equals the tiles',S.viewsPerDay[11]===T.viewsPerDay&&S.pieces[11]===T.pieces&&S.scans[11]===T.scans&&S.leads[11]===T.leads&&S.textOpens[11]===T.textOpens&&S.shares[11]===T.s1+T.s2+T.s3&&S.calls[11]===T.calls&&S.booked[11]===T.booked);
ok('every history line has twelve months',Object.values(S).every(a=>a.length===12));
ok('history never jumps down more than 10 percent (except by design)',Object.values(S).every(a=>a.every((v,i)=>i===0||v>=a[i-1]*0.9)));
ok('search lag: month 1 views are under 10 a day',S.viewsPerDay[0]<10);
ok('Front Desk all equals named people (12)',fd.all===12&&c.NAMED.length===12);
ok('Live now is 0 to 2 on an ordinary week',fd.live<=2);
ok('Live now equals people marked live',fd.live===c.NAMED.filter(p=>p[7]===1).length);
ok('prospects equal people at stage Prospect',fd.prospects===c.NAMED.filter(p=>p[6]==='Prospect').length);
ok('every contractor is on a named homeowner',c.CONTRACTORS.every(k=>c.NAMED.some(p=>p[0]===k[3])));
ok('no contractor name or text carries a dollar sign',JSON.stringify(c.CONTRACTORS).indexOf('$')<0);
ok('no forbidden word anywhere (free, binder, guarantee)',!/\bfree\b|binder|guarantee/i.test(JSON.stringify(c)));
console.log(bad?('FAILED '+bad):'ALL PASS');process.exit(bad?1:0)
