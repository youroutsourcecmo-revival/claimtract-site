/* Contractor binder mock-up (Dec 11): the one sample story all three phones draw from.
   Steps: 0 offer · 1 picked (Tony's text + Cedric's alert) · 2 Tony's card · 3 Tony opens the binder · 4 the job
          5 Tony sends · 6 it lands with Cedric · 7 Cedric answers Tony · 8 the switch (off) · 9 direct chat (on) · 10 Cedric reads their chat.
   Sample only: nothing is sent, saved or texted. */
(function(){
'use strict';
var S={
 OFFER:0,PICKED:1,CARD:2,OPEN:3,JOB:4,SEND:5,LAND:6,REPLY:7,SWITCH:8,DIRECT:9,READ:10,
 INTRO:'Hey, it\u2019s Cedric. I want to introduce you to Gloria. I gave her your name, along with a few others, and she chose you. Please take good care of my client. If you have any questions or concerns, follow the steps here to keep everything in one place.',
 PHOTOS:['/assets/claimphotos/roof1.jpg','/assets/claimphotos/roof2.jpg','/assets/claimphotos/roof3.jpg'],
 ADDR:'2214 Seaside Ave, Atlantic Beach, FL 32233',
 LINK:'claimtract.com/c/bayline-cl041722',
 VOICE:'Back slope has lifted shingles in three spots and soft decking by the vent. Underlayment is torn under the ridge.',
 ITEMS:{
  cam:{k:'cam',label:'Roof photos, 3',doc:'Tony: roof photos, 3'},
  mic:{k:'mic',label:'Voice note, 0:42',doc:'Tony: voice note, 0:42, written out'},
  scan:{k:'scan',label:'Estimate, 3 pages',doc:'Tony: estimate, 3 pages (scanned)'}},
 ORDER:['cam','mic','scan'],
 ASKS:[['cam','Photos of the back slope'],['mic','Notes on the decking and underlayment'],['scan','Your repair estimate']],
 FILED:'Filed to Gloria’s Wind claim',
 /* what has been sent by Tony at step k (the viewer passes the taps made during step 4) */
 sent:function(k,taps){if(k>=S.LAND)return S.ORDER.slice();if(k===S.SEND)return S.ORDER.filter(function(x){return (taps||[]).indexOf(x)>=0});return []},
 /* Tony and Cedric's chat, the same on both phones. me = Tony */
 tonyCedric:function(k,sent){var a=[];if(k<S.OPEN)return a;
  a.push({sy:1,t:'Gloria Grant picked Bayline Roofing. This is your contractor binder for her Wind claim. No app, no sign-in.'});
  a.push({who:'c',t:'Tony, thanks for taking Gloria’s roof. Before the insurance adjuster comes Friday at 1, I need photos of the back slope, your notes on the decking, and your estimate. Everything you send here goes straight into her claim.',at:'9:44 AM'});
  (sent||[]).forEach(function(x){a.push({who:'t',item:x,at:x==='cam'?'10:12 AM':x==='mic'?'10:14 AM':'10:31 AM'})});
  if(k>=S.REPLY){a.push({who:'c',t:'Got all three, Tony. The estimate matches what I saw. Can you meet the insurance adjuster on the roof Friday at 1?',at:'10:40 AM'});
   a.push({who:'t',t:'Yes. I’ll be there at 12:45 with a ladder.',at:'10:42 AM'})}
  if(k>=S.DIRECT)a.push({sy:1,t:'Cedric let you and Gloria talk directly. Cedric sees that chat too.'});
  return a},
 /* Gloria and Tony's direct chat (only once Cedric turns it on). me = whoever holds the phone */
 gloriaTony:function(k){if(k<S.DIRECT)return [];return [
  {sy:1,t:'Cedric connected Gloria Grant and Tony Reyes of Bayline Roofing. Cedric sees this chat too.'},
  {who:'t',t:'Hi Gloria, it’s Tony from Bayline Roofing. I can put the tarp on Thursday at 9. Can you leave the side gate open?',at:'11:05 AM'},
  {who:'g',t:'Yes, I’ll leave it open. Thank you, Tony.',at:'11:09 AM'}]}
};
window.CTS=S;
})();
