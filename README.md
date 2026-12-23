# Hours and TIL

A small web app for logging hours worked and tracking a time-in-lieu balance.
It installs onto a phone home screen, works without signal, and keeps
everything on the device it runs on.

Live at: **https://erinjnash.github.io/hours-til-app/**

---

## Install it

The app runs in a browser, but it is worth installing to the home screen: it
gets its own icon, opens without browser chrome, and keeps its data more
reliably than a browser tab does.

**iPhone and iPad.** Open the link in **Safari** — not Chrome, which cannot
install web apps on iOS. Tap the Share button, scroll down the list, and
choose **Add to Home Screen**. Open it from that icon from then on.

**Add it once, and only once.** Every time you run Add to Home Screen you get
a *separate* installed app with its own storage, even though both icons point
at the same address. Two icons means two independent sets of entries that
cannot see each other, and relaunching the wrong one looks exactly like your
data has vanished. If you already have two, open both, find the one holding
your entries, back it up, and ignore or remove the other — removing an icon
destroys that copy's data, so back up first.

**Android.** Open the link in Chrome, then the ⋮ menu. Depending on the
version it offers **Install app** or **Add to home screen**.

**Computer.** Chrome and Edge show an install icon in the address bar, or the
option sits in the browser menu. Safari on macOS has **File → Add to Dock**.

---

## Set it up before you log anything

Open **Your working pattern** at the bottom. Out of the box it assumes 7 hours
36 minutes a day, Monday to Friday, a fortnightly cycle starting Monday 14
December 2026, and Victorian public holidays.

Four things to set:

**Hours in a working day.** The hours a single ordinary working day owes.
Everything else is derived from this — a fortnight asks for this figure times
the number of working days in it.

**Days you work.** Tick the days you are rostered on. This is what makes the
public holiday rule correct: a holiday only removes hours you would otherwise
have worked, so one landing on a day you do not work is worth nothing.

**Your cycle.** Weekly or fortnightly. This affects grouping and exports
rather than the arithmetic — the balance itself settles daily either way.

**First day of a period.** Periods count forward from this date in steps of
your cycle length. Set it to the first day of a current or recent pay period.

Change these **before you start logging**. Changing them later recalculates
every period you have already recorded, and your balance will move.

### Public holidays

