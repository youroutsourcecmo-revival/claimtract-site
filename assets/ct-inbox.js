/* Lane G screens: one inbox with saved replies (K27), follow-up automation (K175/K130), lead sharing mode and seat price (K248).
   Inbox opens from Activity. Nothing here sends: "Reply" fills his own Messages or Mail with the words. */
(function(){
  'use strict';
  var C_=window.__ct;if(!C_||!C_.V||!C_.apiRaw)return;/* Dec 9: the app's internals are private; reach them through window.__ct */var V=C_.V,api=function(){return C_.apiRaw.apply(null,arguments)},top=function(t){return C_.top(t)},toast=function(a,b){C_.toast(a,b)};
  var IB={items:[],replies:[],loaded:0,open:null,edit:null},FA=null,TR=null,ES=null,ESO=false;
  function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
  function say(t,d){if(typeof toast==='function')toast(t,d||'')}
  function ago(h){h=+h||0;return h<1?'just now':h<24?Math.round(h)+'h':Math.round(h/24)+'d'}
  var KIND={ask:'Question',jogger:'Follow-up',intake:'New claim',inquiry:'Website'};
  var css=document.createElement('style');css.textContent=
   '.ibx .it{padding:10px 12px;border-top:1px solid var(--ln,#2A2E36);cursor:pointer}.ibx .it:first-child{border-top:0}.ibx .it b{font-size:14px}.ibx .it .m{font-size:12px;color:var(--mu,#A9AEB7);display:flex;gap:6px;align-items:center;flex-wrap:wrap}'+
   '.ibx .it p{margin:4px 0 0;font-size:13px;line-height:1.4;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.ibx .it.on p{-webkit-line-clamp:unset}'+
   '.ibx .tg{font:800 10px Inter;padding:2px 7px;border-radius:99px;background:rgba(245,165,36,.18);color:#F5A524}.ibx .tg.r{background:rgba(239,68,68,.18);color:#F87171}'+
   '.ibx .rp{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.ibx .rp button,.ibx .bt{border:1px solid var(--ln,#2A2E36);background:transparent;color:inherit;border-radius:99px;padding:6px 11px;font:700 12px Inter;cursor:pointer}'+
   '.ibx .bt.go{background:#F5A524;color:#111;border-color:#F5A524}.ibx h3{font:800 13px Inter;margin:14px 2px 6px;color:var(--mu,#A9AEB7);text-transform:uppercase;letter-spacing:.04em}'+
   '.ibx input,.ibx textarea,.ibx select{width:100%;box-sizing:border-box;border:1px solid var(--ln,#2A2E36);background:transparent;color:inherit;border-radius:10px;padding:8px 10px;font:14px Inter;margin-top:6px}'+
   '.ibx .row{display:flex;align-items:center;gap:10px;padding:10px 12px}.ibx .row b{flex:1;font-size:14px}.ibx .sw{width:44px;height:26px;border-radius:99px;background:#3a3f48;position:relative;border:0;cursor:pointer}.ibx .sw.on{background:#22C55E}.ibx .sw:after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left .15s}.ibx .sw.on:after{left:21px}'+
   '.ibx .sm{display:flex;gap:10px;align-items:flex-start}.ibx .av{width:38px;height:38px;border-radius:50%;background:#2A2E36;color:#fff;display:grid;place-items:center;font:800 13px Inter;flex:none}.ibx .sm .tx{flex:1;min-width:0}.ibx .sm .tx b{display:block}.ibx .sm .wh{font-size:11px;color:var(--mu,#A9AEB7);flex:none}.ibx .more{display:flex;align-items:center;gap:10px;padding:12px;margin-top:10px;cursor:pointer}.ibx .more b{flex:1;font-size:14px}';
  document.head.appendChild(css);

  function load(force){if(!force&&Date.now()-IB.loaded<20000)return Promise.resolve();IB.loaded=Date.now();
    return Promise.all([api('GET','/api/app/inbox'),api('GET','/api/app/followup-auto'),api('GET','/api/app/team-routing'),api('GET','/api/app/esther-contact')]).then(function(a){ES=a[3]&&a[3].__s===200?a[3]:null;
      if(a[0]&&a[0].__s===200){IB.items=a[0].items||[];IB.replies=a[0].replies||[]}
      FA=a[1]&&a[1].__s===200?a[1]:null;TR=a[2]&&a[2].__s===200?a[2]:null;repaint()})}
  function repaint(){var v=C_.curEl()&&C_.curEl().dataset.v;if(v==='inbox'||v==='ibset'){var s=C_.curEl().querySelector('.ibx');if(s)s.innerHTML=v==='ibset'?setBody():body()}}
  function newCount(){return IB.items.filter(function(i){return i.untouched}).length}

  function SM(){try{return window.__ctMsg&&window.__ctMsg.sample&&window.__ctMsg.sample()}catch(e){return false}}
  /* Ezeke Dec 13: on the phone the Inbox is one clean list of homeowner messages; each one opens that person's conversation. The settings live on their own screen. */
  function sampleBody(){var L=window.__ctMsg.all();return '<div class="card" style="padding:0">'+L.map(function(t){var ini=(t.name||'?').split(/\s+/).map(function(w){return w[0]}).slice(0,2).join('').toUpperCase();
      return '<div class="it sm" data-ibth="'+esc(t.id)+'"><span class="av">'+esc(ini)+'</span><div class="tx"><b>'+esc(t.name)+'</b><div class="m"><span>'+esc(t.city||'')+'</span>'+(t.unread?'<span class="tg r">New</span>':'')+'</div><p>'+esc(String(t.last||'').replace(/^(Assistant|You): /,''))+'</p></div><span class="wh">'+esc(t.at||'')+'</span></div>'}).join('')+'</div>'+moreRow()}
  function moreRow(){return '<div class="card more" data-go="ibset" role="button"><b>Saved replies and follow-up</b><span style="color:var(--mu)">›</span></div>'}
  function body(){if(SM()&&!IB.items.length)return sampleBody();var h='<div>';
    if(ES&&ES.contact){var c=ES.contact;h+='<div class="card" style="padding:0;margin-bottom:10px"><div class="it" data-ibes style="display:flex;gap:10px;align-items:center">'+(window.CT_ASSISTANT&&CT_ASSISTANT.face?'<img alt="" src="'+esc(String(CT_ASSISTANT.face.url).replace(/^https:\/\/claimtract\.(com|app)/,''))+'" style="width:36px;height:36px;border-radius:50%;object-fit:cover;flex:none">':'<span style="width:36px;height:36px;border-radius:50%;background:#F5A524;color:#111;display:grid;place-items:center;font:800 15px Inter;flex:none">E</span>')+'<div style="flex:1;min-width:0"><b>'+esc((window.CT_ASSISTANT&&CT_ASSISTANT.name)||c.name||'Esther')+'</b><div class="m">'+esc(c.preview||'')+'</div></div>'+(c.unread?'<span class="tg r">'+c.unread+'</span>':'')+'</div>'+(ESO?esBody():'')+'</div>'}
    h+='<div class="card" style="padding:0">'+(IB.items.length?IB.items.map(function(i){var on=IB.open===i.key;
      return '<div class="it'+(on?' on':'')+'" data-ibo="'+esc(i.key)+'"><b>'+esc(i.name||'Homeowner')+'</b><div class="m"><span>'+esc(KIND[i.kind]||'Message')+'</span><span>· '+ago(i.age_hours)+'</span>'+(i.untouched?'<span class="tg r">New</span>':'')+(i.role==='helper'?'<span class="tg">Helping '+esc(i.owner_name||'')+'</span>':'')+'</div><p>'+esc(i.text||'')+'</p>'+
        (on?'<div class="rp">'+(IB.replies.length?IB.replies.map(function(r){return '<button type="button" data-ibf="'+esc(r.id)+'" data-ibk="'+esc(i.key)+'">'+esc(r.title)+'</button>'}).join(''):'<small style="color:var(--mu)">No saved replies yet. Add one below.</small>')+'</div>':'')+'</div>'}).join(''):'<div class="it" style="cursor:default"><p style="color:var(--mu)">No messages yet. Every text, email and website message from homeowners lands here.</p></div>')+'</div>';
    return h+'</div>'+moreRow()}
  function setBody(){var h='<div>';
    h+='<h3>Saved replies</h3><div class="card" style="padding:10px 12px">'+IB.replies.map(function(r){return IB.edit===r.id?form(r):'<div style="display:flex;gap:8px;align-items:center;padding:6px 0;border-top:1px solid var(--ln,#2A2E36)"><b style="flex:1;font-size:13px">'+esc(r.title)+'</b><button type="button" class="bt" data-ibe="'+esc(r.id)+'">Edit</button></div>'}).join('')+(IB.edit==='new'?form({id:'new',title:'',body:''}):'<button type="button" class="bt" data-ibe="new" style="margin-top:8px">Add a saved reply</button>')+'<small style="display:block;margin-top:8px;color:var(--mu);font-size:11px">Type {homeowner_first} where the homeowner\'s first name goes and {my_first} where yours goes. We fill both in when you send.</small></div>';
    if(FA){h+='<h3>Automatic follow-up</h3><div class="card" style="padding:0">'+(FA.pro===false?'<div class="row"><b>Follow up with leads who go quiet</b><button type="button" class="bt go" data-go="plans">See my price</button></div>':
      '<div class="row"><b>Follow up with leads who go quiet</b><button type="button" class="sw'+(FA.auto?' on':'')+'" data-ibauto aria-label="Automatic follow-up"></button></div><div style="padding:0 12px 12px;font-size:12px;color:var(--mu)">'+esc(FA.status_line||'')+'<br>First note '+(FA.timing&&FA.timing.first_after_minutes||15)+' minutes after a lead comes in, then after '+esc(((FA.timing&&FA.timing.gaps_days)||[2,5]).join(' and '))+' days. Stops after '+(FA.timing&&FA.timing.max_steps||3)+'.</div>')+'</div>'}
    if(TR&&TR.modes){var L={owner:'All leads come to me',round_robin:'Take turns across my crew',broadcast:'Everyone sees it; first to claim gets it'};
      h+='<h3>Crew lead sharing</h3><div class="card" style="padding:10px 12px"><select data-ibmode>'+TR.modes.map(function(m){var k=m.key||m;return '<option value="'+esc(k)+'"'+(k===TR.mode?' selected':'')+'>'+esc(L[k]||m.label||k)+'</option>'}).join('')+'</select>'+(TR.seat_price?'<small style="display:block;margin-top:8px;color:var(--mu);font-size:11px">One seat per adjuster. Running a firm? <button type="button" data-labgo="talk" style="all:unset;cursor:pointer;color:var(--go);font-weight:700;text-decoration:underline">Talk to Ezekiel</button></small>':'')+'</div>'}
    return h+'</div>'}
  function esBody(){var h='<div style="padding:4px 12px 12px">'+(ES.lines||[]).slice(-12).map(function(l){return '<p style="margin:8px 0;font-size:13px;line-height:1.45'+(l.unread?';font-weight:700':'')+'">'+esc(l.text)+'</p>'}).join('')+(ES.weekly&&ES.weekly.text?'<div style="border:1px solid var(--ln,#2A2E36);border-radius:10px;padding:8px 10px;font-size:13px;white-space:pre-wrap;margin:8px 0">'+esc(ES.weekly.text)+'</div>':'');
    var m=ES.mode||'on';h+='<div class="rp"><button type="button" class="bt" data-go="assistant">Change her name or face</button></div><div class="rp"><button type="button" class="bt'+(m==='on'?' go':'')+'" data-ibmu="on">Voice on</button><button type="button" class="bt'+(m==='muted'?' go':'')+'" data-ibmu="muted">Mute (captions stay)</button><button type="button" class="bt'+(m==='off'?' go':'')+'" data-ibmu="off">Turn off</button></div></div>';return h}
  function form(r){return '<div style="padding:6px 0;border-top:1px solid var(--ln,#2A2E36)"><input data-ibt maxlength="40" placeholder="Name it (On a roof)" value="'+esc(r.title)+'"><textarea data-ibb rows="3" maxlength="600" placeholder="The words">'+esc(r.body)+'</textarea><div class="rp"><button type="button" class="bt go" data-ibs="'+esc(r.id)+'">Save</button><button type="button" class="bt" data-ibx>Cancel</button>'+(r.id!=='new'?'<button type="button" class="bt" data-ibr="'+esc(r.id)+'">Remove</button>':'')+'</div></div>'}

  V.inbox=function(){load();return top('Inbox')+'<div class="scr"><div class="ibx">'+body()+'</div></div>'};
  V.ibset=function(){load();return top('Saved replies and follow-up')+'<div class="scr"><div class="ibx">'+setBody()+'</div></div>'};
  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.ibx [data-ibth]');if(!t)return;e.stopPropagation();try{window.__ctMsg.openThread(t.dataset.ibth)}catch(x){}},true);
  function wrapAct(){var o=V.activity;if(!o||o.__ib)return;V.activity=function(){var h=o.apply(this,arguments);var n=newCount();
      var row='<div class="card" data-go="inbox" role="button" style="display:flex;align-items:center;gap:10px;padding:12px;margin-bottom:10px;cursor:pointer"><b style="flex:1;font-size:14px">Inbox</b>'+(n?'<span style="font:800 11px Inter;padding:2px 8px;border-radius:99px;background:#EF4444;color:#fff">'+n+' new</span>':''+(window.ctInfo?ctInfo('Inbox','Every homeowner message'):'')+'')+'<span style="color:var(--mu)">›</span></div>';
      return h.replace('<div class="scr">','<div class="scr">'+row)};V.activity.__ib=1}
  wrapAct();setTimeout(wrapAct,1500);setTimeout(function(){load()},2500);

  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.ibx [data-ibo],.ibx [data-ibf],.ibx [data-ibe],.ibx [data-ibx],.ibx [data-ibs],.ibx [data-ibr],.ibx [data-ibauto]');if(!t)return;
    if(t.dataset.ibf){e.stopPropagation();var it=IB.items.filter(function(x){return x.key===t.dataset.ibk})[0];
      api('POST','/api/app/inbox/fill',{reply_id:+t.dataset.ibf||t.dataset.ibf,key:t.dataset.ibk}).then(function(j){if(!j.text){say('Couldn\'t fill that reply',j.error||'Try again.');return}
        var u=it&&it.phone?'sms:'+String(it.phone).replace(/[^\d+]/g,'')+'?&body='+encodeURIComponent(j.text):it&&it.email?'mailto:'+encodeURIComponent(it.email)+'?body='+encodeURIComponent(j.text):null;
        if(u)location.href=u;else{try{navigator.clipboard.writeText(j.text)}catch(x){}say('Copied','No phone or email on this lead, so the reply is on your clipboard.')}});return}
    if(t.dataset.ibo){IB.open=IB.open===t.dataset.ibo?null:t.dataset.ibo;repaint();return}
    if(t.dataset.ibe){IB.edit=t.dataset.ibe==='new'?'new':(+t.dataset.ibe||t.dataset.ibe);repaint();return}
    if(t.hasAttribute('data-ibx')){IB.edit=null;repaint();return}
    if(t.dataset.ibr){api('POST','/api/app/inbox/replies/'+encodeURIComponent(t.dataset.ibr)+'/remove',{}).then(function(){IB.edit=null;load(true)});return}
    if(t.dataset.ibs){var box=t.closest('div').parentNode,ti=box.querySelector('[data-ibt]').value.trim(),bo=box.querySelector('[data-ibb]').value.trim();if(!ti||!bo){say('Add a name and the words','');return}
      var u2=t.dataset.ibs==='new'?'/api/app/inbox/replies':'/api/app/inbox/replies/'+encodeURIComponent(t.dataset.ibs);
      api('POST',u2,{title:ti,body:bo}).then(function(j){if(j.__s===200){IB.edit=null;say('Saved','');load(true)}else say('Not saved',j.error||'Try again.')});return}
    if(t.hasAttribute('data-ibauto')){var on=!(FA&&FA.auto);api('POST','/api/app/followup-auto',{auto:on}).then(function(j){if(j.__s===200){FA=Object.assign(FA||{},j.auto!==undefined?j:{auto:on});load(true)}else say('Not changed',j.error||'Try again.')})}
  });
  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.ibx [data-ibes],.ibx [data-ibmu]');if(!t)return;
    if(t.hasAttribute('data-ibes')){ESO=!ESO;repaint();if(ESO&&ES&&ES.contact&&ES.contact.unread)api('POST','/api/app/esther-contact/read',{}).then(function(){load(true)});return}
    var mode=t.dataset.ibmu;api('POST','/api/app/esther-contact/mute',{mode:mode}).then(function(j){if(j.__s===403){say('Not changed yet','Turning Esther off isn\'t switched on for your account yet. You can mute her; captions stay.');return}if(j.__s===200){ES.mode=mode;repaint();say(mode==='muted'?'Esther is muted':mode==='off'?'Esther is off':'Esther\'s voice is on','')}else say('Not changed',j.error||'Try again.')})});
  document.addEventListener('change',function(e){var s=e.target.closest&&e.target.closest('.ibx [data-ibmode]');if(!s)return;
    api('POST','/api/app/team-routing',{mode:s.value}).then(function(j){say(j.__s===200?'Lead sharing saved':'Not saved',j.__s===200?'':(j.error||'Try again.'));load(true)})});
})();
