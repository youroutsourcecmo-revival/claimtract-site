/* Contractor binder mock-up (Dec 11, founder's rules): the one sample story all three phones draw from.
   Rule: everything Marcus sends goes to Cedric only, and everything Gloria sends goes to Cedric only. Cedric decides who else sees it.
   Steps (index = voice slot vo-NN minus 1): 0 Cedric picks three roofers in Settings › Contractors · 1 offer · 2 picked: a text from Cedric's
          business number lands on Marcus's lock screen (+ Cedric's alert) · 3 the text in Marcus's Messages, link preview · 4 the link opens
          Marcus's card in his phone's browser · 5 save + alerts · 6 lock-screen alerts · 7 the claim folder · 8 photos + estimate · 9 voice note
          from the truck · 10 Cedric decides · 11 Gloria sees what Cedric shared · 12 it all filed itself into Cedric's Drive · 13 Gloria adds
          a photo, Cedric decides · 14 Marcus sees what Cedric shared · 15 Cedric's voice note · 16 the claim's team · 17 direct chat switch · 18 on.
   Sample only: nothing is sent, saved or texted. */
(function(){
'use strict';
var S={
 CPICK:0,OFFER:1,PICKED:2,THREAD:3,CARD:4,SAVE:5,ALERTS:6,OPEN:7,SEND:8,VOICE:9,ROUTE:10,GSEES:11,DRIVE:12,GADD:13,MSEES:14,CVOICE:15,TEAM:16,SWITCH:17,DIRECT:18,
 /* step 0: Cedric picks three roofers for Gloria from Settings › Contractors (the app's own screen) */
 ROOF:[{id:'bay',n:'Bayline Roofing',w:'roofing · your contractor · Jacksonville'},{id:'tide',n:'Tidewater Roof & Tarp',w:'roofing · shared directory · Jacksonville'},{id:'marsh',n:'Marsh Point Roofing',w:'roofing · shared directory · Orlando'}],
 INTRO:'Hey, it’s Cedric. I want to introduce you to Gloria. I gave her your name, along with a few others, and she chose you. Please take good care of my client. If you have any questions or concerns, follow the steps here to keep everything in one place.',
 WHY:'Cedric can help you get paid the right amount. Every photo, estimate and note you add here helps the claim.',
 ASK:'Upload photos, documents, estimates, anything Cedric needs to know.',
 PHOTOS:['/assets/claimphotos/roof1.jpg','/assets/claimphotos/roof2.jpg','/assets/claimphotos/roof3.jpg'],
 GPHOTO:'/assets/claimphotos/ceiling2.jpg',
 ADDR:'2214 Seaside Ave, Atlantic Beach, FL 32233',
 LINK:'claimtract.com/c/bayline-cl041722',
 /* the text ClaimTract sends from Cedric's business number the second Gloria picks Bayline (one text, one link, no app) */
 TEXT:'Hi, it’s Cedric Moore, public adjuster. Gloria Grant picked Bayline Roofing for her wind claim. Here’s everything you need: ',
 LTITLE:'Cedric Moore · Gloria Grant’s roof',
 SAID:'I’m in the truck, can’t type. The insurance adjuster just called me about the ridge. They want to know if the decking is soft all the way across. It is, about twelve feet. I’ll put it in the estimate.',
 ITEMS:{
  cam:{k:'cam',label:'Roof photos, 3',short:'the roof photos',doc:'Roof photos, 3'},
  scan:{k:'scan',label:'Estimate, 3 pages',short:'the estimate',doc:'Estimate, 3 pages (scanned)'},
  mic:{k:'mic',label:'Voice note, 0:38',short:'the voice note',doc:'Voice note, 0:38, written out'}},
 ORDER:['cam','scan','mic'],
 ASKS:[['cam','Photos of the back slope'],['scan','Your repair estimate'],['mic','Anything Cedric needs to know']],
 FILED:'Filed to Gloria’s Wind claim · sent to Cedric',
 /* everything files itself into the adjuster's own Drive, by claim, source and type */
 DROOT:'Drive › ClaimTract › Gloria Grant · Wind',
 DSUB:{cam:'Bayline Roofing › Photos',scan:'Bayline Roofing › Estimates',mic:'Bayline Roofing › Voice notes',g:'Gloria › Photos',cv:'Cedric › Voice notes'},
 dpath:function(x){return S.DROOT+' › '+S.DSUB[x]},
 /* Cedric's voice note to Marcus (and Gloria, if Cedric adds her) */
 CSAID:'Marcus, when you tarp, check the flashing above the bedroom window. Gloria’s ceiling is dripping right there. I’m getting a water mitigation company out today.',
 cvSent:function(k,c){return k>S.CVOICE||(k===S.CVOICE&&!!c)},
 /* the claim's team: every contractor around Gloria's claim, each with their own chat, Share or Keep, and Drive folder */
 CREW:[{i:'MR',n:'Marcus Reyes',co:'Bayline Roofing',w:'roof · Wind',st:'Tarp Thursday 9 AM'},
  {i:'EL',n:'Eric Lund',co:'DryRight Restoration',w:'water mitigation · Wind',st:'On the way · 2:10 PM',nw:1},
  {i:'LO',n:'Luis Ortega',co:'Coastal Air & Heat',w:'HVAC · HVAC claim',st:'Report Monday'},
  {i:'+',n:'Kitchen cabinets',co:'',w:'Kitchen claim',st:'2 offered · waiting on Gloria to pick',wait:1}],
 DEF:{cam:'share',scan:'share',mic:'keep'},
 /* what Marcus has sent by step k (taps = buttons tapped during steps 6 and 7) */
 sent:function(k,taps){taps=taps||[];if(k<S.SEND)return [];if(k===S.SEND)return ['cam','scan'].filter(function(x){return taps.indexOf(x)>=0});
  if(k===S.VOICE)return ['cam','scan'].concat(taps.indexOf('mic')>=0?['mic']:[]);return S.ORDER.slice()},
 /* Cedric's choice for each of Marcus's items: 'share' (with Gloria) or 'keep' (with Cedric) */
 dec:function(k,d){d=d||{};if(k<S.ROUTE)return {};if(k===S.ROUTE)return d;var o={};S.ORDER.forEach(function(x){o[x]=d[x]||S.DEF[x]});return o},
 /* Gloria's photo: shared with Marcus? */
 gdec:function(k,g){if(k<S.GADD)return null;if(k===S.GADD)return g||null;return g||'share'},
 /* Marcus and Cedric's chat, the same on both phones. who: 'm' Marcus, 'c' Cedric */
 marcusCedric:function(k,sent,gd,cvs){var a=[];if(k<S.OPEN)return a;
  a.push({sy:1,t:'Gloria Grant picked Bayline Roofing. This is your claim folder for her Wind claim. No app, no sign-in.'});
  a.push({who:'c',t:'Marcus, thanks for taking Gloria’s roof. Before the insurance adjuster comes Friday at 1, send me photos of the back slope and your estimate. Everything you add here comes to me and helps the claim.',at:'9:44 AM'});
  (sent||[]).forEach(function(x){a.push({who:'m',item:x,at:x==='cam'?'10:12 AM':x==='scan'?'10:31 AM':'11:52 AM'})});
  if(k>=S.MSEES&&gd==='share'){a.push({who:'c',gitem:1,at:'1:05 PM'});a.push({who:'c',t:'Marcus, Gloria sent this from inside. Water came in by the bedroom window again. Check the flashing above that window when you tarp.',at:'1:06 PM'})}
  if(S.cvSent(k,cvs))a.push({who:'c',cvn:1,at:'1:20 PM'});
  if(k>=S.DIRECT)a.push({sy:1,t:'Cedric let you and Gloria talk directly. Cedric sees that chat too.'});
  return a},
 /* Gloria and Marcus's direct chat (only once Cedric turns it on) */
 gloriaMarcus:function(k){if(k<S.DIRECT)return [];return [
  {sy:1,t:'Cedric connected Gloria Grant and Marcus Reyes of Bayline Roofing. Cedric sees this chat too.'},
  {who:'m',t:'Hi Gloria, it’s Marcus from Bayline Roofing. I can put the tarp on Thursday at 9. Can you leave the side gate open?',at:'2:05 PM'},
  {who:'g',t:'Yes, I’ll leave it open. Thank you, Marcus.',at:'2:09 PM'}]}
};
window.CTS=S;
})();
