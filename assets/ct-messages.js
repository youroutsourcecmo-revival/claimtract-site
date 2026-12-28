/* captions on for every spoken video and Esther voice (Dec 11): assets/ct-captions.js */
(function(){[window,window.parent].forEach(function(w){try{var d=w.document;if(w.__ctCap||d.getElementById('ctcap-js'))return;var s=d.createElement('script');s.id='ctcap-js';s.src='/assets/ct-captions.js?v=1220c';(d.head||d.documentElement).appendChild(s)}catch(e){}})})();
/* ClaimTract Messages: Live + My People + Clients in one place, like iPhone Messages (ruling Dec 4).
   Red dot = new lead (My People), yellow = client. One evergreen chat per homeowner, the assistant's lines included.
   Real mode reads /api/app/messages (Atlas); the sample shows made-up homeowners. */
(function () {
  'use strict';
  var C = window.__ct; if (!C || !C.reg) return;
  function st() { try { return C.state() || {}; } catch (e) { return {}; } }
  function real() { var s = st(); return !!(s.R && s.ME) && !/[?&]demo=/.test(location.search); }
  function first() { var m = st().ME, p = m && m.profile; return (p && (p.first_name || (p.name || '').split(' ')[0])) || (m && real() && String(m.name || (m.user && m.user.name) || '').split(' ')[0]) || 'Cedric'; }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* Ezeke Dec 13: three new leads waiting in My People, each already worked through with the assistant before the adjuster arrives
     (name, what happened, what they did next, a photo, phone and email). src says where it started. sc = how the homeowner answers
     when the adjuster writes, a few seconds later, one line per message the adjuster sends. */
  var NEWL = [
    { id: 'L1', nw: 1, phone: '(904) 555-0187', src: 'door', name: 'Denise Walker', city: 'Arlington', addr: '7412 Merrill Rd, Jacksonville, FL 32277', at: '8:05 AM', kind: 'lead', unread: 1, live: 0, last: 'Done, it\'s on my home screen.',
      msgs: [['n', 'Started from your direct marketing piece. Denise scanned the QR code.'], ['a', 'I\'m sorry you\'re dealing with this. I\'m Cedric\'s assistant. Who am I talking to?'], ['h', 'Denise Walker.'], ['a', 'Thanks, Denise. Tell me what happened.'], ['h', 'There was water all over the bottom of my kitchen sink cabinet this morning. The pipe was dripping.'], ['a', 'When you found it, what did you do next?'], ['h', 'I shut the valve under the sink and mopped it up. My neighbor tightened the pipe.'], ['a', 'Good thinking. Looking under the sink now, can you still see a stain or a soft spot?'], ['h', 'The bottom of the cabinet is swollen and there\'s a dark ring.'], ['a', 'Could you take a photo of it from where you\'re standing?'], ['h', '[photo]', '/assets/claimphotos/sink-cabinet.jpg'], ['a', 'Thank you. In case Cedric can\'t jump in right away, what\'s the best number and email for you?'], ['h', '(904) 555-0187, denise.walker@example.com'], ['a', 'Got it. Here\'s how this starts. Cedric is licensed by Florida\'s Department of Financial Services and reviews every one personally to see if there\'s something here. If there is, you\'ll get a notification right here, usually within the hour, sometimes up to 24 hours depending on the time of day.'], ['a', 'So you don\'t miss it, save this chat to your home screen. One tap brings you right back here, with your photos and your story, the moment Cedric replies.'], ['a', 'iPhone: tap the Share button at the bottom of Safari, then Add to Home Screen. Android: tap the three dots at the top of Chrome, then Add to Home screen.'], ['h', 'Done, it\'s on my home screen.']],
      sc: [['Hi Cedric, thanks for getting back to me so fast. Here it is in better light.', '/assets/claimphotos/wet-floor.jpg'], ['I\'m home after 2 today, or anytime tomorrow.'], ['That works. I\'ll keep the valve off until you see it.']] },
    { id: 'L2', nw: 1, phone: '(904) 555-0163', src: 'web', name: 'Robert Hayes', city: 'Riverside', addr: '1847 Herschel St, Jacksonville, FL 32205', at: '7:40 AM', kind: 'lead', unread: 1, live: 0, last: 'Done, it\'s on my home screen.',
      msgs: [['n', 'Started on your website. Robert tapped Talk to us on your page.'], ['a', 'I\'m sorry about the storm. I\'m Cedric\'s assistant. Who am I talking to?'], ['h', 'Robert Hayes.'], ['a', 'Thanks, Robert. Tell me what happened.'], ['h', 'The wind took some shingles Tuesday night. Now there\'s a water spot on the bedroom ceiling.'], ['a', 'What did you do after you saw it?'], ['h', 'A roofer put a tarp on Wednesday. I put a bucket under the spot.'], ['a', 'Good. No need to go up on the roof. Could you take a photo of the house from the street, and one of the ceiling?'], ['h', '[photo]', ['/assets/claimphotos/house.jpg', '/assets/claimphotos/ceiling2.jpg']], ['a', 'Thank you. In case Cedric can\'t jump in right away, what\'s the best number and email for you?'], ['h', 'rhayes@example.com'], ['a', 'Thanks, Robert. Could I get a phone number too? Cedric may be up on a roof when you write, and a quick chat can be faster.'], ['h', 'Sure, (904) 555-0163.'], ['a', 'Got it. Here\'s how this starts. Cedric is licensed by Florida\'s Department of Financial Services and reviews every one personally to see if there\'s something here. If there is, you\'ll get a notification right here, usually within the hour, sometimes up to 24 hours depending on the time of day.'], ['a', 'So you don\'t miss it, save this chat to your home screen. One tap brings you right back here, with your photos and your story, the moment Cedric replies.'], ['a', 'iPhone: tap the Share button at the bottom of Safari, then Add to Home Screen. Android: tap the three dots at the top of Chrome, then Add to Home screen.'], ['h', 'Done, it\'s on my home screen.']],
      sc: [['Hey, thanks for reaching out. Rain is supposed to come back Thursday, so I\'m glad you answered.'], ['Saturday morning is best for me. My wife will be home too.'], ['Great, see you then. I\'ll leave the side gate open.']] },
    { id: 'L3', nw: 1, phone: '(904) 555-0129', src: 'share', name: 'Angela Brooks', city: 'San Marco', addr: '1520 Hendricks Ave, Jacksonville, FL 32207', at: '6:52 AM', kind: 'lead', unread: 1, live: 0, last: 'Done, it\'s on my home screen.',
      msgs: [['n', 'Started from a share. Rita Vance sent Angela your card.'], ['a', 'Hi, Rita said you might reach out. I\'m Cedric\'s assistant. Who am I talking to?'], ['h', 'Angela Brooks.'], ['a', 'Thanks, Angela. Tell me what happened.'], ['h', 'My dishwasher leaked overnight. The kitchen floor was wet all the way to the hallway.'], ['a', 'I\'m sorry. What did you do next?'], ['h', 'I turned the water off and dried it with towels. A plumber replaced the hose yesterday.'], ['a', 'Good. Looking at the floor today, can you see anything lifting, gaps or a stain?'], ['h', 'Some boards near the dishwasher are lifting at the edges.'], ['a', 'Could you take a photo of those boards?'], ['h', '[photo]', '/assets/claimphotos/kitchen-floor.jpg'], ['a', 'Thank you. In case Cedric can\'t jump in right away, what\'s the best number and email for you?'], ['h', '(904) 555-0129, angela.brooks@example.com'], ['a', 'Got it. Here\'s how this starts. Cedric is licensed by Florida\'s Department of Financial Services and reviews every one personally to see if there\'s something here. If there is, you\'ll get a notification right here, usually within the hour, sometimes up to 24 hours depending on the time of day.'], ['a', 'So you don\'t miss it, save this chat to your home screen. One tap brings you right back here, with your photos and your story, the moment Cedric replies.'], ['a', 'iPhone: tap the Share button at the bottom of Safari, then Add to Home Screen. Android: tap the three dots at the top of Chrome, then Add to Home screen.'], ['h', 'Done, it\'s on my home screen.']],
      sc: [['Hi! Rita said you\'d answer fast, and you did.'], ['I\'m working from home this week, so any afternoon is fine.'], ['Thank you so much. I\'ll let Rita know you reached out.']] },
    { id: 'L4', nw: 1, phone: '(305) 555-0142', src: 'door', name: 'Luis Medina', city: 'Aventura', addr: '19501 NE 26th Ave, Aventura, FL 33180', at: '7:18 AM', kind: 'lead', unread: 1, live: 0, last: 'Scanned your direct marketing piece.',
      msgs: [['n', 'Direct marketing piece scanned in Aventura. Luis opened your card.'], ['a', 'Hi Luis, I\'m Cedric\'s assistant. Did something happen at your home?'], ['h', 'Scanned your direct marketing piece.']],
      sc: [['Water came through the hallway ceiling last week.'], ['Anytime after 4 works for me.'], ['Great, see you then.']] },
    { id: 'L5', nw: 0, phone: '(904) 555-0171', src: 'door', name: 'Mary Hughes', city: 'Orange Park', addr: '2210 Kingsley Ave, Orange Park, FL 32073', at: '7:02 AM', kind: 'lead', unread: 1, live: 1, last: 'Watching your video now.',
      msgs: [['n', 'Direct marketing piece scanned in Orange Park.'], ['n', 'Mary is watching your video.'], ['h', 'Watching your video now.'], ['a', 'Thanks, Mary. Anything you want Cedric to see?'], ['h', 'My ceiling stain is bigger.']],
      sc: [['It showed up after the last storm.'], ['Tomorrow morning is good.'], ['Thank you, see you then.']] },
    { id: 'D1', nw: 0, phone: '(904) 555-0152', src: 'door', name: 'Maria Gomez', city: 'Jacksonville', addr: '4418 Collins Rd, Jacksonville, FL 32244', at: '6:42 AM', kind: 'lead', unread: 1, live: 0, last: 'The ceiling in the hall went brown after the June storm.',
      msgs: [['n', 'Direct marketing piece scanned in Jacksonville.'], ['h', 'The ceiling in the hall went brown after the June storm. We painted over it but it smells.']],
      sc: [['Thank you for answering.'], ['Tomorrow morning is good.'], ['See you then.']] },
    { id: 'D2', nw: 0, phone: '(904) 555-0166', src: 'door', name: 'Tom Reyes', city: 'Mandarin', addr: '2905 Hartley Rd, Jacksonville, FL 32257', at: '7:15 AM', kind: 'lead', unread: 1, live: 0, last: 'Lost some shingles in September.',
      msgs: [['n', 'Direct marketing piece scanned in Mandarin.'], ['h', 'Lost some shingles in September, roofer patched it. Now there\'s a spot on the bedroom ceiling.']],
      sc: [['It is about a foot across.'], ['Friday afternoon works.'], ['Thanks.']] },
    { id: 'D3', nw: 0, phone: '(904) 555-0177', src: 'door', name: 'Denise Kramer', city: 'Orange Park', addr: '1630 Plainfield Ave, Orange Park, FL 32073', at: '8:03 AM', kind: 'lead', unread: 1, live: 0, last: 'Washer hose broke last spring.',
      msgs: [['n', 'Direct marketing piece scanned in Orange Park.'], ['h', 'Washer hose broke last spring. Floor feels soft by the laundry room.']],
      sc: [['It is by the back wall.'], ['Anytime after 3.'], ['Great, thank you.']] },
    { id: 'L6', nw: 0, phone: '(904) 555-0138', src: 'door', name: 'Anthony Rossi', city: 'Mandarin', addr: '3380 Loretto Rd, Jacksonville, FL 32223', at: '6:40 AM', kind: 'lead', unread: 1, live: 0, last: 'Anthony sent a photo.',
      msgs: [['n', 'Direct marketing piece scanned in Mandarin.'], ['a', 'Hi Anthony, I\'m Cedric\'s assistant. Can you send a photo of the damage?'], ['h', '[photo]', '/assets/claimphotos/roof2.jpg'], ['h', 'Shingles blew off Tuesday.']],
      sc: [['A roofer tarped it already.'], ['Friday afternoon works.'], ['Perfect, thank you.']] }
  ];
  var SAMPLE = NEWL.concat([
    { id: 'm1', phone: '(904) 555-0114', name: 'Mary Collins', city: 'Ponte Vedra', addr: '214 Sawgrass Point Dr, Ponte Vedra Beach, FL 32082', at: '9:42 PM', kind: 'lead', unread: 1, live: 1, last: 'Assistant: I can get Cedric a photo of that ceiling tonight.',
      msgs: [['h', 'Hi, water is coming through my kitchen ceiling. Who should I talk to first?'], ['a', 'I\'m Cedric\'s assistant. Is the water still coming in right now, or has it stopped?'], ['h', 'It stopped. There\'s a brown ring and the paint is bubbling.'], ['a', 'Thank you, Mary. Could you snap a photo of the ring from where you\'re standing? Cedric looks at every photo personally.'], ['h', '[photo]', '/assets/claimphotos/ceiling3.jpg'], ['a', 'Thank you. In case Cedric can\'t jump in right away, what\'s the best number and email for you?'], ['h', '(904) 555-0114, mary.collins@example.com'], ['a', 'I can get Cedric a photo of that ceiling tonight. Cedric normally responds very quickly, but please allow up to 24 hours, as Cedric may be on a roof, meeting with an insurance company or helping somebody else.']] },
    { id: 'm2', name: 'Jane Ortiz', city: 'Jacksonville Beach', addr: '1108 3rd Ave N, Jacksonville Beach, FL 32250', at: '6:15 PM', kind: 'lead', unread: 1, live: 0, last: 'Gloria sent me. My water heater leaked into the garage.',
      msgs: [['h', 'Gloria sent me. My water heater leaked into the garage.'], ['a', 'Thanks for reaching out, Jane. When did you first notice the water?'], ['h', 'Saturday morning.']] },
    { id: 'm3', name: 'Mike Brennan', city: 'Neptune Beach', addr: '417 Lemon St, Neptune Beach, FL 32266', at: 'Yesterday', kind: 'lead', unread: 0, live: 0, picked: ['Bayline Roofing'], last: 'You: Thursday at 10 works. See you then.',
      msgs: [['h', 'A few shingles came off after the storm. Here\'s the roof from the yard.'], ['h', '[photo]', ['/assets/claimphotos/roof1.jpg', '/assets/claimphotos/roof3.jpg']], ['n', 'Mike picked Bayline Roofing to tarp the roof. Only Bayline got Mike\'s number and address.'], ['c', 'Thanks Mike. I can come out Thursday at 10 to take a look. Does that work?'], ['h', 'Yes.'], ['c', 'Thursday at 10 works. See you then.']] },
    { id: 'm4', bin: { go: 'claim', claim: 'Wind, kitchen, HVAC', carrier: 'Citizens', no: 'CL-0417-22', policy: 'HO3 · Policy 55-120-884', desk: ['Dana Ruiz', 'Desk adjuster', '(800) 555-0142 x318', 'druiz@carrier-sample.com'], claimsLine: '(800) 555-0100', steps: [], calls: [['Mon', 'Claims line', 'Three claims opened, one desk adjuster for all']], docs: ['Letter of representation, signed', 'Declarations, 6 pages', 'Policy, full copy'], paper: { 'Letter of representation': 'Jan 14' }, mail: [{ id: 'mx1', from: 'Citizens', subj: 'General correspondence', at: 'Mar 12' }], tabs: [{ k: 'Wind', loss: 'Roof and ceiling, wind', no: 'CL-0417-22', ia: ['Mark Ellis', 'Independent adjuster', '(904) 555-0190'], ctr: 'pick', steps: [['Letter of representation signed', 1], ['Roof photos', 1], ['Insurance adjuster visit Fri 1:00 PM', 0], ['Estimate sent', 0]], calls: [['Mon', 'Mark Ellis', 'Visit Friday at 1, will look at all three']], docs: ['Roof photos, 24'] }, { k: 'Kitchen', loss: 'Water, kitchen ceiling and cabinets', no: 'CL-0417-23', ia: ['Mark Ellis', 'Independent adjuster', '(904) 555-0190'], ctr: { wait: 'water mitigation', n: 2 }, steps: [['Letter of representation signed', 1], ['Leak photos', 1], ['Moisture readings', 0], ['Estimate sent', 0]], calls: [], docs: ['Kitchen photos, 11'] }, { k: 'HVAC', loss: 'HVAC, wind damage to condenser', no: 'CL-0417-24', ia: ['Mark Ellis', 'Independent adjuster', '(904) 555-0190'], ctr: ['Luis Ortega', 'HVAC pro · Coastal Air & Heat', '(904) 555-0153'], steps: [['Letter of representation signed', 1], ['HVAC tech report', 0], ['Estimate sent', 0]], calls: [], docs: [] }] }, name: 'Gloria Grant', city: 'Atlantic Beach', addr: '562 Seminole Rd, Atlantic Beach, FL 32233', at: 'Mon', kind: 'client', picked: ['Bayline Roofing'], unread: 1, live: 0, last: 'The insurance adjuster is coming Friday at 1.',
      msgs: [['n', 'Jan 14 · Letter of representation signed on your phone, 3 claims'], ['c', 'Gloria, your claim folder is ready. Scan every page of your declarations, front and back.'], ['h', '[doc]Declarations, 6 pages'], ['n', 'Jan 15 · You called Citizens claims line, 18 min. Three claims opened, one desk adjuster for all.'], ['n', 'Jan 22 · Video call with Gloria, 32 min. Transcript saved.'], ['h', '[ask][doc]Letter from Citizens, 2 pages'], ['n', 'Feb 3 · Voice note to Sophia, 2:41. Kitchen cabinets swelling at the toe kick.', { art: 3 }], ['n', 'Mar 10 · You called Dana Ruiz, desk adjuster, 12 min. Supplement under review.'], ['c', '[req]g1'], ['c', '[pick]'], ['n', 'Gloria picked Bayline Roofing. Only they got her number and address. Logged: 3 offered, 1 chosen by Gloria.'], ['h', 'Done. The insurance adjuster is coming Friday at 1.']] },
    { id: 'm5', bin: { go: 'articles', claim: 'Water, kitchen and hall', carrier: 'Universal', no: 'UP-88213', steps: [['Letter of representation signed', 1], ['Estimate sent', 1], ['First payment received', 1], ['Supplement sent', 1], ['Supplement paid', 0]], calls: [['Nov 28', 'Desk adjuster', 'Supplement received, review 10 to 14 days']], docs: ['Letter of representation, signed', 'Estimate', 'Supplement', 'Payment letter'], paper: { 'Letter of representation': 'Oct 30' } }, name: 'Tom and Rita Vance', city: 'Mandarin', addr: '11820 Mandarin Oaks Ln, Jacksonville, FL 32223', at: 'Nov 28', kind: 'client', unread: 0, live: 0, last: 'You: The supplement went in today.',
      msgs: [['c', 'The supplement went in today.']] },
    { id: 'm8', bin: { go: 'claim', claim: 'Wind and water', carrier: 'Heritage', no: 'HP-30981', policy: 'HO3 · Policy 77-401-219', desk: ['Kim Alvarez', 'Desk adjuster', '(800) 555-0188 x204', 'kalvarez@carrier-sample.com'], claimsLine: '(800) 555-0180', steps: [], calls: [['Tue', 'Claims line', 'Two claims opened, one desk adjuster']], docs: ['Letter of representation, signed'], paper: { 'Letter of representation': 'Dec 8' }, tabs: [{ k: 'Wind', loss: 'Roof, wind', no: 'HP-30981', ia: ['Ray Booker', 'Independent adjuster', '(904) 555-0196'], ctr: ['Dale Hutchins', 'roofer · Tidewater Roof & Tarp', '(904) 555-0147'], steps: [['Letter of representation signed', 1], ['Roof tarped', 1], ['Tarp photos and invoice', 0], ['Estimate sent', 0]], calls: [['Wed', 'Dale Hutchins', 'Tarp is on, photos and invoice coming']], docs: ['Roof photos from Sally, 6'] }, { k: 'Water', loss: 'Water through the roof, bedroom and hall', no: 'HP-30982', ia: ['Ray Booker', 'Independent adjuster', '(904) 555-0196'], ctr: ['Marcus Bell', 'restoration · ELR Restoration', '(904) 555-0177'], steps: [['Letter of representation signed', 1], ['Water taken out', 1], ['Drying', 0], ['Estimate sent', 0]], calls: [['Wed', 'Marcus Bell', 'Drying equipment set for three days']], docs: ['Photos from ELR Restoration', 'Ceiling photos from Sally, 4'] }] }, name: 'Sally Brooks', city: 'Fleming Island', addr: '1840 Eagle Harbor Pkwy, Fleming Island, FL 32003', at: 'Wed', kind: 'client', picked: ['Tidewater Roof & Tarp', 'ELR Restoration'], unread: 0, live: 0, last: 'You: The roof is tarped and ELR is drying the bedroom.',
      msgs: [['h', 'Water is pouring through the bedroom ceiling. The roof lost shingles last night.'], ['h', '[photo]', ['/assets/claimphotos/ceiling3.jpg', '/assets/claimphotos/roof3.jpg']], ['n', 'Dec 8 · Letter of representation signed on your phone, 2 claims'], ['n', 'Dec 8 · You sent Tidewater Roof & Tarp to tarp the roof and ELR Restoration for the water. Both are in the binder.'], ['c', 'Sally, the roof is tarped and ELR is drying the bedroom. I am collecting their paperwork for the insurance company. Nothing for you to do right now.']] },
    { id: 'm9', bin: { go: 'claim', claim: 'Water, bathroom', carrier: 'Universal', no: 'UP-90412', steps: [['Appointment set', 1], ['Letter of representation signed', 0], ['Claim opened with the carrier', 0]], calls: [], docs: [], paper: {} }, name: 'Paul and Dena Ortiz', city: 'Orange Park', addr: '2210 Kingsley Ave, Orange Park, FL 32073', at: 'Yesterday', kind: 'client', unread: 0, live: 0, ap: 'Thursday, 10 AM', last: 'You: See you Thursday at 10.',
      msgs: [['h', 'A pipe let go under the bathroom sink and the floor is soft.'], ['n', 'Appointment set · Thursday · 10 AM'], ['c', 'See you Thursday at 10.']] },
    { id: 'm10', bin: { go: 'claim', claim: 'Roof, wind', carrier: 'Heritage', no: 'HP-31407', steps: [['Appointment set', 1], ['Letter of representation signed', 0], ['Claim opened with the carrier', 0]], calls: [], docs: [], paper: {} }, name: 'Carla Mendez', city: 'Fleming Island', addr: '1620 Eagle Harbor Pkwy, Fleming Island, FL 32003', at: 'Mon', kind: 'client', unread: 0, live: 0, ap: 'Friday, 2 PM', last: 'You: Friday at 2 works.',
      msgs: [['h', 'Shingles blew off the back of the roof and the ceiling is stained.'], ['n', 'Appointment set · Friday · 2 PM'], ['c', 'Friday at 2 works.']] },
    { id: 'm6', name: 'Gloria Diaz', city: 'Orange Park', addr: '2347 Kingsley Ave, Orange Park, FL 32073', at: 'Nov 20', kind: 'lead', unread: 0, live: 0, last: 'Gloria shared a location.',
      msgs: [['h', 'There is a brown stain on the laundry room ceiling.'], ['c', 'Thanks Gloria. Can you send a photo of the stain from where you are standing?'], ['h', 'The roofer found a loose dryer vent. Fixed now.'], ['c', 'Glad the dryer vent is sorted. Check in with me if the stain spreads.'], ['h', 'The stain is back and it is bigger. Can you come look?'], ['h', '[loc]', '2347 Kingsley Ave, Orange Park, FL 32073']] },
    { id: 'm7', name: 'Gloria Whitfield', city: 'Fernandina Beach', addr: '903 Ash St, Fernandina Beach, FL 32034', at: 'Nov 12', kind: 'lead', unread: 0, live: 0, picked: ['Bayline Roofing', 'Tidewater Roof & Tarp'], last: 'Thank you, I will look for the policy papers tonight.',
      msgs: [['h', 'A tree limb came through the porch roof in the storm.'], ['c', 'I am sorry, Gloria. Is everyone safe? When you have a minute, can you find your policy papers?'], ['n', 'Gloria picked Bayline Roofing and Tidewater Roof & Tarp for the porch roof. Only they got Gloria\'s number and address.'], ['h', 'Thank you, I will look for the policy papers tonight.']] }

  ]);
  /* Dec 22 (Ezekiel): calm, about a dozen rows */ SAMPLE = SAMPLE.filter(function (x) { return ['L6', 'm3', 'm6', 'm7'].indexOf(x.id) < 0; });
  /* Dec 22 (Ezekiel): Esther's holding message while the adjuster has not joined. Uses the visitor's trail (license check, the public adjuster video, an article) to show she is paying attention,
     then shows agency as the adjuster's chief of staff. Short, no promises. Once the adjuster joins, nothing more about waiting is posted. */
  var HSC = ['with another homeowner looking at a loss', 'in a meeting with an insurance company', 'on a phone call', 'at an appointment'];
  function holdLine(t) {
    var f = ccFirst(), tr = (t._tr || []).join(' | '), s1 = '', k = 0, h = String(t.id || ''), i;
    for (i = 0; i < h.length; i++) k += h.charCodeAt(i);
    if (!t._scene) t._scene = HSC[Math.floor(Math.random() * HSC.length)];
    if (/license/i.test(tr)) s1 = ['Since you looked up the license, here is the short version: ' + f + ' is licensed by the Florida Department of Financial Services. ', 'The license lookup tells you a lot. ' + f + ' is licensed by the Florida Department of Financial Services. '][k % 2];
    else if (/public adjuster/i.test(tr)) s1 = ['Thanks for watching the public adjuster video. ' + f + ' is licensed by the Florida Department of Financial Services. ', 'That video is a good place to start. ' + f + ' is licensed by the Florida Department of Financial Services. '][k % 2];
    else if (/article/i.test(tr)) s1 = ['Thanks for reading the article. ' + f + ' is licensed by the Florida Department of Financial Services. ', 'Glad the article was useful. ' + f + ' is licensed by the Florida Department of Financial Services. '][k % 2];
    else s1 = f + ' is licensed by the Florida Department of Financial Services. ';
    return s1 + 'I keep the calendar, so I have already messaged the adjuster, who is ' + t._scene + '. When they are free they will jump in, and I will send you a notification.';
  }
  (function () {
    var TR = { L1: ['License check'], L2: ['\u201CWhat is a public adjuster?\u201D video'], L3: ['Read an article'] };
    SAMPLE.forEach(function (t) { if (!TR[t.id] || !t.msgs) return; if (!t._tr) t._tr = TR[t.id].slice();
      t.msgs.forEach(function (m) { if (m[0] === 'a' && /^Got it\. Here/.test(m[1])) m[1] = 'Got it. ' + holdLine(t); }); });
  })();
  /* samples in a real account: names written for the demo (Gloria, Cedric) swapped for his own */
  var SRC = { door: 'Direct marketing', web: 'Your website', share: 'A share', mc: 'Marketing codes', wb: 'Website', s1: 'Share 1', s2: 'Share 2', s3: 'Share 3' };

  /* Dec 22 (Ezekiel): one short word per row for where the person is on the way to typing, and a 1 px video bar with a dot where each concern drops
     (hollow = shown, filled = tapped). The video is 4:05; the demo clock runs 4x. Sample only: the real page signals come from Atlas. */
  var SWD = { read: 'Watching', type: 'Typing', photo: 'Photo', name: 'Number', human: 'Asked you', arr: 'Arrived', art: 'Reading', about: 'About me', lic: 'License', pa: 'Watching' }, VLEN = 245, VSPD = 4, CUES = [0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95];
  function swd(t) { if (real() || !t) return ''; var g = stg(t); if (g === 'read' && t.src === 'wb' && !t._cr) return 'Reading'; if (g === 'type' && !t.live) return ''; return SWD[g] || ''; }
  function vbar(t, full) {
    if (real() || !t) return ''; var g = stg(t); if (!full && (!g || g === 'sched' || g === 'arr' || g === 'art' || g === 'about' || g === 'lic')) return ''; if (full && (!g || g === 'sched' || t.kind === 'client')) g = 'name';
    if (!t._vs) t._vs = Date.now(); var h = 0, k = String(t.id); for (var i = 0; i < k.length; i++) h += k.charCodeAt(i) * (i + 5);
    var paV = g === 'pa', tot = paV ? 30 : VLEN / VSPD, el = (Date.now() - t._vs) / 1000, f = (g === 'read' || paV) ? Math.min(1, el / tot) : 1, rem = Math.max(0, (1 - f) * tot), dots = '';
    if (!paV) CUES.forEach(function (c, j) { var d = Math.max(0, (c - f) * tot), tp = ((h >> j) & 1) || j === 0; dots += '<i class="vd' + (tp ? ' t' : '') + '" style="left:' + (c * 100) + '%;' + (c <= f ? '' : 'opacity:0;animation:vdon .01s linear ' + d.toFixed(1) + 's forwards') + '"></i>'; });
    return '<span class="vbr"><i class="vbf" style="--f:' + (f * 100).toFixed(1) + '%;width:' + (f * 100).toFixed(1) + '%;' + (rem ? 'animation:vbgo ' + rem.toFixed(1) + 's linear forwards' : '') + '"></i>' + dots + '</span>';
  }
  (function () { var c = document.createElement('style'); c.textContent = '.app.light .vbr{background:rgba(0,0,0,.14)}.app.light .vbf{background:#16181C}.app.light .vd{background:#F6F5F1;border-color:#9A6200}.app.light .vd.t{background:#9A6200}.msr .msi{min-height:68px;padding:12px}.msr .msb>div{flex-wrap:wrap}.msr .msb>div>b{flex:1 1 auto;white-space:normal;overflow:visible;text-overflow:clip;font-size:14px;line-height:1.25}.msr .msb small{font-size:11px}.msr .msb p{white-space:normal;overflow:visible;font-size:13px;line-height:1.35;margin:3px 0}.hop{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;font-family:Inter,system-ui}.hop .hp{width:min(250px,72vw);background:#0B0C0F;border:6px solid #2A2E36;border-radius:26px;padding:10px 8px 8px;color:#fff}.hop .hn{font:700 11px Inter,system-ui;text-align:center;opacity:.7;margin-bottom:6px}.hop .hb{max-width:86%;margin:4px 0;padding:6px 9px;border-radius:12px;font:12px/1.3 Inter,system-ui;background:#2A2E36}.hop .hb.h{margin-left:auto;background:#F5A524;color:#14161A}.hop .hb img{display:block;width:100%;border-radius:8px;margin-top:3px}.hop .hty{display:inline-flex;gap:3px;padding:8px 10px;border-radius:12px;background:#2A2E36}.hop .hty i{width:5px;height:5px;border-radius:50%;background:#fff;opacity:.5;animation:hty 1s infinite}.hop .hty i:nth-child(2){animation-delay:.2s}.hop .hty i:nth-child(3){animation-delay:.4s}@keyframes hty{50%{opacity:1}}.hop .hv{position:relative;height:120px;border-radius:10px;background:#222 center/cover;margin:4px 0}.hop .hv b{position:absolute;left:8px;bottom:8px;font:700 12px Inter,system-ui}.hop .ho{display:block;width:100%;margin-top:8px;min-height:40px;border:0;border-radius:12px;background:#fff;color:#111;font:700 13px Inter,system-ui}.msi,.mth{position:relative}.vbr{position:absolute;left:0;right:0;top:0;height:1px;background:rgba(255,255,255,.16);pointer-events:none}.vbf{display:block;height:1px;background:#fff}.vd{position:absolute;top:-2px;width:5px;height:5px;margin-left:-2px;border-radius:50%;border:1px solid #F5A524;background:#14161A;box-sizing:border-box}.vd.t{background:#F5A524}@keyframes vbgo{from{width:var(--f)}to{width:100%}}@keyframes vdon{to{opacity:1}}@media(prefers-reduced-motion:reduce){.vbf{animation:none!important}}'; document.head.appendChild(c); })();
  /* Dec 27: Signed stage. A booked person (a Client) is Signed when the letter of representation is signed: through the signing in the claim folder
     (ctPaperwork fires ct-lor-signed), already signed there, or one tap on Signed in the thread for a letter that came back another way.
     The marks and the counts live in assets/ct-funnel.js; this is only the Front Desk's side of it. */
  var MON = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
  function fnIso(v) {
    var d = null, m = /^([A-Z][a-z]{2})[a-z]* (\d{1,2})$/.exec(String(v || '').trim());
    if (m && MON[m[1]] != null) { var n = new Date(); d = new Date(n.getFullYear(), MON[m[1]], +m[2]); if (d > n) d = new Date(n.getFullYear() - 1, MON[m[1]], +m[2]); }
    else if (v && !isNaN(new Date(v))) d = new Date(v);
    return d ? d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) : '';
  }
  function fnDay(iso) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''; }
  function fnRbOf(t) { if (!real() || !Array.isArray(rb)) return null; var k = String(t.name).toLowerCase(); return rb.filter(function (x) { return String(x.name || '').toLowerCase() === k; })[0] || null; }
  function fnAuto(t) {
    var b = t.bin || {}, p = b.paper && b.paper['Letter of representation'], m, i, j;
    if (p) return { at: fnIso(p) };
    if ((b.steps || []).some(function (x) { return x[1] && /^Letter of representation signed/.test(x[0]); })) return { at: '' };
    for (i = 0; i < (b.tabs || []).length; i++) if (((b.tabs[i] || {}).steps || []).some(function (x) { return x[1] && /^Letter of representation signed/.test(x[0]); })) return { at: '' };
    if (window.ctPaperwork && ctPaperwork.signed((t._s || !real() ? 's:' : 'r:') + t.id, 'Letter of representation')) return { at: '' };
    if ((m = fnRbOf(t))) for (j = 0; j < (m.paperwork || []).length; j++) { var q = m.paperwork[j]; if (q && q.signed_at && window.ctPaperwork && ctPaperwork.isLor && ctPaperwork.isLor(q.form_id)) return { at: fnIso(q.signed_at) }; }
    if (window.ctPaperwork && (m = fnRbOf(t)) && ctPaperwork.signed('r:' + m.id, 'Letter of representation')) return { at: '' };
    return null;
  }
  function fnSigned(t) {
    if (!t || t.kind !== 'client') return null;
    var mk = window.ctFunnel && ctFunnel.mark(t.id); if (mk) return { at: mk.at, how: mk.how };
    var a = fnAuto(t); if (a && !real() && SDAY[t.id] && SDAY[t.id].s != null) a.at = fnSpec(SDAY[t.id].s); return a ? { at: a.at, how: 'auto' } : null;
  }
  function fnTalked(t) {
    if (t.kind === 'client') return true;
    if (!real()) return isPros(t);
    return !!(t.phone || t.email || (t.msgs || []).some(function (m) { return m[0] === 'h'; }));
  }
  /* Dec 27: the sample people carry believable dates over the past six weeks, so "this week" is true. Each is { t: talked, b: booked, s: signed }.
     A plain number is days before this week's Sunday (1 = last Saturday); { w: n } is this week, n days after Sunday (never later than today). Sample only: a real person is dated only when the server gives a started date (t.started, YYYY-MM-DD). */
  var SDAY = { L1: { t: { w: 0 } }, L2: { t: { w: 0 } }, L3: { t: { w: 1 } }, L4: { t: { w: 2 } }, L5: { t: { w: 0 } },
    D1: { t: 3 }, D2: { t: 6 }, D3: { t: 9 }, m1: { t: 12 }, m2: { t: 16 },
    m9: { t: 20, b: 17 }, m10: { t: 22, b: 19 }, m8: { t: 27, b: 24, s: 12 }, m5: { t: 33, b: 30, s: 25 }, m4: { t: 40, b: 38, s: 34 } };
  function fnPad(n) { return ('0' + n).slice(-2); }
  function fnSpec(v) {
    if (v == null) return '';
    var n = new Date(), sun = new Date(n.getFullYear(), n.getMonth(), n.getDate() - n.getDay()), d;
    if (typeof v === 'object') d = new Date(sun.getFullYear(), sun.getMonth(), sun.getDate() + Math.min(v.w, n.getDay()));
    else d = new Date(sun.getFullYear(), sun.getMonth(), sun.getDate() - v);
    return d.getFullYear() + '-' + fnPad(d.getMonth() + 1) + '-' + fnPad(d.getDate());
  }
  function fnStart(t) {
    if (!real()) return SDAY[t.id] ? fnSpec(SDAY[t.id].t) : fnSpec({ w: 7 }); /* a sample visitor who arrives while the app is open arrived today */
    return /^\d{4}-\d\d-\d\d$/.test(t.started || '') ? t.started : '';
  }
  function fnBookedAt(t) {
    if (t.kind !== 'client') return '';
    if (!real()) return SDAY[t.id] ? (SDAY[t.id].b != null ? fnSpec(SDAY[t.id].b) : '') : fnSpec({ w: 7 });
    return /^\d{4}-\d\d-\d\d$/.test(t.booked_at || '') ? t.booked_at : fnStart(t);
  }
  function fnPeople() {
    try { if (list === null) load(); } catch (e) {}
    if (!list) return null;
    if (real() && rb === null) { rb = 'loading'; raw('GET', '/api/app/claim-binders.json').then(function (j) { rb = (j && j.claims) || []; refresh(); }, function () { rb = []; refresh(); }); }
    return list.filter(function (t) { return !(t._s && real()); }).map(function (t) { var g = fnSigned(t); return { id: t.id, name: t.name, kind: t.kind, talked: fnTalked(t), talkedAt: fnStart(t), booked: t.kind === 'client', bookedAt: fnBookedAt(t), signed: !!g, signedAt: g ? g.at : '' }; });
  }
  function sgBar(t) {
    if (!t || t.kind !== 'client') return '';
    var g = fnSigned(t), chk = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg>';
    if (g) return '<div class="msgn on" data-msgnbar="1">' + chk + '<span>Signed' + (g.at ? ' ' + esc(fnDay(g.at)) : '') + '</span>' + (g.how === 'tap' ? '<button type="button" class="msgu" data-msgnu="' + esc(t.id) + '">Undo</button>' : '') + '</div>';
    return '<div class="msgn" data-msgnbar="1"><button type="button" class="msgb" data-msgn="' + esc(t.id) + '" aria-label="Mark ' + esc(t.name.split(' ')[0]) + ' as signed">' + chk + '<b>Signed</b></button><small>Letter came back another way? Tap once.</small></div>';
  }
  (function () { var c = document.createElement('style'); c.textContent = '.msgn{display:flex;align-items:center;gap:10px;min-height:44px;margin:0 0 8px;padding:0 4px;font-size:13px;color:#8696A0}.msgn small{font-size:13px;line-height:1.3;color:#8696A0;min-width:0;flex:1}.msgb,.msgu{display:inline-flex;align-items:center;gap:6px;min-height:44px;min-width:44px;padding:0 8px;border:0;background:none;color:var(--go,#F5A524);font:700 14px Inter,system-ui;cursor:pointer}.msgb b{font-weight:700}.msgn.on{color:#25D366;font:700 14px Inter,system-ui}.msgn.on span{flex:1;min-width:0}.msgu{color:#C9D1D6;font-size:13px}.mlat.sg{background:#25D366;color:#111;font-size:13px}'; document.head.appendChild(c); })();
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-msgn],[data-msgnu]'); if (!a) return; e.preventDefault(); e.stopPropagation();
    if (!window.ctFunnel) return;
    if (a.hasAttribute('data-msgn')) { ctFunnel.setSigned(a.getAttribute('data-msgn'), { how: 'tap' }); try { C.toast('Signed', 'Marked signed today. Tap Undo if that was a mistake.'); } catch (x) {} }
    else ctFunnel.unsign(a.getAttribute('data-msgnu'));
    try { refresh(); } catch (x) {}
  }, true);
  window.addEventListener('ct-funnel', function () { try { refresh(); } catch (e) {} });
  window.addEventListener('ct-lor-signed', function (e) {
    var c = String((e.detail || {}).claimId || ''), id = null, t, m;
    if (c.indexOf('s:') === 0) id = c.slice(2);
    else if (c.indexOf('r:') === 0 && Array.isArray(rb)) { m = rb.filter(function (x) { return String(x.id) === c.slice(2); })[0]; t = m && (list || []).filter(function (y) { return String(y.name).toLowerCase() === String(m.name || '').toLowerCase(); })[0]; if (t) id = t.id; }
    if (id && window.ctFunnel) ctFunnel.setSigned(id, { how: 'auto' });
    try { refresh(); } catch (x) {}
  });
  function rowH(t, ty) {
      if (!real()) { var sg = stg(t); ty = !!(sg === 'type' && t.live); }
      return '<div class="msi' + (t._mvAt && Date.now() - t._mvAt < 3500 ? ' mvin' : '') + '" data-msopen="' + esc(t.id) + '">' + vbar(t) + '<span class="msa' + (t.kind === 'client' ? ' c' : '') + '">' + esc(ini(t.name)) + (t.live ? '<i class="mslive"></i>' : '') + '</span><div class="msb"><div><b>' + esc(t.name) + '</b>' + (fnSigned(t) ? '<em class="mlat sg">Signed</em>' : swd(t) ? '<em class="mlat' + ({ Typing: ' ty', 'Asked you': ' n', Photo: '' }[swd(t)] !== undefined ? { Typing: ' ty', 'Asked you': ' n', Photo: '' }[swd(t)] : ' w') + '">' + swd(t) + '</em>' : (askIdx(t) >= 0 && !askDone) ? '<em class="mlat">Needs you</em>' : (pickIdx(t) >= 0 && !pickDone) ? '<em class="mlat w">Waiting</em>' : '') + (ty ? '' : '<small>' + esc(t.at) + '</small>') + '</div><p>' + esc(!real() && stg(t) === 'read' && !t._cr ? (t.src === 'wb' ? 'Reading an article on your site.' : 'Watching your video.') : t.last) + '</p>' + (!real() && stg(t) === 'photo' && t.live ? '<span class="msth">' + thumbsOf(t).map(function (u) { return '<img src="' + esc(u) + '" alt="Photo sent" loading="lazy">'; }).join('') + '</span>' : '') + '<small>' + (t._s && window.ctSample ? ctSample.tag.replace('class="ctsmp"', 'class="ctsmp" style="margin:0 4px 0 0"') : '') + srcTag(t) + esc(t.city) + (filt === 'people' || filt === 'clients' || filt === 'live' ? '' : ' · ' + (t.kind === 'client' ? 'Client' : (!real() && isLiveNow(t)) ? 'Visitor' : 'Prospect')) + '</small></div>' + (t.unread ? '<span class="msd ' + (t.kind === 'client' ? 'y' : 'r') + '"></span>' : '') + '</div>';
  }
  function srcTag(t) { return t.src && SRC[t.src] ? esc(SRC[t.src]) + ' · ' : ''; }
  /* Dec 22: how this person got here - which source, which piece, which hot button. Real accounts read real fields (t.piece, t.headline = the landing page headline, t.hot) and show nothing if absent; the sample fills them from SCTX. */
  var SCTX = { D1: { pb: 0, hot: 'Water damage' }, D2: { pb: 1, hot: 'Roof damage' }, D3: { pb: 2, hot: 'Water damage' }, L1: { pb: 0, hot: 'Water damage' }, L2: { piece: 'Storm damage article', land: 'Roof leak and what to do first', hot: 'Roof damage' }, L3: { piece: 'Card from Rita Vance', hot: 'Water damage' }, L4: { pb: 1, hot: 'Ceiling leak' }, L5: { pb: 2, hot: 'Ceiling stain' }, L6: { pb: 3, hot: 'Roof damage' }, m1: { piece: 'Ceiling stain article', land: 'Ceiling stain after a storm', hot: 'Water damage' }, m2: { piece: 'Referral from Gloria', hot: 'Water heater leak' } };
  function tkBn(i) { var n = (window.ctTkNames && window.ctTkNames()[i]) || ('Batch ' + 'ABCD'.charAt(i)); return 'Door ticket, ' + n + (/^Batch [A-D]$/.test(n) ? '' : ' batch'); }
  function ctxOf(t) { var c = real() ? t : (SCTX[t.id] || t); if (c.pb != null && !c.piece) c = { piece: tkBn(c.pb), hot: c.hot }; return { piece: c.piece || '', hot: c.hot || '', land: c.land || c.headline || '' }; }
  function ctxHtml(t) {
    var c = ctxOf(t); if (!c.piece && !c.hot && !c.land) return '';
    var l1 = (t.src && SRC[t.src] ? SRC[t.src] : '') + (c.piece ? (t.src && SRC[t.src] ? ' \u00b7 ' : '') + c.piece : ''), l2 = (c.hot ? 'Tapped ' + c.hot : ''), l3 = (c.land ? 'Landed on: ' + c.land : '');
    return '<small class="mtx" title="' + esc(l1 + ' | ' + l2 + ' | ' + l3 + ' | ' + t.city) + '">' + (l1 ? '<span>' + esc(l1) + '</span>' : '') + (l2 ? '<span>' + esc(l2) + '</span>' : '') + (l3 ? '<span style="white-space:normal">' + esc(l3) + '</span>' : '') + '</small>';
  }
  var ENDR = [['Sounds good, thank you.'], ['Okay, talk soon.']];
  /* the phone and each workspace tab are separate copies of the app: a scripted lead's messages go to all of them */
  function frames() { var o = []; try { var T = window.top; o.push(T); [].forEach.call(T.document.querySelectorAll('iframe'), function (f) { try { if (f.contentWindow && f.contentWindow.__ctMsg) o.push(f.contentWindow); } catch (e) {} }); } catch (e) { o = [window]; } if (o.indexOf(window) < 0) o.push(window); return o; }
  function bcast(id, ent, last, si) { frames().forEach(function (w) { try { if (w.__ctMsg && w.__ctMsg._apply) w.__ctMsg._apply(id, ent, last, si); } catch (e) {} }); }
  function notify(t, txt) { var w = window.top, a = t.name + ' · ' + t.city; try { if (w.__ctNotify) return w.__ctNotify(a, txt, t.id); w.__ct.toast(a, txt); } catch (e) { try { C.toast(a, txt); } catch (_) {} } }
  function scrReply(t) { if (!t.sc || t._rt) return; t._rt = 1; setTimeout(function () { t._rt = 0; var k = t.si || 0, r = k < t.sc.length ? t.sc[k] : ENDR[(k - t.sc.length) % ENDR.length], ent = [['h', r[0]]]; if (r[1]) ent.push(['h', '[photo]', [].concat(r[1])]); bcast(t.id, ent, r[0], k + 1); notify(t, r[0]); }, 3000 + Math.random() * 2500); }

  /* Dec 22 (Ezekiel, "sell the dream"): the sample is Cedric a year in, about 600 pages out, every stage busy at once. The same busy list is built in every window (fixed seed), sample only. */
  var BIG = null;
  function bigSeed() {
    if (BIG) return BIG; var a = 20261222; function r() { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
    function pk(x) { return x[Math.floor(r() * x.length)]; }
    var F = ['Marisol', 'Greg', 'Tanya', 'Wes', 'Priya', 'Carla', 'Devon', 'Lena', 'Marcus', 'Joyce', 'Hector', 'Nina', 'Bryce', 'Alma', 'Terrell', 'Heidi', 'Omar', 'Rosa', 'Kyle', 'Brenda', 'Ivan', 'Tessa', 'Raul', 'Gwen', 'Dale', 'Mia', 'Curtis', 'Yolanda', 'Sam', 'Noreen', 'Andre', 'Paula', 'Victor', 'Lacey', 'Ben', 'Shira', 'Walt', 'Jasmine', 'Eddie', 'Colleen', 'Dana', 'Ruth', 'Pete', 'Luz', 'Hank', 'Opal', 'Ray', 'Tina', 'Lou', 'Vera'],
      L = ['Alvarez', 'Bennett', 'Carter', 'Delgado', 'Ellis', 'Foster', 'Gibson', 'Hamilton', 'Ingram', 'Jensen', 'Keller', 'Lopez', 'Monroe', 'Nguyen', 'Ortega', 'Patel', 'Quinn', 'Ramirez', 'Sutton', 'Turner', 'Vasquez', 'Whitaker', 'Young', 'Baldwin', 'Cruz', 'Dawson', 'Fisher', 'Garrett', 'Hudson', 'Jordan', 'Kim', 'Lowe', 'Mills', 'Nash', 'Pruitt', 'Reyes', 'Shaw', 'Tran', 'Wells', 'Yates'],
      C = ['Orlando', 'Winter Park', 'Kissimmee', 'Sanford', 'Lake Mary', 'Oviedo', 'Apopka', 'Clermont', 'Jacksonville', 'Orange Park', 'Ponte Vedra', 'St. Augustine', 'Tampa', 'Brandon', 'Largo', 'Naples', 'Fort Myers', 'Cape Coral', 'Pensacola', 'Gainesville', 'Ocala', 'Daytona Beach', 'Melbourne', 'Boca Raton', 'Hollywood', 'Sarasota', 'Mandarin', 'Fleming Island'],
      TP = ['A tree limb came down on the roof and now there is a gap near the chimney.', 'My dishwasher hose let go and the kitchen floor is soaked.', 'A pipe burst under the bathroom sink and water ran into the closet.', 'The air handler in the hall closet leaked and the ceiling below it is stained.', 'Hail hit our roof Tuesday. A roofer says there are dents all over it.', 'The washer hose let go and the laundry room floor feels soft.', 'A brown stain showed up on the living room ceiling and it keeps getting bigger.', 'The water heater leaked into the garage overnight.'],
      SRCS = ['s1', 's1', 's1', 's1', 'wb', 'wb', 'door', 'door', 's2', 's2', 'mc', 's3'],
      CL = ['Inspection set for Thursday at 10.', 'Claim filed with the carrier.', 'Estimate came in.', 'Check received. Thank you.', 'Waiting on the carrier.', 'Referred a neighbor.', 'Supplement sent.', 'Letter of representation signed.', 'Inspection done. Photos are in.'],
      out = [], used = {}, n = 0;
    function mk(kind, stage) {
      var nm, g = 0; do { nm = pk(F) + ' ' + pk(L); } while (used[nm] && g++ < 20); used[nm] = 1; var f = nm.split(' ')[0], c = pk(C), tp = pk(TP), src = pk(SRCS), id = 'G' + (++n);
      var t = { id: id, name: nm, city: c, addr: (100 + Math.floor(r() * 9000)) + ' ' + pk(['Oak St', 'Palm Dr', 'Lakeview Rd', 'Cypress Ln', 'Maple Ave', 'Heron Way']) + ', ' + c + ', FL', src: src, kind: kind, unread: 0, live: 0, nw: 0, last: tp, msgs: [['n', src === 's1' || src === 's2' || src === 's3' ? 'Started from a share.' : src === 'wb' ? 'Started on your website.' : 'Direct marketing piece scanned in ' + c + '.'], ['h', tp]], at: 'Now' };
      if (kind === 'lead' && stage) { t._stg = stage; t.live = (stage === 'read' || stage === 'type' || stage === 'photo') ? 1 : 0; t.unread = stage === 'name' || stage === 'human' ? (r() < .6 ? 1 : 0) : 1; }
      return t;
    }
    var live = [], mix = [], i, t;
    var LS = ['photo', 'read', 'photo', 'type', 'read', 'photo', 'read', 'type', 'photo', 'read', 'photo', 'read', 'type', 'photo', 'read', 'photo', 'read', 'read', 'type', 'photo', 'read', 'photo', 'read', 'photo', 'read', 'type', 'read'];
    for (i = 0; i < 3; i++) { t = mk('lead', LS[i]); t.at = i < 6 ? 'Now' : (i + 1) + 'm'; t.last = LS[i] === 'read' ? t.name.split(' ')[0] + ' is reading an article on your site.' : LS[i] === 'photo' ? 'Sent 2 photos.' : t.last; if (LS[i] === 'photo') t.msgs.push(['h', '[photo]', thumbsOf(t)]); live.push(t); }
    var days = ['9:12 AM', '8:40 AM', '7:55 AM', 'Yesterday', 'Yesterday', 'Mon', 'Mon', 'Sun', 'Sat', 'Fri', 'Fri', 'Thu', 'Wed', 'Wed', 'Tue', 'Dec 14', 'Dec 13', 'Dec 12', 'Dec 10', 'Dec 9', 'Dec 8', 'Dec 6', 'Dec 5', 'Dec 3'];
    for (i = 0; i < 6; i++) {
      var cl = i % 3 === 2, d = days[Math.min(days.length - 1, Math.floor(i / 3.1))];
      if (cl) { t = mk('client'); t.last = pk(CL); t.at = d; t._stg = 'sched'; t.ap = 'Thursday, 10 AM'; t.msgs.push(['n', 'Appointment set · Thursday · 10 AM'], ['c', t.last]); t.bin = { claim: pk(['Water, kitchen', 'Roof, wind', 'Hail', 'Water, ceiling', 'Wind and water']), carrier: pk(['Citizens', 'Universal', 'Heritage', 'State Farm', 'Progressive']), no: 'CL-' + (1000 + Math.floor(r() * 8999)), steps: [['Appointment set', 1], ['Letter of representation signed', 1], ['Claim opened with the carrier', 1]], calls: [], docs: [] }; }
      else { var sg = r() < .5 ? 'name' : 'human'; t = mk('lead', sg); t.at = d; t.last = t.name.split(' ')[0] + (sg === 'name' ? ' gave a name and number.' : ' asked for a human.'); }
      mix.push(t);
    }
    out = { live: live, mix: mix }; return (BIG = out);
  }
  /* Dec 24 (Ezekiel 04:33): the Front Desk is calm, about a dozen people, never hundreds. Same list the demo shows (the Dec 22 "busy list" is retired). */
  function smpList() { var c = JSON.parse(JSON.stringify(SAMPLE.filter(function (x) { return x && x.id && x.name && x.msgs && x.msgs.length; }).slice(0, 24))); /* guard: never hundreds, and every person has a thread to open */ if (window.ctSample && ctSample.scrub) c = ctSample.scrub(c); return c.map(function (x) { x._s = 1; return x; }); }
  function raw(m, u, b) { var h = { 'X-CT-App': '1' }; if (b) h['Content-Type'] = 'application/json'; return fetch(u, { method: m, credentials: 'include', headers: h, body: b ? JSON.stringify(b) : undefined }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; j._s = r.status; return j; }); }); }
  /* Dec 11: the wrench's Sample data switch (index.html smpOn); Off = no sample conversations, also in the demo */
  function smpOK() { try { return !window.ctSmpOn || !!window.ctSmpOn(); } catch (e) { return true; } }
  window.addEventListener('ct-samples', function () { if (loading) return; list = null; open = null; if (!real()) list = smpOK() ? SAMPLE : []; try { bPaint(); } catch (e) {} });
  var lim0 = 60, list = null, loading = false, filt = 'all', q = '', open = null, pro = true, note = '';
  function load() {
    if (!real()) { list = smpOK() ? SAMPLE : []; return; }
    if (loading || list) return; loading = true;
    raw('GET', '/api/app/messages').then(function (j) { if (j._s === 403) pro = false; list = (j && j.ok && j.threads) || []; if (pro && window.ctSample && ctSample.want(!list.length)) list = list.concat(smpList()); loading = false; refresh(); }, function () { list = []; loading = false; refresh(); });
  }
  function ini(n) { return n.split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); }
  function rows() {
    var L = (list || []).filter(function (t) { return filt === 'all' || (filt === 'people' ? (real() ? t.kind === 'lead' : isPros(t)) : t.kind === 'client'); });
    if (tf) L = L.filter(hasTag);
    if (q) { var k = q.toLowerCase(); L = L.filter(function (t) { return (t.name + ' ' + t.city + ' ' + t.last + ' ' + (t.msgs || []).map(function (m) { return m[1]; }).join(' ')).toLowerCase().indexOf(k) >= 0; }); }
    if (!real() && filt === 'people') { L = L.map(function (t) { return { t: t, q: pqOf(t) }; }).sort(function (a, b) { return a.q - b.q; }).map(function (x) { return x.t; }); }
    else if (!real()) { /* Dec 22 (Ezekiel): highest value on top, clients sink to the bottom */
      var RK = { human: 0, photo: 1, type: 2, name: 3, read: 4 };
      L = L.map(function (t, i) { var g = stg(t), r = t.kind === 'client' ? 9 : (g in RK ? RK[g] : 6); return { t: t, r: r, i: i }; }).sort(function (a, b) { return a.r - b.r || a.i - b.i; }).map(function (x) { return x.t; });
    }
    return L;
  }
  /* Dec 24: Email (owner only: reply reader and mailbox release control) and Met (My People, met in person) tabs, assets/ct-deskx.js */
  function dxSegs() { var o = []; if (!window.ctDeskX) return o; var u = ctDeskX.unread(); if (ctDeskX.owner()) o.push(['email', 'Email' + (u ? ' <em class="r">' + u + '</em>' : '')]); o.push(['met', 'Met']); return o; }
  window.addEventListener('ct-deskx', function () { try { if (C.cur() === 'messages') refresh(); } catch (e) {} });
  function moreRow(n) { return '<div class="msi" data-msmore="1" role="button" tabindex="0" style="min-height:44px;justify-content:center;align-items:center;font:700 14px Inter,system-ui">See more &middot; ' + n + ' more</div>'; }
  function viewH() { var f0 = filt; if (filt === 'cc') filt = 'people'; try { return view(); } finally { filt = f0; } }
  function view() {
    load();
    var all = list || [], live = all.filter(function (t) { return t.live && !(t._s && real()); });
    var smx = !real(); var lim = smx ? lim0 : 9999; var nL = all.filter(function (t) { return t.kind === 'lead' && t.live; }).length, nP = all.filter(function (t) { return t.kind === 'lead' && (smx ? !t.live : t.unread); }).length + (window.ctLiveTab && window.ctLiveTab.proCount ? window.ctLiveTab.proCount() : 0), nC = all.filter(function (t) { return t.kind === 'client' && (smx || t.unread); }).length;
    var h = (window.ctBo9 ? window.ctBo9.attn() : '') + '<div class="msq"><input id="msq" type="search" placeholder="Search names and words" value="' + esc(q) + '" autocomplete="off"></div>';
    if (smx && filt === 'all' && !q) filt = 'people';
    if (smx) { nL = all.filter(isLiveNow).length; nP = all.filter(isPros).length; }
    h += '<div class="seg msf">' + (smx ? [['cc', 'Command' + (ccNeed() ? ' <em class="r gl">' + ccNeed() + '</em>' : '')], ['people', 'Prospects' + (nP ? ' <em class="r' + (Date.now() - pbAt < 2300 ? ' pb' : '') + '">' + nP + '</em>' : '')], ['live', 'Live' + (nL ? ' <em class="g">' + nL + '</em>' : '')], ['clients', 'Clients' + (nC ? ' <em class="y">' + nC + '</em>' : '')]] : [['all', 'All'], ['live', 'Live now' + (window.ctLiveTab && window.ctLiveTab.count() ? ' <em class="g">' + window.ctLiveTab.count() + '</em>' : '')], ['people', 'Prospects' + (nP ? ' <em class="r">' + nP + '</em>' : '')], ['clients', 'Clients' + (nC ? ' <em class="y">' + nC + '</em>' : '')]]).concat(dxSegs()).map(function (f) { return '<span class="' + (filt === f[0] ? 'on' : '') + '" data-msf="' + f[0] + '">' + f[1] + '</span>'; }).join('') + '</div>';
    if ((filt === 'email' || filt === 'met') && window.ctDeskX && (filt === 'met' || window.ctDeskX.owner())) return h.replace(/<div class="msq">.*?<\/div>/, '') + window.ctDeskX.host(filt);
    if (smx && filt === 'cc') return h.replace(/<div class="msq">.*?<\/div>/, '') + '<div data-cc="1">' + ccHtml() + '</div>';
    /* Dec 11: live conversations live here, in the Live now tab (ct-livetab.js). The old Live chat screen is gone. */
    /* Dec 22 (Ezekiel): in the sample, Live now lists the same people, with the same rows, as the Front Desk and Home. One list, one count. */
    if (filt === 'live' && smx && pro && !(window.ctLiveTab && window.ctLiveTab.openId && window.ctLiveTab.openId())) { var LR = liveSort(all.filter(isLiveNow)).filter(function (t) { return !q || (t.name + ' ' + t.city + ' ' + t.last).toLowerCase().indexOf(q.toLowerCase()) >= 0; }); if (tf) LR = LR.filter(hasTag); return h + filterRow() + (LR.length ? '<div class="card msr">' + LR.slice(0, lim).map(function (t) { return rowH(t, t.id === window.__ctTypId); }).join('') + (LR.length > lim ? moreRow(LR.length - lim) : '') + '</div>' : '<p class="mse">' + (q ? 'Nothing matches "' + esc(q) + '".' : 'Nobody on your site this minute. The next visitor shows here.') + '</p>') + '<div style="display:flex;justify-content:flex-end">'+(window.ctInfo?ctInfo('Sample','Sample. These visitors are on your page or talking with Esther right now. When one gives a name or number, they move to Prospects. Same people as on your Home card. Tap one to open the conversation.'):'')+'</div>'; }
    if (filt === 'live' && window.ctLiveTab) return h + window.ctLiveTab.html();
    h += filterRow();
    var R = rows();
    if (filt === 'people' && window.ctLiveTab && window.ctLiveTab.proRows && !real()) { var pr = window.ctLiveTab.proRows(0), an = window.ctLiveTab.proArchN(); if (pr || an) return h + '<div class="card msr">' + pr + '</div>' + (an ? '<div class="card msr" style="margin-top:10px"><div class="msi" data-ltarch="1" role="button"><div class="msb"><div><b>Archived</b><em class="mlat">' + an + '</em></div></div></div></div>' : '') + (R.length ? '<div class="card msr" style="margin-top:10px">' + R.map(function (t) { return '<div class="msi" data-msopen="' + esc(t.id) + '"><span class="msa">' + esc(ini(t.name)) + '</span><div class="msb"><div><b>' + esc(t.name) + '</b></div><p>' + esc(t.last) + '</p></div></div>'; }).join('') + '</div>' : ''); }
    if (!pro) return h.replace(/<div class="seg msf">[\s\S]*$/, '') + '<div class="card" style="padding:14px;text-align:center"><b style="font-size:13px">See every homeowner by name</b><p style="font-size:11px;color:var(--mu);margin:6px 0 10px;line-height:1.45">We&rsquo;re switching on your conversations. Soon you&rsquo;ll see who it is, the whole conversation, and answer from here.</p><button class="cta" data-back>Back</button></div>';
    if (list === null) h += '<p class="mse">Loading...</p>';
    else if (tf && real() && !tfIds && (list || []).some(function (t) { return !t._s; })) h += '<p class="mse">Finding everyone tagged ' + esc(tf) + '...</p>';
    else if (!R.length) h += '<p class="mse">' + (tf ? 'Nobody here is tagged ' + esc(tf) + (filt !== 'all' || q ? ' with this filter' : '') + '.' : q ? 'Nothing matches "' + esc(q) + '".' : filt === 'clients' ? 'Set an appointment inside any conversation and that person shows here, with a claim folder.' : 'When a homeowner talks to your assistant, the conversation lands here.') + '</p>';
    else h += (R.some(function (t) { return t._s; }) && window.ctSample ? ctSample.what() : '') + '<div class="card msr">' + R.slice(0, lim).map(function (t) { return rowH(t, t.id === window.__ctTypId); }).join('') + (R.length > lim ? moreRow(R.length - lim) : '') + '</div>';
    return h;
  }
  var PG = [['Pillar', 'Public Adjuster vs. Insurance Adjuster: Who Works for You on Your Claim?', 'https://claimtract.app/cedric-moore/'],['Answer', 'Why Is My First Insurance Check Smaller Than My Estimate?', 'https://claimtract.app/cedric-moore/first-check-smaller/'],['Answer', 'Should I Cash My Insurance Check If It Is Too Low?', 'https://claimtract.app/cedric-moore/cash-the-check/'],['Answer', 'What To Do When the Adjuster Only Looked at Part of the Damage', 'https://claimtract.app/cedric-moore/adjuster-only-roof/'],['Answer', 'My Claim Was Denied for Wear and Tear. Now What?', 'https://claimtract.app/cedric-moore/wear-and-tear-denial/'],['Answer', 'How Much Does a Public Adjuster Cost in Florida?', 'https://claimtract.app/cedric-moore/public-adjuster-cost-florida/'],['Answer', 'Will My Insurance Company Drop Me If I Hire a Public Adjuster?', 'https://claimtract.app/cedric-moore/will-insurer-drop-me/'],['Answer', 'Should I Make Repairs Before the Insurance Adjuster Comes?', 'https://claimtract.app/cedric-moore/repairs-before-adjuster/'],['Answer', 'What Is Recoverable Depreciation and How Do I Get It Back?', 'https://claimtract.app/cedric-moore/recoverable-depreciation/'],['Answer', 'Can My Roofer or Contractor Handle My Insurance Claim?', 'https://claimtract.app/cedric-moore/roofer-handle-claim/'],['Answer', 'How Long Do I Have to File or Reopen a Claim in Florida?', 'https://claimtract.app/cedric-moore/claim-deadlines-florida/'],['Answer', 'What Does a Reservation of Rights Letter Mean?', 'https://claimtract.app/cedric-moore/reservation-of-rights-letter/'],['Answer', 'My Insurance Claim Is Taking Forever. What Can I Do?', 'https://claimtract.app/cedric-moore/claim-taking-too-long/']];
  function artsFor(t) { if (!t.arts) t.arts = PG.map(function (p) { return [p[0], p[1], t.id === 'm5' ? 'Ready for approval' : 'Draft', 0, p[2]]; });
    /* Ezeke Dec 13: the same articles the back office search and the full-screen article tab use; their state is shared */
    if (window.ctArts) t.arts.forEach(function (a) { var sl = (String(a[4]).match(/^\/cedric-moore\/([^\/]+)\//) || [])[1] || 'public-adjuster-vs-insurance-adjuster', x = window.ctArts.get('cl-' + sl); if (!x) return; a[5] = x.id; a[3] = x.st === 'approved' || x.st === 'live' ? 1 : 0; a[2] = x.st === 'back' ? 'Sent back · Sophia is rewriting' : window.ctArts.READY; });
    return t.arts; }
  function artTab() { try { return !!(window.ctArts && /^\/backoffice\//.test(top.location.pathname) && window.ctArts.desk()); } catch (e) { return false; } }
  if (window.ctArts) window.ctArts.onChange(function () { try { if (aOpen && C.cur() === 'thread') refresh(); } catch (e) {} });
  setTimeout(function () { if (window.ctReq) window.ctReq.refresh = refresh; }, 0);
  var bOpen = false, rb = null, aOpen = 0, aSel = 0, aRead = -1;
  /* the one claim folder: Messages opens it on the Claim folders screen (assets/ct-claimbinders.js) */
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-mbcb]'); if (!b) return; e.preventDefault(); e.stopPropagation(); var id = b.getAttribute('data-mbcb'); try { C.go('binders'); } catch (x) {} setTimeout(function () { window.dispatchEvent(new CustomEvent('ct-claim-open', { detail: { id: id } })); }, 300); }, true);
  /* Your paperwork (Dec 10): the PAPERWORK section in the claim folder comes from assets/ct-paperwork.js */
  function ppw(t, claimId, pre) { if (!window.ctPaperwork) return ''; var fn = t.name.split(' ')[0]; return ctPaperwork.section({ claimId: claimId, first: fn, full: t.name, presigned: pre }); }
  function lorOk(t, x) { return x[1] || (/^Letter of representation signed/.test(x[0]) && ((window.ctPaperwork && ctPaperwork.signed((t._s || !real() ? 's:' : 'r:') + t.id, 'Letter of representation')) || !!fnSigned(t))); }
  function stepRow(t, x) { var ok = lorOk(t, x); return '<div class="mbr' + (ok ? ' d' : '') + '"><span>' + esc(x[0]) + '</span><i>' + (ok ? '&#10003;' : '') + '</i></div>'; }
  /* each claim tab gets its own forwarding address (Dec 10): name+cl041723@files.claimtract.com */
  function fwdAddr(t) { var base = window.__ctFwd || ((window.__boProf && window.__boProf.slug) ? window.__boProf.slug + '@files.claimtract.com' : 'cedric@files.claimtract.com'), b = t && t.bin, c = b && b.tabs && binTab > 0 && b.tabs[binTab - 1]; if (!c || !c.no) return base; var at = base.indexOf('@'); return base.slice(0, at) + '+' + String(c.no).toLowerCase().replace(/[^a-z0-9]/g, '') + base.slice(at); }
  function fwdLine(t) { var b = t && t.bin, c = b && b.tabs && binTab > 0; return c ? 'Emails sent here file under this claim.' : 'Anything with a claim number files itself. Anything else lands here.'; }
  /* emails in Master with no matching claim: one tap moves them to a claim (sample: local; real: POST /api/app/binder/mail/move) */
  function mailHtml(mail, claims) {
    if (!mail || !mail.length || !claims || !claims.length) return '';
    return '<p class="mbl">Emails to sort</p>' + mail.map(function (m) { return '<div class="mbr mbml"><span><b>' + esc(m.from) + ' · ' + esc(m.subj || m.subject || 'Email') + '</b><br><small style="color:var(--mu)">' + esc(m.at || '') + ' · no claim number found</small></span></div><div class="mbmv">' + claims.map(function (c) { return '<button type="button" data-mbmv="' + esc(m.id) + '" data-mbmc="' + esc(c.id) + '">Move to ' + esc(c.name) + '</button>'; }).join('') + '</div>'; }).join('');
  }
  function binHtml(t) {
    var b = t.bin;
    if (real() && !t._s) {
      /* ONE claim folder (Ezekiel Dec 9): the thread shows the claim folder attached to this chat, from the same list the Claim folders screen reads */
      if (rb === null) { rb = 'loading'; raw('GET', '/api/app/claim-binders.json').then(function (j) { rb = (j && j.claims) || []; refresh(); }, function () { rb = []; refresh(); }); }
      if (rb === 'loading') return '<p class="mse">Loading the claim folder...</p>';
      var k = t.name.toLowerCase(), m = rb.filter(function (x) { return String(x.name || '').toLowerCase() === k; })[0];
      if (!m) return '<p class="mse">' + esc(t.name.split(' ')[0]) + ' has no claim folder yet.</p><button class="ghost" data-go="binders" style="margin-top:8px;min-height:40px">Open Claim folders</button>';
      return '<div class="mbr"><span><b>' + esc(m.title || 'Claim') + '</b> ' + esc(m.last_activity || '') + '</span>' + (m.unseen ? '<i>' + Number(m.unseen) + ' new</i>' : '') + '</div>' +
        (m.open_request ? '<div class="mbr"><span>Photo asked, waiting on ' + esc(t.name.split(' ')[0]) + '</span></div>' : '') +
        ppw(t, 'r:' + m.id, (m.paperwork || []).reduce(function (a, p) { if (p && p.form_id && p.signed_at) a[p.form_id] = p; return a; }, {})) +
        mailHtml(m.unfiled_mail, (m.claims || []).map(function (c) { return { id: c.id, name: c.name || c.title || c.no }; })) +
        '<button class="ghost" data-mbcb="' + esc(m.id) + '" style="margin-top:8px;min-height:40px">Open ' + esc(t.name.split(' ')[0]) + '\'s claim folder</button>';
    }
    if (!b) return '<p class="mse">' + esc(t.name.split(' ')[0]) + ' has no claim folder yet.</p>';
    var rw = function (l, v) { return '<div class="mbr"><span>' + esc(l) + '</span><span>' + v + '</span></div>'; };
    var cl = function (nm, role, ph) { return '<div class="mbr"><span><b>' + esc(nm) + '</b> ' + esc(role) + '<br><small style="color:var(--mu)">' + esc(ph) + '</small></span><button class="mbdl" data-mbdial="' + esc(nm + '|' + role + '|' + ph) + '" aria-label="Call ' + esc(nm) + '"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg></button></div>'; };
    var dl = function (d) { return d.length ? d.map(function (x) { return '<div class="mbr" data-mbdoc="' + esc(x) + '" style="cursor:pointer"><span>' + esc(x) + '</span><span>&#8250;</span></div>'; }).join('') : '<div class="mbr d"><span>Nothing yet</span></div>'; };
    var pk = pickIdx(t), ak = askIdx(t), att = ((ak >= 0 && !askDone) ? '<div class="matt" data-mbjump="' + ak + '"><i></i><span><b>Needs you</b> Gloria sent a letter from Citizens</span><em>&#8250;</em></div>' : '') + ((pk >= 0 && !pickDone) ? '<div class="matt w" data-mbjump="' + pk + '"><i></i><span><b>Waiting on Gloria</b> Pick a roofer for the tarp</span><em>&#8250;</em></div>' : '');
    if (b.tabs) {
      if (binTab > b.tabs.length) binTab = 0;
      if (window.ctReq) { var rqk = binTab ? b.tabs[binTab - 1].k : ''; att += '<div data-rqtab="' + esc(rqk) + '">' + window.ctReq.binder(t, rqk) + '</div>'; }
      var bar = att + '<div class="mbtabs' + (estSeen('master') ? '' : ' pulse') + '">' + ['Master'].concat(b.tabs.map(function (x) { return x.k; })).map(function (n, i) { return '<button data-mbtab="' + i + '"' + (i === binTab ? ' class="on"' : '') + '>' + esc(n) + '</button>'; }).join('') + '</div>' + (estB === 'master' ? estHtml('master') : '');
      if (!binTab) return bar + '<p class="mbl">Carrier</p>' + cl(b.carrier, 'claims line', b.claimsLine || '') + (b.policy ? rw('Policy', esc(b.policy)) : '') +
        (b.desk ? '<p class="mbl">Desk adjuster · all claims</p>' + cl(b.desk[0], 'desk adjuster', b.desk[2]) : '') +
        '<p class="mbl">Claims</p>' + b.tabs.map(function (x, i) { return '<div class="mbr" data-mbtab="' + (i + 1) + '" style="cursor:pointer"><span><b>' + esc(x.k) + '</b> ' + esc(x.loss) + '</span><span>' + esc(x.no) + ' &#8250;</span></div>'; }).join('') +
        ppw(t, 's:' + t.id, b.paper) +
        '<p class="mbl">Call log</p>' + b.calls.map(function (x) { return '<div class="mbr"><span><b>' + esc(x[0]) + ', ' + esc(x[1]) + '</b> ' + esc(x[2]) + '</span></div>'; }).join('') +
        '<p class="mbl">Shared documents</p>' + dl(b.docs) +
        mailHtml(b.mail, b.tabs.map(function (x, i) { return { id: String(i + 1), name: x.k }; })) +
        '<p class="mbl">Activity</p>' + (t.msgs || []).map(function (m, i) { if (m[0] !== 'n' && String(m[1]).indexOf('[doc]') !== 0) return ''; var tx = m[0] === 'n' ? m[1] : 'Document · ' + m[1].slice(5), k = /Meet|Video call/.test(tx) ? 'Video' : /called/.test(tx) ? 'Call' : /Voice/.test(tx) ? 'Voice' : /signed/.test(tx) ? 'Signed' : 'Doc'; return '<div class="mbr" data-mbjump="' + i + '" style="cursor:pointer"><span><em class="mbk">' + k + '</em> ' + esc(tx) + '</span><span>&#8250;</span></div>'; }).join('') +
        '<button class="mbex" data-mbex="1"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg> Export the whole claim</button>';
      var c = b.tabs[binTab - 1];
      return bar + '<div class="mbg">' + esc(c.loss) + ' · ' + esc(b.carrier) + ' · Claim ' + esc(c.no) + '</div>' +
        '<p class="mbl">Adjusters</p>' + (c.ia ? cl(c.ia[0], c.ia[1].toLowerCase(), c.ia[2]) : '') + (b.desk ? cl(b.desk[0], 'desk adjuster', b.desk[2]) : '') + ctrHtml(t, c, cl) +
        '<p class="mbl">Where it stands</p>' + c.steps.map(function (x) { return stepRow(t, x); }).join('') +
        (c.calls.length ? '<p class="mbl">Call log</p>' + c.calls.map(function (x) { return '<div class="mbr"><span><b>' + esc(x[0]) + ', ' + esc(x[1]) + '</b> ' + esc(x[2]) + '</span></div>'; }).join('') : '') +
        '<p class="mbl">Documents</p>' + dl(c.docs) + prHtml(t, c);
    }
    return (window.ctReq ? '<div data-rqtab="">' + window.ctReq.binder(t, '') + '</div>' : '') + '<div class="mbg">' + esc(b.claim) + ' · ' + esc(b.carrier) + ' · Claim ' + esc(b.no) + '</div>' +
      '<p class="mbl">Where it stands</p>' + b.steps.map(function (x) { return stepRow(t, x); }).join('') +
      ppw(t, 's:' + t.id, b.paper) +
      '<p class="mbl">Call log</p>' + b.calls.map(function (x) { return '<div class="mbr"><span><b>' + esc(x[0]) + ', ' + esc(x[1]) + '</b> ' + esc(x[2]) + '</span></div>'; }).join('') +
      '<p class="mbl">Documents</p>' + b.docs.map(function (x) { return '<div class="mbr"><span>' + esc(x) + '</span></div>'; }).join('') + prHtml(t, null);
  }
  /* CONTRACTOR on each claim tab (Ezekiel Dec 11): the contractor she picked, styled like the adjuster rows, with the round call button
     and their light link when one exists. Not picked yet: "Waiting on <her> to pick", no call button. Calling only; messaging is on the Roadmap. */
  function ctrHtml(t, c, cl) {
    var f = t.name.split(' ')[0], v = c.ctr, rows = [];
    if (!v) return '';
    if (v === 'pick') { if (pickDone) PICKS.forEach(function (x, i) { if (pickSel[i]) rows.push([x[2] || x[0], 'roofer · ' + x[0], x[3] || '', x[4]]); }); else v = { wait: 'roofer', n: PICKS.length }; }
    else if (Array.isArray(v)) rows.push(v);
    var h = '<p class="mbl">Contractor</p>';
    if (!rows.length) return h + '<div class="mbr"><span><b>Waiting on ' + esc(f) + ' to pick</b><br><small style="color:var(--mu)">' + (v && v.n ? v.n + ' ' : '') + esc((v && v.wait) || 'contractor') + (v && v.n > 1 ? ' companies' : '') + ' offered. Only the one ' + esc(f) + ' picks gets her number.</small></span></div>';
    return h + rows.map(function (r) { var x = cl(r[0], r[1], r[2]); return r[3] ? x.replace('<small style="color:var(--mu)">' + esc(r[2]) + '</small>', '<small style="color:var(--mu)">' + esc(r[2]) + ' · <a href="' + esc(r[3]) + '" target="_blank" rel="noopener" style="color:var(--go)">Light link</a></small>') : x; }).join('');
  }
  /* Certified policy request inside the claim (Ezekiel Dec 11), prefilled from this claim, sending from this claim's own address (ct-lanek.js draws it) */
  function prHtml(t, c) {
    if (!window.ctPolicyReq) return '';
    var b = t.bin || {}, k = (t._s || !real() ? 's:' : 'r:') + t.id + ':' + (c ? c.k : 'one'), pol = String(b.policy || '').replace(/^.*Policy\s*/i, '');
    if (prOpen !== k) return '<div class="mbr" data-mbpr="' + esc(k) + '" role="button" style="cursor:pointer"><span><b>Certified policy request</b> draft it from this claim</span><span>&#8250;</span></div>';
    var no = c ? c.no : b.no;
    return window.ctPolicyReq.html({ key: k, sample: !!(t._s || !real()), claim: (c ? c.k + ' · ' : '') + (no ? 'Claim ' + no : ''), claimNo: no || '', insured: t.name, carrier: b.carrier || '', policy: pol, from: fwdAddr(t), adjuster: first(),
      onSave: function () { var d = c ? c.docs : b.docs; if (d && d.indexOf('Certified policy request, draft') < 0) d.unshift('Certified policy request, draft'); refresh(); } });
  }
  var rec = null, recT = 0, recChunks = [], pendVN = null, binTab = 0, docOpen = null, pickSel = { 0: 1 }, pickDone = 1, askDone = 0, prOpen = null;
  var PICKS = [['Bayline Roofing', 'Cedric\'s pick', 'Tony Reyes', '(904) 555-0131', '/free/app/contractor.html'], ['Tidewater Roof & Tarp', 'Used by 6 adjusters near Gloria', 'Dale Hutchins', '(904) 555-0147'], ['Marsh Point Roofing', 'Used by 3 adjusters near Gloria', 'Ana Whitfield', '(904) 555-0162']];
  function askIdx(t) { var m = t.msgs || []; for (var i = 0; i < m.length; i++) if (String(m[i][1]).indexOf('[ask]') === 0) return i; return -1; }
  function pickIdx(t) { var m = t.msgs || []; for (var i = 0; i < m.length; i++) if (m[i][1] === '[pick]') return i; return -1; }
  function curT() { return (list || []).filter(function (x) { return x.id === open; })[0]; }
  function exHtml(t) {
    var b = t.bin || {}, all = (b.docs || []).slice(), nm = 0;
    (b.tabs || []).forEach(function (x) { all = all.concat(x.docs.map(function (d) { return x.k + ': ' + d; })); });
    (t.msgs || []).forEach(function (m) { if (m[0] === 'n') nm++; });
    var li = function (a, c) { return '<div class="exr"><b>' + a + '</b><span>' + c + '</span></div>'; };
    return '<div class="exb"><p class="exh">One file for the attorney: everything in ' + esc(t.name) + '\'s claim, in order, with dates.</p>' +
      li('The whole chat, as a PDF', (t.msgs || []).length + ' messages, private notes marked') + li('Call and Meet log', nm + ' entries with dates and length') + li('Signed letter of representation', 'Locked copy with signing record') +
      li('Documents', all.length + ' files') + li('Photos and videos', 'Every one, full size, sorted by claim') + li('Claim numbers and contacts', (b.tabs ? b.tabs.length : 1) + ' claims, carrier, adjusters') +
      '<p class="exh" style="margin-top:12px">Sent as one zip file plus one combined PDF. Share it below, or email the attorney a link that expires in 7 days.</p></div>';
  }
  function curDocs(t) { var b = t.bin; return (b.tabs && binTab > 0 && b.tabs[binTab - 1]) ? b.tabs[binTab - 1].docs : b.docs; }
  function addDoc(label, sh) { var t = curT(); if (!t) return; if (sh) { label += ' · private'; pendVN = sh; } t.bin = t.bin || { claim: '', carrier: '', no: '', steps: [], calls: [], docs: [] }; curDocs(t).unshift(label); bOpen = true; refresh(); }
  /* Esther in the claim folder (Ezekiel Dec 9): three reads, each once per phone: the six tools, Master and the claim tabs,
     and (Dec 9, late) the chat the first time the binder sheet closes. "Let Esther speak": no wall of text. A slim row holds
     the small ToonBee cartoon Esther (her muted green-screen clip, keyed live, looping while her mp3 plays), one short line,
     pause / replay / x. The row sits in the flow, so it never covers tabs, rows, the tool bar or the message bar.
     If the browser refuses sound, the row shows "Tap to hear Esther" and no frozen Esther. She leaves when her voice ends. */
  var EST = {
    tools: { k: 'ct_bt_tools', vo: '/assets/esther/binder-tools-v3-sp.mp3', ln: 'what these buttons do' },
    master: { k: 'ct_bt_master', vo: '/assets/esther/binder-master-v4.mp3', ln: 'what Master does' },
    chat: { k: 'ct_bt_chat', vo: '/assets/esther/binder-chat-v2.mp3', ln: 'why this chat matters' }
  };
  var EST_CLIP = '/assets/esther/welcome-3.mp4';
  var estB = null, estAu = null, estPlay = false, estBlk = false, estHas = {}, estMem = {}, estCv = null, estV = null, estRaf = 0, estT = 0;
  Object.keys(EST).forEach(function (k) { try { fetch(EST[k].vo, { method: 'HEAD', cache: 'no-store' }).then(function (r) { estHas[k] = r.ok && /audio|mpeg|octet/.test(r.headers.get('content-type') || 'audio'); if (estB === k) { if (estHas[k] && !estAu) estStart(k); refresh(); } }, function () { estHas[k] = false; }); } catch (_) { estHas[k] = false; } });
  function estSeen(k) { if (estMem[k]) return true; try { return !!localStorage.getItem(EST[k].k); } catch (_) { return false; } }
  /* the cartoon: one canvas kept across re-renders (moved into each new row), fed by a muted looping clip */
  function estFig() {
    if (estCv) return;
    estCv = document.createElement('canvas'); estCv.className = 'mbesf'; estCv.width = 150; estCv.height = 193; estCv.setAttribute('aria-hidden', 'true');
    estV = document.createElement('video'); estV.muted = true; estV.loop = true; estV.playsInline = true; estV.setAttribute('playsinline', ''); estV.setAttribute('webkit-playsinline', ''); estV.preload = 'auto'; estV.src = EST_CLIP;
    estV.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none'; document.body.appendChild(estV);
  }
  function estDraw() {
    estRaf = 0; if (!estPlay || !estCv) return; estRaf = requestAnimationFrame(estDraw);
    if (estV.readyState < 2 || !estV.videoWidth) return;
    var x = estCv.getContext('2d', { willReadFrequently: true }), k = estV.videoWidth / 864;
    x.clearRect(0, 0, 150, 193); x.drawImage(estV, 357 * k, 12 * k, 150 * k, 193 * k, 0, 0, 150, 193);
    var d = x.getImageData(0, 0, 150, 193), p = d.data;
    for (var i = 0; i < p.length; i += 4) { var r = p[i], g = p[i + 1], b = p[i + 2], mx = r > b ? r : b, m = g - mx; if (m > 40) p[i + 3] = 0; else if (m > 12) { p[i + 3] = Math.round(255 * (40 - m) / 28); p[i + 1] = mx; } else if (m > 0) p[i + 1] = mx + (m >> 1); }
    x.putImageData(d, 0, 0);
  }
  function estFigGo(on) { estFig(); if (on) { var pr = estV.play(); if (pr && pr.catch) pr.catch(function () {}); if (!estRaf) estDraw(); } else { try { estV.pause(); } catch (_) {} } }
  function estStop() { if (estAu) { try { estAu.pause(); } catch (_) {} } estPlay = false; if (estV) estFigGo(false); }
  function estEnd() { estStop(); estAu = null; estB = null; estBlk = false; clearTimeout(estT); document.documentElement.classList.remove('ct-esther-talk'); refresh(); }
  function estStart(k, fromTop) {
    if (!estHas[k]) return;
    if (!estAu || estAu._k !== k) { if (estAu) { try { estAu.pause(); } catch (_) {} } estAu = new Audio(EST[k].vo); estAu._k = k; estAu.onended = function () { if (estB === k) estEnd(); }; estAu.onerror = function () { estHas[k] = false; estPlay = false; refresh(); }; }
    if (fromTop) { try { estAu.currentTime = 0; } catch (_) {} }
    estPlay = true; estBlk = false; estFigGo(true); document.documentElement.classList.add('ct-esther-talk');
    var pr = estAu.play(); if (pr && pr.catch) pr.catch(function () { if (estB !== k) return; estPlay = false; estBlk = true; estFigGo(false); refresh(); });
  }
  function estShow(k) {
    estMem[k] = 1; if (estHas[k] !== false) { try { localStorage.setItem(EST[k].k, String(Date.now())); } catch (_) {} }
    if (estB && estB !== k) estStop(); estAu = null; estB = k; estBlk = false; clearTimeout(estT); if (k !== 'chat') bOpen = true;
    if (estHas[k]) estStart(k, true);
    else estT = setTimeout(function () { if (estB === k && !estHas[k]) estEnd(); }, 9000); /* no voice yet: the one line, briefly */
    refresh();
  }
  function estAct(a) {
    if (a === 'x') return estEnd();
    if (a === 'play') { if (estPlay) estStop(); else estStart(estB, false); return refresh(); }
    if (a === 'again') { estStart(estB, true); return refresh(); }
  }
  var IC_PLAY = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>', IC_PAUSE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>', IC_AGAIN = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>';
  function estHtml(k) {
    var c = '';
    if (estHas[k] && estBlk) c = '<button class="mbesp" type="button" data-mbes="play">' + IC_PLAY + 'Tap to hear Esther</button>';
    else if (estHas[k]) c = '<button class="mbesb" type="button" data-mbes="play" aria-label="' + (estPlay ? 'Pause Esther' : 'Play Esther') + '">' + (estPlay ? IC_PAUSE : IC_PLAY) + '</button><button class="mbesb g" type="button" data-mbes="again" aria-label="Hear Esther again">' + IC_AGAIN + '</button>';
    return '<div class="mbes' + (estPlay ? ' on' : '') + '" role="note" data-mbesk="' + k + '"><span class="mbesv"></span><b class="mbesl">Esther: ' + esc(EST[k].ln) + '</b>' + c + '<button class="mbesb x" type="button" data-mbes="x" aria-label="Close Esther">&times;</button></div>';
  }
  /* bring the pulsing "Became an article" into view in whichever box scrolls (the chat list, or the whole screen on small phones) */
  function estInView(m) { for (var p = m.parentElement; p && p !== document.body; p = p.parentElement) { if (p.scrollHeight > p.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(p).overflowY)) { var r = m.getBoundingClientRect(), pr = p.getBoundingClientRect(); if (r.top < pr.top + 70 || r.bottom > pr.bottom - 70) p.scrollTop += (r.top - pr.top) - Math.max(0, (p.clientHeight - r.height) / 2); } } }
  function estMount(el) { var s = el && el.querySelector('.mbes .mbesv'); if (!s) return; estFig(); s.appendChild(estCv); }
  /* first close of the sample claim folder sheet, back on the chat: Esther on why this chat matters */
  function estChatMaybe() { var t = curT(); if (!t || t.kind !== 'client' || !(t._s || !real()) || estSeen('chat')) return; if (estB && estB !== 'chat') { estStop(); estAu = null; estB = null; } estShow('chat'); }
  function vCall(t) {
    var old = document.getElementById('ctvc'); if (old) old.remove();
    var ini = (t.name || '?').split(/\s+/).filter(Boolean).map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase();
    var first = (t.name || '').split(' ')[0];
    var o = document.createElement('div'); o.id = 'ctvc';
    o.innerHTML = '<div class="vcbg"></div><div class="vctop"><div class="vcav">' + ini + '</div><b>' + esc(t.name) + '</b><span class="vcst">Calling…</span></div>' +
      '<div class="vcme"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg><small>You</small></div>' +
      '<div class="vcbar"><button data-vc="mute" aria-label="Mute"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 19v3"/></svg><small>Mute</small></button>' +
      '<button data-vc="cam" aria-label="Camera"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2" y="6" width="14" height="12" rx="2"/><path d="M16 10l6-4v12l-6-4z"/></svg><small>Camera</small></button>' +
      '<button data-vc="end" class="vcend" aria-label="End call"><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M12 9c-3.3 0-6.3 1-8.6 2.7-.6.4-.7 1.3-.2 1.9l1.6 1.9c.4.5 1.2.6 1.8.3l2-1.1c.5-.3.8-.8.8-1.3V11.6a12 12 0 0 1 5.2 0v1.8c0 .5.3 1 .8 1.3l2 1.1c.6.3 1.3.2 1.8-.3l1.6-1.9c.5-.6.4-1.5-.2-1.9C18.3 10 15.3 9 12 9z"/></svg><small>End</small></button></div>';
    var host = document.getElementById('app') || document.body; host.appendChild(o);
    var st = o.querySelector('.vcst'), sec = 0, tm = null;
    var go = setTimeout(function () { o.classList.add('on'); tm = setInterval(function () { sec++; st.textContent = Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2); }, 1000); st.textContent = '0:00'; }, 2200);
    o.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-vc]'); if (!b) return; e.stopPropagation();
      var k = b.getAttribute('data-vc');
      if (k === 'mute' || k === 'cam') { b.classList.toggle('off'); b.querySelector('small').textContent = k === 'mute' ? (b.classList.contains('off') ? 'Muted' : 'Mute') : (b.classList.contains('off') ? 'Camera off' : 'Camera'); return; }
      clearTimeout(go); clearInterval(tm); o.remove();
      if (sec > 0) addDoc('Video call with ' + first + ', ' + Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2) + ', just now');
    });
  }
  function mbTool(k, btn) {
    var t = curT(); if (!t) return;
    if (k === 'scan' || k === 'camera') {
      var i = document.createElement('input'); i.type = 'file'; i.accept = k === 'scan' ? 'image/*,application/pdf' : 'image/*,video/*'; i.setAttribute('capture', 'environment');
      i.onchange = function () { var n = i.files ? i.files.length : 0; if (n) var lb = (k === 'scan' ? 'Scanned page' : (i.files[0].type.indexOf('video') === 0 ? 'Video' : 'Photo')) + (n > 1 ? 's, ' + n : ''); addDoc(lb + ', just now', { txt: '\uD83D\uDCCE ' + lb, last: lb }); };
      i.click(); return;
    }
    if (k === 'mic') {
      if (rec) { try { rec.stop(); } catch (x) {} return; }
      if (!navigator.mediaDevices || !window.MediaRecorder) { note = 'This phone can\'t record here.'; return refresh(); }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
        recChunks = []; rec = new MediaRecorder(st); recT = Date.now();
        rec.ondataavailable = function (ev) { if (ev.data && ev.data.size) recChunks.push(ev.data); };
        rec.onstop = function () { st.getTracks().forEach(function (x) { x.stop(); }); var sec = Math.max(1, Math.round((Date.now() - recT) / 1000)); rec = null; var b = document.getElementById('mbmic'); if (b) b.classList.remove('on'); var d = Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2); addDoc('Voice note to Sophia, ' + d + ' · written down, recording removed', { txt: '\uD83C\uDFA4 Voice note, ' + d + ' · plays once, then only the written version stays', last: 'Voice note' }); };
        rec.start(); var b = document.getElementById('mbmic'); if (b) b.classList.add('on');
      }, function () { note = 'Allow the microphone, then tap again.'; refresh(); });
      return;
    }
    if (k === 'clip') {
      var f = document.createElement('input'); f.type = 'file'; f.multiple = true;
      f.onchange = function () { var n = f.files ? f.files.length : 0; if (n) var lb = n > 1 ? n + ' files' : (f.files[0].name || 'File'); addDoc(lb + ', just now', { txt: '\uD83D\uDCCE ' + lb, last: lb }); };
      f.click(); return;
    }
    if (k === 'meet') {
      /* Ezeke Dec 13: the video call works like FaceTime, right inside ClaimTract, no outside app */
      if (!real()) { vCall(t); return; }
      try { window.open('https://meet.new', '_blank'); } catch (x) {}
      addDoc('Google Meet with ' + t.name.split(' ')[0] + ', just now · transcript lands here'); return;
    }
    if (k === 'pages') { aOpen = 1; aSel = 0; aRead = -1; return refresh(); }
    if (k === 'share') {
      var b = t.bin || {}, txt = t.name + '\'s claim folder' + (b.no ? ' · Claim ' + b.no : '') + (b.steps ? '\n' + b.steps.map(function (x) { return (x[1] ? '[x] ' : '[ ] ') + x[0]; }).join('\n') : '');
      if (navigator.share) navigator.share({ title: t.name + '\'s claim folder', text: txt }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { note = 'Binder copied.'; refresh(); });
    }
  }
  function tview() {
    if (window.ctCourse) window.ctCourse.css();
    var t = (list || []).filter(function (x) { return x.id === open; })[0]; if (!t) return '<p class="mse">This conversation is gone.</p>';
    t.unread = 0;
    if (real() && !t._s && !t._full) { t._full = 1; raw('GET', '/api/app/messages/' + encodeURIComponent(t.id)).then(function (j) { if (j && j.ok) { t.msgs = (j.msgs || []).map(function (m) { return [m[0], m[3] ? '[photo]' : m[1]]; }); } refresh(); }); }
    var A = t.kind === 'client' ? artsFor(t) : [];
    var ash = t.kind === 'client' ? '<div class="mas' + (aOpen ? ' on' : '') + (aOpen === 2 ? ' full' : '') + '" id="mas"><div class="mat"><b>Pages from this claim</b><small>' + A.filter(function (a) { return a[3]; }).length + ' of ' + A.length + ' approved</small></div>' + (aRead >= 0 && A[aRead] ? '<div class="mard"><button class="marb" data-maback="1" aria-label="Back to the list">&#8249;</button><span>' + esc(A[aRead][1]) + '</span></div><iframe class="mafr" src="' + esc(A[aRead][4]) + '" title="Article"></iframe>' : '<div class="mal">' + (A.length ? A.map(function (a, i) { return '<div class="mar' + (i === aSel ? ' sel' : '') + (a[3] ? ' ok' : '') + '" data-masel="' + i + '"><span class="mak">' + esc(a[0]) + '</span><b>' + esc(a[1]) + '</b><small>' + (a[3] ? '&#10003; Approved' : esc(a[2])) + '</small></div>'; }).join('') : '<p class="mse">No pages from this claim yet. Talk it through in the binder and Sophia starts writing.</p>') + '</div>') + (A.length ? '<div class="mab"><button data-maact="edit">Edit</button><button data-maact="ok">Approve</button></div>' : '') + '<div class="mah" data-mah="1"><i></i></div></div>' : '';
    var h = (docOpen ? '<div class="mdv"><div class="mdvh"><button class="mtb" data-mdvx="1" aria-label="Back">&#8249;</button><b>' + esc(docOpen) + '</b></div>' + (docOpen === 'Claim export' ? exHtml(t) : '<iframe class="mdvf" src="/free/app/sample-doc.html" title="Document"></iframe>') + '<div class="mdvt"><button data-mdva="share" aria-label="Share or save"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8\"/><path d=\"M16 6l-4-4-4 4M12 2v13\"/></svg></button><button data-mdva="mail" aria-label="Email it"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 4h16v16H4z\"/><path d=\"M22 6l-10 7L2 6\"/></svg></button><button data-mdva="thread" aria-label="Show in the chat"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\"/></svg></button></div></div>' : '') + ash + (t.kind === 'client' ? '<div class="mbp' + (bOpen ? ' on' : '') + '" id="mbp"><div class="mbt"><b>' + esc(t.name) + '\'s claim folder</b><button class="mbcx" type="button" data-mbx="1" aria-label="Close the claim folder">&times;</button></div>' + '<button type="button" class="mbsee" data-mbsee="1"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg><span>See what ' + esc(t.name.split(' ')[0]) + ' sees</span><em>&#8250;</em></button>' + binHtml(t) + (pendVN ? '<div class="mbvn"><span>Saved for you and Sophia. Share it with ' + esc(t.name.split(' ')[0]) + ' too?</span><button data-mbvn="share">Share</button><button data-mbvn="keep">Keep private</button></div>' : '') + '<div class="mbfw" data-mbfwd="1" role="button" aria-label="Copy the forwarding address"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v16H4z"/><path d="M22 6l-10 7L2 6"/></svg><span>Forward emails to <b>' + esc(fwdAddr(t)) + '</b></span><em>Copy</em></div><p class="mbfwl">' + fwdLine(t) + '</p>' + '<div class="mbft">' + (estB === 'tools' ? estHtml('tools') : '') + '<div class="mblip"><button data-mbt="scan" aria-label="Scan a document"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/></svg></button><button data-mbt="camera" aria-label="Take a photo"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg></button><button data-mbt="clip" aria-label="Add a file"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.4 11.1l-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5"/></svg></button><button data-mbt="mic" aria-label="Record a voice note" id="mbmic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4"/></svg></button><button data-mbt="pages" aria-label="Pillar and answer articles from this claim"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg></button><button data-mbt="share" aria-label="Share the claim folder"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M16 6l-4-4-4 4M12 2v13"/></svg></button></div><div class="mbx" data-mbx="1" role="button" aria-label="Close the claim folder"><i></i></div></div></div>' : '') + '<div class="mth">' + vbar(t, true) + (t.kind === 'client' ? '<div class="mbh' + (((pickIdx(t) >= 0 && !pickDone) || (askIdx(t) >= 0 && !askDone)) ? ' att' : '') + '" data-mbo="1" role="button" aria-label="Pull down for the claim folder"><i></i></div>' : '') + '<button class="mtb" data-back aria-label="Back">&#8249;</button><span class="msa' + (t.kind === 'client' ? ' c' : '') + '">' + esc(ini(t.name)) + '</span><div><b>' + esc(t.name) + '</b>' + (ctxHtml(t) || ('<small>' + (t._s && window.ctSample ? ctSample.tag.replace('class="ctsmp"', 'class="ctsmp" style="margin-left:0"') : '') + srcTag(t) + esc(t.city) + ' · ' + (t.kind === 'client' ? 'Client' : 'Prospect') + '</small>')) + chipHtml(t) + '</div>' + ((t.kind === 'lead' || t.kind === 'client') ? '<button class="mtcall" data-mscall="' + esc(t.id) + '" aria-label="Call ' + esc(t.name.split(' ')[0]) + '">' + crown() + '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg></button>' + (window.__ctGPaid === false ? '' : '<button class="mtcall" style="margin-left:0" data-mbt="meet" aria-label="Start a video call' + '">' + crown() + '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="14" height="12" rx="2"/><path d="M16 10l6-4v12l-6-4z"/></svg></button>') : '') + '</div>';
    h += sgBar(t);
    if (estB === 'chat') h += estHtml('chat');
    h += '<div class="mtc">' + ((!real() && stg(t) === 'read') ? [] : (t.msgs || [])).map(function (m, mi) {
      if (String(m[1]).indexOf('[ask]') === 0) m = [m[0], m[1].slice(5)];
      var who = m[0], txt = m[1] === '[photo]' ? (m[2] && m[2].length ? '<span class="mtph">' + [].concat(m[2]).map(function (u) { return '<img src="' + esc(u) + '" alt="Photo" loading="lazy">'; }).join('') + '</span>' : '<span class="mtp">Photo</span>') : m[1] === '[loc]' ? '<span class="mloc"><span class="mlocm"><svg width="22" height="22" viewBox="0 0 24 24" fill="#E5484D" stroke="#fff" stroke-width="1.5"><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6" fill="#fff"/></svg></span><b>' + esc(t.name.split(' ')[0]) + ' shared a location</b><small>' + esc(m[2] || '') + '</small><span class="mlocb"><a href="https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(m[2] || '') + '" target="_blank" rel="noopener" data-mlocdir="1">Directions</a>' + (t.kind === 'lead' ? '<button type="button" data-msloc="' + mi + '">Use for the appointment</button>' : '') + '</span></span>' : m[1].indexOf('[doc]') === 0 ? '<span class="mdc" data-mbdoc="' + esc(m[1].slice(5)) + '"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z\"/><path d=\"M14 2v6h6M8 13h8M8 17h5\"/></svg><span><b>' + esc(m[1].slice(5)) + '</b><small>PDF · tap to open</small></span></span>' : esc(m[1]);
      var av = who === 'a' ? '<img class="mtav" src="/assets/esther-face.png" alt="Your assistant" title="Your assistant">' : who === 'h' ? '<span class="mtav mti2" title="' + esc(t.name) + '">' + esc(ini(t.name)) + '</span>' : '';
      if (String(m[1]).indexOf('[req]') === 0) return window.ctReq ? window.ctReq.msg(t, m[1].slice(5), mi) : '';
      if (m[1] === '[pick]') return '<div class="mtr c" id="mm' + mi + '">' + (window.ctCourse ? window.ctCourse.btn(window.ctCourse.match('roofer tarp protect the home from further damage')) : '') + '<div class="mtm c mpk"><p>Gloria, I need a roofing contractor to come out and put a tarp on the roof. Here are three roofers to pick from. Pick one or all of them, and they\'ll contact you. Your policy requires you to protect the home from further damage, but you\'re not obligated to choose any of them. You can choose anyone you want, any roofer, or your husband can get up there and do it.</p>' + PICKS.map(function (x, i) { return '<button class="mpo' + (pickSel[i] ? ' on' : '') + '" data-mpick="' + i + '"' + (pickDone ? ' disabled' : '') + '><i>' + (pickSel[i] ? '&#10003;' : '') + '</i><span><b>' + esc(x[0]) + '</b><small>' + esc(x[1]) + '</small></span></button>'; }).join('') + (pickDone ? '<div class="mpd">Sent. Only the roofers Gloria picked get her number and address.</div>' : '<button class="mpgo" data-mpdone="1">Send my choice</button><div class="mpd">This is what Gloria sees. Tap as Gloria to try it.</div>') + '</div></div>';
      if (m[1] === '[booker]') { var bk = t.bk || {}, fb = esc(t.name.split(' ')[0]); return '<div class="mtr c" id="mm' + mi + '"><div class="mtm c mbkc"><b>Booker ' + (bk.state === 'done' ? 'answered' : 'sent') + '</b><span>' + (bk.state === 'done' ? fb + ' chose ' + esc(bk.pick && (bk.pick.long || bk.pick.label) || '') : bk.state === 'none' ? fb + ' needs another time' : (bk.slots || []).length + ' open times sent. Waiting for ' + fb + '.') + '</span></div></div>'; }
      if (who === 'n') return '<div class="mtn" id="mm' + mi + '"><span>&#128274; ' + esc(m[1]) + '</span><small>Only you and Sophia see this</small>' + (m[2] && m[2].art != null && A[m[2].art] ? '<button type="button" class="ctbec' + (estB === 'chat' ? ' pul' : '') + '" data-masel="' + m[2].art + '" style="display:inline-flex;align-items:center;gap:5px;margin-top:5px;border:0;background:none;padding:2px 0;color:#F5A524;font:700 12px Inter,sans-serif;cursor:pointer"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F5A524" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/></svg>Became an article</button>' : '') + '</div>';
      var cm = (window.ctCourse && String(m[1]).charAt(0) !== '[') ? window.ctCourse.match(m[1]) : [];
      if (cm.length) av = '<span class="mtac">' + av + window.ctCourse.btn(cm) + '</span>';
      return '<div class="mtr ' + who + '" id="mm' + mi + '">' + av + '<div class="mtm ' + who + '"><p>' + txt + '</p>' + (who === 'c' && window.ctBo9 ? window.ctBo9.mark(m, mi) : '') + '</div></div>';
    }).join('') + '</div>';
    /* Dec 11 (founder rule): a claim folder is issued only when an appointment is set. Set appointment opens Bookings prefilled;
       saving it issues the binder and moves the person to Clients (ct-livetab.js window.ctApptMade). */
    if (note) h += '<p class="mse" style="padding:8px 4px;color:#C4473A">' + esc(note) + '</p>';
    h += '<div class="mti">' + (t._tk ? '<button type="button" class="mtbk" data-ccbook="' + esc(t.id) + '" aria-label="Send times"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>Send times</button>' : '') + (t.kind === 'lead' ? '<button type="button" class="mtcal" data-msappt="' + esc(t.id) + '" aria-label="Set appointment" title="Set appointment"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg></button>' : '') + '' + '<div class="mbx" data-nomic><textarea id="mti" rows="1" placeholder="Message ' + esc(t.name.split(' ')[0]) + '" autocomplete="off"></textarea><button class="cta mtsd mbb mbs" data-mssend="' + esc(t.id) + '" aria-label="Send"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 3 10 14"/><path d="M21 3l-7 18-4-7-7-4z"/></svg></button></div></div>';
    return h;
  }
  /* Dec 11: tells a page that shows the app inside it (the client hand-off viewer, /scratch/handoff/) that this person just moved to Clients. Nothing else listens. */
  function movedHook(x) { var d = { id: x.id, name: x.name }; try { window.dispatchEvent(new CustomEvent('ct:moved-to-client', { detail: d })); } catch (e) {} try { if (window.parent !== window) window.parent.postMessage({ ct: 'moved-to-client', id: d.id, name: d.name }, location.origin); } catch (e) {} }
  function paintHome() { try { ccPaint(); } catch (e) {} try { var els = document.querySelectorAll('[data-hmfd]'); if (!els.length || real()) return; var h = viewH().replace('id="msq"', 'id="hmq"'); for (var i = 0; i < els.length; i++) { if (els[i].__sig === h) continue; var a = document.activeElement, keep = a && a.id === 'hmq' && els[i].contains(a), pos = keep ? a.selectionStart : 0; els[i].__sig = h; els[i].innerHTML = h; if (keep) { var n = els[i].querySelector('#hmq'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} } } } var ns = document.querySelectorAll('[data-lcn]'), N = real() ? (list || []).length : (list || []).filter(function (t) { return t.kind === 'lead' && t.live && !t._cr; }).length; for (var k = 0; k < ns.length; k++) ns[k].textContent = N; } catch (e) {} }
  function refresh() { paintHome(); var el = (C.cur && document.querySelector('.view[data-v="' + C.cur() + '"] #tnpv')) || document.getElementById('tnpv'); if (!el || !C.cur) return; if (C.cur() === 'messages') el.innerHTML = view(); else if (C.cur() === 'thread') { var ka = document.activeElement, kd = ka && ka.id === 'mti' && el.contains(ka) ? { v: ka.value, s: ka.selectionStart, e: ka.selectionEnd, f: 1 } : null; var thH = tviewS(); if (el.__tvH === thH && el.__tvN && el.__tvN === el.firstChild && el.querySelector('.mtc')) return; el.innerHTML = thH; el.__tvH = thH; el.__tvN = el.firstChild; if (window.CTMsgBar) window.CTMsgBar.sync(); if (kd) { var kn = el.querySelector('#mti'); if (kn) { kn.value = kd.v; try { kn.focus({ preventScroll: true }); kn.setSelectionRange(kd.s, kd.e); } catch (x) {} } } var c = el.querySelector('.mtc'); if (c) { c.scrollTop = c.scrollHeight; var pb = estB === 'chat' && c.querySelector('.ctbec.pul'); if (pb) estInView(pb.closest('.mtn') || pb); } estMount(el); } }

  /* Messages tab badge (Ezekiel Dec 9): a count of unread homeowner conversations on the Messages icon, on every screen. */
  var bN = -1, bPoll = 0;
  function bCount() { return (list || []).filter(function (t) { return t.unread && !(t._s && real()); }).length; }
  function bPaint() { paintHome();
    var n = bCount();
    document.querySelectorAll('.nav span[data-tab="messages"]').forEach(function (sp) {
      var i = sp.querySelector('i.bd.mbd');
      if (!n) { if (i) i.remove(); return; }
      if (!i) { i = document.createElement('i'); i.className = 'bd mbd'; sp.appendChild(i); }
      if (i.textContent !== String(n)) i.textContent = n > 99 ? '99+' : String(n);
      i.setAttribute('aria-label', n + ' unread');
    });
    bN = n;
    if (tgSheet && C.cur && C.cur() !== 'thread') closeSheet();
  }
  function bFetch() {
    if (!real()) { if (!list) list = smpOK() ? SAMPLE : []; bPaint(); return; }
    if (list === null) { load(); return; } /* first read goes through load(), so an empty account still gets its samples */
    raw('GET', '/api/app/messages').then(function (j) { if (j && j.ok && j.threads) { var keepS = (list || []).filter(function (t) { return t._s; }); list = j.threads.concat(j.threads.length ? [] : keepS); } bPaint(); }, function () {});
  }
  var bT = 0; new MutationObserver(function () { clearTimeout(bT); bT = setTimeout(bPaint, 60); }).observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(bFetch, 1500); bPoll = setInterval(function () { if (!document.hidden) bFetch(); }, 60000);

  /* Pro crowns on the call and video-call buttons (Ezekiel Dec 9): tiny crown while he's on freemium */
  var CALLS = ['/assets/esther/calls-1.mp4', '/assets/esther/calls-2.mp4', '/assets/esther/calls-3.mp4'], CALLS_VO = '/assets/esther/calls-voice-v5-sp.mp3';
  var callsOk = null;
  function callsSeen() { if (callsOk === false) return true; try { return !!localStorage.getItem('ct_calls_esther'); } catch (_) { return true; } }
  (function () { try { fetch(CALLS[0], { method: 'HEAD' }).then(function (r) { callsOk = r.ok; return r.ok && fetch(CALLS_VO, { method: 'HEAD' }); }).then(function (r) { if (r && !r.ok) callsOk = false; }, function () { callsOk = false; }); } catch (_) { callsOk = false; } })();
  function callsExplain() {
    try { localStorage.setItem('ct_calls_esther', String(Date.now())); } catch (_) {}
    function go() {
      var h = window.ctToonEsther({ clips: CALLS, voice: CALLS_VO, side: 'left', label: 'Calls' });
      /* Dec 9: her explainer links to the "Your own business number" screen (assets/ct-telnyx.js) */
      if (h && h.el && window.ctTelnyx) { var b = document.createElement('button'); b.type = 'button'; b.innerHTML = 'Your own business number'; b.style.cssText = 'position:absolute;right:4px;bottom:60px;z-index:3;min-height:42px;border:0;border-radius:99px;background:#F5A524;color:#111;font:800 13px Inter,system-ui,sans-serif;padding:0 16px;white-space:nowrap;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35)'; b.addEventListener('click', function (e) { e.stopPropagation(); try { h.stop(); } catch (_) {} window.ctTelnyx.open(); }); h.el.appendChild(b); }
    }
    if (window.ctToonEsther) go(); else { var sc = document.createElement('script'); sc.src = '/assets/ct-toonesther.js?v=4'; sc.onload = go; document.head.appendChild(sc); }
  }
  function proLock() { var p = st().plan; return p === 'free' || p === 'freemium' || !p && !real(); }
  /* Ezekiel Dec 9 14:44: the crown marks a Pro feature for everyone, Pro users included */
  function crown() { return ''; }
  (function () { var c = document.createElement('style'); c.textContent = '.mtcall{position:relative}.mtcall .mtcr{position:absolute;top:-6px;right:-6px;font-style:normal;font-size:13px;line-height:1;filter:drop-shadow(0 1px 1px rgba(0,0,0,.4));pointer-events:none}'; document.head.appendChild(c); })();
  /* Contact tags (Ezekiel Dec 9): a small "Tags" chip under the name in a conversation opens a sheet with every tag on this
     person: tags added for him (carrier, documents, contractor chosen, damage, stage, town) can be unchecked to hide them here,
     his own tags (like "Difficult") are his alone, on anyone, and "+ New tag" makes one. The Messages list gets a Tags filter row.
     Real: GET/POST /api/app/contacts/:id/tags { add | remove | hide }, GET /api/app/tags, GET /api/app/messages?tag= (Atlas).
     A 404 hides the tag UI. SAMPLE threads derive their tags here and change locally (with the sample toast). */
  var TG = {}, tagsOk = true, allT = null, allTLoad = false, tf = null, tfIds = null, tgSheet = null, tgLoad = {};
  function loc(t) { return !real() || !!t._s; }
  function uq(a) { var s = {}; return a.filter(function (x) { var k = String(x.tag).toLowerCase(); if (!x.tag || s[k]) return false; s[k] = 1; return true; }); }
  function derive(t) {
    var b = t.bin || {}, a = [], docs = [].concat(b.docs || []), tx = [b.claim || ''].concat((b.tabs || []).map(function (x) { return x.loss; }), (t.msgs || []).filter(function (m) { return m[0] === 'h'; }).map(function (m) { return m[1]; })).join(' '), all = tx + ' ' + (t.msgs || []).map(function (m) { return m[1]; }).join(' ');
    (b.tabs || []).forEach(function (x) { docs = docs.concat(x.docs || []); });
    (t.msgs || []).forEach(function (m) { if (String(m[1]).indexOf('[doc]') >= 0) docs.push(m[1]); });
    if (b.carrier) a.push({ tag: b.carrier, kind: 'Carrier' });
    if (docs.some(function (d) { return /declaration/i.test(d); })) a.push({ tag: 'Declarations', kind: 'Documents' });
    (t.picked || []).forEach(function (p) { a.push({ tag: p, kind: 'Contractor' }); });
    (b.tabs || []).forEach(function (x) { if (Array.isArray(x.ctr) && x.ctr[1]) a.push({ tag: String(x.ctr[1]).split('·').pop().trim(), kind: 'Contractor' }); });
    [[/water|leak|ceiling/i, 'Water'], [/wind/i, 'Wind'], [/roof|shingle/i, 'Roof'], [/kitchen/i, 'Kitchen'], [/hvac/i, 'HVAC']].forEach(function (r) { if (r[0].test(tx)) a.push({ tag: r[1], kind: 'Damage' }); });
    a.push({ tag: t.kind === 'client' ? 'Won' : /see you then|inspection/i.test(all) ? 'Booked' : (t.msgs || []).some(function (m) { return m[0] === 'c'; }) ? 'Contacted' : 'New', kind: 'Stage' });
    if (t.city) a.push({ tag: t.city, kind: 'Town' });
    return { auto: uq(a), mine: (t.id === 'm1' || t.id === 'm4') ? ['Prefers texts'] : [], hidden: [] };
  }
  function tg(t) {
    if (!t || !tagsOk) return null; if (TG[t.id]) return TG[t.id];
    if (loc(t)) return (TG[t.id] = derive(t));
    if (!tgLoad[t.id]) { tgLoad[t.id] = 1; raw('GET', '/api/app/contacts/' + encodeURIComponent(t.contact_id || t.id) + '/tags').then(function (j) {
      if (j._s === 404) { tagsOk = false; return refresh(); }
      if (!j.ok) return; var a = j.tags || [];
      TG[t.id] = { auto: a.filter(function (x) { return x.auto; }).map(function (x) { return { tag: x.tag || x.name, kind: x.kind || '' }; }), mine: a.filter(function (x) { return !x.auto; }).map(function (x) { return x.tag || x.name; }), hidden: j.hidden || [] };
      refresh(); sheetPaint();
    }, function () {}); }
    return null;
  }
  function vis(t) { var x = tg(t); if (!x) return []; return x.auto.filter(function (a) { return x.hidden.indexOf(a.tag) < 0; }).map(function (a) { return a.tag; }).concat(x.mine.filter(function (m) { return !x.auto.some(function (a) { return a.tag === m; }); })); }
  function loadAllT() {
    if (allT || allTLoad || !tagsOk || !real() || !(list || []).some(function (t) { return !t._s; })) return; allTLoad = true;
    raw('GET', '/api/app/tags').then(function (j) { allTLoad = false; if (j._s === 404) { tagsOk = false; return refresh(); } if (j.ok) { allT = j.tags || []; refresh(); } }, function () { allTLoad = false; });
  }
  function counts() {
    var n = {}, order = [], put = function (k, c) { if (!n[k]) { n[k] = 0; order.push(k); } n[k] += c; };
    (allT || []).forEach(function (x) { if (x.count) put(x.tag || x.name, x.count); });
    (list || []).forEach(function (t) { if (loc(t)) vis(t).forEach(function (k) { put(k, 1); }); });
    return order.map(function (k) { return { tag: k, count: n[k] }; }).sort(function (a, b) { return b.count - a.count; });
  }
  function myTags() {
    var a = []; (allT || []).forEach(function (x) { if (!x.auto) a.push(x.tag || x.name); });
    for (var k in TG) a = a.concat(TG[k].mine);
    var s = {}; return a.filter(function (x) { if (!x || s[x.toLowerCase()]) return false; s[x.toLowerCase()] = 1; return true; });
  }
  function hasTag(t) { if (!tf) return true; if (loc(t)) return vis(t).indexOf(tf) >= 0; return !!tfIds && tfIds.indexOf(String(t.id)) >= 0; }
  function setFilter(k) {
    tf = k || null; tfIds = null;
    if (tf && real() && (list || []).some(function (t) { return !t._s; })) raw('GET', '/api/app/messages?tag=' + encodeURIComponent(tf)).then(function (j) {
      if (j._s === 404) { tagsOk = false; tf = null; return refresh(); }
      tfIds = ((j && j.threads) || []).map(function (x) { return String(x.id); }); refresh();
    }, function () { tfIds = []; refresh(); });
    refresh();
  }
  function filterRow() {
    if (!tagsOk || !list || !list.length) return ''; loadAllT();
    var all = counts(); if (!all.length) return '';
    var h = '<div class="mtf" role="toolbar" aria-label="Filter by tag"><span aria-label="Tags"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#F2A600" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12V4h8l10 10-8 8z"/><path d="M7.5 8h.01"/></svg></span>';
    if (tf) { var n = (list || []).filter(hasTag).length; h += '<button type="button" class="mtfc on" data-mtf="" aria-label="Clear the tag filter">&times; ' + esc(tf) + ' <i>' + n + '</i></button>'; }
    all.forEach(function (x) { if (x.tag !== tf) h += '<button type="button" class="mtfc" data-mtf="' + esc(x.tag) + '">' + esc(x.tag) + ' <i>' + x.count + '</i></button>'; });
    return h + '</div>';
  }
  function chipHtml(t) {
    if (!tagsOk) return ''; var x = tg(t); if (!x) return '';
    var n = vis(t).length; return '<button type="button" class="mtgc" data-mstags="' + esc(t.id) + '" aria-label="Tags for ' + esc(t.name.split(' ')[0]) + (n ? ', ' + n : '') + '">Tags' + (n ? ' &middot; ' + n : '') + '</button>';
  }
  function sheetHost() { return document.querySelector('.app') || document.body; }
  function closeSheet() { tgSheet = null; document.body.classList.remove('mtg-on'); var s = document.getElementById('mtgs'); if (s) s.remove(); refresh(); }
  function sheetPaint() {
    var s = document.getElementById('mtgs'), t = tgSheet && (list || []).filter(function (y) { return y.id === tgSheet; })[0];
    if (!t || !tagsOk) { if (s) s.remove(); tgSheet = null; document.body.classList.remove('mtg-on'); return; }
    document.body.classList.add('mtg-on');
    var x = tg(t), keep = '', inp = document.getElementById('mtgin'); if (inp) keep = inp.value;
    if (t._s && real() && window.ctSample && ctSample.scrub) t = ctSample.scrub(t);
    var fn = esc(t.name.split(' ')[0]), mine = myTags(), cn = {}; counts().forEach(function (c) { cn[c.tag] = c.count; });
    var row = function (k, on, sub, auto) { var n = cn[k] || 0; return '<div class="mtgw"><button type="button" class="mtgr' + (on ? ' on' : '') + '" data-mtgt="' + esc(k) + '" data-mtga="' + (auto ? 1 : 0) + '" role="switch" aria-checked="' + (on ? 'true' : 'false') + '"><i>' + (on ? '&#10003;' : '') + '</i><span>' + esc(k) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span></button>' + (n ? '<button type="button" class="mtgall" data-mtgsee="' + esc(k) + '" aria-label="Show everyone tagged ' + esc(k) + '">' + n + ' &#8250;</button>' : '') + '</div>'; };
    var h = '<div class="mtgbk" data-mtgx="1"></div><div class="mtgp" role="dialog" aria-modal="true" aria-label="Tags for ' + fn + '"><div class="mtgh"><b>Tags for ' + fn + '</b><button type="button" class="mtgxb" data-mtgx="1" aria-label="Close">&times;</button></div><div class="mtgb">';
    if (!x) h += '<p class="mtge">Loading tags...</p>';
    else {
      h += '<p class="mtgl">Added for you</p>' + (x.auto.length ? x.auto.map(function (a) { return row(a.tag, x.hidden.indexOf(a.tag) < 0, (a.kind ? a.kind + ' · ' : '') + 'added for you', 1); }).join('') : '<div style="display:flex;justify-content:flex-end">'+(window.ctInfo?ctInfo('Added for you','Nothing yet. Carrier, documents, damage, stage and town show up here on their own.'):'')+'</div>');
      h += '<p class="mtgl">Your tags</p>' + (mine.length ? mine.map(function (k) { return row(k, x.mine.indexOf(k) >= 0, '', 0); }).join('') : '<div style="display:flex;justify-content:flex-end">'+(window.ctInfo?ctInfo('Your tags','Tags you make show here, ready for anyone you talk to. Only you see them.'):'')+'</div>');
      h += '<div class="mtgn"><input id="mtgin" maxlength="40" placeholder="+ New tag, like Likes a check-in" aria-label="New tag" autocomplete="off"><button type="button" data-mtgadd="1">Add</button></div>';
    }
    h += '</div><div class="mtgf"><button type="button" class="mtgd" data-mtgx="1">Done</button></div></div>';
    if (!s) { s = document.createElement('div'); s.id = 'mtgs'; s.className = 'new'; sheetHost().appendChild(s); setTimeout(function () { s.className = ''; }, 300); }
    s.innerHTML = h; var ni = document.getElementById('mtgin'); if (ni && keep) ni.value = keep;
  }
  function tagSave(t, body, apply) {
    var x = tg(t); if (!x) return;
    var snap = JSON.stringify(x); apply(x); sheetPaint(); refresh();
    if (loc(t)) { if (t._s && window.ctSample) ctSample.toast(); return; }
    allT = null; raw('POST', '/api/app/contacts/' + encodeURIComponent(t.contact_id || t.id) + '/tags', body).then(function (j) {
      if (j._s === 404) { tagsOk = false; closeSheet(); return; }
      if (!j.ok) { TG[t.id] = JSON.parse(snap); note = 'That tag didn\'t save. Try again.'; sheetPaint(); refresh(); }
    }, function () { TG[t.id] = JSON.parse(snap); note = 'That tag didn\'t save. Check your connection.'; sheetPaint(); refresh(); });
  }
  function tagAdd() {
    var t = curT(), i = document.getElementById('mtgin'), v = i && i.value.replace(/\s+/g, ' ').trim(); if (!t || !v) return;
    var x = tg(t); if (!x) return;
    var au = x.auto.filter(function (a) { return a.tag.toLowerCase() === v.toLowerCase(); })[0];
    if (au) { i.value = ''; return tagSave(t, { add: au.tag }, function (y) { y.hidden = y.hidden.filter(function (h) { return h !== au.tag; }); }); }
    var ex = myTags().filter(function (k) { return k.toLowerCase() === v.toLowerCase(); })[0] || v; i.value = '';
    tagSave(t, { add: ex }, function (y) { if (y.mine.indexOf(ex) < 0) y.mine.push(ex); });
    setTimeout(function () { var n = document.getElementById('mtgin'); if (n) n.focus({ preventScroll: true }); var sb = document.querySelector('#mtgs .mtgb'); if (sb) sb.scrollTop = sb.scrollHeight; }, 30);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-mstags],[data-mtf],#mtgs [data-mtgx],#mtgs [data-mtgsee],#mtgs [data-mtgt],#mtgs [data-mtgadd]'); if (!b) return;
    e.stopPropagation(); e.preventDefault();
    if (b.hasAttribute('data-mstags')) { tgSheet = b.getAttribute('data-mstags'); note = ''; return sheetPaint(); }
    if (b.hasAttribute('data-mtf')) return setFilter(b.getAttribute('data-mtf'));
    if (b.hasAttribute('data-mtgx')) return closeSheet();
    if (b.hasAttribute('data-mtgsee')) { var sk = b.getAttribute('data-mtgsee'); closeSheet(); open = null; filt = 'all'; q = ''; setFilter(sk); return C.go('messages'); }
    if (b.hasAttribute('data-mtgadd')) return tagAdd();
    var t = curT(), k = b.getAttribute('data-mtgt'), auto = b.getAttribute('data-mtga') === '1', x = tg(t); if (!x) return;
    if (auto) { var hid = x.hidden.indexOf(k) >= 0; return tagSave(t, hid ? { add: k } : { hide: k }, function (y) { if (hid) y.hidden = y.hidden.filter(function (h) { return h !== k; }); else y.hidden.push(k); }); }
    var has = x.mine.indexOf(k) >= 0; tagSave(t, has ? { remove: k } : { add: k }, function (y) { if (has) y.mine = y.mine.filter(function (m) { return m !== k; }); else y.mine.push(k); });
  }, true);
  document.addEventListener('keydown', function (e) {
    if (!tgSheet) return;
    if (e.key === 'Escape') return closeSheet();
    if (e.key === 'Enter' && e.target && e.target.id === 'mtgin') { e.preventDefault(); tagAdd(); }
  });
  (function () { var c = document.createElement('style'); c.textContent =
    '.mtgc{position:relative;display:inline-flex;align-items:center;margin:3px 0 0;padding:3px 10px;border-radius:999px;border:1px solid #3A3F45;background:#14171A;color:#E9EDEF;font:600 13px/1.2 Inter,system-ui,sans-serif;cursor:pointer;white-space:nowrap}.mtgc::before{content:"";position:absolute;inset:-8px -4px}' +
    '.mth>div{min-width:0}.mth small{display:block}' +
    '.mth>.vbr{top:auto;bottom:0;left:0;right:0}.mth small.mtx{display:flex;flex-direction:column;font-size:13px;line-height:1.3;white-space:nowrap}.mth small.mtx span{display:block;overflow:hidden;text-overflow:ellipsis;max-width:100%}' +
    '.mtf{display:flex;align-items:center;gap:6px;margin:0 0 10px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}.mtf::-webkit-scrollbar{display:none}.mtf>span{flex:none;font:700 13px Inter,system-ui;color:var(--mu)}' +
    '.mtfc{flex:none;min-height:40px;display:inline-flex;align-items:center;gap:5px;padding:0 12px;border-radius:999px;border:1px solid var(--ln);background:var(--cd);color:inherit;font:600 13px Inter,system-ui;cursor:pointer;white-space:nowrap}.mtfc i{font-style:normal;font-size:13px;color:var(--mu)}.mtfc.on{background:var(--go);color:#111;border-color:transparent}.mtfc.on i{color:#111}' +
    'body.mtg-on #wr,body.mtg-on .dlv-pop{display:none!important}#mtgs{position:absolute;inset:0;z-index:70;display:flex;flex-direction:column;justify-content:flex-end}.mtgbk{position:absolute;inset:0;background:rgba(0,0,0,.55)}' +
    '.mtgp{position:relative;max-height:80%;display:flex;flex-direction:column;background:#111316;color:#E9EDEF;border-radius:18px 18px 0 0;box-shadow:0 -10px 30px rgba(0,0,0,.45)}#mtgs.new .mtgp{animation:mtgup .25s cubic-bezier(.2,.8,.2,1)}@keyframes mtgup{from{transform:translateY(100%)}}' +
    '.mtgh{display:flex;align-items:center;gap:8px;padding:12px 8px 6px 16px}.mtgh b{flex:1;min-width:0;font:700 15px Inter,system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mtgxb{width:40px;height:40px;border:0;background:none;color:#C9D1D6;font:400 26px/1 Inter;cursor:pointer;border-radius:50%}' +
    '.mtgb{flex:1;min-height:0;overflow-y:auto;padding:0 16px 8px;-webkit-overflow-scrolling:touch}.mtgl{margin:10px 0 4px;font:700 13px Inter,system-ui;color:#F5A524}.mtge{margin:4px 0 6px;font-size:13px;line-height:1.4;color:#8696A0}' +
    '.mtgr{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:5px 2px;border:0;border-top:1px solid #1F2226;background:none;color:inherit;text-align:left;cursor:pointer}.mtgr i{width:22px;height:22px;flex:none;border-radius:6px;border:1.5px solid #3A3F45;display:grid;place-items:center;font-style:normal;font-size:13px;color:#111}.mtgr.on i{background:#25D366;border-color:#25D366}.mtgr span{flex:1;min-width:0;font:600 14px/1.25 Inter,system-ui;overflow-wrap:anywhere}.mtgr small{display:block;font:500 13px/1.3 Inter,system-ui;color:#8696A0}' +
    '.mtgn{display:flex;gap:8px;margin:10px 0 4px}.mtgn input{flex:1;min-width:0;min-height:40px;box-sizing:border-box;border:1px solid #2A2E35;background:#1C1F24;color:#fff;border-radius:12px;padding:8px 12px;font:500 14px Inter,system-ui;outline:none}.mtgn button{flex:none;min-height:40px;padding:0 16px;border:0;border-radius:12px;background:#F5A524;color:#111;font:700 14px Inter,system-ui;cursor:pointer}' +
    '.mtgf{padding:8px 16px max(12px,env(safe-area-inset-bottom));border-top:1px solid #1F2226}.mtgd{width:100%;min-height:44px;border:0;border-radius:12px;background:#F5A524;color:#111;font:700 15px Inter,system-ui;cursor:pointer}';
    document.head.appendChild(c); })();
  C.reg('messages', 'Front Desk', view);
  /* a sample thread in a real account: the demo's built-in lines (Gloria, Cedric) get the sample names too */
  function tviewS() { var h = tview(), t = curT(); try { h = ccBar(t) + h; } catch (e) {} return t && t._s && real() && window.ctSample && ctSample.scrub ? ctSample.scrub(h) : h; }
  C.reg('thread', 'Conversation', tviewS);
  document.addEventListener('click', function (e) {
    var ms = document.getElementById('mas'); if (ms && ms.classList.contains('on') && !ms.contains(e.target) && e.target.closest && e.target.closest('.view[data-v=thread]')) { e.stopPropagation(); e.preventDefault(); aOpen = 0; ms.classList.remove('on'); return; }
    var bp = document.getElementById('mbp'); if (bp && bp.classList.contains('on') && !bp.contains(e.target) && !(ms && ms.contains(e.target)) && e.target.closest && e.target.closest('.view[data-v=thread]')) { e.stopPropagation(); e.preventDefault(); bOpen = false; bp.classList.remove('on'); estChatMaybe(); return; }
    var hd = e.target.closest && !e.target.closest('[data-back],[data-mscall],[data-mstags]') && e.target.closest('.view[data-v=thread] .mth'); if (hd && document.getElementById('mbp')) { e.stopPropagation(); bOpen = true; document.getElementById('mbp').classList.add('on'); return; }
    var sx = e.target.closest && e.target.closest('[data-mssend],[data-mbdial]');
    if (sx && real()) { var sid = sx.dataset.mssend, st0 = sid ? (list || []).filter(function (y) { return y.id === sid; })[0] : curT(); if (st0 && st0._s) { e.stopPropagation(); e.preventDefault(); if (window.ctSample) ctSample.toast(); return; } }
    /* Ezekiel Dec 9: first tap on a crowned call button (phone or video) plays floating ToonBee Esther explaining the Pro calls, once */
    var cx = e.target.closest && e.target.closest('[data-mscall],[data-mbt="meet"]');
    if (cx && !callsSeen()) { e.stopPropagation(); e.preventDefault(); callsExplain(); return; }
    var t = e.target.closest && e.target.closest('[data-mbes],[data-msf],[data-msmore],[data-msopen],[data-msappt],[data-mssend],[data-mbo],[data-mbx],[data-mscall],[data-mbt],[data-mbvn],[data-mbfwd],[data-mbtab],[data-mbpr],[data-mbdial],[data-mbdoc],[data-mdvx],[data-mdva],[data-mbjump],[data-mbex],[data-mpick],[data-mpdone],[data-msloc],[data-masel],[data-maact],[data-mah],[data-maback],[data-rq]'); if (!t) return;
    if (t.dataset.msmore) { e.stopPropagation(); e.preventDefault(); lim0 += 60; return refresh(); }
    if (t.dataset.rq) { e.stopPropagation(); e.preventDefault(); return window.ctReq && window.ctReq.act(t, curT(), refresh); }
    if (t.dataset.masel) { e.stopPropagation(); aSel = +t.dataset.masel; var tA = curT(), aA = tA && tA.arts && tA.arts[aSel]; if (aA && aA[5] && artTab()) { window.ctArts.open(aA[5]); return refresh(); } aRead = aSel; aOpen = 2; return refresh(); }
    if (t.dataset.maback) { e.stopPropagation(); aRead = -1; return refresh(); }
    if (t.dataset.mah) { e.stopPropagation(); aOpen = aOpen === 2 ? 1 : 2; return refresh(); }
    if (t.dataset.maact) { e.stopPropagation(); var tt = curT(), a = tt && tt.arts && tt.arts[aSel]; if (!a) return; if (t.dataset.maact === 'edit' && a[5] && artTab()) { window.ctArts.open(a[5]); return; } if (t.dataset.maact === 'ok') { a[3] = 1; if (a[5] && window.ctArts) window.ctArts.set(a[5], { st: 'approved', out: window.ctArts.nextOut() }); var nx = tt.arts.findIndex(function (x) { return !x[3]; }); if (nx >= 0) { aSel = nx; if (aRead >= 0) aRead = nx; } return refresh(); } aOpen = 0; return C.go('articles'); }
    if (t.dataset.mbvn) { e.stopPropagation(); var th = curT(); if (th && t.dataset.mbvn === 'share') { th.msgs = th.msgs || []; th.msgs.push(['c', pendVN.txt]); th.last = 'You: ' + pendVN.last; th.at = 'Now'; var dd = th.bin && curDocs(th); if (dd && dd[0]) dd[0] = dd[0].replace(' · private', ' · shared with ' + th.name.split(' ')[0]); } pendVN = null; bOpen = true; return refresh(); }
    if (t.dataset.mbes) { e.stopPropagation(); return estAct(t.dataset.mbes); }
    if (t.dataset.mbt) { e.stopPropagation(); if (t.closest('.mblip') && !estSeen('tools')) return estShow('tools'); return mbTool(t.dataset.mbt, t); }
    if (t.dataset.mscall) { e.stopPropagation(); var w = (list || []).filter(function (y) { return y.id === t.dataset.mscall; })[0]; note = 'Calling ' + (w ? w.name.split(' ')[0] : '') + ' inside the app connects here.'; return refresh(); }
    if (t.dataset.mbo || t.dataset.mbx) { e.stopPropagation(); bOpen = !!t.dataset.mbo; var p = document.getElementById('mbp'); if (p) p.classList.toggle('on', bOpen); if (!bOpen) estChatMaybe(); return; }
    e.stopPropagation();
    if (t.dataset.msf) { filt = t.dataset.msf; return refresh(); }
    if (t.dataset.msopen && !real() && !t.closest('.hop') && !t.closest('#ctpk') && hpop(t.dataset.msopen)) return;
    if (t.dataset.msopen) { binTab = 0; open = t.dataset.msopen; bOpen = false; aOpen = 0; aRead = -1; pendVN = null; return C.go('thread'); }
    if (t.dataset.msloc) { var tl = curT(), lm = tl && tl.msgs && tl.msgs[+t.dataset.msloc]; if (tl && lm) { t = { dataset: { msappt: tl.id } }; tl._locAddr = lm[2]; } }
    if (t.dataset.msappt) {
      var x = list.filter(function (y) { return y.id === t.dataset.msappt; })[0]; if (!x) return;
      if (t.classList && t.classList.contains('mtcal') && window.ctLiveTab && window.ctLiveTab.pickIn) { e.stopPropagation(); return window.ctLiveTab.pickIn({ name: x.name, msgId: x.id, host: document.querySelector('.view[data-v=thread]') || document.getElementById('tnpv') }); }
      if (!window.ctLiveTab || !window.ctLiveTab.appt) { note = 'Appointments open in Bookings.'; return refresh(); }
      var smp = !real() || !!x._s, said = (x.msgs || []).filter(function (m) { return m[0] === 'h'; }).map(function (m) { return m[1]; }).join(' ').toLowerCase();
      var tp = /shingle|roof/.test(said) ? 'roof damage' : /water heater/.test(said) ? 'water heater leak' : /ceiling/.test(said) ? 'ceiling leak' : /water|leak|pipe/.test(said) ? 'water leak' : '';
      return window.ctLiveTab.appt({ name: x.name, address: x._locAddr || x.addr || x.city || '', phone: x.phone || '', sid: smp ? '' : (/^sc_/.test(x.id) ? x.id : ''), topic: tp, sample: smp, msgId: x.id });
    }
    if (t.dataset.mpick) { e.stopPropagation(); if (pickDone) return; var k = t.dataset.mpick; pickSel[k] = !pickSel[k]; return refresh(); }
    if (t.dataset.mpdone) { e.stopPropagation(); var th4 = curT(), ch = PICKS.filter(function (x, i) { return pickSel[i]; }).map(function (x) { return x[0]; }); pickDone = 1; if (th4) { th4.picked = ch; if (TG[th4.id]) ch.forEach(function (p) { if (!TG[th4.id].auto.some(function (a) { return a.tag === p; })) TG[th4.id].auto.push({ tag: p, kind: 'Contractor' }); }); th4.msgs.push(['n', ch.length ? 'Gloria picked ' + ch.join(' and ') + '. Only they got her number and address. Logged: 3 offered, ' + ch.length + ' chosen by Gloria.' : 'Gloria chose none of the three. Logged: 3 offered, none chosen.']); } return refresh(); }
    if (t.dataset.mbex) { e.stopPropagation(); docOpen = 'Claim export'; return refresh(); }
    if (t.dataset.mbjump) { e.stopPropagation(); var ji = t.dataset.mbjump; bOpen = false; refresh(); setTimeout(function () { var el = document.getElementById('mm' + ji); if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.classList.add('mflash'); setTimeout(function () { el.classList.remove('mflash'); }, 1800); } }, 80); return; }
    if (t.dataset.mbdoc) { e.stopPropagation(); if (t.dataset.mbdoc === 'Letter from Citizens, 2 pages') askDone = 1; docOpen = t.dataset.mbdoc; return refresh(); }
    if (t.dataset.mdvx) { e.stopPropagation(); docOpen = null; return refresh(); }
    if (t.dataset.mdva) {
      e.stopPropagation(); var du = location.origin + '/free/app/sample-doc.html', th3 = curT(), ttl = docOpen + (th3 ? ' · ' + th3.name : '');
      if (t.dataset.mdva === 'share') { if (navigator.share) navigator.share({ title: ttl, url: du }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(du).then(function () { note = 'Link copied.'; refresh(); }); return; }
      if (t.dataset.mdva === 'mail') { location.href = 'mailto:?subject=' + encodeURIComponent(ttl) + '&body=' + encodeURIComponent(du); return; }
      docOpen = null; bOpen = false; refresh(); setTimeout(function () { var sc = document.querySelector('.view[data-v=thread] .scr'); if (sc) sc.scrollTop = sc.scrollHeight; }, 50); return;
    }
    if (t.dataset.mbdial) {
      e.stopPropagation(); var pp = t.dataset.mbdial.split('|'), th2 = curT(), d = new Date(), hh = d.getHours(), tm = ((hh + 11) % 12 + 1) + ':' + ('0' + d.getMinutes()).slice(-2) + (hh < 12 ? ' AM' : ' PM');
      if (th2) { th2.msgs = th2.msgs || []; th2.msgs.push(['n', 'You called ' + pp[0] + ', ' + pp[1] + (binTab && th2.bin.tabs ? ' (' + th2.bin.tabs[binTab - 1].k + ')' : '') + ', ' + tm + '. Type your notes below.']); }
      bOpen = false; refresh(); try { location.href = 'tel:' + pp[2].replace(/[^0-9+]/g, ''); } catch (x) {} return;
    }
    if (t.dataset.mbpr) { e.stopPropagation(); prOpen = prOpen === t.dataset.mbpr ? null : t.dataset.mbpr; bOpen = true; return refresh(); }
    if (t.dataset.mbtab) { e.stopPropagation(); binTab = +t.dataset.mbtab; bOpen = true; if (!estSeen('master')) return estShow('master'); return refresh(); }
    if (t.dataset.mbfwd) {
      var ad = fwdAddr(curT()), onT = binTab > 0;
      var okc = function () { try { C.toast('Address copied', ad); } catch (_) {} note = onT ? 'Address copied. Emails sent to it file under this claim.' : 'Address copied. Forward any email about this claim to it.'; refresh(); };
      if (navigator.clipboard) navigator.clipboard.writeText(ad).then(okc, okc); else okc();
      return;
    }
    if (t.dataset.mssend) {
      var inp = document.getElementById('mti'), v = inp && inp.value.trim(); if (!v) return;
      var th = list.filter(function (y) { return y.id === t.dataset.mssend; })[0];
      var add = function () { th.msgs = th.msgs || []; th.msgs.push(['c', v]); th.last = 'You: ' + v; th.at = 'Now'; note = ''; refresh(); };
      if (!real() && th.sc) { inp.value = ''; bcast(th.id, [['c', v]], 'You: ' + v, null); return scrReply(th); }
      if (!real()) return add();
      /* Dec 28: the message shows at once as Sending, then Sent, or "Message not sent. Tap to try again." and stays in the chat */
      th.msgs = th.msgs || []; var sm = ['c', v, 'sending']; th.msgs.push(sm); th.last = 'You: ' + v; th.at = 'Now'; note = '';
      postMsg(th, sm);
      return;
    }
  }, true);
  function postMsg(th, sm) {
    sm[2] = 'sending'; refresh();
    var fin = function (ok, why) { sm[2] = ok ? 'sent' : 'failed'; note = ok ? '' : (why || ''); refresh(); };
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return fin(false);
    raw('POST', '/api/app/messages/' + encodeURIComponent(th.id), { text: sm[1] }).then(function (j) {
      if (j.ok) return fin(true);
      fin(false, j._s === 409 ? (th.name.split(' ')[0] + ' left the chat and has no claim folder yet' + (j.phone ? '. Call ' + j.phone + '.' : '.')) : j._s === 403 ? 'Answering from here isn\'t switched on for your account yet.' : '');
    }, function () { fin(false); });
  }
  document.addEventListener('click', function (e) {
    var r = e.target.closest && e.target.closest('[data-bo9retry]'); if (!r) return;
    e.preventDefault(); e.stopPropagation();
    var th = curT(), sm = th && th.msgs && th.msgs[+r.getAttribute('data-bo9retry')];
    if (sm && sm[2] === 'failed') postMsg(th, sm);
  }, true);
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'hmq') { q = e.target.value; paintHome(); return; } if (e.target && e.target.id === 'msq') { q = e.target.value; var el = document.getElementById('tnpv'), pos = e.target.selectionStart; if (el && C.cur() === 'messages') { el.innerHTML = view(); var n = document.getElementById('msq'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} } } });
  var ay = null;
  document.addEventListener('touchstart', function (e) { var m = document.getElementById('mas'); if (m && m.classList.contains('on') && e.target.closest && (e.target.closest('.mah') || e.target.closest('.mat'))) ay = e.touches[0].clientY; else ay = null; }, { passive: true });
  document.addEventListener('touchmove', function (e) { if (ay === null) return; var dy = e.touches[0].clientY - ay, m = document.getElementById('mas'); if (!m) return;
    if (dy > 50 && aOpen === 1) { aOpen = 2; m.classList.add('full'); ay = null; }
    else if (dy < -50) { if (aOpen === 2) { aOpen = 1; m.classList.remove('full'); } else { aOpen = 0; m.classList.remove('on'); } ay = null; } }, { passive: true });

  var y0 = null, yEl = null;
  document.addEventListener('touchstart', function (e) { if (!C.cur || C.cur() !== 'thread') return; var p = document.getElementById('mbp'); if (!p) return; var inP = p.contains(e.target), c = document.querySelector('.view[data-v=thread] .mtc');
    if (inP) { if (p.scrollTop <= 0 || e.target.closest('.mbx')) { y0 = e.touches[0].clientY; yEl = 'up'; } }
    else if (e.target.closest('.mth')) { y0 = e.touches[0].clientY; yEl = 'down'; } }, { passive: true });
  document.addEventListener('touchmove', function (e) { if (y0 === null) return; var dy = e.touches[0].clientY - y0, p = document.getElementById('mbp'); if (!p) return;
    if (yEl === 'down' && dy > 60) { bOpen = true; p.classList.add('on'); y0 = null; }
    else if (yEl === 'up' && dy < -60) { bOpen = false; p.classList.remove('on'); y0 = null; } }, { passive: true });
  document.addEventListener('touchend', function () { y0 = null; }, { passive: true });
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && e.target && e.target.id === 'mti' && window.matchMedia && matchMedia('(pointer:fine)').matches) { e.preventDefault(); var b = document.querySelector('[data-mssend]'); if (b) b.click(); } });
  /* Move an unfiled email to a claim (Dec 10) */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-mbmv]'); if (!b) return; e.preventDefault(); e.stopPropagation();
    var t = curT(); if (!t) return; var mid = b.getAttribute('data-mbmv'), cid = b.getAttribute('data-mbmc');
    if (!real() || t._s) {
      var bn = t.bin, m = (bn.mail || []).filter(function (x) { return x.id === mid; })[0], c = bn.tabs && bn.tabs[+cid - 1]; if (!m || !c) return;
      bn.mail = bn.mail.filter(function (x) { return x !== m; }); c.docs.unshift('Email · ' + m.from + ' · ' + m.subj);
      try { C.toast('Moved to ' + c.k, 'It shows under ' + c.k + ' documents.'); } catch (_) {} bOpen = true; return refresh();
    }
    raw('POST', '/api/app/binder/mail/move', { mail_id: mid, claim_id: cid }).then(function (j) {
      if (j._s === 404 || j._s === 503 || j._s === 405) { try { C.toast('Moving opens tonight', 'The email stays in Master until then.'); } catch (_) {} return; }
      if (!j.ok) { try { C.toast('Not moved', 'Try again.'); } catch (_) {} return; }
      rb = null; try { C.toast('Moved', 'It files under that claim now.'); } catch (_) {} refresh();
    }, function () { try { C.toast('No connection', 'Try again when you are back online.'); } catch (_) {} });
  }, true);
  /* Dec 11 (Ezekiel): an appointment set from Live now (or Bookings) issues the claim folder: the person lands in Clients with a binder,
     from Live now, from a Messages conversation's Set appointment, or from Who's looking (ct-livetab.js window.ctApptMade). Sample only; real accounts go through /api/app/claim-binders/take. */
  function addClient(o) {
    if (list === null) load(); if (!list) list = [];
    var x = list.filter(function (y) { return y.id === o.id; })[0];
    if (!x) { x = { id: o.id, name: o.name, city: o.city || '', at: 'Now', kind: 'client', unread: 0, live: 1, last: o.appt ? 'Appointment set · ' + o.appt : 'Claim folder issued', msgs: (o.msgs || []).slice(),
      ap: o.appt ? String(o.appt).replace(/ \u00b7 /g, ', ').replace(/ · /g, ', ') : '', bin: { claim: o.topic ? o.topic.charAt(0).toUpperCase() + o.topic.slice(1) : 'New claim', carrier: 'Not added yet', no: 'not yet', steps: [['Appointment set', 1], ['Letter of representation signed', 0], ['Claim opened with the carrier', 0]], calls: [], docs: [] } };
      list.unshift(x); }
    else {
      x.kind = 'client'; x.at = 'Now'; x.unread = 0; x.msgs = x.msgs || [];
      if (o.appt) { x.ap = String(o.appt).replace(/ \u00b7 /g, ', '); x.last = 'Appointment set · ' + o.appt; x.msgs.push(['n', 'Appointment set · ' + o.appt]); }
      x.msgs.push(['n', 'Claim folder issued to ' + String(x.name).split(' ')[0]]);
      if (!x.bin) x.bin = { claim: o.topic ? o.topic.charAt(0).toUpperCase() + o.topic.slice(1) : 'New claim', carrier: 'Not added yet', no: 'not yet', steps: [['Appointment set', 1], ['Letter of representation signed', 0], ['Claim opened with the carrier', 0]], calls: [], docs: [] };
    }
    movedHook(x); try { bPaint(); } catch (e) {} return x;
  }
  /* "See what <name> sees" (Ezekiel Dec 11): the homeowner's own claim folder, as it lands on the homeowner's phone (assets/ct-hoview.js).
     Always a sample copy with this person's name, claim, appointment and chat; adjuster-only things (notes, call log, paperwork) never go in. */
  function hoSee(t, retOnly) {
    var me = {}; try { me = (st().ME && st().ME.profile) || {}; } catch (e) {}
    var bp = window.__boProf || null, adjFull = real() ? (me.name || '') : (bp ? bp.name : 'Cedric Moore'), adj = real() ? (me.first_name || String(me.name || '').split(' ')[0] || 'Your adjuster') : (bp ? bp.first : 'Cedric');
    var b = t.bin || {}, m = null;
    if (real() && !t._s && Array.isArray(rb)) { var k = t.name.toLowerCase(); m = rb.filter(function (x) { return String(x.name || '').toLowerCase() === k; })[0] || null; }
    var claim = m ? (m.title || '') : (b.tabs && b.tabs[0] ? b.tabs[0].k : (b.claim || ''));
    var ap = t.ap || (m && (m.appointment_label || (m.appointment && m.appointment.label))) || '';
    var msgs = (t.msgs || []).filter(function (x) { return (x[0] === 'h' || x[0] === 'a' || x[0] === 'c') && x[1] !== '[booker]'; }).map(function (x) { if (x[1] === '[photo]' && x[2]) return [x[0], '[photo]', [].concat(x[2])]; var s1 = String(x[1] || ''); if (s1.indexOf('[req]') === 0) { var rr = null; try { rr = (window.ctReq && window.ctReq.all ? window.ctReq.all() : []).filter(function (q) { return q.id === s1.slice(5); })[0]; } catch (e) {} if (!rr) return null; return [x[0], 'Please send: ' + rr.items.map(function (q) { return q.n.toLowerCase(); }).join(', ') + ', by ' + window.ctReq.fd(rr.due) + '.' + (rr.note ? ' ' + rr.note : '')]; } return [x[0], s1]; }).filter(Boolean);
    var OBJ = { first: t.name.split(' ')[0], full: t.name, claim: claim, appt: ap, adj: adj, adjFull: adjFull, photo: real() ? (me.photo_url || '') : (bp && bp.photo ? bp.photo : '/assets/cedric-headshot.jpg'), msgs: msgs, bk: t.bk ? { slots: t.bk.slots, state: t.bk.state, pick: t.bk.pick || null } : null };
    if (retOnly) return OBJ;
    var go = function () { window.ctHoView.open(OBJ); };
    if (window.ctHoView) return go();
    var s = document.createElement('script'); s.src = '/assets/ct-hoview.js?v=1213s'; s.onload = go; document.head.appendChild(s);
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-mbsee]'); if (!b) return; e.preventDefault(); e.stopPropagation(); var t = (list || []).filter(function (x) { return x.id === open; })[0]; if (t) hoSee(t); }, true);

  /* Dec 22 (Ezekiel): people move between lists as they progress. Live now (on the page, talking with Esther) -> Prospects (gave a name or number) -> Clients (appointment set).
     ct-arrivals.js asks pickMove() for the next step every 20 to 30 seconds, then tells every window moveStage(id, to). A row fades out of its tab, then shows in the next one with a soft glow. Sample only. */
  (function () { var c = document.createElement('style'); c.textContent = '.msi{transition:opacity .6s,transform .6s,max-height .6s}.msi.mvout{opacity:0;transform:translateX(34px)}.msi.mvin{animation:ctmvin 3s ease-out}@keyframes ctmvin{0%{background:rgba(245,165,36,.38)}100%{background:transparent}}@media(prefers-reduced-motion:reduce){.msi,.msi.mvout{transition:none}.msi.mvin{animation:none}}'; document.head.appendChild(c); })();
  /* stages, in order: read (reading an article) -> type (typing to Esther) -> photo (just sent photos) -> name (gave a name) -> human (asked for a human) -> sched (scheduled = client).
     read, type, photo sit in Live now; name and human in Prospects; sched in Clients. A few seed people carry a starting stage so every stage shows from the first second. */
  var STORD = ['read', 'type', 'photo', 'name', 'human', 'sched'], SEEDSTG = { L5: 'read', m1: 'photo', L1: 'human', L2: 'name', L3: 'name', L4: 'human' };
  var THUMBS = ['ceiling.jpg', 'kitchen-floor.jpg', 'roof1.jpg', 'roof4.jpg', 'wet-floor.jpg', 'sink-cabinet.jpg', 'ceiling3.jpg', 'ceiling2.jpg', 'roof3.jpg'];
  function stg(t) { if (real() || !t) return ''; if (t._stg) return t._stg; if (SEEDSTG[t.id]) return SEEDSTG[t.id]; if (t.arr && t.kind === 'lead') return 'read'; return ''; }
  function thumbsOf(t) { var h = 0, k = String(t.id); for (var i = 0; i < k.length; i++) h += k.charCodeAt(i) * (i + 3); return [THUMBS[h % THUMBS.length], THUMBS[(h + 4) % THUMBS.length]].map(function (f) { return '/assets/claimphotos/' + f; }); }
  function moveStage(id, to) {
    if (real() || !list) return false; var t = list.filter(function (y) { return y.id === id; })[0]; if (!t) return false;
    if (to === 'sched') return false; /* Dec 22: only an answered booker makes a client */
    if (to === 'gone') { /* Dec 22 (Ezekiel): visitors come and go; someone on the site leaves and the live number ticks down */
      var gl = document.querySelectorAll('[data-msopen="' + id + '"]'), gv = false; for (var gi = 0; gi < gl.length; gi++) { if (gl[gi].offsetWidth) { gl[gi].classList.add('mvout'); gv = true; } }
      var gdo = function () { var ix = list.indexOf(t); if (ix >= 0) list.splice(ix, 1); try { bPaint(); } catch (e) {} refresh(); };
      if (gv) setTimeout(gdo, 650); else gdo(); return true;
    }
    var from = stg(t), leaving = (from === 'read' || from === 'type' || from === 'photo') !== (to === 'read' || to === 'type' || to === 'photo') || to === 'sched';
    var els = document.querySelectorAll('[data-msopen="' + id + '"]'), vis = false; for (var i = 0; i < els.length; i++) { if (els[i].offsetWidth) { if (leaving) els[i].classList.add('mvout'); vis = true; } }
    var f = String(t.name).split(' ')[0];
    function apply() {
      if (t._tk && to !== 'type' && to !== 'photo' && to !== 'human') { t._tk = 0; t._tkn = 0; }
      t._stg = to; t.nw = 0; t._mvAt = Date.now(); if (PROSG[to] && !t._pq) { t._pq = ++PQ; pbAt = Date.now(); }
      if (to === 'read') { t.live = 1; t.last = f + ' is reading an article on your site.'; }
      else if (to === 'type') { t.live = 1; }
      else if (to === 'photo') { t.live = 1; t.last = 'Sent 2 photos.'; (t.msgs = t.msgs || []).push(['h', '[photo]', thumbsOf(t)]); }
      else if (to === 'name') { t.live = 0; t.at = 'Just now'; t.last = f + ' gave a name and number.'; (t.msgs = t.msgs || []).push(['n', f + ' gave a name and number. Moved to Prospects.']); }
      else if (to === 'human') { t.live = 0; t.at = 'Just now'; t.last = f + ' asked for a human.'; (t.msgs = t.msgs || []).push(['n', f + ' asked to talk with you.']); }
      else if (to === 'sched') { t.live = 0; addClient({ id: t.id, name: t.name, city: t.city, appt: 'Thursday · 10 AM', topic: '' }); t._stg = 'sched'; t._mvAt = Date.now(); }
      /* Dec 24 (Ezekiel): the sample Prospects list stays calm, never past about a dozen; the one who has waited longest drops off as a new one arrives */
      if (PROSG[to]) { try { var pcap = list.filter(isPros).length, pold = list.filter(function (x) { return x !== t && isPros(x) && !x._cr && x !== open && x.id !== open; }).sort(function (a, b) { return (a._pq || 0) - (b._pq || 0); }); while (pcap > 12 && pold.length) { var od = pold.shift(), oi = list.indexOf(od), si = SAMPLE.indexOf(od); if (oi >= 0) list.splice(oi, 1); if (si >= 0) SAMPLE.splice(si, 1); pcap--; } } catch (e) {} }
      ccRoute(t, to, from === 'read' || !!LIVEG[from]); try { bPaint(); } catch (e) {} refresh();
    }
    if (vis && leaving) setTimeout(apply, 650); else apply(); return true;
  }
  /* Dec 22 (Ezekiel): tap a live row and the homeowner's phone pops: what they see right now. Sample only. */
  function hpop(id) {
    var t = (list || []).filter(function (y) { return y.id === id; })[0]; if (!t) return false; var g = stg(t);
    if (g !== 'read' && g !== 'type' && g !== 'photo' && g !== 'human' && !(t._cr && (g === 'arr' || g === 'art' || g === 'about' || g === 'lic' || g === 'pa' || g === 'name'))) return false;
    var f = String(t.name).split(' ')[0], b = '';
    if (t._cr && g !== 'read' && g !== 'type' && g !== 'photo' && g !== 'human') { b = '<div class="pkv" style="background-image:url(/assets/claimphotos/roof3.jpg)"><b>' + esc(String(t.last).replace(/^Just landed/, 'Landed')) + '</b>' + (g === 'pa' ? vbar(t, true) : '') + '</div>'; }
    else if (g === 'read') { b = '<div class="pkv" style="background-image:url(' + (t.src === 'wb' ? '/assets/claimphotos/roof3.jpg' : '/assets/claimphotos/ceiling.jpg') + ')"><b>' + (t._cr ? 'Watching Attention Homeowners' : t.src === 'wb' ? 'Reading an article' : 'Watching your video') + '</b>' + vbar(t, true) + '</div>'; }
    else {
      var m = (t.msgs || []).filter(function (x) { return x[0] === 'h' || x[0] === 'a' || x[0] === 'c' || x[0] === 'me'; }).slice(-12);
      b = m.map(function (x) { var im = x[1] === '[photo]' ? [].concat(x[2] || []) : []; if (x[1] !== '[photo]' && String(x[1]).charAt(0) === '[') return ''; return '<div class="pkb' + (x[0] === 'h' ? ' me' : '') + '">' + (x[1] === '[photo]' ? 'Photo' + im.map(function (u) { return '<img src="' + esc(u) + '" alt="">'; }).join('') : esc(x[1])) + '</div>'; }).join('');
      if (g === 'type') b += '<div class="pkt"><i></i><i></i><i></i></div>';
    }
    /* Dec 28 (Ezekiel): the one standard peek phone (assets/ct-peek.js), 14px text, 44px buttons, X to close, labeled Sample */
    function show() { window.ctPeek({ name: String(t.name), role: (t.kind === 'contractor' ? 'Contractor' : 'Homeowner'), sub: 'Sample, nothing is sent', body: b, btn: 'Open chat', onBtn: function () { binTab = 0; open = id; bOpen = false; aOpen = 0; aRead = -1; pendVN = null; C.go('thread'); } }); }
    if (window.ctPeek) show(); else { var sp = document.createElement('script'); sp.src = '/assets/ct-peek.js?v=1'; sp.onload = show; document.head.appendChild(sp); }
    return true;
  }
  function pickMove() {
    if (real() || !list) return null; var now = Date.now(), C = {}, by = {}, live = [], tgt = 0;
    STORD.forEach(function (k) { C[k] = 0; by[k] = []; });
    list.forEach(function (t) { if (t._cr) return; var g = stg(t); if (!g) return; if (!t._b) t._b = now; if (g === 'sched' && t.kind !== 'client') return; C[g]++; by[g].push(t); if (t.kind === 'lead' && t.live) live.push(t); });
    function mv(t, to) { return t ? { id: t.id, to: to } : null; }
    /* never let Live now pile up */
    if (live.length > (tgt = 3)) { var o = live[live.length - 1]; return mv(o, 'name'); }
    var m = null;
    function oldest(g) { var a = by[g].slice(0, 8); return a.length ? a[Math.floor(Math.random() * a.length)] : null; }
    /* Dec 22 (Ezekiel, 5:26 PM): Prospect to Client moves ONLY when the booker is answered (bookerAnswer below), never on a timer */
    if (!C.human && by.name.length) m = mv(oldest('name'), 'human');
    else if (!C.name && C.photo > 1) m = mv(oldest('photo'), 'name');
    else if (!C.photo && by.type.length) m = mv(oldest('type'), 'photo');
    else if (!C.type && by.read.length) m = mv(oldest('read'), 'type');
    if (m) return m;
    /* otherwise keep things turning: push one person a step, typists and photo senders first so the rows keep changing */
    var order = ['type', 'photo', 'read', 'human', 'name'], pick = order[Math.floor(Math.random() * order.length)], t2 = oldest(pick) || oldest('read') || oldest('name');
    if (!t2) return null; var gg = stg(t2), nx = STORD[STORD.indexOf(gg) + 1]; if (nx === 'sched') return null; return mv(t2, nx);
  }
  function pickLeave() { if (real() || !list) return null; var a = list.filter(function (t) { var g = stg(t); return !t._cr && t.kind === 'lead' && t.live && (g === 'read' || g === 'type' || g === 'photo') && t.id !== open; }); return a.length ? a[Math.floor(Math.random() * a.length)].id : null; }
  /* Dec 22 (Ezekiel): Front Desk = three tabs, Prospects (calm, first in line stays first), Live now (chaotic, about twelve visitors at once), Clients.
     A visitor in Live now who engages the assistant (typing, photo, number, asked you) leaves Live now and joins the bottom of Prospects. Sample only.
     Crowd visitors carry _cr so Home (its count and its rows) never sees them. */
  var PQ = 0, pbAt = 0, LIVEG = { arr: 1, art: 1, about: 1, lic: 1, pa: 1, read: 1 }, PROSG = { type: 1, photo: 1, name: 1, human: 1 }, RKL = { human: 0, photo: 1, type: 2, name: 3, read: 4, pa: 5, lic: 6, about: 7, art: 8, arr: 9 };
  function isLiveNow(t) { if (real() || !t || t.kind !== 'lead' || !t.live || t._tk) return false; return !PROSG[stg(t)]; }
  function isPros(t) { return !real() && !!t && t.kind === 'lead' && !t._tk && !isLiveNow(t); }
  function pqOf(t) { if (!t._pq) t._pq = ++PQ; return t._pq; }
  function prog(t) { var g = stg(t); if (!t._vs) t._vs = Date.now(); return Math.min(1, (Date.now() - t._vs) / 1000 / (g === 'pa' ? 30 : VLEN / VSPD)); }
  function liveSort(a) { return a.map(function (t, i) { var g = stg(t); return { t: t, r: g in RKL ? RKL[g] : 6, p: (g === 'read' || g === 'pa') ? prog(t) : 0, i: i }; }).sort(function (x, y) { return x.r - y.r || y.p - x.p || x.i - y.i; }).map(function (x) { return x.t; }); }
  (function () { var c = document.createElement('style'); c.textContent = '.msf em.pb{display:inline-block;animation:ctpb 1.4s ease-out}@keyframes ctpb{0%{transform:scale(1.5);box-shadow:0 0 0 4px rgba(245,165,36,.75)}100%{transform:scale(1);box-shadow:0 0 0 0 rgba(245,165,36,0)}}@media(prefers-reduced-motion:reduce){.msf em.pb{animation:none;box-shadow:0 0 0 2px #F5A524}}'; document.head.appendChild(c); })();
  var CRN = 0, crDirty = false, pdn = 0, crSeeded = false, lastCap = 0, lastProg = 0, lpm = 0;
  var CRF = ['Darlene', 'Frank', 'Imani', 'Joel', 'Kendra', 'Luis', 'Maggie', 'Norm', 'Olivia', 'Patrick', 'Renee', 'Stan', 'Tamika', 'Vince', 'Wanda', 'Xavier', 'Yvette', 'Zach', 'Abby', 'Bobby', 'Cheryl', 'Dwayne', 'Elaine', 'Felix', 'Gina', 'Harold', 'Irene', 'Jamal', 'Karen', 'Leon', 'Monica', 'Nate', 'Opal', 'Pablo', 'Rhonda', 'Sergio', 'Trina', 'Ulysses', 'Val', 'Wendell'];
  var CRL = ['Abbott', 'Barnes', 'Coleman', 'Dixon', 'Edwards', 'Fleming', 'Grant', 'Holt', 'Irwin', 'Jacobs', 'Kemp', 'Lambert', 'Mason', 'Newman', 'Osborne', 'Pierce', 'Reed', 'Stone', 'Tate', 'Underhill', 'Vaughn', 'Walters', 'Yoder', 'Zane', 'Briggs', 'Calhoun', 'Dunn', 'Estes', 'Floyd', 'Greer'];
  var CRC = ['Orlando', 'Winter Park', 'Sanford', 'Jacksonville', 'Orange Park', 'Ponte Vedra', 'Tampa', 'Brandon', 'Naples', 'Cape Coral', 'Pensacola', 'Ocala', 'Melbourne', 'Sarasota', 'Mandarin', 'Fleming Island', 'St. Augustine', 'Gainesville'];
  var CRA = ['Why Is My First Insurance Check Smaller Than My Estimate?', 'Should I Cash My Insurance Check If It Is Too Low?', 'My Claim Was Denied for Wear and Tear. Now What?', 'What Is Recoverable Depreciation?', 'My Insurance Claim Is Taking Forever. What Can I Do?', 'What To Do When the Adjuster Only Looked at Part of the Damage'];
  var CRS = ['s1', 's1', 's2', 's3', 'mc', 'door', 'wb'], CRT = ['The ceiling in the hall has a stain that keeps growing.', 'Wind took shingles off the back of the roof.', 'A pipe let go under the kitchen sink.', 'The A/C drain overflowed into the closet.', 'Hail dented the whole roof last week.'];
  function crPick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function crInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function crName() { var n, g = 0, used = {}; (list || []).forEach(function (t) { used[t.name] = 1; }); do { n = crPick(CRF) + ' ' + crPick(CRL); } while (used[n] && g++ < 30); return n; }
  function crSet(t, g, offs) {
    var now = Date.now(); t._stg = g; t._vs = now - (offs || 0) * 1000; t.live = 1; t._mvAt = 0;
    t.last = g === 'arr' ? 'Just landed on your site.' : g === 'art' ? 'Reading "' + crPick(CRA) + '"' : g === 'about' ? 'Looking at About Me.' : g === 'lic' ? 'Checking your license.' : g === 'pa' ? 'Watching "What is a public adjuster?"' : 'Watching "Attention Homeowners".';
    var dur = g === 'arr' ? crInt(2, 5) : g === 'art' ? crInt(4, 9) : g === 'about' ? crInt(3, 7) : g === 'lic' ? crInt(3, 6) : g === 'pa' ? 30 + crInt(1, 5) : VLEN / VSPD + crInt(1, 7);
    t._nx = t._vs + dur * 1000; if (t._nx < now + 800) t._nx = now + crInt(900, 5000); ccSeen(t, g);
  }
  function crMake(g, offs) {
    var nm = crName(), c = crPick(CRC), t = { id: 'V' + (++CRN), name: nm, city: c, addr: c + ', FL', phone: '', at: 'Now', kind: 'lead', unread: 0, live: 1, nw: 0, _cr: 1, src: crPick(CRS), last: '', msgs: [['n', 'On your site now.']] };
    crSet(t, g, offs); list.push(t); return t;
  }
  function crLive() { return list.filter(function (t) { return t._cr && isLiveNow(t) && !t._gone; }); }
  function crPaint() { if (pdn && Date.now() - pdn < 1500) { crDirty = true; return; } var a = document.activeElement; if (a && (a.id === 'msq' || a.id === 'hmq' || a.id === 'mti')) { crDirty = true; return; } crDirty = false; try { bPaint(); } catch (e) {} refresh(); }
  function crGone(t) { if (t.id === open) { t._nx = Date.now() + 4000; return; } t._gone = 1; moveStage(t.id, 'gone'); }
  function crEngage(t, to) {
    if (t.id === open) { t._nx = Date.now() + 4000; return; } t._gone = 0; t._eng = 1;
    var els = document.querySelectorAll('[data-msopen="' + t.id + '"]'); for (var i = 0; i < els.length; i++) if (els[i].offsetWidth) els[i].classList.add('mvout');
    var f = String(t.name).split(' ')[0];
    setTimeout(function () {
      t._stg = to; t.unread = 1; t.at = 'Just now'; t._mvAt = Date.now(); t._pq = ++PQ; pbAt = Date.now(); t._eng = 0;
      if (to === 'type') { t.live = 1; t.last = f + ' is typing to Esther.'; t.msgs.push(['h', crPick(CRT)]); }
      else if (to === 'photo') { t.live = 1; t.last = 'Sent 2 photos.'; t.msgs.push(['h', crPick(CRT)]); t.msgs.push(['h', '[photo]', thumbsOf(t)]); }
      else if (to === 'name') { t.live = 0; t.phone = '(904) 555-01' + crInt(10, 99); t.last = f + ' gave a name and number.'; t.msgs.push(['n', f + ' gave a name and number.']); }
      else { t.live = 0; t.last = f + ' asked for a human.'; t.msgs.push(['n', f + ' asked to talk with you.']); }
      ccRoute(t, to, true); crPaint(); setTimeout(function () { try { refresh(); } catch (e) {} }, 2400);
    }, 650);
  }
  function crTick() {
    if (real() || !smpOK() || !list || list !== SAMPLE || document.hidden) return;
    var now = Date.now(), ch = false, lv = crLive(), other = list.filter(function (t) { return !t._cr && isLiveNow(t); }).length, tgt = Math.max(9, 12 - other), k;
    if (!crSeeded) { crSeeded = true; if (!lv.length) { ['arr', 'art', 'about', 'lic', 'pa', 'pa', 'read', 'read', 'read', 'read', 'read'].forEach(function (g) { crMake(g, g === 'read' ? crInt(4, 58) : g === 'pa' ? crInt(3, 20) : 0); }); crPaint(); return; } }
    var due = lv.filter(function (t) { return t._nx <= now && !t._eng; }).slice(0, 3);
    due.forEach(function (t) {
      var g = stg(t), nx;
      if (g === 'read') { nx = crPick(['type', 'photo', 'name', 'gone', 'gone', 'gone', 'gone', 'gone', 'gone', 'gone', 'gone', 'gone']); if (nx !== 'gone' && list.filter(isPros).length >= 9) nx = 'gone'; if (nx === 'gone') crGone(t); else crEngage(t, nx); ch = true; return; }
      nx = crPick(g === 'arr' ? ['art', 'about'] : g === 'art' ? ['about', 'lic', 'pa'] : g === 'about' ? ['lic', 'pa', 'art'] : g === 'lic' ? ['pa', 'read'] : ['read', 'read', 'gone']);
      if (nx === 'gone') crGone(t); else crSet(t, nx); ch = true;
    });
    if (lv.length < tgt && Math.random() < (lv.length < tgt - 1 ? .9 : .4)) { crMake('arr'); ch = true; }
    else if (lv.length > tgt - 2 && Math.random() < .16) { var bn = lv.filter(function (t) { var g = stg(t); return g !== 'read' && !t._eng && t.id !== open; }); if (bn.length) { crGone(crPick(bn)); ch = true; } }
    /* prospects stay calm: nothing re-sorts; a chip changes in place now and then, and the oldest leaves to Clients when the line gets long */
    var pr = list.filter(isPros);
    if (now - lastProg > 28000) { var tp = pr.filter(function (t) { return t._cr && (stg(t) === 'type' || stg(t) === 'photo'); })[0]; if (tp) { lastProg = now; tp._stg = 'name'; tp.live = 0; tp.phone = '(904) 555-01' + crInt(10, 99); tp.last = String(tp.name).split(' ')[0] + ' gave a name and number.'; tp.msgs.push(['n', 'Number given.']); ch = true; } }
    if (false && pr.length > 8 && now - lastCap > 40000) { var old = pr.slice().sort(function (a, b) { return pqOf(a) - pqOf(b); })[0]; if (old && old.id !== open) { lastCap = now; moveStage(old.id, 'sched'); } }
    if (ch || crDirty) crPaint();
  }
  document.addEventListener('pointerdown', function () { pdn = Date.now(); }, true); document.addEventListener('pointerup', function () { pdn = 0; }, true); document.addEventListener('pointercancel', function () { pdn = 0; }, true);
  setInterval(crTick, 1300);
  /* Dec 22 (Ezekiel): COMMAND CENTER on Home. Too much visibility is the rule. An On duty switch, one calm line of live counts, "Talking to you now"
     (people who started typing while he is on duty; he takes the conversation), and a small feed of everything happening. Sample only.
     On duty: a Live now visitor who starts typing leaves Live now and shows here instead of Prospects. Off duty: Prospects, as before. */
  var CCDUTY = false, CCCALLS = false, CCEV = [], CCCAP = 4, CCPING = [], CCLASTP = 0, CCCON = ['Roof', 'Water leak', 'Ceiling stain', 'Wind damage', 'Hail', 'Plumbing', 'Denied claim', 'Low estimate', 'Slow carrier', 'Not sure'];
  var CCTR = { arr: 'Landed on your site', art: 'Read an article', about: 'About Me', lic: 'License check', pa: '\u201CWhat is a public adjuster?\u201D video', read: 'Your video' };
  var CCFE = { arr: 'landed on your site', art: 'is reading an article', about: 'opened About Me', lic: 'checked your license', pa: 'started \u201CWhat is a public adjuster?\u201D', read: 'started your video' };
  function ccFirst() { try { var f = window.ctSample && ctSample.first && ctSample.first(); if (f && f !== 'your adjuster') return f; } catch (e) {} return 'Cedric'; }
  function ccPh() { try { localStorage.setItem('ct_phone', CCDUTY && CCCALLS ? '1' : '0'); } catch (e) {} }
  function ccOn() { return !real() && smpOK(); }
  function ccEvt(t, txt, id) { if (!t) return; CCEV.unshift({ at: Date.now(), tx: String(t.name).split(' ')[0] + ' ' + txt, id: t.id }); if (CCEV.length > 30) CCEV.length = 30; }
  function ccTr(t, k) { (t._tr = t._tr || []); if (t._tr[t._tr.length - 1] !== CCTR[k]) t._tr.push(CCTR[k]); }
  function ccSeen(t, g) { if (!t || !CCFE[g]) return; ccTr(t, g); ccEvt(t, CCFE[g]); }
  function ccH(t) { var h = 0, k = String(t.id); for (var i = 0; i < k.length; i++) h += k.charCodeAt(i) * (i + 5); return h; }
  function ccTapped(t, f) { var h = ccH(t), o = []; CUES.forEach(function (c, j) { if (c <= f && (((h >> j) & 1) || j === 0)) o.push(CCCON[j]); }); return o; }
  function ccIsOpen(t) { try { return C.cur() === 'thread' && open === t.id; } catch (e) { return false; } }
  function ccTalk() { return (list || []).filter(function (t) { return t._tk; }); }
  function ccAgo(at) { var s = Math.floor((Date.now() - at) / 1000); return s < 10 ? 'now' : s < 60 ? Math.floor(s / 10) * 10 + 's' : Math.floor(s / 60) + 'm'; }
  /* Dec 22: pings ride in a lane just above the composer (thread) or the bottom bar, never over the top pager or the tabs. */
  function ccLane(box, host) {
    try { var hr = host.getBoundingClientRect(), sc = (host.offsetHeight ? hr.height / host.offsetHeight : 1) || 1, vis = function (e) { var r = e && e.getBoundingClientRect(); return r && r.height && r.top > hr.top ? r : null; },
        bt = vis(document.querySelector('.mtbk')), mr = vis(document.querySelector('.mti')), nr = vis(document.querySelector('#gnav')), top = null;
      if (bt) top = bt.top; else if (mr) top = mr.top; else if (nr) top = nr.top;
      if (top == null) return; var b = Math.round((hr.bottom - top) / sc + 8); box = box || document.getElementById('ccpings');
      if (box) box.style.bottom = b + 'px';
      var tt = document.getElementById('toast'); if (tt) tt.style.setProperty('bottom', (b + (box && box.children.length ? box.offsetHeight + 4 : 0)) + 'px', 'important'); } catch (e) {}
  }
  var CCQ = [];
  function ccDrain() { if (!CCQ.length) return; var box = document.getElementById('ccpings'); if (box && box.children.length) return; var a = CCQ.shift(); ccAdd(a[0], a[1], a[2]); }
  setInterval(function () { var h = document.getElementById('app'); if (h && !real()) { ccLane(null, h); ccDrain(); } }, 300);
  function ccPing(t, title, txt) {
    if (!CCDUTY || !ccOn()) return; var now = Date.now(); if (now - CCLASTP < 5000) return; CCLASTP = now;
    var box = document.getElementById('ccpings');
    /* in a conversation: one ping at a time, the rest wait their turn */
    if (document.querySelector('.mti') && box && box.children.length) { CCQ.push([t, title, txt]); if (CCQ.length > 3) CCQ.shift(); return; }
    ccAdd(t, title, txt);
  }
  function ccAdd(t, title, txt) {
    var host = document.getElementById('app') || document.body, box = document.getElementById('ccpings'), inT = !!document.querySelector('.mti');
    if (!box) { box = document.createElement('div'); box.id = 'ccpings'; box.setAttribute('aria-live', 'polite'); host.appendChild(box); }
    while (box.children.length >= (inT ? 1 : 2)) box.removeChild(box.firstChild);
    var d = document.createElement('div'); d.className = 'ccpg'; d.innerHTML = '<div class="ccpt" role="button" tabindex="0"><b>' + esc(title) + '</b><span>' + esc(txt) + '</span></div><button type="button" class="ccpx" aria-label="Close this alert">&times;</button>';
    d.querySelector('.ccpx').addEventListener('click', function (e) { e.stopPropagation(); d.remove(); });
    d.querySelector('.ccpt').addEventListener('click', function () { d.remove(); if (t) ccOpen(t.id, false); });
    box.appendChild(d); ccLane(box, host);
  }
  function ccRelease(t) { if (!t || !t._tk) return; t._tk = 0; t._tkn = 0; t._hold = 0; t.live = 0; if (stg(t) === 'type' || stg(t) === 'photo' || stg(t) === 'human') { /* back in line in Prospects */ } t._pq = ++PQ; t._mvAt = Date.now(); pbAt = Date.now(); }
  function ccRoute(t, to, fromLive) {
    if (!t || real()) return; var f = String(t.name).split(' ')[0];
    if (to === 'type') ccEvt(t, 'started typing to Esther'); else if (to === 'photo') ccEvt(t, 'sent a photo'); else if (to === 'human') ccEvt(t, 'asked for a human'); else if (to === 'name') ccEvt(t, 'gave a name and number');
    if (!CCDUTY || !fromLive || !(to === 'type' || to === 'photo' || to === 'human')) return;
    t._tk = 1; t._tkAt = Date.now(); t._tkn = 0; t._pq = 0; pbAt = 0; t.live = 1; t.unread = 0;
    var m = t.msgs || (t.msgs = []), hasA = m.some(function (x) { return x[0] === 'a'; });
    if (!hasA) { var ix = 0; for (var i = 0; i < m.length; i++) if (m[i][0] === 'n') ix = i + 1; m.splice(ix, 0, ['a', 'Hi ' + f + ', I\u2019m Esther, ' + ccFirst() + '\u2019s assistant. What happened at your home?']); }
    var tk = ccTalk(); while (tk.length > 6) { var o = tk.filter(function (y) { return !y._tkn && y.id !== t.id && y.id !== open; })[0]; if (!o) break; ccRelease(o); tk = ccTalk(); }
    var inT = false; try { inT = C.cur && C.cur() === 'thread' && open && open !== t.id; } catch (e) {}
    if (!t._hold) { t._hold = 1; m.push(['a', holdLine(t)]); }
    ccEvt(t, 'is waiting for you');
    var pm = inT ? 'Waiting in line. Swipe to bring ' + f + ' up.' : 'You are in the conversation with ' + f + '.'; if (to === 'photo') ccPing(t, f + ' sent a photo', pm); else if (to === 'human') ccPing(t, f + ' asked for a human', pm);
    if (!inT) { try { ccOpen(t.id, false); } catch (e) {} } else if (to === 'type') ccPing(t, f + ' is typing', 'Waiting in line. Swipe to bring ' + f + ' up.');
  }
  function ccOpen(id, join) {
    var t = (list || []).filter(function (y) { return y.id === id; })[0]; if (!t) return; var f = ccFirst();
    if (t._tk && !t._tkn) { t._tkn = 1; t._tkAt = Date.now(); t.unread = 0; (t.msgs = t.msgs || []).push(['n', f + ' joined']); ccEvt(t, 'is talking with ' + f); }
    filt = 'cc'; binTab = 0; docOpen = null; open = id; bOpen = false; aOpen = 0; aRead = -1; pendVN = null; C.go('thread'); ccPaint();
  }
  function ccNeed() { if (!ccOn()) return 0; var n = 0; (list || []).forEach(function (t) { if (t.kind !== 'lead') return; var g = stg(t); if (t._tk && !ccIsOpen(t)) n++; else if (!t._tk && isPros(t) && (g === 'human' || g === 'photo') && t.unread) n++; }); return n; }
  function ccCounts() {
    var n = { w: 0, r: 0, ty: 0, tk: 0, wt: 0 };
    (list || []).forEach(function (t) { if (t.kind !== 'lead') return; var g = stg(t); if (t._tk) { n.tk++; return; } if (isLiveNow(t)) { if (g === 'read' || g === 'pa') n.w++; else n.r++; } else if (isPros(t)) { n.wt++; if (g === 'type' && t.live) n.ty++; } });
    return n;
  }
  function ccBtn(k, v, w) { return '<button type="button" class="ccn" data-ccn="' + k + '"><b>' + v + '</b> ' + w + '</button>'; }
  function ccHtml() {
    if (!ccOn()) return ''; load(); var n = ccCounts(), tk = ccTalk(), F = ccFirst();
    var sw = function (k, on, a, b) { return '<button type="button" class="ccsw' + (on ? ' on' : '') + '" role="switch" aria-checked="' + (on ? 'true' : 'false') + '" data-cc' + k + '="1"><i></i><b>' + (on ? a : b) + '</b></button>'; };
    var h = '<div class="cch"><span><b>Command center</b><small>' + (CCDUTY ? 'You are the front desk. Typers open here' : 'Visitors who type go to Prospects') + '</small></span></div><div class="ccws">' + sw('duty', CCDUTY, 'On duty', 'Off duty') + sw('calls', CCCALLS, 'Taking calls', 'Calls off') + '</div>';
    h += '<div class="ccc">' + ccBtn('live', n.w, 'watching') + ccBtn('live', n.r, 'reading') + ccBtn('live', n.ty, 'typing') + '<button type="button" class="ccn" data-ccn="talk"><b>' + n.tk + '</b> talking to you</button>' + ccBtn('people', n.wt, 'waiting on you') + '</div>';
    h += '<p class="ccl">Talking to you now</p>';
    if (!tk.length) h += '<p class="cce">' + (CCDUTY ? 'Nobody yet. The next visitor who starts typing opens here, and you are in the conversation.' : 'You are off duty. Esther handles every visitor. Turn on duty and a visitor who starts typing opens here, live with you.') + '</p>';
    else h += tk.map(function (t) {
      var tp = ccTapped(t, 1), tr = (t._tr && t._tr.length ? t._tr : [CCTR.read]), chips = tp.slice(0, 2).map(function (c) { return '<i>' + esc(c) + '</i>'; }).join('') + (tp.length > 2 ? '<i>+' + (tp.length - 2) + '</i>' : '');
      return '<div class="cck" data-cctake="' + esc(t.id) + '" role="button" tabindex="0" aria-label="Back to the conversation with ' + esc(t.name) + '"><span class="ccb">' + vbar(t, true) + '</span><span class="cca">' + esc(ini(t.name)) + '</span><div class="ccr"><span class="cct"><b>' + esc(t.name) + '</b><em>' + (t._tkn ? 'With you' : 'Waiting ' + ccAgo2(t._tkAt)) + '</em></span><span class="ccd">' + esc(t.city || '') + ' \u00B7 ' + esc(tr[tr.length - 1]) + '</span><span class="ccp">' + (chips || '<i>No concern yet</i>') + '</span></div><span class="cckb" aria-hidden="true">&rsaquo;</span></div>';
    }).join('');
    h += '<p class="ccl">Happening now</p>';
    h += CCEV.length ? '<div class="ccf" data-ccfeed="1" role="button" tabindex="0" aria-label="Open Live now">' + CCEV.slice(0, 6).map(function (e) { return '<span class="ccv"><b>' + esc(e.tx) + '</b><em>' + ccAgo(e.at) + '</em></span>'; }).join('') + '</div>' : '<p class="cce">Visitors show here as they arrive.</p>';
    return h;
  }
  function ccPaint() { try { if (!ccOn()) return; var els = document.querySelectorAll('[data-cc]'); if (!els.length) return; var h = ccHtml(); for (var i = 0; i < els.length; i++) { if (els[i].__sig === h) continue; els[i].__sig = h; els[i].innerHTML = h; } } catch (e) {} }
  function ccDuty(on) {
    CCDUTY = !!on; ccPh(); if (!CCDUTY) { ccTalk().forEach(function (t) { if (!ccIsOpen(t)) ccRelease(t); }); }
    ccEvt({ name: 'You', id: '' }, CCDUTY ? 'are on duty' : 'are off duty'); CCEV[0].tx = CCDUTY ? 'You are on duty' : 'You are off duty';
    try { bPaint(); } catch (e) {} ccPaint(); refresh();
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-cc] button,[data-cc] .ccf,[data-cc] .cck'); if (!el || !el.closest('[data-cc]')) return; e.stopPropagation(); e.preventDefault();
    if (el.hasAttribute('data-ccduty')) return ccDuty(!CCDUTY);
    if (el.hasAttribute('data-cccalls')) { CCCALLS = !CCCALLS; ccPh(); ccEvt({ name: 'You', id: '' }, CCCALLS ? 'are taking calls' : 'stopped taking calls'); try { bPaint(); } catch (e) {} ccPaint(); refresh(); return; }
    if (el.hasAttribute('data-cctake')) return ccOpen(el.getAttribute('data-cctake'), false);
    var k = el.getAttribute('data-ccn'); if (k === 'talk') { var tk = ccTalk()[0]; if (tk) return ccOpen(tk.id, false); return; }
    if (k === 'people') { filt = 'people'; q = ''; C.go('messages'); return; }
    filt = 'live'; q = ''; C.go('messages');
  }, true);
  (function () { var c = document.createElement('style'); c.textContent = '.msf em.gl{animation:ccgl 1.6s ease-in-out infinite;box-shadow:0 0 0 0 rgba(245,165,36,.8)}@keyframes ccgl{0%,100%{box-shadow:0 0 0 0 rgba(245,165,36,.8)}50%{box-shadow:0 0 0 5px rgba(245,165,36,0)}}@media(prefers-reduced-motion:reduce){.msf em.gl{animation:none;box-shadow:0 0 0 2px #F5A524}}.msf span{padding-left:4px;padding-right:4px}[data-cc]:empty{display:none}[data-cc]{color:#F4F4F5;margin:0 0 8px;padding:8px 12px 6px;background:#131418;border:1px solid rgba(245,165,36,.28);border-radius:16px;cursor:default}.cch{display:flex;align-items:center;gap:8px;min-height:44px}.cch>span{flex:1;min-width:0}.cch b{font:800 15px/1.2 Inter,system-ui;display:block}.cch small{font:500 13px/1.3 Inter,system-ui;color:#C4C8D0;display:block}' +
    '.ccws{display:flex;gap:6px;margin:2px 0 4px}.ccws .ccsw{flex:1;min-width:0}.ccsw{display:flex;align-items:center;gap:6px;min-height:40px;padding:0 10px 0 5px;border-radius:20px;border:1px solid #6B7280;background:#23262d;color:#F4F4F5;cursor:pointer;font:700 13px Inter,system-ui}.ccsw i{width:20px;height:20px;border-radius:50%;background:#8B93A0;flex:none;transition:transform .2s}.ccsw b{font:700 13px Inter,system-ui;display:inline}.ccsw.on{background:#F5A524;border-color:#F5A524;color:#15171C;flex-direction:row-reverse;padding:0 5px 0 10px}.ccsw.on i{background:#15171C}' +
    '.ccc{display:flex;flex-wrap:wrap;gap:0 4px;margin:2px 0 4px}.ccn{min-height:40px;padding:0 8px;border:0;background:none;color:#D5D8DE;font:500 13px Inter,system-ui;cursor:pointer;border-radius:10px}.ccn b{font:800 15px Inter,system-ui;color:#F5A524}.ccn:active{background:rgba(255,255,255,.1)}' +
    '.ccl{margin:6px 0 2px;font:800 13px Inter,system-ui;letter-spacing:.4px;text-transform:uppercase;color:#C4C8D0}.cce{margin:2px 0 6px;font:500 13px/1.4 Inter,system-ui;color:#C4C8D0}' +
    '.cck{position:relative;display:flex;align-items:center;gap:10px;padding:9px 0;min-height:56px;border-top:1px solid rgba(255,255,255,.1);cursor:pointer}.ccb{position:absolute;left:0;right:0;top:0;height:2px;display:block}.ccb .vbr{position:absolute;left:0;right:0;top:0}.cca{flex:none;width:36px;height:36px;border-radius:50%;background:#2A2E36;color:#F5A524;display:grid;place-items:center;font:800 13px Inter,system-ui}.ccr{flex:1;min-width:0;display:block}.cct{display:flex;align-items:baseline;gap:8px;min-width:0}.cct b{font:700 14px/1.3 Inter,system-ui;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.cct em{flex:none;font:600 13px Inter,system-ui;font-style:normal;color:#F5A524}.ccd{display:block;font:500 13px/1.35 Inter,system-ui;color:#C4C8D0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ccp{display:flex;gap:4px;overflow:hidden;white-space:nowrap;margin-top:2px}.ccp i{flex:none;font:500 13px/1.3 Inter,system-ui;font-style:normal;color:#E8EAEE;border:1px solid rgba(255,255,255,.25);border-radius:9px;padding:0 7px}.cckb{flex:none;font:400 26px/1 Inter,system-ui;color:#8B93A0}' +
    '.ccf{display:block;cursor:pointer;margin:0 0 4px}.ccv{display:flex;gap:8px;min-height:24px;align-items:center;font:500 13px/1.3 Inter,system-ui}.ccv b{flex:1;min-width:0;font-weight:500;color:#E8EAEE;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ccv em{flex:none;font:500 13px Inter,system-ui;font-style:normal;color:#A9AEB7}' +
    '#ccpings{position:absolute;left:10px;right:66px;bottom:84px;z-index:60;display:flex;flex-direction:column;gap:4px;pointer-events:none}.ccpg{pointer-events:auto;display:flex;align-items:stretch;min-height:44px;background:#fff;color:#15171C;border-radius:12px;box-shadow:0 12px 30px rgba(0,0,0,.45);animation:ccin .3s ease-out}.ccpt{flex:1;min-width:0;padding:6px 2px 6px 12px;cursor:pointer;display:flex;flex-direction:column;justify-content:center}.ccpt b{display:block;font:800 13px/1.25 Inter,system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ccpt span{display:block;font:500 13px/1.25 Inter,system-ui;color:#4A4F57;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ccpx{flex:none;width:44px;border:0;background:none;color:#15171C;font:400 26px/1 Inter,system-ui;cursor:pointer;border-radius:0 12px 12px 0}@keyframes ccin{from{transform:translateY(20px);opacity:0}to{transform:none;opacity:1}}@media(prefers-reduced-motion:reduce){.ccpg{animation:none}.ccsw i{transition:none}}'; document.head.appendChild(c); })();
  /* his live tickers: concerns tapped, and now and then a Call tap, while visitors watch (sample only) */
  setInterval(function () {
    if (!ccOn() || !list || list !== SAMPLE || document.hidden) return; var now = Date.now();
    if (!ccTick.c || now > ccTick.c) { ccTick.c = now + 4000 + Math.random() * 5000; var w = list.filter(function (t) { var g = stg(t); return t._cr && !t._gone && (g === 'read' || g === 'pa') && t.id !== open; }), t = w.length ? crPick(w) : null;
      if (t && stg(t) === 'read') { var tp = ccTapped(t, prog(t)); if (tp.length) { var c = crPick(tp); ccEvt(t, 'tapped ' + c); ccPing(t, String(t.name).split(' ')[0] + ' tapped ' + c, 'Watching your video now.'); } } }
    if (!ccTick.k || now > ccTick.k) { ccTick.k = now + 30000 + Math.random() * 20000; var p = list.filter(function (t) { return !t._gone && (t._tk || isPros(t)) && t.kind === 'lead' && t.id !== open; }), q2 = p.length ? crPick(p) : null; if (q2 && CCDUTY && CCCALLS) ccCall(q2); }
    if (!CCDUTY) ccTalk().forEach(function (t) { if (!ccIsOpen(t)) ccRelease(t); });
  }, 1000);

  /* a visitor taps Call while he is on duty: his phone rings (a clean incoming call screen). Answer opens the conversation; Decline or ignoring it just ends the call. No texting. */
  function ccCall(t) {
    if (!CCDUTY || !CCCALLS || !ccOn() || document.getElementById('cccall')) return; var f = String(t.name).split(' ')[0], tp = ccTapped(t, 1), host = document.getElementById('app') || document.body;
    ccEvt(t, 'tapped Call');
    var o = document.createElement('div'); o.id = 'cccall'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Incoming call from ' + t.name);
    o.innerHTML = '<p class="ccc1">Incoming call</p><b class="ccc2">' + esc(t.name) + '</b><p class="ccc3">' + esc(t.city || '') + '</p><p class="ccc4">Tapped Call on your website' + (tp.length ? '. Concerns: ' + esc(tp.slice(0, 3).join(', ')) : '') + '</p><div class="ccc5"><button type="button" class="ccx" data-d="1"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" transform="rotate(135 12 12)"/></svg>Decline</button><button type="button" class="ccx a" data-a="1"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>Answer</button></div>';
    var done = false, tm;
    function end(ans) {
      if (done) return; done = true; clearTimeout(tm); o.remove();
      if (ans === 1) { t._tk = 1; t._tkAt = Date.now(); t._pq = 0; t.live = 1; t.unread = 0; if (!t._tkn) { t._tkn = 1; (t.msgs = t.msgs || []).push(['n', ccFirst() + ' answered ' + f + '\u2019s call']); } ccEvt(t, 'call answered'); ccOpen(t.id, false); }
      else { ccEvt(t, ans === 2 ? 'call missed' : 'call declined'); filt = 'cc'; try { C.go('messages'); } catch (e) {} ccPaint(); }
    }
    o.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; e.stopPropagation(); end(b.getAttribute('data-a') ? 1 : 0); });
    tm = setTimeout(function () { end(2); }, 30000); host.appendChild(o);
  }
  window.addEventListener('storage', function (e) { if (e.key !== 'ct_call' || !CCDUTY || !CCCALLS || !ccOn() || !list) return; var p = list.filter(function (t) { return t.kind === 'lead' && !t._gone && t.id !== open; }); if (p.length) ccCall(crPick(p)); });
  (function () { var c = document.createElement('style'); c.textContent = '#cccall{position:absolute;inset:0;z-index:80;background:#0B0C0F;color:#F4F4F5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:24px;text-align:center;font-family:Inter,system-ui}.ccc1{margin:0;font:600 14px Inter,system-ui;color:#C4C8D0}.ccc2{font:800 28px/1.2 Inter,system-ui}.ccc3{margin:0;font:500 16px Inter,system-ui;color:#D5D8DE}.ccc4{margin:6px 0 0;font:500 14px/1.4 Inter,system-ui;color:#C4C8D0;max-width:280px}.ccc5{display:flex;gap:48px;margin-top:40px}.ccx{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:72px;min-height:64px;border:0;background:none;color:#FF6B6B;font:700 14px Inter,system-ui;cursor:pointer}.ccx.a{color:#5BD48A}@media(prefers-reduced-motion:no-preference){.ccx.a svg{animation:ccring 1.2s ease-in-out infinite}}@keyframes ccring{0%,100%{transform:rotate(0)}25%{transform:rotate(-14deg)}75%{transform:rotate(14deg)}}'; document.head.appendChild(c); })();
  try { localStorage.setItem('ct_phone', '0'); } catch (e) {}

  function ccAgo2(at) { var s = Math.max(0, Math.floor((Date.now() - (at || Date.now())) / 1000)); return s < 60 ? s + 's' : Math.floor(s / 60) + 'm'; }
  function ccOrder() { return ccTalk().slice().sort(function (a, b) { return (a._tkAt || 0) - (b._tkAt || 0); }); }
  function ccBar(t) {
    if (real() || !t || !t._tk) return ''; var o = ccOrder(), i = o.indexOf(t), nx = o[i + 1], dots = o.map(function (y, k) { return '<u class="' + (k === i ? 'on' : y._tkn ? 'dn' : '') + '"></u>'; }).join('');
    return '<div class="ccpgr"><button type="button" data-ccpg="-1" aria-label="Previous conversation"' + (i < 1 ? ' disabled' : '') + '>&lsaquo;</button><div class="ccpm"><span class="ccp1"><b>' + esc(t.name) + '</b> \u00B7 ' + (i + 1) + ' of ' + o.length + '</span><span class="ccp2"><span class="ccdt">' + dots + '</span>' + (t._tkn ? 'With you' : 'Waited ' + ccAgo2(t._tkAt)) + (nx ? ' \u00B7 Next ' + esc(String(nx.name).split(' ')[0]) + ' ' + ccAgo2(nx._tkAt) : '') + '</span></div><button type="button" data-ccpg="1" aria-label="Next conversation"' + (i >= o.length - 1 ? ' disabled' : '') + '>&rsaquo;</button></div>';
  }
  function ccPage(d) {
    var o = ccOrder(), t = o.filter(function (y) { return y.id === open; })[0], i = o.indexOf(t), n = o[i + d]; if (!t || !n) return;
    if (!n._tkn) { n._tkn = 1; n.unread = 0; (n.msgs = n.msgs || []).push(['n', ccFirst() + ' joined']); ccEvt(n, 'is talking with ' + ccFirst()); }
    open = n.id; binTab = 0; docOpen = null; bOpen = false; aOpen = 0; aRead = -1; pendVN = null; refresh();
  }
  /* Dec 22 (Ezekiel): the gold Send times button is the BOOKER. One tap sends the insured his entire open calendar; nothing answers by itself. The insured's pick (bookerAnswer) issues the claim folder and moves the person to Clients. */
  function ccBook(id) {
    var t = (list || []).filter(function (y) { return y.id === id; })[0]; if (!t || (t.bk && t.bk.state === 'wait')) return;
    var sl = []; try { sl = window.ctLiveTab && window.ctLiveTab.openSlots ? window.ctLiveTab.openSlots() : []; } catch (e) {}
    if (!sl.length) { try { if (window.__ct && window.__ct.toast) window.__ct.toast('Nothing open', 'Open some times in My appointment windows.'); } catch (e) {} return; }
    t._bk = 1; if (bookerSend(id, sl)) ccEvt(t, 'got your open calendar');
  }
  var swx = null;
  document.addEventListener('pointerdown', function (e) { swx = { x: e.clientX, y: e.clientY, t: Date.now(), el: e.target }; }, true);
  document.addEventListener('pointerup', function (e) {
    var s0 = swx; swx = null; if (!s0 || real()) return; var dx = e.clientX - s0.x, dy = e.clientY - s0.y;
    if (Math.abs(dx) < 70 || Math.abs(dy) > 50 || Date.now() - s0.t > 900) return; var el = s0.el; if (!el || !el.closest || el.closest('textarea,input,button,#cccall') || !el.closest('#tnpv,.view')) return;
    try { if (C.cur() !== 'thread') return; } catch (x) { return; } var t = (list || []).filter(function (y) { return y.id === open; })[0]; if (!t || !t._tk) return; ccPage(dx < 0 ? 1 : -1);
  }, true);
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-ccpg],[data-ccbook]'); if (!b) return; e.stopPropagation(); e.preventDefault();
    if (b.hasAttribute('data-ccpg')) { if (!b.disabled) ccPage(+b.getAttribute('data-ccpg')); } else ccBook(b.getAttribute('data-ccbook'));
  }, true);
  (function () { var c = document.createElement('style'); c.textContent = '.toast{top:auto!important;bottom:84px;transform:translateY(24px)!important;opacity:0;pointer-events:none;min-height:44px;padding:4px 10px;border-radius:12px;transition:transform .3s,opacity .3s}.toast.on{transform:none!important;opacity:1;pointer-events:auto}.toast b,.toast small{font-size:13px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.toast time{font-size:13px}.ccpgr{flex:none;display:flex;align-items:center;gap:2px;min-height:48px;padding:max(30px,calc(env(safe-area-inset-top,0px) + 6px)) 4px 2px;background:#131418;color:#F4F4F5;border-bottom:1px solid rgba(245,165,36,.28)}.ccpgr>button{flex:none;width:44px;height:44px;border:0;background:none;color:#F5A524;font:400 30px/1 Inter,system-ui;cursor:pointer}.ccpgr>button:disabled{color:#555B66;cursor:default}.ccpm{flex:1;min-width:0}.ccp1,.ccp2{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ccp1{font:500 13px/1.3 Inter,system-ui}.ccp1 b{font-weight:800;font-size:14px}.ccp2{font:500 13px/1.3 Inter,system-ui;color:#C4C8D0}.ccdt{display:inline-flex;gap:4px;margin-right:6px;vertical-align:middle}.ccdt u{width:8px;height:8px;border-radius:50%;background:#555B66;display:block}.ccdt u.dn{background:#B8BEC9}.ccdt u.on{background:#F5A524}.mti:has(.mtbk){flex-wrap:wrap}.mtbk{order:-1;flex:0 0 100%;display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;margin:0 0 2px;padding:0 12px;border:0;border-radius:12px;background:#F5A524;color:#111;font:800 14px Inter,system-ui;cursor:pointer}.mtbk svg{flex:none}'; document.head.appendChild(c); })();
  function ccTick() {}
  setInterval(function () { if (!pdn) ccPaint(); }, 1500);
  function pickMoveCalm() { var m = pickMove(); if (!m || m.to === 'sched') return null; var t = (list || []).filter(function (y) { return y.id === m.id; })[0], g = t ? stg(t) : ''; if (PROSG[g] || g === 'sched') { if (Date.now() - lpm < 50000) return null; lpm = Date.now(); } return m; }

  /* the booker (Dec 22): Send times in a thread sends the insured the ENTIRE open calendar; the answer issues the claim folder and moves the person to Clients */
  function bookerSend(id, slots) {
    var t = (list || []).filter(function (x) { return x.id === id; })[0]; if (!t || !slots || !slots.length) return false; var f = String(t.name).split(' ')[0];
    t.bk = { slots: slots, state: 'wait', pick: null }; (t.msgs = t.msgs || []).push(['c', '[booker]']); t.last = 'Booker sent'; t.at = 'Now';
    try { if (window.__ct && window.__ct.toast) window.__ct.toast('Booker sent', f + ' sees your open calendar.'); } catch (e) {} refresh(); return true;
  }
  function bookerAnswer(id, sl) {
    var t = (list || []).filter(function (x) { return x.id === id; })[0]; if (!t || !t.bk || t.bk.state !== 'wait' || !sl) return false; var f = String(t.name).split(' ')[0], lt = window.ctLiveTab;
    var a = { name: t.name, address: t.city || '', topic: '', date: sl.date, time: sl.time, end: sl.end || '', kind: 'in_person', convId: id, sample: true }, lbl = sl.label || '';
    try { if (lt && lt.bookAppt) lbl = lt.bookAppt(a) || lbl; } catch (e) {}
    t.bk.state = 'done'; t.bk.pick = sl; t.msgs.push(['h', sl.label]); t.msgs.push(['n', f + ' chose ' + (sl.long || sl.label) + '. Claim folder issued. Moved to Clients.']);
    t._stg = 'sched'; addClient({ id: t.id, name: t.name, city: t.city, appt: lbl, topic: '' }); t._mvAt = Date.now();
    if (t._tk) { t._tk = 0; t._tkn = 0; try { ccEvt(t, 'booked ' + (sl.label || '')); ccPaint(); } catch (e) {} }
    try { if (window.__ct && window.__ct.toast) window.__ct.toast(f + ' is booked', (sl.long || sl.label) + '. Now a client, with a claim folder.'); } catch (e) {}
    refresh(); return true;
  }
  function bookerNone(id) {
    var t = (list || []).filter(function (x) { return x.id === id; })[0]; if (!t || !t.bk || t.bk.state !== 'wait') return false; var f = String(t.name).split(' ')[0];
    t.bk.state = 'none'; t.msgs.push(['h', 'None of these']); t.msgs.push(['a', 'No problem, ' + f + '. Which day or time works for you? I will tell your adjuster.']); t.last = f + ' needs another time'; refresh(); return true;
  }
  window.__ctDuty = function () { return CCDUTY; };
  /* Dec 27: booked appointments for the week plan. One entry per client with an appointment: { id, name, d: weekday 0-6 (Sunday 0), dt: 'YYYY-MM-DD' when the appointment carries a date, else '' }.
     The sample clients carry a weekday and a time ("Thursday, 10 AM"); a real one may carry an appointment_date. Read only. */
  function apptDays() {
    try { if (list === null) load(); } catch (e) {}
    var WN = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], out = [];
    (list || []).forEach(function (t) {
      if (t.kind !== 'client' || (t._s && real())) return;
      var dt = /^\d{4}-\d\d-\d\d$/.test(t.appt_date || '') ? t.appt_date : '', lab = String(t.ap || t.appointment_label || ''), d = -1;
      if (dt) d = new Date(dt + 'T12:00:00').getDay();
      else { var m = /\b(sun|mon|tue|wed|thu|fri|sat)/i.exec(lab); if (m) d = WN.indexOf(m[1].toLowerCase()); }
      if (d >= 0) out.push({ id: t.id, name: t.name, d: d, dt: dt });
    });
    return out;
  }
  window.__ctMsg = { peek: function () { return list; }, apptDays: apptDays, isReal: real, funnelPeople: fnPeople, bookerSend: bookerSend, bookerAnswer: bookerAnswer, bookerNone: bookerNone, nClients: function () { try { if (list === null) load(); } catch (e) {} return (list || []).filter(function (t) { return t.kind === 'client' && !(t._s && real()); }).length; }, cc: { html: ccHtml, paint: ccPaint, duty: ccDuty, on: function () { return CCDUTY; } }, moveStage: moveStage, pickMove: pickMoveCalm, pickLeave: pickLeave, client: addClient, reload: function () { if (real()) { list = null; load(); } }, openBinder: function (id) { open = id; binTab = 0; docOpen = null; bOpen = true; aOpen = 0; aRead = -1; pendVN = null; C.go('thread'); }, refresh: function () { refresh(); }, search: function (s) { q = s || ''; filt = 'all'; C.go('messages'); }, clear: function () { q = ''; filt = 'people'; }, filter: function (f) { filt = f; q = ''; C.go('messages'); },
    /* Ezeke Dec 13: the back office workspace tabs open the same conversation as the phone, and take a dropped photo */
    sample: function () { return !real(); }, all: function () { return (list || SAMPLE || []).filter(function (t) { return !t._cr; }).map(function (t) { return { id: t.id, name: t.name, city: t.city, at: t.at, last: t.last, unread: t.unread, kind: t.kind }; }); },
    find: function (x) { x = String(x || '').trim().toLowerCase(); if (x.length < 2) return []; return (list || []).filter(function (t) { return (t.name || '').toLowerCase().split(/[^a-z]+/).some(function (w) { return w && w.indexOf(x) === 0; }) || (t.name || '').toLowerCase() === x; }).map(function (t) { return t.id; }); },
    cur: function () { return open; },
    /* Dec 21: the sample arrival engine (ct-arrivals.js) adds a new sample person to the top of the sample pile; the newest arrivals (cap) stay, nothing is saved */
    homeView: function () { return viewH().replace('id="msq"', 'id="hmq"'); },
    paintHome: paintHome,
    homeRows: function (n, tyId) { load(); var L = (list || []).filter(function (t) { return !t._cr; }), h = L.slice(0, n).map(function (t) { return rowH(t, t.id === tyId).replace('class="msi"', 'class="msi" role="button" tabindex="0"'); }).join(''); return '<div class="msr ctlc-m">' + h + (L.length > n ? '<div class="msi ctlc-all" role="button" tabindex="0">See all ' + L.length + ' &rsaquo;</div>' : '') + '</div>'; },
    homeCount: function () { load(); return real() ? (list || []).length : (list || []).filter(function (t) { return t.kind === 'lead' && t.live && !t._cr; }).length; },
    rowHtml: function (id, ty) { var t = SAMPLE.filter(function (y) { return y.id === id; })[0]; return t ? rowH(t, ty) : ''; },
    addSample: function (t, cap) { if (real() || !smpOK() || !t) return false; var arrs = SAMPLE.filter(function (y) { return y.arr; }); while (arrs.length >= (cap || 25)) { var old = arrs.shift(), ix = SAMPLE.indexOf(old); if (ix >= 0) SAMPLE.splice(ix, 1); if (list && list !== SAMPLE) { var jx = list.indexOf(old); if (jx >= 0) list.splice(jx, 1); } } var at = 0; SAMPLE.splice(at, 0, t); if (list && list !== SAMPLE && list.indexOf(t) < 0) list.unshift(t); try { bPaint(); } catch (e) {} return true; },
    /* Dec 21: the back office 'other side' phones read the open person through these two (ct-otherside.js) */
    homeSent: function (id, x) { var t = (list || []).filter(function (y) { return y.id === id; })[0]; if (!t || !x) return false; t.msgs.push(['h', String(x)]); t.last = String(x); refresh(); return true; },
    hoData: function (id) { var t = (list || []).filter(function (x) { return x.id === id; })[0]; return t ? hoSee(t, true) : null; }, adj: function () { return hoSee({ name: 'x', msgs: [] }, true); }, name: function () { var t = curT(); return t ? t.name : ''; },
    openThread: function (id) { if (!id) return; load(); binTab = 0; open = id; bOpen = false; aOpen = 0; aRead = -1; pendVN = null; C.go('thread'); },
    addPhoto: function (urls) { var t = curT(); if (!t || C.cur() !== 'thread') return 'nothread'; if (real()) return 'real'; t.msgs = t.msgs || []; t.msgs.push(['c', '[photo]', [].concat(urls)]); refresh(); return 'ok'; },
    hasScript: function () { var t = curT(); return !!(t && t.sc); },
    _apply: function (id, ent, last, si) { var t = (list || SAMPLE).filter(function (y) { return y.id === id; })[0]; if (!t) return; t.msgs = t.msgs || []; ent.forEach(function (m) { t.msgs.push(m); }); t.last = last; t.at = 'Now'; if (si != null) t.si = si; var mine = ent.some(function (m) { return m[0] === 'c'; }); if (mine) { t.nw = 0; t.unread = 0; } else t.unread = (C.cur() === 'thread' && open === id) ? 0 : 1; var cv = C.cur(); if (cv === 'thread' || cv === 'messages') refresh(); },
    inCount: function () { var t = curT(); return t ? (t.msgs || []).filter(function (m) { return m[0] === 'h'; }).length : 0; },
    simReply: function (txt, ph) { var t = curT(); if (!t || real()) return; t.msgs = t.msgs || []; t.msgs.push(['h', txt]); if (ph) t.msgs.push(['h', '[photo]', [].concat(ph)]); t.last = txt; t.at = 'Now'; if (C.cur() === 'thread') refresh(); } };

  /* Ezeke Dec 13: tap a photo in any conversation and it opens large over the screen. X, a tap outside it or Esc closes it;
     arrows (and the arrow keys) move between the photos of that message. The conversation stays as it was. */
  (function () {
    var cs = document.createElement('style');
    cs.textContent = '.mtph img,.ltph img{cursor:zoom-in}#ctlbx{position:fixed;inset:0;z-index:100000;background:rgba(5,6,8,.9);display:flex;align-items:center;justify-content:center;animation:ctlbin .18s ease}@keyframes ctlbin{from{opacity:0}to{opacity:1}}#app #ctlbx{position:absolute;border-radius:inherit}#ctlbx img{max-width:92%;max-height:84%;border-radius:10px;box-shadow:0 20px 60px rgba(0,0,0,.6);object-fit:contain;cursor:default}#ctlbx button{position:absolute;border:0;border-radius:50%;width:44px;height:44px;background:rgba(255,255,255,.14);color:#fff;font:400 26px/44px Inter,system-ui,sans-serif;cursor:pointer;display:grid;place-items:center;padding:0}#ctlbx button:hover{background:rgba(255,255,255,.26)}#ctlbx .x{top:14px;right:14px}#ctlbx .p{left:12px;top:50%;margin-top:-22px}#ctlbx .n{right:12px;top:50%;margin-top:-22px}#ctlbx .c{position:absolute;bottom:16px;left:0;right:0;text-align:center;color:#C9D1DC;font:600 12px Inter,system-ui,sans-serif}';
    document.head.appendChild(cs);
    var L = null, at = 0;
    function shut() { var b = document.getElementById('ctlbx'); if (b) b.remove(); L = null; }
    function show() { var b = document.getElementById('ctlbx'); if (!b || !L) return; b.querySelector('img').src = L[at]; var many = L.length > 1; b.querySelector('.p').style.display = b.querySelector('.n').style.display = many ? '' : 'none'; b.querySelector('.c').textContent = many ? (at + 1) + ' of ' + L.length : ''; }
    function step(d) { if (!L || L.length < 2) return; at = (at + d + L.length) % L.length; show(); }
    document.addEventListener('click', function (e) {
      var im = e.target.closest && e.target.closest('.mtph img,.ltph img');
      if (im) { e.preventDefault(); e.stopPropagation(); var g = im.closest('.mtph,.ltph'); L = [].map.call(g.querySelectorAll('img'), function (x) { return x.currentSrc || x.src; }); at = Math.max(0, [].indexOf.call(g.querySelectorAll('img'), im));
        shut(); L = [].map.call(g.querySelectorAll('img'), function (x) { return x.currentSrc || x.src; });
        var b = document.createElement('div'); b.id = 'ctlbx'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Photo');
        b.innerHTML = '<img alt="Photo"><button class="x" type="button" aria-label="Close">&times;</button><button class="p" type="button" aria-label="Previous photo">&#8249;</button><button class="n" type="button" aria-label="Next photo">&#8250;</button><div class="c"></div>';
        b.addEventListener('click', function (ev) { ev.stopPropagation(); var t = ev.target; if (t.closest('.p')) return step(-1); if (t.closest('.n')) return step(1); if (t.tagName === 'IMG') return; shut(); });
        var host = document.getElementById('app'); (host && !document.documentElement.classList.contains('ctstage') ? host : document.body).appendChild(b); show(); return; }
    }, true);
    document.addEventListener('keydown', function (e) { if (!document.getElementById('ctlbx')) return; if (e.key === 'Escape') { e.preventDefault(); shut(); } else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1); }, true);
  })();
  var css = document.createElement('style');
  css.textContent = '#ctvc{position:absolute;inset:0;z-index:400;color:#fff;display:flex;flex-direction:column;justify-content:space-between;font-family:Inter,system-ui,sans-serif;border-radius:inherit;overflow:hidden}#ctvc .vcbg{position:absolute;inset:0;background:radial-gradient(circle at 50% 30%,#2d3a52,#0b0d12 70%);z-index:-1}#ctvc .vctop{display:flex;flex-direction:column;align-items:center;gap:8px;padding-top:70px;transition:all .4s}#ctvc .vcav{width:110px;height:110px;border-radius:50%;background:#F5A524;color:#111;display:grid;place-items:center;font:800 40px Inter,sans-serif;box-shadow:0 0 0 0 rgba(245,165,36,.5);animation:vcp 1.6s infinite}#ctvc.on .vcav{animation:none}#ctvc .vctop b{font-size:24px}#ctvc .vcst{opacity:.75;font-size:15px}@keyframes vcp{70%{box-shadow:0 0 0 22px rgba(245,165,36,0)}}#ctvc .vcme{position:absolute;right:16px;top:60px;width:86px;height:120px;border-radius:14px;background:#262b34;border:2px solid rgba(255,255,255,.25);display:none;flex-direction:column;align-items:center;justify-content:center;gap:4px;opacity:.9}#ctvc.on .vcme{display:flex}#ctvc .vcme small{font-size:12px}#ctvc .vcbar{display:flex;justify-content:center;gap:22px;padding:0 0 64px}#ctvc .vcbar button{width:64px;height:64px;border-radius:50%;border:0;background:rgba(255,255,255,.18);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;position:relative}#ctvc .vcbar button small{position:absolute;top:70px;font-size:12px;white-space:nowrap;color:#fff}#ctvc .vcbar button.off{background:#fff;color:#111}#ctvc .vcbar .vcend{background:#e5484d}.msq input{width:100%;box-sizing:border-box;border:1px solid var(--ln);background:var(--cd);border-radius:12px;padding:9px 12px;font:500 12px Inter;color:inherit;outline:none}' +
    '.msl{display:flex;align-items:center;gap:8px;margin:10px 0;padding:10px 12px;border-radius:14px;background:var(--cd);border:1px solid var(--ln);cursor:pointer;font-size:11px}.msl b{font-size:12px}.msl span:not(.mslive){flex:1;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.msl i{font-style:normal;color:var(--mu)}' +
    '.mslive{width:9px;height:9px;border-radius:50%;background:var(--gr);flex:none;box-shadow:0 0 0 3px rgba(91,212,138,.25)}.msf{margin-bottom:10px}.msf em{font-style:normal;font-size:9px;padding:0 5px;border-radius:9px;margin-left:3px;color:#fff}.msf em.r{background:#E5484D}.msf em.y{background:#D9A400}' +
    '.msr .msi{display:flex;gap:10px;align-items:center;padding:10px 12px;border-top:1px solid var(--ln);cursor:pointer}.msr .msi:first-child{border-top:0}.msa{position:relative;width:38px;height:38px;border-radius:50%;background:var(--cd2);display:grid;place-items:center;font:700 12px Inter;flex:none}.msa.c{background:var(--gd)}.msa .mslive{position:absolute;right:-1px;bottom:-1px;border:2px solid var(--cd);box-shadow:none}' +
    '.msb{flex:1;min-width:0}.msb>div{display:flex;align-items:center;gap:6px}.msb>div>b{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.msb>div>small{flex:none}.msb b{font-size:12.5px}.msb small{font-size:9.5px;color:var(--mu)}.msb p{margin:2px 0;font-size:11px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.msd{width:10px;height:10px;border-radius:50%;flex:none}.msd.r{background:#E5484D}.msd.y{background:#D9A400}.mse{text-align:center;color:var(--mu);font-size:11px;padding:24px 10px}' +
    '.mth{display:flex;gap:10px;align-items:center;margin-bottom:10px}.mth b{font-size:13px;display:block}.mth small{font-size:10px;color:var(--mu)}.mtc{display:flex;flex-direction:column;gap:6px;max-height:430px;overflow:auto;padding:2px}' +
    '.mtm{max-width:82%}.mtm p{margin:0;padding:8px 11px;border-radius:16px;font-size:12px;line-height:1.4;background:var(--cd);border:1px solid var(--ln)}.mtm small{font-size:9px;color:var(--mu);margin-left:8px}.mtm.a p{background:var(--cd2)}.mtm.c{align-self:flex-end}.mtm.c p{background:var(--go);color:#111;border-color:transparent}.view[data-v=thread] .mtr.c{background:none!important;border:0!important;padding:0!important;margin:0!important;border-radius:0!important;box-shadow:none!important}.mtp{font-weight:700}.mtph{display:flex;gap:4px;flex-wrap:wrap;margin:-3px -6px}.msth{display:flex;gap:4px;margin:4px 0 2px}.msth img{width:30px;height:30px;object-fit:cover;border-radius:6px;display:block;flex:none;background:#2A2E35}.mtph img{width:64px;max-width:100%;height:48px;object-fit:cover;border-radius:11px;display:block;background:#2A2E35}' +
    '.mloc{display:flex;flex-direction:column;gap:2px;min-width:200px}.mloc .mlocm{display:grid;place-items:center;height:70px;border-radius:10px;margin-bottom:4px;background:linear-gradient(135deg,#2b3a2f 25%,#24302a 25%,#24302a 50%,#2b3a2f 50%,#2b3a2f 75%,#24302a 75%);background-size:22px 22px}.mloc b{font-size:12.5px}.mloc small{font-size:11px;opacity:.8;margin:0!important}.mlocb{display:flex;gap:6px;margin-top:6px}.mlocb a,.mlocb button{flex:1;text-align:center;border-radius:10px;padding:7px 8px;font:700 11.5px Inter;cursor:pointer;text-decoration:none;border:1px solid #3A3F45;background:transparent;color:#E9EDEF}.mlocb button{background:var(--go);color:#111;border-color:transparent}' +
    '.mlat{flex:none;font-style:normal;font:700 12px/1.5 Inter;letter-spacing:.2px;text-transform:uppercase;white-space:nowrap;background:var(--go);color:#111;border-radius:999px;padding:0 7px;margin:0}.mlat.w{background:#2A2E35;color:#C9D1D6}.mlat.n{background:#E5484D;color:#fff}.mpk{max-width:86%!important}.mpk p{margin-bottom:6px!important}.mpo{display:flex;align-items:center;gap:9px;width:100%;text-align:left;margin:5px 0 0;padding:8px 10px;border-radius:12px;border:1px solid #2A2E35;background:#14171A;color:#E9EDEF;cursor:pointer}.mpo i{width:20px;height:20px;border-radius:6px;border:1.5px solid #3A3F45;display:grid;place-items:center;font-style:normal;font-size:12px;color:#111;flex:none}.mpo.on i{background:#25D366;border-color:#25D366}.mpo b{display:block;font-size:12.5px}.mpo small{display:block;font-size:10px;color:#8696A0;margin:0!important}.mpgo{width:100%;margin-top:7px;padding:9px;border:0;border-radius:12px;background:var(--go);color:#111;font:700 12.5px Inter;cursor:pointer}.mpd{font-size:10px;color:#8696A0;margin-top:6px;text-align:center}.matt{display:flex;align-items:center;gap:8px;margin:6px 0 4px;padding:8px 10px;border-radius:12px;background:rgba(245,183,0,.12);border:1px solid var(--go);cursor:pointer;font-size:12px}.matt i{width:8px;height:8px;border-radius:50%;background:var(--go);flex:none;animation:mattp 1.6s ease infinite}.matt span{flex:1}.matt b{color:var(--go);margin-right:4px}.matt.w{background:rgba(134,150,160,.10);border-color:#3A3F45}.matt.w b,.matt.w em{color:#C9D1D6}.matt.w i{background:#8696A0}.matt em{font-style:normal;color:var(--go)}@keyframes mattp{50%{opacity:.35}}.mbh.att::after{content:"";position:absolute;left:calc(50% + 24px);top:2px;width:8px;height:8px;border-radius:50%;background:var(--go)}.mbk{font-style:normal;font:700 8.5px Inter;letter-spacing:.5px;text-transform:uppercase;color:var(--go);margin-right:3px}.mbex{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin:12px 0 4px;padding:9px;border-radius:11px;border:1px solid var(--go);background:transparent;color:var(--go);font:700 12px Inter;cursor:pointer}.mflash{animation:mfl 1.8s ease}@keyframes mfl{0%,60%{box-shadow:0 0 0 2px var(--go);border-radius:12px}100%{box-shadow:none}}.exb{flex:1;min-height:0;overflow:auto;padding:14px;color:#E9EDEF}.exh{font-size:12.5px;color:#C9D1D6;margin:0 0 10px;line-height:1.45}.exr{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid #1F2226;font-size:12.5px}.exr span{color:#8696A0;text-align:right}.mdc{display:flex;align-items:center;gap:8px;cursor:pointer;min-width:170px}.mdc svg{flex:none;color:#E5484D}.mdc b{display:block;font-size:12.5px}.mdc small{display:block;font-size:10px;margin:0!important;opacity:.75}.mdv{position:absolute;inset:0;z-index:40;background:#000;display:flex;flex-direction:column}.mdvh{display:flex;align-items:center;gap:4px;padding:max(30px,env(safe-area-inset-top)) 8px 8px 2px;color:#E9EDEF;background:#0B0B0D;border-bottom:1px solid #1F2226}.mdvh b{font-size:13.5px;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mdvf{flex:1;min-height:0;width:100%;border:0;background:#E9ECEF}.mdvt{display:flex;justify-content:space-around;padding:8px 12px max(8px,env(safe-area-inset-bottom));background:#0B0B0D;border-top:1px solid #1F2226}.mdvt button{background:#1F2226;border:0;color:var(--go);width:52px;height:40px;border-radius:12px;display:grid;place-items:center;cursor:pointer}.mbdl{flex:none;background:var(--cd);border:1px solid var(--ln);color:var(--go);width:32px;height:30px;border-radius:9px;display:grid;place-items:center;cursor:pointer;align-self:center}.mtn{align-self:center;text-align:center;max-width:88%;margin:4px auto;padding:6px 10px;border-radius:10px;background:#1A1D21;color:#C9D1D6;font-size:11.5px;line-height:1.4}.mtn small{display:block;font-size:9.5px;color:#8696A0;margin-top:2px}.mbtabs{display:flex;gap:4px;margin:6px 0 2px;overflow-x:auto;scrollbar-width:none}.mbtabs::-webkit-scrollbar{display:none}.mbtabs button{flex:none;padding:5px 11px;border-radius:999px;border:1px solid var(--ln);background:var(--cd);color:inherit;font:600 11.5px Inter;cursor:pointer}.mbtabs button.on{background:var(--go);color:#111;border-color:transparent}.mbr span+span{text-align:right;color:var(--mu);white-space:nowrap;flex:none}.mbfw{display:flex;align-items:center;gap:6px;margin:10px 0 0;padding:7px 9px;border-radius:10px;background:var(--cd);border:1px solid var(--ln);font-size:11px;cursor:pointer;color:var(--mu)}.mbfw span{flex:1;min-width:0;overflow-wrap:anywhere}.mbfw b{color:var(--tx,inherit)}.mbfw em{font:700 10.5px Inter;font-style:normal;color:var(--go)}.mbfw svg{flex:none;color:var(--go)}.app.thr #gnav{display:none}.mab{padding:6px 0 2px!important;gap:6px!important}.mab button{padding:6px 10px!important;font-size:13px!important;border-radius:9px!important;line-height:1.2}.mard{display:flex;align-items:center;gap:4px;margin:0 0 6px}.mard span{font:700 12px/1.3 Inter;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.marb{background:none;border:0;color:inherit;font:400 26px/1 Inter;padding:0 6px 3px;cursor:pointer}.mafr{flex:1;min-height:0;width:100%;border:1px solid var(--ln);border-radius:10px;background:#fff}.mas{position:absolute;left:0;right:0;top:0;z-index:30;height:50%;display:flex;flex-direction:column;background:var(--bg);border-radius:0 0 18px 18px;box-shadow:0 14px 34px rgba(0,0,0,.45);padding:max(40px,calc(env(safe-area-inset-top) + 8px)) 12px 0;transform:translateY(-105%);transition:transform .3s cubic-bezier(.2,.8,.2,1),height .3s cubic-bezier(.2,.8,.2,1)}.mas.on{transform:none}.mas.full{height:100%;border-radius:0}.mat{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:6px}.mat b{font-size:13.5px}.mat small{font-size:10px;color:var(--mu)}.mal{flex:1;min-height:0;overflow-y:auto}.mar{padding:7px 8px;border-radius:10px;border:1px solid transparent;cursor:pointer;margin-bottom:2px}.mar.sel{border-color:var(--go);background:var(--cd)}.mar b{display:block;font-size:12px;line-height:1.3;margin:2px 0}.mar small{font-size:9.5px;color:var(--mu)}.mar.ok small{color:var(--gr)}.mak{font:700 8.5px Inter;letter-spacing:.6px;text-transform:uppercase;color:var(--go)}.mab{display:flex;gap:8px;padding:8px 0 4px;border-top:1px solid var(--ln)}.mab button{flex:1;border-radius:12px;padding:10px;font:700 12.5px Inter;cursor:pointer;border:1px solid var(--ln);background:var(--cd);color:inherit}.mab button[data-maact=ok]{background:var(--go);color:#111;border-color:transparent}.mah{display:flex;justify-content:center;padding:6px 0 8px;cursor:pointer}.mah i{width:38px;height:4px;border-radius:4px;background:var(--mu);opacity:.5}.mbvn{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:10px 0 0;padding:8px 10px;border-radius:12px;background:var(--cd);border:1px solid var(--ln);font-size:11.5px}.mbvn span{flex:1 1 100%}.mbvn button{flex:1;border-radius:10px;padding:7px;font:700 11.5px Inter;cursor:pointer;border:1px solid var(--ln);background:transparent;color:inherit}.mbvn button[data-mbvn=share]{background:var(--go);color:#111;border-color:transparent}.mblip{position:sticky;bottom:28px;display:flex;justify-content:space-between;gap:4px;margin:10px -12px 0;padding:8px 12px;background:var(--bg);border-top:1px solid var(--ln)}.mblip button{background:var(--cd);border:1px solid var(--ln);color:var(--go);width:40px;height:38px;border-radius:12px;display:grid;place-items:center;cursor:pointer}.mblip button.on{background:#E5484D;color:#fff;border-color:#E5484D}.mbx{display:flex;justify-content:center;padding:6px 0 8px!important}.mbx i{width:38px;height:4px;border-radius:4px;background:var(--mu);opacity:.5}.view[data-v=thread],.view[data-v=thread] .scr{overflow-x:hidden!important;max-width:100%}.view[data-v=thread] *{box-sizing:border-box}.mbp{padding-left:12px!important;padding-right:12px!important}.mbr{padding:5px 0!important;font-size:12px!important}.mbr span{min-width:0;overflow-wrap:anywhere}.mbl{margin:8px 0 3px!important}.mbt b{font-size:13.5px!important}.mbx{padding:8px 0!important}.view[data-v=thread] .mti input{min-width:0}.mtr{display:flex;align-items:flex-end;gap:6px}.mtr.c{justify-content:flex-end}.mtr .mtm{max-width:78%}.mtav{width:26px;height:26px;border-radius:50%;flex:none;object-fit:cover;background:#1F2226}.mti2{display:grid;place-items:center;font:700 9.5px Inter;color:#E9EDEF;background:#2A3942}.view[data-v=thread] .mtc{gap:5px}.view[data-v=thread]{background:#000!important;color:#E9EDEF}.view[data-v=thread] .scr{background:#000}.view[data-v=thread] .mth{background:#0B0B0D!important;border-bottom-color:#1F2226!important;color:#E9EDEF;cursor:pointer}.view[data-v=thread] .mth small{color:#8696A0}.view[data-v=thread] .msa{background:#1F2226!important;color:#E9EDEF;border:0!important}.view[data-v=thread] .mtm p{background:#1F2C34!important;color:#E9EDEF!important;border:0!important}.view[data-v=thread] .mtm.a p{background:#232D36!important}.view[data-v=thread] .mtm.c p{background:var(--go)!important;color:#111!important}.view[data-v=thread] .mtm small{color:#8696A0}.view[data-v=thread] .ghost{background:#1F2226;color:#E9EDEF;border-color:#2A2E35}.view[data-v=thread] .mse{color:#8696A0}.view[data-v=thread] .mbh i{background:#8696A0}.view[data-v=thread] .nav,.view[data-v=messages] .view .nav{display:none!important}.view[data-v=thread] .mtm{background:none!important;border:0!important;padding:0!important;box-shadow:none!important;border-radius:0!important}.view[data-v=thread] .mtm p{font-size:13px}.mtcall{margin-left:auto;background:none;border:0;color:var(--go);padding:6px;cursor:pointer}.view[data-v=thread] .msa{width:34px;height:34px}.view[data-v=thread] .hd,.view[data-v=thread] .sstw,.view[data-v=thread] .tsub,.view[data-v=messages] .hd,.view[data-v=messages] .sstw{display:none!important}.view[data-v=messages] .tsub{padding-top:max(30px,env(safe-area-inset-top))}.msf span{white-space:nowrap}.msf em{display:inline-block!important;width:auto!important;line-height:15px;vertical-align:1px}.art:not(.on){transform:translateY(calc(100% + 140px))}.view[data-v=thread] .scr{padding-top:0}.view[data-v=thread] .mth{position:sticky;top:0;z-index:4;background:var(--bg);margin:0 -12px 8px;padding:max(30px,env(safe-area-inset-top)) 8px 8px 2px;border-bottom:1px solid var(--ln)}.mtb{background:none;border:0;color:inherit;font:400 30px/1 Inter;padding:0 0 4px;min-width:40px;min-height:40px;margin:0 -10px 0 -2px;display:grid;place-items:center;cursor:pointer}.mbh{position:absolute;left:0;right:0;bottom:-1px;display:flex;justify-content:center;padding:4px 0;cursor:pointer}.mbh i{width:38px;height:4px;border-radius:4px;background:var(--mu);opacity:.5}.mbh i{width:44px!important;height:5px!important;opacity:1!important;animation:mbhgc 1.4s ease-in-out infinite}@keyframes mbhgc{0%,100%{background:#F5A524}50%{background:#2B2F36}}.mbh{min-height:20px}.mbh::before{content:"";position:absolute;left:50%;top:50%;width:88px;height:44px;transform:translate(-50%,-50%)}@media (prefers-reduced-motion:reduce){.mbh i{animation:none;background:#F5A524!important}}.mbp{position:absolute;left:0;right:0;top:0;z-index:20;max-height:82%;overflow:auto;background:var(--bg);border-radius:0 0 18px 18px;box-shadow:0 12px 30px rgba(0,0,0,.35);padding:max(44px,calc(env(safe-area-inset-top) + 12px)) 14px 0;transform:translateY(-105%);transition:transform .3s cubic-bezier(.2,.8,.2,1)}.mbp.on{transform:none}.mbt b{font-size:14px}.mbg{font-size:10.5px;color:var(--mu);margin:4px 0 6px}.mbl{font:700 9.5px Inter;letter-spacing:.6px;text-transform:uppercase;color:var(--go);margin:10px 0 4px}.mbr{display:flex;justify-content:space-between;gap:8px;font-size:11.5px;padding:6px 0;border-top:1px solid var(--ln)}.mbr.d span{color:var(--mu)}.mbr i{font-style:normal;color:var(--gr)}.mbr a{color:inherit}.mbx{text-align:center;font:600 10px Inter;color:var(--mu);padding:12px 0 10px;cursor:pointer;position:sticky;bottom:0;background:var(--bg)}.view[data-v=thread] .scr{padding-bottom:62px;min-height:0;flex:1 1 0;overflow-y:auto;-webkit-overflow-scrolling:touch}.view[data-v=thread] .mtc{max-height:none}.view[data-v=thread] .mti{position:absolute;left:0;right:0;bottom:0;margin:0;z-index:5;background:#000;padding:7px 8px max(7px,calc(env(safe-area-inset-bottom) - 16px))}.view[data-v=thread] .mti input{padding:9px 12px;font-size:14px}.view[data-v=thread] .mti .cta{padding:9px 14px}.view[data-v=thread] .mti input{background:#1C1F24;border-color:#2A2E35;color:#fff}' +
    '.mti{display:flex;align-items:flex-end;gap:8px;margin-top:10px;--mbc:var(--go,#F5A524);--mbl:var(--ln);--mbg:var(--cd);--mbp:currentColor}.mti input{flex:1;border:1px solid var(--ln);background:var(--cd);border-radius:20px;padding:9px 12px;font:500 12px Inter;color:inherit;outline:none}.mti .cta{width:auto;padding:9px 16px;border-radius:20px}';
  document.head.appendChild(css);

  /* claim folder sheet, Dec 9 bug report: the tool row is docked under the list (one solid footer with the handle), never floating over rows;
     the wrench sits in the composer row on a chat, so it never covers a message; WhatsApp-dense, text 13px+, taps 40px+;
     Dec 10 density pass: claim tabs are an underline tab bar (14px/600, gold + 2px gold underline on the active one), taps 44px+ */
  (function () { var c = document.createElement('style'); c.textContent =
    '#mbp .mbt{display:flex;align-items:center;gap:8px;margin:0 -8px 2px 0}#mbp .mbt b{flex:1;min-width:0;font-size:15px!important;line-height:1.25}' +
    '#mbp .mbsee{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;margin:0 0 4px;padding:0 10px;border-radius:12px;border:1px solid var(--go);background:rgba(245,165,36,.10);color:var(--go);font:700 14px Inter,system-ui,sans-serif;cursor:pointer;text-align:left}#mbp .mbsee span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#mbp .mbsee em{font-style:normal;font-size:18px}' +
    '#mbp .mbcx{flex:none;width:44px;height:44px;margin:-2px -2px -2px 0;border:0;border-radius:50%;background:transparent;color:inherit;font:400 26px/1 Inter,system-ui,sans-serif;display:grid;place-items:center;cursor:pointer;opacity:.8}' +
    '#mbp .mbft{position:sticky;bottom:0;z-index:3;margin:6px -12px 0;padding:0 12px;background:var(--bg);border-top:1px solid var(--ln)}' +
    '#mbp .mblip{position:static;margin:0;padding:4px 0 0;border-top:0;background:transparent}#mbp .mblip button{width:44px;height:44px}' +
    '#mbp .mbx{position:static;min-height:16px;padding:5px 0 6px!important;background:transparent;align-items:center}' +
    '#mbp .mbr{font-size:13px!important;line-height:1.3;padding:4px 0!important}#mbp .mbr small{font-size:13px!important}' +
    '#mbp .mbr[data-mbdoc],#mbp .mbr[data-mbtab],#mbp .mbr[data-mbjump]{min-height:44px;align-items:center;padding:0!important}' +
    '#mbp .mbr .mbdl{width:44px;height:44px;margin:-2px 0;border-radius:11px}#mbp .mbr{align-items:center}' +
    '#mbp .mbl{font-size:13px!important;line-height:1.2;letter-spacing:.3px;margin:6px 0 1px!important}#mbp .mbk{font-size:13px;letter-spacing:.2px}' +
    '#mbp .mbg{font-size:13px;line-height:1.3;margin:6px 0 0}#mbp .mse{font-size:13px}' +
    '#mbp .matt{min-height:44px;box-sizing:border-box;font-size:13px;line-height:1.2;margin:0 0 3px;padding:0 10px;border-radius:10px}#mbp .matt span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#mbp .matt em{flex:none}' +
    '#mbp .mbtabs{display:flex;gap:0;margin:1px -12px 0;padding:0 4px;border-bottom:1px solid var(--ln);overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch}#mbp .mbtabs button{flex:1 0 auto;position:relative;min-height:44px;min-width:64px;padding:0 12px;margin:0;border:0;border-radius:0;background:transparent;color:var(--mu);font:600 14px/1 Inter,system-ui,sans-serif;letter-spacing:.1px;white-space:nowrap;cursor:pointer}#mbp .mbtabs button.on{background:transparent;color:var(--go);border:0}#mbp .mbtabs button::after{content:"";position:absolute;left:8px;right:8px;bottom:0;height:2px;border-radius:2px 2px 0 0;background:transparent}#mbp .mbtabs button.on::after{background:var(--go)}' +
    '#mbp .mbfw{min-height:44px;box-sizing:border-box;margin-top:8px;padding:0 10px;font-size:13px}#mbp .mbfw em{font-size:13px}#mbp .mbex{min-height:44px;margin:8px 0 2px;font-size:13px}' +
    '#mbp .mbfwl{margin:3px 2px 0;font-size:13px;line-height:1.35;color:var(--mu)}' +
    '#mbp .mbml{border-bottom:0}#mbp .mbmv{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 6px}#mbp .mbmv button{min-height:44px;padding:0 11px;border-radius:999px;border:1px solid var(--go);background:transparent;color:var(--go);font:700 13px Inter,system-ui,sans-serif;cursor:pointer}' +
    '#mbp .mbvn{font-size:13px}#mbp .mbvn button{min-height:44px;font-size:13px}#mbp .ghost{min-height:44px}' +
    '.mbes{display:flex;gap:6px;align-items:center;min-height:60px;margin:6px 0 4px;padding:0 4px;border-radius:14px;background:var(--cd);border:1px solid var(--go);flex:none}' +
    '#mbp .mbft .mbes{margin:8px 0 2px}.view[data-v=thread] #tnpv>.mbes{margin:0 0 8px}' +
    '.mbes .mbesv{flex:none;width:0;height:58px;overflow:hidden;transition:width .3s;align-self:flex-end}.mbes.on .mbesv{width:45px}.mbes .mbesf{display:block;width:45px;height:58px}' +
    '.mbes .mbesl{flex:1;min-width:0;font:700 13px/1.25 Inter,system-ui,sans-serif;color:var(--go);padding-left:6px}' +
    '.mbes .mbesb{width:40px;height:40px;flex:none;border-radius:50%;border:0;background:var(--go);color:#111;display:grid;place-items:center;cursor:pointer;padding:0}.mbes .mbesb.g{background:transparent;color:var(--go);border:1.5px solid var(--go)}.mbes .mbesb.x{background:transparent;color:inherit;font:400 24px/1 Inter,system-ui,sans-serif;opacity:.8}' +
    '.mbes .mbesp{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:40px;border:0;border-radius:99px;background:var(--go);color:#111;font:800 13px Inter,system-ui,sans-serif;padding:0 14px;cursor:pointer;white-space:nowrap}' +
    '.ctbec{min-height:40px;font-size:13px!important;border-radius:10px!important;padding:0 8px!important;margin-left:-8px}.ctbec.pul{animation:ctbecp 1.6s ease-in-out infinite}@keyframes ctbecp{0%,100%{box-shadow:0 0 0 0 rgba(245,165,36,0);background:transparent}50%{box-shadow:0 0 0 3px rgba(245,165,36,.45);background:rgba(245,165,36,.14)}}@media (prefers-reduced-motion:reduce){.ctbec.pul{animation:none;box-shadow:0 0 0 2px rgba(245,165,36,.5)}}' +
    '#mbp .mbtabs.pulse button{animation:mbtp 2.4s ease-in-out infinite}.mbp .mbtabs{position:sticky;top:-1px;z-index:6;background:var(--bg);box-shadow:0 1px 0 var(--ln)}#mbp .mbtabs.pulse button:nth-child(2){animation-delay:.15s}#mbp .mbtabs.pulse button:nth-child(3){animation-delay:.3s}#mbp .mbtabs.pulse button:nth-child(4){animation-delay:.45s}@keyframes mbtp{0%,100%{background:rgba(245,165,36,0)}50%{background:rgba(245,165,36,.16)}}@media (prefers-reduced-motion:reduce){#mbp .mbtabs.pulse button{animation:none;background:rgba(245,165,36,.12)}}' +
    '.app.thr .view[data-v=thread] .mti{padding-left:56px!important}' +
    'html.ctstage .app.thr .view[data-v=thread] .mti{padding-left:8px!important}' +
    '.app.thr #wr{left:8px!important;right:auto!important;top:auto!important;bottom:var(--ctwrb,max(7px,calc(env(safe-area-inset-bottom) - 16px)))!important;opacity:1}' +
    'body:has(.app.thr) .dlv-pop.mini{display:none!important}';
    document.head.appendChild(c);
    /* on a chat the wrench is docked: no dragging it over the messages there (a tap still opens it) */
    document.addEventListener('pointerdown', function (e) { if (e.target.closest && e.target.closest('#wr') && document.querySelector('.app.thr')) e.stopPropagation(); }, true);
  })();
  /* Ezeke Dec 13 density pass: claim folder and Tags sheet, dense like WhatsApp desktop. Everything sits inside the app, so the little A / big A scales it. */
  (function () { var c = document.createElement('style'); c.textContent =
    '.mtfc{min-height:40px;padding:0 12px;font-size:13px}.mtfc i{font-size:13px}.mtf{margin:0 0 6px;gap:5px}' +
    '.mtgh{padding:8px 6px 2px 14px}.mtgh b{font-size:14px}.mtgxb{width:40px;height:40px;font-size:22px}' +
    '.mtgb{padding:0 12px 6px}.mtgl{margin:6px 0 2px;font-size:12px}.mtge{margin:2px 0 4px;font-size:12.5px}' +
    '.mtgw{display:flex;align-items:center;border-top:1px solid #1F2226}.mtgw .mtgr{flex:1;min-width:0;border-top:0}' +
    '.mtgr{min-height:34px;padding:3px 2px;gap:8px}.mtgr i{width:18px;height:18px;border-radius:5px;font-size:11px}.mtgr span{font-size:13px;line-height:1.2}.mtgr small{font-size:12px;line-height:1.2}' +
    '.mtgall{flex:none;min-height:28px;padding:0 9px;margin-left:6px;border:1px solid #2A2E35;border-radius:999px;background:#1C1F24;color:#C9D1D6;font:600 12px Inter,system-ui;cursor:pointer;white-space:nowrap}' +
    '.mtgn{margin:8px 0 2px;gap:6px}.mtgn input{min-height:32px;padding:5px 10px;border-radius:10px;font-size:13px}.mtgn button{min-height:32px;padding:0 12px;border-radius:10px;font-size:13px}' +
    '.mtgf{padding:6px 12px max(8px,env(safe-area-inset-bottom))}.mtgd{min-height:34px;border-radius:10px;font-size:14px}.mtgp{border-radius:14px 14px 0 0}' +
    'html #mbp .mbt{margin:0 -6px 0 0}html #mbp .mbt b{font-size:14px!important}html #mbp .mbcx{width:30px;height:30px;font-size:22px;margin:-2px 0}' +
    'html #mbp .mbsee{min-height:30px;margin:0 0 3px;padding:0 8px;border-radius:9px;font-size:13px}html #mbp .mbsee svg{width:15px;height:15px}html #mbp .mbsee em{font-size:15px}' +
    'html #mbp .matt{min-height:30px;margin:0 0 2px;padding:0 8px;border-radius:8px}' +
    'html #mbp .mbtabs button{min-height:32px;min-width:0;padding:0 10px;font-size:13px}' +
    'html #mbp .mbr{padding:2px 0!important;line-height:1.25;font-size:13px!important}html #mbp .mbr small{font-size:12px!important}' +
    'html #mbp .mbr[data-mbdoc],html #mbp .mbr[data-mbtab],html #mbp .mbr[data-mbjump]{min-height:28px}' +
    'html #mbp .mbr .mbdl{width:30px;height:30px;margin:-1px 0;border-radius:8px}html #mbp .mbr .mbdl svg{width:14px;height:14px}' +
    'html #mbp .mbl{margin:5px 0 0!important;font-size:12px!important}html #mbp .mbg{margin:4px 0 0}' +
    'html #mbp .mbfw{min-height:30px;margin-top:5px;padding:0 8px}html #mbp .mbfwl{margin:2px 2px 0;font-size:12px;line-height:1.3}html #mbp .mbex{min-height:32px;margin:6px 0 2px}' +
    'html #mbp .mbmv button{min-height:28px;padding:0 9px;font-size:12.5px}html #mbp .mbvn button,html #mbp .ghost{min-height:32px}' +
    'html #mbp .mbft{margin-top:4px}html #mbp .mblip{padding:2px 0 0}html #mbp .mblip button{width:36px;height:36px}html #mbp .mblip svg{width:18px;height:18px}html #mbp .mbx{min-height:10px;padding:3px 0 4px!important}';
    document.head.appendChild(c); })();
})();

/* Dec 19: icon-only composer controls (calendar + paper plane), same look as the Live thread; no circle, border or fill */
(function(){var st=document.createElement('style');st.textContent='.mti .mtcal,.mti .mtsd,.cbb .cbsd{flex:none;display:flex;align-items:center;justify-content:center;width:44px;min-width:44px;height:44px;min-height:44px;padding:0!important;margin:0;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;color:var(--go,#F5A524)!important;cursor:pointer}.mti{align-items:flex-end}';document.head.appendChild(st)})();

/* one shared message block (mic/send in one slot, grows upward) */
(function(){if(!window.CTMsgBar){var sc=document.createElement('script');sc.src='/assets/ct-msgbar.js?v=3';document.head.appendChild(sc)}})();

/* Dec 21: the adjuster's own message box stays dark with light typing (the white box hid what was typed) */
(function(){var st=document.createElement('style');st.textContent='.mti .mbx{background:#1C1F24!important;border-color:#2A2E35!important;color:#fff!important}.mti .mbx textarea{color:#fff!important;-webkit-text-fill-color:#fff!important;caret-color:#F5A524}.mti .mbx textarea::placeholder{color:#9AA4AD!important;-webkit-text-fill-color:#9AA4AD}';document.head.appendChild(st)})();
