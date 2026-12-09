/* Pro: "Your own business number" (Ezekiel, Dec 9). Bring-your-own Telnyx: ClaimTract does no billing.
   The adjuster signs up at Telnyx, pays Telnyx, buys a local number there, then connects it here.
   Server (Atlas, outbox 20261209-1745-byo-telnyx-reply): GET /api/app/telnyx/status, POST connect {api_key, public_key?},
   GET numbers, POST attach {number}, POST disconnect, POST test. Pro and owner only. 404 before the server restart.
   Demo / freemium walk-through run on fake answers marked SAMPLE. Opens with window.ctTelnyx.open(). */
(function () {
  'use strict';
  if (window.ctTelnyx) return;
  var C = window.__ct;
  var SIGNUP = 'https://telnyx.com/sign-up';
  function st() { try { return (C && C.state && C.state()) || {}; } catch (e) { return {}; } }
  function real() { var s = st(); return !!(s.R && s.ME) && !/[?&]demo=/.test(location.search); }
  function freemium() { var p = st().plan; return !p || p === 'free' || p === 'freemium'; }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function digits(p) { var d = String(p || '').replace(/\D/g, ''); if (d.length === 11 && d[0] === '1') d = d.slice(1); return d; }
  function fmt(p) { var d = digits(p); return d.length === 10 ? '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6) : String(p || ''); }
  function profPhone() { var me = st().ME; return digits(me && me.profile && me.profile.phone); }

  /* ---------- SAMPLE answers (demo, freemium walk-through) ---------- */
  var F = { key: null, number: null, phone: '9045550142', pub: false };
  var F_NUMS = [{ number: '+19045550188', status: 'active' }, { number: '+19045550123', status: 'active' }];
  function fNums() { return F_NUMS.map(function (n) { return { number: n.number, status: n.status, voice_app_set: n.number === F.number, messaging_profile_set: n.number === F.number, attached_to_claimtract: n.number === F.number }; }); }
  function fStatus() { return F.key ? { ok: true, connected: true, key_tail: '****' + F.key.slice(-4), number: F.number, webhook: F.number ? 'attached' : 'not_attached', voice_app: !!F.number, messaging_profile: !!F.number, signature_check: F.pub ? 'token_and_signature' : 'token', recording: 'off', signup_url: SIGNUP } : { ok: true, connected: false, key_tail: null, number: null, webhook: 'none', signup_url: SIGNUP }; }
  function fake(m, u, b) {
    var r;
    if (/status$/.test(u)) r = fStatus();
    else if (/\/connect$/.test(u)) {
      var k = String(b && b.api_key || '').trim();
      if (k.length < 12) r = { ok: false, __s: 400, error: 'bad_key_format' };
      else if (/^KEYBAD/i.test(k)) r = { ok: false, __s: 422, error: 'bad_key' };
      else if (b.public_key && String(b.public_key).length !== 44) r = { ok: false, __s: 400, error: 'bad_public_key' };
      else { F.key = k; F.pub = !!b.public_key; r = { ok: true, connected: true, key_tail: '****' + k.slice(-4), numbers: fNums() }; }
    } else if (/numbers$/.test(u)) r = F.key ? { ok: true, numbers: fNums() } : { ok: false, __s: 409, error: 'not_connected' };
    else if (/attach$/.test(u)) { if (!F.key) r = { ok: false, __s: 409, error: 'not_connected' }; else { F.number = b.number; r = { ok: true, number: b.number, replaced_previous_setup: false, calls_ring: 'your phone' }; } }
    else if (/disconnect$/.test(u)) { r = F.key ? { ok: true, disconnected: true, key_deleted: true, mapping_removed: true, telnyx_cleanup: 'done' } : { ok: true, disconnected: true, already: true }; F.key = null; F.number = null; F.pub = false; }
    else if (/test$/.test(u)) r = F.number ? { ok: true, healthy: true, checks: { number_points_at_voice_setup: true, number_points_at_text_setup: true, voice_webhook_is_ours: true, text_webhook_is_ours: true, our_door_reachable: true }, last_event: null, note: 'Everything points at ClaimTract.' } : { ok: false, __s: 409, error: 'not_attached' };
    else if (/\/me$/.test(u)) { F.phone = digits(b && b.profile && b.profile.phone); r = { ok: true }; }
    else r = { ok: false, __s: 404 };
    if (r.ok) r.__s = 200;
    return new Promise(function (res) { setTimeout(function () { res(r); }, 450); });
  }
  function call(m, u, b) {
    if (S.sample) return fake(m, u, b);
    if (!C || !C.apiRaw) return Promise.resolve({ ok: false, __s: 0 });
    return C.apiRaw(m, u, b).then(function (j) { j = j || {}; if (j.__s == null) j.__s = j.ok ? 200 : 0; return j; });
  }

  /* ---------- words for every server error ---------- */
  var ERR = {
    bad_key_format: 'That doesn\'t look like a Telnyx API key. It usually starts with KEY. Copy it again from Telnyx.',
    bad_public_key: 'That public key doesn\'t look right. It\'s 44 characters, from Keys and Credentials in Telnyx. Or leave it empty.',
    bad_key: 'Telnyx didn\'t accept that key. Make a new one in Telnyx under API Keys and paste it here.',
    telnyx_unreachable: 'Telnyx didn\'t answer just now. Try again in a minute.',
    not_connected: 'Connect your Telnyx key first (step 2).',
    bad_number: 'That number doesn\'t look right. Pick one from the list.',
    platform_number: 'That number belongs to ClaimTract and can\'t be used here. Pick your own number.',
    not_in_account: 'That number isn\'t in your Telnyx account yet. Buy it at Telnyx first, then tap Refresh.',
    number_taken: 'Another ClaimTract account already uses that number.',
    voice_setup_failed: 'Telnyx stopped halfway. Tap Connect this number again and it picks up where it left off.',
    messaging_setup_failed: 'Telnyx stopped halfway. Tap Connect this number again and it picks up where it left off.',
    voice_assign_failed: 'Telnyx stopped halfway. Tap Connect this number again and it picks up where it left off.',
    messaging_assign_failed: 'Telnyx stopped halfway. Tap Connect this number again and it picks up where it left off.',
    not_attached: 'Pick your number and connect it first (step 4).',
    pro_only: 'Your own business number comes with Pro.',
    owner_only: 'Only the account owner can connect the business number.'
  };
  function errText(j) {
    if (!j) return 'Something went wrong. Try again.';
    if (j.__s === 0) return 'No connection. Try again in a moment.';
    if (j.__s === 429) return 'Too many taps. Wait a few seconds and try again.';
    if (j.__s === 401) return 'Sign in again, then come back here.';
    return ERR[j.error] || j.message || 'Something went wrong. Try again.';
  }

  /* ---------- state ---------- */
  var S = {}, el = null;
  function reset() { S = { mode: 'load', sample: false, s: null, nums: null, pick: null, msg: '', err: '', errAt: '', busy: '', hint: false, adv: false, conf: false, test: null, editPh: false, warn: '', recNote: false, rekey: false }; }

  var CSS = '#tnx button,#tnx a,#tnx input{box-shadow:none;letter-spacing:normal;text-transform:none}#tnx p{margin:0}#tnx{position:absolute;inset:0;z-index:2147483000;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center;font:13px/1.45 Inter,system-ui,sans-serif}' +
    '#tnx .tx-tb{background:var(--bg,#0F1115);color:inherit;width:100%;max-width:520px;max-height:94%;display:flex;flex-direction:column;border-radius:18px 18px 0 0;box-shadow:0 -10px 40px rgba(0,0,0,.4)}' +
    '#tnx .tx-th{display:flex;align-items:center;gap:8px;padding:10px 8px 8px 14px;border-bottom:1px solid var(--ln,#2A2E36)}' +
    '#tnx .tx-th b{flex:1;font-size:15px}#tnx .tx-x{width:40px;height:40px;border:0;border-radius:50%;background:var(--cd2,#20232A);color:inherit;font:700 20px/40px Inter,sans-serif;cursor:pointer;flex:none}' +
    '#tnx .tx-tc{overflow:auto;padding:10px 12px max(14px,env(safe-area-inset-bottom));-webkit-overflow-scrolling:touch}' +
    '#tnx .tx-ex{background:var(--cd,#1A1C21);border:1px solid var(--ln,#2A2E36);border-radius:14px;padding:10px 12px;margin-bottom:8px}' +
    '#tnx .tx-ex p{margin:0 0 6px;font-size:13px}#tnx .tx-ex small,#tnx .tx-sm{display:block;font-size:13px;color:var(--mu,#A9AEB7)}' +
    '#tnx .tx-st{background:var(--cd,#1A1C21);border:1px solid var(--ln,#2A2E36);border-radius:14px;padding:10px 12px;margin-bottom:8px}' +
    '#tnx .tx-st.tx-dn{opacity:.8}#tnx .tx-sh{display:flex;align-items:center;gap:8px;margin-bottom:4px}#tnx .tx-sh i{flex:none;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font:800 12px Inter;font-style:normal;background:var(--cd2,#20232A);border:1px solid var(--ln,#2A2E36)}' +
    '#tnx .tx-st.tx-dn .tx-sh i{background:var(--gr,#5BD48A);border-color:var(--gr,#5BD48A);color:#111}#tnx .tx-sh b{font-size:14px;flex:1}' +
    '#tnx .tx-bt{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:42px;margin-top:8px;border:0;border-radius:12px;background:var(--go,#F5A524);color:#111;font:800 14px Inter,sans-serif;cursor:pointer;text-decoration:none;box-sizing:border-box}' +
    '#tnx .tx-bt.tx-g{background:var(--cd2,#20232A);color:inherit;border:1px solid var(--ln,#2A2E36)}#tnx .tx-bt.tx-r{background:#B4232A;color:#fff}#tnx .tx-bt.tx-dim{opacity:.5}' +
    '#tnx .tx-row2{display:flex;gap:8px}#tnx .tx-row2 .tx-bt{flex:1}' +
    '#tnx input[type=text],#tnx input[type=tel],#tnx input[type=password]{width:100%;box-sizing:border-box;min-height:42px;margin-top:6px;padding:0 12px;border-radius:12px;border:1px solid var(--ln,#2A2E36);background:var(--cd2,#20232A);color:inherit;font:14px Inter,sans-serif;outline:none}' +
    '#tnx input:focus{border-color:var(--go,#F5A524)}#tnx .tx-lk{border:0;background:none;color:var(--go,#F5A524);font:700 13px Inter,sans-serif;min-height:40px;padding:0;cursor:pointer;text-decoration:underline}' +
    '#tnx .tx-lk{background:transparent!important;box-shadow:none!important;border-radius:0!important}#tnx .tx-lk:before,#tnx .tx-lk:after{display:none!important}#tnx .tx-hn{margin:4px 0 0;padding:8px 10px;border-radius:10px;background:var(--cd2,#20232A);font-size:13px}' +
    '#tnx .tx-nm{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;margin-top:6px;padding:6px 10px;border-radius:12px;border:1px solid var(--ln,#2A2E36);background:var(--cd2,#20232A);color:inherit;font:14px Inter,sans-serif;text-align:left;cursor:pointer;box-sizing:border-box}' +
    '#tnx .tx-nm i{width:18px;height:18px;border-radius:50%;border:2px solid var(--mu,#A9AEB7);flex:none}#tnx .tx-nm.tx-on{border-color:var(--go,#F5A524)}#tnx .tx-nm.tx-on i{border:6px solid var(--go,#F5A524)}#tnx .tx-nm small{margin-left:auto;font-size:13px;color:var(--mu,#A9AEB7)}' +
    '#tnx .tx-er{margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(180,35,42,.15);border:1px solid rgba(180,35,42,.5);font-size:13px}' +
    '#tnx .tx-ok{margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(91,212,138,.12);border:1px solid rgba(91,212,138,.45);font-size:13px}' +
    '#tnx .tx-big{font:800 20px Inter,sans-serif;letter-spacing:.2px}#tnx .tx-dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--gr,#5BD48A);margin-right:6px}' +
    '#tnx .tx-tg{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;border:0;background:none;color:inherit;padding:0;text-align:left;font:14px Inter,sans-serif;cursor:pointer}' +
    '#tnx .tx-tg span{flex:1}#tnx .tx-tg em{flex:none;width:42px;height:26px;border-radius:99px;background:var(--ln,#2A2E36);position:relative;opacity:.6}#tnx .tx-tg em:after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#888}' +
    '#tnx .tx-smp{display:inline-block;font:800 13px Inter;letter-spacing:.06em;color:#111;background:var(--go,#F5A524);border-radius:6px;padding:0 6px;margin-right:6px}' +
    '#tnx .tx-cr{font-style:normal}#tnx .tx-ck{display:flex;gap:6px;font-size:13px;margin-top:3px}' +
    '.tnx-row{display:flex;align-items:center;gap:10px;min-height:44px;margin-top:10px;padding:10px 12px;border-radius:14px;border:1px solid var(--ln,#2A2E36);background:var(--cd,#1A1C21);cursor:pointer;color:inherit;width:100%;text-align:left;font:13px Inter,sans-serif;box-sizing:border-box}' +
    '.tnx-row b{display:block;font-size:14px}.tnx-row small{display:block;font-size:13px;color:var(--mu,#A9AEB7)}.tnx-row span{flex:1}';
  function addCss() { if (document.getElementById('tnx-css')) return; var s = document.createElement('style'); s.id = 'tnx-css'; s.textContent = CSS; document.head.appendChild(s); }

  var EXPLAIN = 'This crown is your own business phone number. Sign up with Telnyx in a few minutes and connect it right here. Give this number to your homeowners, and give it to the insurance companies too. When a homeowner calls or texts, it rings your phone and the conversation lands in their claim binder. When a carrier\'s adjuster calls, Sophia listens for the questions homeowners are really asking, and turns them into new pages for your site, waiting for your thumb. Every call starts with a short notice that it may be recorded. Telnyx bills you directly, pennies a call.';
  var NOTICE = 'This call may be recorded for training and quality.';

  function btn(act, label, cls, extra) { return '<button type="button" class="tx-bt' + (cls ? ' tx-' + cls.split(' ').join(' tx-') : '') + '" data-tx="' + act + '"' + (extra || '') + '>' + label + '</button>'; }
  function busyL(act, label, wait) { return S.busy === act ? wait : label; }
  function errAt(where) { return S.err && S.errAt === where ? '<div class="tx-er" role="alert">' + esc(S.err) + '</div>' : ''; }
  function okAt(where) { return S.msg && S.errAt === where ? '<div class="tx-ok" role="status">' + esc(S.msg) + '</div>' : ''; }

  function head() {
    return '<div class="tx-ex"><p>' + esc(EXPLAIN) + '</p><small>Business texting registration, if needed, is between you and Telnyx.</small></div>';
  }
  function sampleBar() {
    if (!S.sample) return '';
    var lock = !real() ? freemium() : true;
    return '<div class="tx-ex" style="padding:8px 12px"><span class="tx-smp">SAMPLE</span><small style="display:inline">Made-up numbers so you can try every step. Nothing reaches Telnyx.</small>' +
      (lock ? ' <button type="button" class="tx-lk" data-tx="up">&#128081; See Pro</button>' : '') + '</div>';
  }
  function recBlock() {
    var on = S.s && S.s.recording === 'on';
    return '<div class="tx-st"><button type="button" class="tx-tg" data-tx="rec"><span><b style="display:block;font-size:14px">Record calls for Sophia</b><small class="tx-sm">' + (on ? 'On.' : 'Coming soon, with the next update.') + '</small></span><em aria-hidden="true"></em></button>' +
      '<small class="tx-sm">Every call opens with: &ldquo;' + esc(NOTICE) + '&rdquo;</small>' +
      (S.recNote ? '<div class="tx-ok" role="status">Record calls for Sophia comes with the next update. Until then calls ring your phone and nothing is recorded.</div>' : '') + '</div>';
  }
  function advBlock() {
    return '<div class="tx-st"><button type="button" class="tx-tg" data-tx="adv" aria-expanded="' + (S.adv ? 'true' : 'false') + '"><span><b style="display:block;font-size:14px">Advanced</b><small class="tx-sm">Optional signature check</small></span><b aria-hidden="true">' + (S.adv ? '&#9650;' : '&#9660;') + '</b></button>' +
      (S.adv ? '<small class="tx-sm">Paste your Telnyx public key (Keys and Credentials in Telnyx) and every call and text is also checked against Telnyx\'s signature. It goes in with your API key when you press Connect.</small><input type="text" id="tnxpub" autocomplete="off" spellcheck="false" placeholder="Public key, 44 characters" value="' + esc(S.pubV || '') + '">' +
        (S.s && S.s.connected ? '<small class="tx-sm" style="margin-top:6px">' + (S.s.signature_check === 'token_and_signature' ? 'Signature check is on.' : 'You\'re already connected: tap Replace key in step 2 and connect again to add it.') + '</small>' : '') : '') + '</div>';
  }
  function step(n, title, done, body) { return '<div class="tx-st' + (done ? ' tx-dn' : '') + '"><div class="tx-sh"><i>' + (done ? '&#10003;' : n) + '</i><b>' + title + '</b></div>' + body + '</div>'; }

  function stepsHtml() {
    var s = S.s || {}, conn = !!s.connected && !S.rekey, ph = S.sample ? F.phone : profPhone();
    var h = '';
    h += step(1, 'Sign up with Telnyx', conn,
      '<small class="tx-sm">Make your Telnyx account and add your card there. Then buy one local number in your own area code.</small>' +
      '<a class="tx-bt' + (conn ? ' tx-g' : '') + '" href="' + SIGNUP + '" target="_blank" rel="noopener" data-tx="signup">Open Telnyx sign-up &#8599;</a>');
    h += step(2, 'Paste your Telnyx API key', conn,
      conn ? '<small class="tx-sm">Connected, key ending ' + esc(String(s.key_tail || '').replace(/\*/g, '')) + '.</small><button type="button" class="tx-lk" data-tx="rekey">Replace key</button>'
        : '<input type="password" id="tnxkey" autocomplete="off" spellcheck="false" placeholder="KEY..." value="' + esc(S.keyV || '') + '" aria-label="Telnyx API key">' +
          '<button type="button" class="tx-lk" data-tx="hint" aria-expanded="' + (S.hint ? 'true' : 'false') + '">Where do I find it?</button>' +
          (S.hint ? '<p class="tx-hn">In Telnyx, open <b>API Keys</b> in the left menu and press <b>Create API Key</b>. Copy it and paste it here. ClaimTract keeps it locked and only ever shows the last four characters.</p>' : '') +
          btn('connect', busyL('connect', 'Connect', 'Checking with Telnyx...')) + (S.rekey ? btn('unrekey', 'Keep my current key', 'g') : '') + errAt('connect') + okAt('connect'));
    h += step(3, 'Your phone for forwarded calls', !!ph && !S.editPh,
      (ph && !S.editPh ? '<small class="tx-sm">Calls to your business number ring <b>' + esc(fmt(ph)) + '</b>.</small><button type="button" class="tx-lk" data-tx="editph">Change</button>'
        : '<small class="tx-sm">The cell phone your business calls should ring.</small><input type="tel" id="tnxph" inputmode="tel" autocomplete="tel" placeholder="(904) 555-0142" value="' + esc(S.phV != null ? S.phV : (ph ? fmt(ph) : '')) + '" aria-label="Your cell phone">' +
          '<div class="tx-row2">' + (ph ? btn('noeditph', 'Cancel', 'g') : '') + btn('saveph', busyL('saveph', 'Save my phone', 'Saving...')) + '</div>') + errAt('phone') + okAt('phone'));
    var b4 = '';
    if (!conn) b4 = '<small class="tx-sm">Your Telnyx numbers show up here once your key is connected.</small>';
    else if (S.nums == null) b4 = '<small class="tx-sm">' + (S.busy === 'nums' ? 'Getting your numbers from Telnyx...' : 'Tap Refresh to see your Telnyx numbers.') + '</small>' + btn('nums', busyL('nums', 'Refresh', 'Loading...'), 'g');
    else if (!S.nums.length) b4 = '<small class="tx-sm">No numbers in your Telnyx account yet. Buy one local number in your own area code at Telnyx, then tap Refresh.</small><div class="tx-row2"><a class="tx-bt tx-g" href="https://portal.telnyx.com/" target="_blank" rel="noopener">Open Telnyx &#8599;</a>' + btn('nums', busyL('nums', 'Refresh', 'Loading...'), 'g') + '</div>';
    else {
      b4 = S.nums.map(function (n) { return '<button type="button" class="tx-nm' + (S.pick === n.number ? ' tx-on' : '') + '" data-tx="pick" data-n="' + esc(n.number) + '"><i></i><b>' + esc(fmt(n.number)) + '</b><small>' + (n.attached_to_claimtract ? 'Connected' : esc(n.status || '')) + '</small></button>'; }).join('');
      b4 += ph ? btn('attach', busyL('attach', 'Connect this number', 'Setting it up at Telnyx...'), S.pick ? '' : 'dim')
        : btn('needph', 'Add your phone in step 3 first', 'g');
      b4 += '<button type="button" class="tx-lk" data-tx="nums">Refresh the list</button>';
    }
    h += step(4, 'Pick your number', false, b4 + errAt('attach'));
    return h;
  }

  function connectedHtml() {
    var s = S.s || {}, h = '<div class="tx-st"><div class="tx-sh"><b>Your business number</b></div><div class="tx-big">' + esc(fmt(s.number)) + '</div>' +
      '<small class="tx-sm"><span class="tx-dot"></span>Connected. Calls ring ' + esc(fmt(S.sample ? F.phone : profPhone()) || 'your phone') + ', texts land in Messages.</small>' +
      (S.warn ? '<div class="tx-ok">' + esc(S.warn) + '</div>' : '') +
      btn('test', busyL('test', 'Send a test', 'Testing...'));
    if (S.test) {
      var c = S.test.checks || {}, L = [['number_points_at_voice_setup', 'Calls point at ClaimTract'], ['number_points_at_text_setup', 'Texts point at ClaimTract'], ['voice_webhook_is_ours', 'Call setup is ours'], ['text_webhook_is_ours', 'Text setup is ours'], ['our_door_reachable', 'ClaimTract is listening']];
      h += '<div class="' + (S.test.healthy ? 'tx-ok' : 'tx-er') + '" role="status"><b>' + (S.test.healthy ? 'All green. Your number is ready.' : 'Something needs fixing.') + '</b>' +
        L.map(function (x) { return '<div class="tx-ck"><span>' + (c[x[0]] ? '&#9989;' : '&#10060;') + '</span><span>' + x[1] + '</span></div>'; }).join('') +
        (S.test.last_event && S.test.last_event.at ? '<div class="tx-ck">Last call or text: ' + esc(new Date(S.test.last_event.at).toLocaleString()) + '</div>' : '') +
        (!S.test.healthy ? btn('reattach', busyL('reattach', 'Connect your number again', 'Fixing it...')) : '') + '</div>';
    }
    h += errAt('test') + errAt('attach');
    h += S.conf ? '<div class="tx-er"><b>Disconnect ' + esc(fmt(s.number)) + '?</b><br>Calls and texts stop coming to ClaimTract. Your number stays yours at Telnyx, and Telnyx keeps billing you for it until you cancel it there.<div class="tx-row2">' + btn('noconf', 'Keep it', 'g') + btn('disc', busyL('disc', 'Disconnect', 'Disconnecting...'), 'r') + '</div></div>'
      : '<div class="tx-row2">' + btn('change', 'Use another number', 'g') + btn('conf', 'Disconnect', 'g') + '</div>';
    return h + errAt('disc') + '</div>';
  }

  function paint() {
    if (!el) return;
    var body = '', y = el.querySelector('.tx-tc') ? el.querySelector('.tx-tc').scrollTop : 0;
    if (S.mode === 'load') body = head() + '<div class="tx-st"><small class="tx-sm">Checking your number...</small></div>';
    else if (S.mode === 'locked') body = head() +
      '<div class="tx-st"><div class="tx-sh"><b><em class="tx-cr">&#128081;</em> Pro adds your own business number</b></div>' +
      '<div class="tx-ck">&#10003; One number for homeowners and carriers, in your own area code</div><div class="tx-ck">&#10003; Calls ring your phone, texts land in Messages</div><div class="tx-ck">&#10003; Every conversation filed in the homeowner\'s claim binder</div><div class="tx-ck">&#10003; Sophia turns carrier calls into new pages, waiting for your thumb</div>' +
      btn('up', '&#128081; See Pro') + btn('try', 'Try the sample', 'g') + '</div>';
    else if (S.mode === 'soon') body = head() + '<div class="tx-st"><div class="tx-sh"><b>Connecting your number opens with the next update</b></div><small class="tx-sm">Everything here is ready on your side. You can sign up with Telnyx and buy your local number now, so it\'s waiting.</small><a class="tx-bt" href="' + SIGNUP + '" target="_blank" rel="noopener">Open Telnyx sign-up &#8599;</a>' + btn('try', 'Try the sample', 'g') + btn('retry', busyL('retry', 'Check again', 'Checking...'), 'g') + '</div>';
    else if (S.mode === 'owner') body = head() + '<div class="tx-st"><div class="tx-sh"><b>Only the account owner can do this</b></div><small class="tx-sm">Ask the person who owns this ClaimTract account to connect the business number.</small>' + btn('close', 'Got it', 'g') + '</div>';
    else if (S.mode === 'fail') body = head() + '<div class="tx-st"><div class="tx-er" role="alert">' + esc(S.err) + '</div>' + btn('retry', busyL('retry', 'Try again', 'Checking...')) + btn('close', 'Close', 'g') + '</div>';
    else {
      body = sampleBar() + head() + (S.s && S.s.webhook === 'attached' && !S.changing ? connectedHtml() : stepsHtml()) + recBlock() + advBlock();
      if (S.changing) body = body.replace('<div class="tx-sh"><i>4</i><b>Pick your number</b></div>', '<div class="tx-sh"><i>4</i><b>Pick your number</b></div><button type="button" class="tx-lk" data-tx="nochange">Keep ' + esc(fmt(S.s.number)) + '</button>');
    }
    el.innerHTML = '<div class="tx-tb" role="dialog" aria-modal="true" aria-label="Your own business number"><div class="tx-th"><b><em class="tx-cr">&#128081;</em> Your own business number</b><button type="button" class="tx-x" data-tx="close" aria-label="Close">&times;</button></div><div class="tx-tc">' + body + '</div></div>';
    var tc = el.querySelector('.tx-tc'); if (tc) tc.scrollTop = y;
    /* an error or a confirmation always shows on screen, never below the fold */
    var fb = tc && (S.err || S.msg || S.conf || S.test) && tc.querySelector('.tx-er,.tx-ok');
    if (fb) { var q = tc.getBoundingClientRect(), r = fb.getBoundingClientRect(); if (r.bottom > q.bottom || r.top < q.top) tc.scrollTop += (r.bottom > q.bottom ? Math.min(r.bottom - q.bottom + 12, r.top - q.top - 12) : r.top - q.top - 12); }
  }

  function grab() {
    var k = el.querySelector('#tnxkey'), p = el.querySelector('#tnxpub'), ph = el.querySelector('#tnxph');
    if (k) S.keyV = k.value; if (p) S.pubV = p.value; if (ph) S.phV = ph.value;
  }
  function fail(where, j) { S.busy = ''; S.err = errText(j); S.errAt = where; S.msg = ''; if (j && j.__s === 402) { S.mode = 'locked'; } else if (j && j.__s === 403 && j.error === 'owner_only') { S.mode = 'owner'; } else if (j && j.error === 'bad_key' && where !== 'connect') { S.rekey = true; S.errAt = 'connect'; } paint(); }
  function clearMsg() { S.err = ''; S.msg = ''; S.errAt = ''; }

  function loadStatus(cb) {
    call('GET', '/api/app/telnyx/status').then(function (j) {
      S.busy = '';
      if (j.ok) { S.s = j; S.mode = 'ready'; if (j.connected && j.webhook !== 'attached' && S.nums == null) loadNums(); }
      else if (j.__s === 404) S.mode = 'soon';
      else if (j.__s === 402) S.mode = 'locked';
      else if (j.__s === 403 && (j.error === 'owner_only' || /owner/i.test(j.message || j.error || ''))) S.mode = 'owner';
      else { S.mode = 'fail'; S.err = errText(j); }
      paint(); if (cb) cb();
    });
  }
  function loadNums() {
    S.busy = 'nums'; paint();
    call('GET', '/api/app/telnyx/numbers').then(function (j) {
      S.busy = '';
      if (j.ok) { S.nums = j.numbers || []; if (!S.pick) { var a = S.nums.filter(function (n) { return n.attached_to_claimtract; })[0] || (S.nums.length === 1 ? S.nums[0] : null); if (a) S.pick = a.number; } paint(); }
      else fail('attach', j);
    });
  }
  function attach(num, where) {
    S.busy = where; clearMsg(); paint();
    call('POST', '/api/app/telnyx/attach', { number: num }).then(function (j) {
      if (!j.ok) return fail('attach', j);
      var w = [];
      if (j.replaced_previous_setup) w.push('That number was pointed at something else in your Telnyx account. Disconnect puts it back the way it was.');
      if (j.calls_ring && j.calls_ring !== 'your phone') w.push(String(j.calls_ring));
      S.warn = w.join(' '); S.test = null; S.changing = false; S.nums = null;
      loadStatus();
    });
  }

  function onClick(e) {
    if (e.target === el) { close(); return; }
    var t = e.target.closest && e.target.closest('[data-tx]'); if (!t) return;
    var a = t.dataset.tx; grab();
    if (a === 'signup') return; /* the link opens Telnyx in a new tab */
    e.preventDefault();
    if (S.busy && a !== 'close') return;
    if (a === 'close') return close();
    if (a === 'up') { close(); try { if (typeof window.__ctUpgrade === 'function') window.__ctUpgrade(); else if (C && C.go) C.go('plans'); } catch (_) {} return; }
    if (a === 'try') { S.sample = true; S.mode = 'load'; clearMsg(); paint(); return loadStatus(); }
    if (a === 'retry') { S.busy = 'retry'; paint(); return loadStatus(); }
    if (a === 'hint') { S.hint = !S.hint; return paint(); }
    if (a === 'adv') { S.adv = !S.adv; return paint(); }
    if (a === 'rec') { S.recNote = !S.recNote; return paint(); }
    if (a === 'rekey') { S.rekey = true; clearMsg(); return paint(); }
    if (a === 'unrekey') { S.rekey = false; clearMsg(); return paint(); }
    if (a === 'editph') { S.editPh = true; S.phV = null; clearMsg(); return paint(); }
    if (a === 'noeditph') { S.editPh = false; clearMsg(); return paint(); }
    if (a === 'needph') { S.editPh = true; S.err = 'Add the cell phone your business calls should ring.'; S.errAt = 'phone'; paint(); var i = el.querySelector('#tnxph'); if (i) { var tc = el.querySelector('.tx-tc'); if (tc) tc.scrollTop = Math.max(0, i.getBoundingClientRect().top - tc.getBoundingClientRect().top + tc.scrollTop - 120); try { i.focus({ preventScroll: true }); } catch (_) { i.focus(); } } return; }
    if (a === 'pick') { S.pick = t.dataset.n; clearMsg(); return paint(); }
    if (a === 'nums') { clearMsg(); return loadNums(); }
    if (a === 'conf') { S.conf = true; clearMsg(); return paint(); }
    if (a === 'noconf') { S.conf = false; return paint(); }
    if (a === 'change') { S.changing = true; S.test = null; S.pick = null; S.nums = null; clearMsg(); paint(); return loadNums(); }
    if (a === 'nochange') { S.changing = false; clearMsg(); return paint(); }
    if (a === 'connect') {
      var k = String(S.keyV || '').trim(), p = String(S.pubV || '').trim();
      if (!k) { S.err = 'Paste your Telnyx API key first.'; S.errAt = 'connect'; return paint(); }
      S.busy = 'connect'; clearMsg(); paint();
      var body = { api_key: k }; if (p) body.public_key = p;
      return call('POST', '/api/app/telnyx/connect', body).then(function (j) {
        if (!j.ok) return fail('connect', j);
        S.keyV = ''; S.rekey = false; S.nums = j.numbers || []; S.pick = null;
        if (S.nums.length === 1) S.pick = S.nums[0].number;
        S.busy = ''; loadStatus();
      });
    }
    if (a === 'saveph') {
      var d = digits(S.phV);
      if (d.length !== 10) { S.err = 'Type a 10-digit US cell number.'; S.errAt = 'phone'; return paint(); }
      S.busy = 'saveph'; clearMsg(); paint();
      return call('PUT', '/api/app/me', { profile: { phone: d } }).then(function (j) {
        S.busy = '';
        if (!j.ok) return fail('phone', j);
        var me = st().ME; if (me) { me.profile = me.profile || {}; me.profile.phone = d; }
        S.editPh = false; S.phV = null; S.msg = 'Saved. Business calls ring ' + fmt(d) + '.'; S.errAt = 'phone';
        if (S.s && S.s.webhook === 'attached' && S.s.number) return attach(S.s.number, 'attach'); /* re-point the forward */
        paint();
      });
    }
    if (a === 'attach') {
      if (!S.pick) { S.err = 'Tap one of your numbers first.'; S.errAt = 'attach'; return paint(); }
      return attach(S.pick, 'attach');
    }
    if (a === 'reattach') return attach(S.s.number, 'reattach');
    if (a === 'test') {
      S.busy = 'test'; S.test = null; clearMsg(); paint();
      return call('POST', '/api/app/telnyx/test').then(function (j) { S.busy = ''; if (!j.ok) return fail('test', j); S.test = j; paint(); });
    }
    if (a === 'disc') {
      S.busy = 'disc'; clearMsg(); paint();
      return call('POST', '/api/app/telnyx/disconnect').then(function (j) {
        S.busy = ''; S.conf = false;
        if (!j.ok) return fail('disc', j);
        S.test = null; S.warn = ''; S.nums = null; S.pick = null;
        loadStatus(function () { S.msg = j.telnyx_cleanup === 'partial' ? (j.note || 'Disconnected here. In Telnyx, delete the "ClaimTract calls" application and the "ClaimTract texts" profile.') : 'Disconnected. Your number is back the way it was at Telnyx.'; S.errAt = 'connect'; S.err = ''; paint(); if (j.telnyx_cleanup === 'partial') { S.err = S.msg; S.msg = ''; paint(); } });
      });
    }
  }
  function onKey(e) { if (e.key === 'Escape' && el) close(); }

  function open(o) {
    o = o || {}; addCss(); reset();
    if (el) el.remove();
    el = document.createElement('div'); el.id = 'tnx';
    (document.getElementById('app') || document.body).appendChild(el);
    el.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    if (!real()) { S.sample = true; paint(); return loadStatus(); }
    if (freemium()) { S.mode = 'locked'; return paint(); }
    paint(); loadStatus();
  }
  function close() { if (!el) return; el.remove(); el = null; document.removeEventListener('keydown', onKey); }
  window.ctTelnyx = { open: open, close: close };

  /* Entry: a row at the bottom of "When you take calls" (the phone settings screen) */
  function rowHtml() { return '<button type="button" class="tnx-row" data-tnxopen="1"><em class="tx-cr" style="font-style:normal;font-size:18px">&#128081;</em><span><b>Your own business number</b><small>Homeowners and carriers call one number. It rings your phone.</small></span><b aria-hidden="true">&#8250;</b></button>'; }
  function inject() {
    var v = document.querySelectorAll('.view[data-v=callwin] .scr');
    for (var i = 0; i < v.length; i++) if (!v[i].querySelector('[data-tnxopen]')) { addCss(); v[i].insertAdjacentHTML('beforeend', rowHtml()); }
  }
  new MutationObserver(inject).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-tnxopen]'); if (!t) return; e.preventDefault(); e.stopPropagation(); open(); }, true);
  if (/[?&#]tnx=1/.test(location.search + location.hash)) setTimeout(open, 1200);
})();
