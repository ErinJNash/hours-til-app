/*
  Hours and TIL — calculation engine.

  The model is a day-by-day walk, not a period pool. Every day carries a
  target: your daily hours if it is a working day, zero on a day you do not
  work and zero on a public holiday that falls on a working day. A day settles
  as soon as it is past, so time in lieu appears the moment it is earned
  rather than when the period closes.

  Over a standard period the two models agree exactly: ten working days at
  7.6 is 76, and a public holiday with a zero target is the same as deducting
  7.6 from the period. What changes is when you can see it.

  Credit and debit are symmetric. A long day adds, a short day takes away, so
  the balance always matches what has actually been worked against what was
  owed.
*/

var DEFAULTS = {
  hoursPerDay: 7.6,
  workDays: [1, 2, 3, 4, 5],   // 0 Sun .. 6 Sat
  periodDays: 14,              // 7 or 14
  anchor: '2026-12-14'         // a Monday; periods count forward from here
};

/* Victorian public holidays, from Business Victoria. Seeded into a user's
   own editable list on first run; the engine itself holds no fixed dates. */
var SEED_HOLIDAYS = [
  { date: '2026-01-01', name: 'New Year’s Day' },
  { date: '2026-01-26', name: 'Australia Day' },
  { date: '2026-03-09', name: 'Labour Day' },
  { date: '2026-04-03', name: 'Good Friday' },
  { date: '2026-04-04', name: 'Saturday before Easter Sunday' },
  { date: '2026-04-05', name: 'Easter Sunday' },
  { date: '2026-04-06', name: 'Easter Monday' },
  { date: '2026-04-25', name: 'Anzac Day' },
  { date: '2026-06-08', name: 'King’s Birthday' },
  { date: '2026-09-25', name: 'Friday before the AFL Grand Final' },
  { date: '2026-11-03', name: 'Melbourne Cup' },
  { date: '2026-12-25', name: 'Christmas Day' },
  { date: '2026-12-26', name: 'Boxing Day' },
  { date: '2026-12-28', name: 'Boxing Day holiday' },
  { date: '2027-01-01', name: 'New Year’s Day' },
  { date: '2027-01-26', name: 'Australia Day' },
  { date: '2027-03-08', name: 'Labour Day' },
  { date: '2027-03-26', name: 'Good Friday' },
  { date: '2027-03-27', name: 'Saturday before Easter Sunday' },
  { date: '2027-03-28', name: 'Easter Sunday' },
  { date: '2027-03-29', name: 'Easter Monday' },
  { date: '2027-04-25', name: 'Anzac Day' },
  { date: '2027-06-14', name: 'King’s Birthday' },
  { date: '2027-11-02', name: 'Melbourne Cup' },
  { date: '2027-12-25', name: 'Christmas Day' },
  { date: '2027-12-26', name: 'Boxing Day' },
  { date: '2027-12-27', name: 'Christmas Day holiday' },
  { date: '2027-12-28', name: 'Boxing Day holiday' }
];

function r2(n){ return Math.round(n * 100) / 100; }
function fmt(n){ return (Math.round(n * 10) / 10).toFixed(1); }

/* Dates are handled as whole days in UTC so daylight saving never shifts a
   boundary: in Melbourne a local-midnight date arithmetic would drift an hour
   twice a year and occasionally land a day early. */
function dnum(isoStr){
  var p = isoStr.split('-');
  return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000);
}
function iso(n){ return new Date(n * 86400000).toISOString().slice(0, 10); }
function dow(n){ return new Date(n * 86400000).getUTCDay(); }

function cfgOf(s){
  s = s || {};
  return {
    hoursPerDay: (typeof s.hoursPerDay === 'number' && s.hoursPerDay > 0) ? s.hoursPerDay : DEFAULTS.hoursPerDay,
    workDays: (Array.isArray(s.workDays) && s.workDays.length) ? s.workDays.slice() : DEFAULTS.workDays.slice(),
    periodDays: (s.periodDays === 7 || s.periodDays === 14) ? s.periodDays : DEFAULTS.periodDays,
    anchor: s.anchor || DEFAULTS.anchor
  };
}