Victorian dates for 2026 and 2027 are preloaded, taken from
[Business Victoria](https://business.vic.gov.au/business-information/public-holidays).
The list is editable: change a date or name directly, remove one that does not
apply to you, add one your workplace observes, or reset to the Victorian
defaults.

**Grand Final Friday 2027 is missing** because the AFL had not set the date
when this was written. Add it when they do.

Holidays for 2028 onwards will need adding before January 2028.

---

## Back up your entries

**Your hours live only on the device you logged them on.** There is no
account, no server, no sync. Nothing is uploaded anywhere, which is why nobody
else can see your hours — and also why nothing can restore them for you.

Two things can wipe them:

- Deleting the home-screen icon, which on iOS can take the app's storage with it
- iOS clearing storage for a web app that has not been opened in some weeks

So: open **Backup**, tap **Copy**, and paste the text into Notes. Do it after
your first few entries and every few weeks after that. The app shows a yellow
line once a month has passed without one.

### If the app opens empty

Storage can fail in three ways, not two: it holds something, it is genuinely
empty, or it cannot be read. The third looks exactly like the second.

If the app cannot read its storage on startup it shows a red banner, **blocks
logging**, and saves nothing — so an entry can never be written over data that
is merely invisible. Close the app fully from the app switcher and open it
again; this usually clears on the next launch. If the phone has genuinely
never held any entries, **Start fresh on this phone** dismisses it.

**Check storage** in the Backup panel reports what each store actually holds,
and which one is on screen. If one of them is holding entries that are not
showing, it offers to pull them across.

Two separate containers are worth knowing about: on iOS, the installed
home-screen app and the same page open in Safari **do not share storage**.
Entries made in a Safari tab will not appear in the installed app, and the
other way round. Pick one and stay with it. If entries seem to have vanished
from the installed app, open the address in Safari before concluding anything
— they may be sitting there.

Restoring is the same panel in reverse — paste the text back in and tap
**Restore from text**. It adds anything missing, leaves existing entries alone,
and brings back your working pattern and holiday list too. Restoring twice does
no harm.

---

## How it counts

Every day carries a **target**: your daily hours on a day you work, and zero
on a day you do not, or on a public holiday falling on a day you work.

A day settles as soon as it is over, so **time in lieu appears the moment it
is earned** rather than when the period closes. Work a ten-hour day against a
7.6-hour target and 2.4 hours are banked that evening.

Credit and debit are symmetric. A long day adds, a short day takes away. Over
a full period this comes to exactly the same total as counting the period as a
pool — ten working days at 7.6 is 76, and a public holiday with a zero target
is the same as deducting 7.6 from the fortnight. What changed is when you can
see it.

**Everything you work counts, any day of the week.** A Saturday has a zero
target, so all of it is surplus. There is no separate weekend rule and no
daily overtime threshold.

**TIL taken** is a straight debit against the balance.

**Leave** — annual, personal, carer's, long service, other — counts towards
the period as though you had worked it, so it has no effect on your TIL
balance. That is deliberate: if leave simply did not count, a period
containing a leave day would show a shortfall and quietly eat your TIL.

### Reading the period panel

**Required** is what the whole period asks for. **Worked** is what you have
logged in it. **Left to work** is the hours still rostered ahead of you — days
in the period that have not happened yet. The bold line is what the period has
banked so far, and it always matches the balance at the top of the screen
(once more than one period exists, the top line is the running total across
all of them).

**Left to work** is deliberately not Required minus Worked. If you are ahead on
hours but still have a rostered day left, you have both banked time and a day
to work, and those are different facts.

### Days you have not logged

A working day with no entry counts as a shortfall once it is past, and the app
lists the dates at the top so you can fill them in. Tap one to open the form
on that date.

Today is treated differently: its target is only charged once you have logged
something for it, so an unfinished day does not read as a deficit.

Days before your first entry are never held against you.

---

## Exporting

The Export panel takes a From and To date, with presets for this period, last
period, the last three months, and everything.

The file contains your daily rows, then a period-by-period summary showing
required, worked, leave, TIL taken and the net change — each marked
**Complete** or **In progress**, so a half-finished period is not read as a
deficit.

There are two requirement columns. **Required** is what the whole period asks
for; **Required to date** is what the days that have settled asked for. The
TIL change is worked, leave and TIL taken against the second one, so the
arithmetic checks out even on a period that is still running. On a finished
period the two are the same number.

**Copy rows** is usually more reliable than **Download CSV** on an installed
iOS app, where downloads can vanish or open as a preview instead of saving.
Copy, then paste into an email or straight into a spreadsheet.

---

## Updating the app (maintainer notes)

The app's code and everyone's data are completely separate. Replacing files in
this repository never touches anyone's entries.

1. Upload the changed files to this repository in **one commit**
   (**Add file → Upload files**). The files are `index.html`, `engine.js`,
   `sw.js`, `manifest.json` and the three icons. `index.html` and `engine.js`
   depend on each other, so never upload one without the other.
2. Wait for the amber dot next to the commit to turn into a green tick, which
   means GitHub Pages has rebuilt. A minute or two.
3. On the phone: open the app, **close it fully from the app switcher**, then
   open it again. The second launch shows the new version — the first is when
   the phone notices there is new code and fetches it.

Do not delete and re-add the home-screen icon to force an update. Back up
first if you ever must.

The service worker is network-first for `index.html` and `engine.js`, so new
code lands on its own without a cache version bump; icons and the manifest are
cache-first.

`engine.js` holds all the arithmetic and has no dependency on the page, so it
can be tested on its own with `node engine.test.js`.

---

## What it does not do

- No syncing between devices, and no way to see anyone else's hours
- **No rotating days off or irregular rosters** — the same working days are
  assumed every period, so a nine-day fortnight only works if the day off is
  always the same weekday
- No overtime rates, project codes or cost centres
- No automatic filling of an employer's timesheet — export, then copy across

It tracks what you have **earned**, not what payroll has processed. If your
workplace only releases TIL after a period is finalised, a balance showing two
hours on a Monday does not mean you can take them on Tuesday.
