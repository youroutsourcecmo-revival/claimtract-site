/* ClaimTract funnel (Dec 27): the adjuster's own five steps, counted from what the app already stores. One place, one count.
   cards out -> scans -> conversations -> booked -> signed.  Read by the Front Desk (the Signed mark) and, later, by the ladder that works backwards from "I want N new clients".

   WHERE EACH NUMBER COMES FROM (nothing is copied, nothing is made up):
     cardsOut       cards the adjuster logged each evening for the weekly commitment: localStorage ct_wkplan (this week) and ct_wkhist (past weeks),
                    each { log: { 'YYYY-MM-DD': cards } }, read only (assets/ct-proj.js writes them). With nothing logged anywhere yet it is the same sample
                    batch numbers the Marketing codes screen shows (window.ctTkStats(), column 1), and src.cardsOut says 'sample'.
     scans          the Marketing codes "What is working" card: window.ctTkStats(), column 2, summed over the batches. Not dated.
     conversations  Front Desk people who talked or left a number: every Client, plus every Prospect (sample), or a lead with a phone, email or a message from the
                    homeowner (real). Never people who are only watching a video or reading. Dated by the day the conversation started (sample: dated over the past
                    six weeks; real: only when the server gives a started date).
     booked         Front Desk people with an appointment set, that is every Client (an appointment issues the claim folder). Dated by the booking day when known.
     signed         booked people whose letter of representation is signed: marked here with the Signed button, marked here when ctPaperwork records the signature
                    (event ct-lor-signed), or already signed in the claim folder. Dated (YYYY-MM-DD) when the date is known.

   RANGE: counts() = all time; counts('week') = this week, Sunday to today; counts({from:'YYYY-MM-DD', to:'YYYY-MM-DD'}).
   cardsOut, conversations, booked and signed honor a range by their real dates. counts().dated says whether every person behind a number has a date:
   dated.conversations false means a range count would be too low, so the screen must call it a running total instead of "this week". scans stay undated
   (dated.scans is false). For step rates that match each other use rates(), which always works on all time.

   RATES (always all time): scansPerCard = scans / cardsOut, conversationsPerScan = conversations / scans, bookedPerConversation = booked / conversations,
   signedPerBooked = signed / booked. Each is { num, den, rate, enough }. enough is true only when den >= 10; until then rate is null.
   Only the Signed marks are stored here (localStorage ct_signed): { 's:<id>' | 'r:<id>': { at: 'YYYY-MM-DD', how: 'tap' | 'auto' } }. */
(function () {
  'use strict';
  if (window.ctFunnel) return;
  var KEY = 'ct_signed', MIN = 10;
  function M() { return window.__ctMsg || null; }
  function isReal() { try { return !!(M() && M().isReal && M().isReal()); } catch (e) { return false; } }
  function k(id) { return (isReal() ? 'r:' : 's:') + id; }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function jget(n, d) { try { var v = JSON.parse(localStorage.getItem(n) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function store() { var s = jget(KEY, {}); return s && typeof s === 'object' ? s : {}; }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function fire() { try { window.dispatchEvent(new CustomEvent('ct-funnel')); } catch (e) {} }

  function range(r) {
    if (!r || r === 'all') return null;
    var now = new Date();
    if (r === 'week') return { from: iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay())), to: iso(now) };
    return { from: r.from || '0000-00-00', to: r.to || '9999-99-99' };
  }
  function inR(d, R) { return !R || (d && d >= R.from && d <= R.to); }

  /* the Signed marks */
  function mark(id) { return store()[k(id)] || null; }
  function setSigned(id, o) {
    o = o || {}; var s = store(), key = k(id);
    if (s[key] && o.how === 'auto') return s[key]; /* a tap keeps its own date */
    s[key] = { at: o.at || iso(new Date()), how: o.how === 'auto' ? 'auto' : 'tap' }; save(s); fire(); return s[key];
  }
  function unsign(id) { var s = store(), key = k(id); if (!s[key]) return false; delete s[key]; save(s); fire(); return true; }

  /* people, one list: the Front Desk's own. [{ id, name, kind, talked, booked, signed, signedAt }] or null while it loads */
  function people() { try { return M() && M().funnelPeople ? M().funnelPeople() : null; } catch (e) { return null; } }
  function isSigned(id) { var P = people() || []; for (var i = 0; i < P.length; i++) if (P[i].id === id) return !!P[i].signed; return false; }
  function signedDate(id) { var P = people() || []; for (var i = 0; i < P.length; i++) if (P[i].id === id) return P[i].signedAt || ''; return ''; }

  /* cards out: logged days (this week and past weeks), de-duplicated by day; else the sample batch numbers */
  function logged() {
    var days = {}, H = jget('ct_wkhist', {}), p = jget('ct_wkplan', null), any = false;
    function take(pl) { if (!pl || !pl.log) return; for (var d in pl.log) { var v = +pl.log[d]; if (!isNaN(v)) { days[d] = v; any = true; } } }
    for (var w in H) take(H[w]); take(p);
    return any ? days : null;
  }
  function tk() { try { return window.ctTkStats ? window.ctTkStats() : []; } catch (e) { return []; } }
  function col(i) { return tk().reduce(function (a, r) { return a + (+r[i] || 0); }, 0); }

  /* counts(range) -> { range, ready, cardsOut, scans, conversations, booked, signed, src: { cardsOut: 'logged'|'sample', scans: 'codes' } } */
  function counts(r) {
    var R = range(r), P = people(), L = logged(), c = 0, d;
    if (L) { for (d in L) if (inR(d, R)) c += L[d]; } else c = col(1);
    var o = { range: R || 'all', ready: !!P, cardsOut: c, scans: col(2), conversations: 0, booked: 0, signed: 0, dated: null, src: { cardsOut: L ? 'logged' : 'sample', scans: 'codes' } };
    o.dated = { conversations: true, booked: true, scans: false };
    (P || []).forEach(function (t) {
      if (t.talked) { if (!t.talkedAt) o.dated.conversations = false; if (inR(t.talkedAt, R)) o.conversations++; }
      if (t.booked) { if (!t.bookedAt) o.dated.booked = false; if (inR(t.bookedAt, R)) o.booked++; }
      if (t.booked && t.signed && inR(t.signedAt, R)) o.signed++;
    });
    return o;
  }
  function step(num, den) { return { num: num, den: den, rate: den >= MIN ? num / den : null, enough: den >= MIN }; }
  /* rates() -> { scansPerCard, conversationsPerScan, bookedPerConversation, signedPerBooked } each { num, den, rate, enough } */
  function rates() {
    var c = counts('all');
    return { scansPerCard: step(c.scans, c.cardsOut), conversationsPerScan: step(c.conversations, c.scans), bookedPerConversation: step(c.booked, c.conversations), signedPerBooked: step(c.signed, c.booked) };
  }

  window.ctFunnel = { counts: counts, rates: rates, people: people, isSigned: isSigned, signedDate: signedDate, mark: mark, setSigned: setSigned, unsign: unsign, MIN: MIN };
})();