function holidayMap(list){
  var m = {};
  (list || []).forEach(function(h){ if(h && h.date) m[h.date] = h.name || 'Public holiday'; });
  return m;
}

function isWorkDay(n, cfg){ return cfg.workDays.indexOf(dow(n)) !== -1; }

/* Hours owed on a given day. A public holiday only relieves you of hours you
   would otherwise have worked, so one landing on a non-working day is worth
   nothing — which is what makes this correct for part-time patterns. */
function targetFor(n, cfg, hol){
  if(!isWorkDay(n, cfg)) return 0;
  if(hol[iso(n)]) return 0;
  return cfg.hoursPerDay;
}

function periodOf(dateIso, cfg){
  return Math.floor((dnum(dateIso) - dnum(cfg.anchor)) / cfg.periodDays);
}
function periodStart(i, cfg){ return dnum(cfg.anchor) + i * cfg.periodDays; }
function periodEnd(i, cfg){ return periodStart(i, cfg) + cfg.periodDays - 1; }

/* Full hours a period asks for, across all its days. */
function periodRequired(i, cfg, hol){
  var s = periodStart(i, cfg), total = 0;
  for(var k = 0; k < cfg.periodDays; k++) total += targetFor(s + k, cfg, hol);
  return r2(total);
}

/* Public holidays in a period that actually reduce it. */
function periodHolidays(i, cfg, hol){
  var s = periodStart(i, cfg), out = [];
  for(var k = 0; k < cfg.periodDays; k++){
    var d = s + k, name = hol[iso(d)];
    if(name && isWorkDay(d, cfg)) out.push({ date: iso(d), name: name });
  }
  return out;
}

function byDate(entries){
  var m = {};
  (entries || []).forEach(function(e){
    if(!e || !e.date) return;
    (m[e.date] = m[e.date] || []).push(e);
  });
  return m;
}

/*
  One day's position.

    counted   hours worked, plus leave, plus TIL taken — all of it counts
              towards the day's target
    tilChange counted less the target, less the TIL taken

  So leave lands at exactly zero, TIL taken is a straight debit, and only
  genuine extra time moves the balance up.
*/
function daySummary(map, n, cfg, hol){
  var list = map[iso(n)] || [];
  var worked = 0, leave = 0, til = 0;
  list.forEach(function(e){
    if(e.type === 'work') worked += (e.hours || 0);
    else if(e.type === 'leave') leave += (e.hours || 0);
    else if(e.type === 'til') til += (e.hours || 0);
  });
  var target = targetFor(n, cfg, hol);
  var counted = worked + leave + til;
  return {
    date: iso(n), target: target, worked: r2(worked), leave: r2(leave),
    til: r2(til), counted: r2(counted), logged: list.length > 0,
    tilChange: r2(counted - target - til)
  };
}

/*
  The settled window.

  It opens at the first entry on or after the anchor — days before you started
  logging are not held against you. It closes yesterday, or today once today
  has an entry, so an unlogged day in progress does not read as a shortfall
  until it is actually over.
*/
function windowOf(entries, cfg, todayIso){
  var anchorNum = dnum(cfg.anchor), todayNum = dnum(todayIso);
  var dates = (entries || [])
    .filter(function(e){ return e && e.date && dnum(e.date) >= anchorNum; })
    .map(function(e){ return dnum(e.date); });
  if(!dates.length) return null;
  var start = Math.min.apply(null, dates);
  var map = byDate(entries);
  var end = map[todayIso] ? todayNum : todayNum - 1;
  if(end < start) return null;
  return { start: start, end: end };
}

