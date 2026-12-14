/* Fortnight engine — shared by the app and the test harness. */

var DAY = 7.6;
var FORTNIGHT = 10 * DAY; // 76

var HOLIDAYS = {
  '2026-01-01':'New Year\u2019s Day',
  '2026-01-26':'Australia Day',
  '2026-03-09':'Labour Day',
  '2026-04-03':'Good Friday',
  '2026-04-04':'Easter Saturday',
  '2026-04-05':'Easter Sunday',
  '2026-04-06':'Easter Monday',
  '2026-04-25':'Anzac Day',
  '2026-06-08':'King\u2019s Birthday',
  '2026-09-25':'Grand Final Friday',
  '2026-11-03':'Melbourne Cup',
  '2026-12-25':'Christmas Day',
  '2026-12-26':'Boxing Day',
  '2026-12-28':'Boxing Day holiday',
  '2027-01-01':'New Year\u2019s Day',
  '2027-01-26':'Australia Day',
  '2027-03-08':'Labour Day',
  '2027-03-26':'Good Friday',
  '2027-03-27':'Easter Saturday',
  '2027-03-28':'Easter Sunday',
  '2027-03-29':'Easter Monday',
  '2027-04-25':'Anzac Day',
  '2027-06-14':'King\u2019s Birthday',
  '2027-11-02':'Melbourne Cup',
  '2027-12-25':'Christmas Day',
  '2027-12-26':'Boxing Day',
  '2027-12-27':'Christmas Day holiday',
  '2027-12-28':'Boxing Day holiday'
};

function r2(n){ return Math.round(n * 100) / 100; }
function fmt(n){ return (Math.round(n * 10) / 10).toFixed(1); }

/* Day number since epoch, computed in UTC so daylight saving never shifts it. */
function dnum(iso){
  var p = iso.split('-');
  return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000);
}
function iso(n){
  return new Date(n * 86400000).toISOString().slice(0, 10);
}
function dow(n){
  return new Date(n * 86400000).getUTCDay(); // 0 Sun .. 6 Sat
}
function isWeekday(n){
  var d = dow(n);
  return d >= 1 && d <= 5;
}

/* Which fortnight a date belongs to, counting from the anchor. Negative = before. */
function periodOf(dateIso, anchorIso){
  return Math.floor((dnum(dateIso) - dnum(anchorIso)) / 14);
}
function periodStart(i, anchorIso){
  return dnum(anchorIso) + i * 14;
}

/* Hours the fortnight requires: 76 less 7.6 for each weekday public holiday in it. */
function requiredFor(i, anchorIso){
  var s = periodStart(i, anchorIso);
  var n = 0, hols = [];
  for(var k = 0; k < 14; k++){
    var d = s + k;
    var name = HOLIDAYS[iso(d)];
    if(name && isWeekday(d)){ n++; hols.push({date: iso(d), name: name}); }
  }
  return { required: r2(FORTNIGHT - n * DAY), holidays: hols };
}

function mins(t){
  if(!t) return null;
  var p = t.split(':');
  return (+p[0]) * 60 + (+p[1]);
}
function span(a, b){
  var x = mins(a), y = mins(b);
  if(x === null || y === null) return 0;
  var d = y - x;
  if(d < 0) d += 1440;
  return d / 60;
}
function workedHours(f){
  return r2(span(f.s1, f.e1) + span(f.s2, f.e2) - (f.lunch || 0));
}

/*
  One fortnight's position.
    counted  = hours worked + leave hours + TIL hours taken
    surplus  = counted - required
    tilChange = surplus - TIL hours taken
  So leave is neutral, TIL taken is a straight debit, and overtime or
  weekend work is the only thing that adds to the balance.
*/
function summarise(entries, i, anchorIso){
  var s = periodStart(i, anchorIso);
  var inPeriod = entries.filter(function(e){
    var d = dnum(e.date);
    return d >= s && d < s + 14;
  });
  var worked = 0, leave = 0, til = 0;
  inPeriod.forEach(function(e){
    if(e.type === 'work') worked += e.hours;
    else if(e.type === 'leave') leave += e.hours;
    else if(e.type === 'til') til += e.hours;
  });
  var req = requiredFor(i, anchorIso);
  var counted = r2(worked + leave + til);
  var surplus = r2(counted - req.required);
  return {
    index: i,
    start: iso(s),
    end: iso(s + 13),
    required: req.required,
    holidays: req.holidays,
    worked: r2(worked),
    leave: r2(leave),
    tilTaken: r2(til),
    counted: counted,
    surplus: surplus,
    tilChange: r2(surplus - til),
    entries: inPeriod.length
  };
}

/* Balance counts completed fortnights only, so a period in progress
   never shows as a huge deficit on its first day. */
function ledger(entries, anchorIso, todayIso){
  var cur = periodOf(todayIso, anchorIso);
  var seen = {};
  entries.forEach(function(e){
    var i = periodOf(e.date, anchorIso);
    if(i >= 0) seen[i] = true;
  });
  var idxs = Object.keys(seen).map(Number).sort(function(a, b){ return a - b; });
  var banked = 0, periods = [];
  idxs.forEach(function(i){
    var s = summarise(entries, i, anchorIso);
    periods.push(s);
    if(i < cur) banked += s.tilChange;
  });
  var current = summarise(entries, cur, anchorIso);
  return {
    banked: r2(banked),
    current: current,
    currentIndex: cur,
    periods: periods,
    projected: r2(banked + current.tilChange)
  };
}

var __api = { DAY: DAY, FORTNIGHT: FORTNIGHT, HOLIDAYS: HOLIDAYS,
  r2: r2, fmt: fmt, dnum: dnum, iso: iso, dow: dow, isWeekday: isWeekday,
  periodOf: periodOf, periodStart: periodStart, requiredFor: requiredFor,
  span: span, workedHours: workedHours, summarise: summarise, ledger: ledger };

if(typeof module !== 'undefined' && module.exports) module.exports = __api;
if(typeof window !== 'undefined') window.__engine = __api;