function summarisePeriod(entries, i, cfg, hol, todayIso){
  var map = byDate(entries);
  var w = windowOf(entries, cfg, todayIso);
  var s = periodStart(i, cfg), e = periodEnd(i, cfg);

  // Where the settled window stops. With nothing logged at all, treat
  // everything from today onwards as still ahead of you.
  var settleEnd = w ? w.end : dnum(todayIso) - 1;

  var worked = 0, leave = 0, til = 0, tilChange = 0, settledDays = 0, unlogged = [];
  var requiredToDate = 0, remaining = 0;
  for(var d = s; d <= e; d++){
    var day = daySummary(map, d, cfg, hol);
    // Totals cover everything recorded in the period, settled or not.
    worked += day.worked; leave += day.leave; til += day.til;
    if(d > settleEnd){
      // Rostered hours still ahead of you in this period.
      remaining += day.target;
    }
    if(w && d >= w.start && d <= w.end){
      tilChange += day.tilChange;
      requiredToDate += day.target;
      settledDays++;
      if(!day.logged && day.target > 0) unlogged.push(day.date);
    }
  }
  var required = periodRequired(i, cfg, hol);
  return {
    index: i, start: iso(s), end: iso(e),
    required: required,
    // What the days that have settled actually asked for. The balance is
    // worked-plus-leave-plus-TIL against THIS, not against the whole period,
    // so an unfinished period never reports a figure it cannot back up.
    requiredToDate: r2(requiredToDate),
    remaining: r2(remaining),
    holidays: periodHolidays(i, cfg, hol),
    worked: r2(worked), leave: r2(leave), tilTaken: r2(til),
    counted: r2(worked + leave + til),
    tilChange: r2(tilChange),
    settledDays: settledDays,
    unlogged: unlogged,
    // Complete once the period's last day is behind us. Tying this to the
    // settled window instead would leave a period ending on a weekend
    // permanently "in progress", since no entry ever lands on those days.
    complete: dnum(todayIso) > e
  };
}

/*
  The running position: every settled day since you started logging.
*/
function ledger(entries, settings, holidays, todayIso){
  var cfg = cfgOf(settings);
  var hol = holidayMap(holidays);
  var map = byDate(entries);
  var w = windowOf(entries, cfg, todayIso);

  var balance = 0, unlogged = [];
  if(w){
    for(var d = w.start; d <= w.end; d++){
      var day = daySummary(map, d, cfg, hol);
      balance += day.tilChange;
      if(!day.logged && day.target > 0) unlogged.push(day.date);
    }
  }

  var seen = {};
  (entries || []).forEach(function(e){
    var i = periodOf(e.date, cfg);
    if(i >= 0) seen[i] = true;
  });
  var cur = periodOf(todayIso, cfg);
  seen[cur] = true;
  var idxs = Object.keys(seen).map(Number).sort(function(a, b){ return a - b; });

  return {
    balance: r2(balance),
    unlogged: unlogged,
    settledTo: w ? iso(w.end) : null,
    currentIndex: cur,
    current: summarisePeriod(entries, cur, cfg, hol, todayIso),
    periods: idxs.map(function(i){ return summarisePeriod(entries, i, cfg, hol, todayIso); }),
    cfg: cfg
  };
}

/* Hours from a pair of clock times, tolerating a finish past midnight. */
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

/* Hours a full period asks for, for display in settings. */
function periodNominal(cfg){
  var weeks = cfg.periodDays / 7;
  return r2(cfg.workDays.length * cfg.hoursPerDay * weeks);
}

var __api = {
  DEFAULTS: DEFAULTS, SEED_HOLIDAYS: SEED_HOLIDAYS,
  r2: r2, fmt: fmt, dnum: dnum, iso: iso, dow: dow,
  cfgOf: cfgOf, holidayMap: holidayMap, isWorkDay: isWorkDay, targetFor: targetFor,
  periodOf: periodOf, periodStart: periodStart, periodEnd: periodEnd,
  periodRequired: periodRequired, periodHolidays: periodHolidays,
  daySummary: daySummary, byDate: byDate, windowOf: windowOf,
  summarisePeriod: summarisePeriod, ledger: ledger,
  span: span, workedHours: workedHours, periodNominal: periodNominal
};

if(typeof module !== 'undefined' && module.exports) module.exports = __api;
if(typeof window !== 'undefined') window.__engine = __api;
