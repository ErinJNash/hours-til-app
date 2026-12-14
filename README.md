# Hours and TIL

A small web app for logging hours worked and tracking a time-in-lieu balance.
It installs onto a phone home screen, works without signal, and keeps everything
on the device it runs on.

Live at: **https://erinjnash.github.io/hours-til-app/**

---

## Before you install it, check it fits you

This was built for one working arrangement and does not adapt to others:

- **7 hours 36 minutes a day, 76 hours a fortnight**
- **Monday to Friday**, full time
- **Victorian public holidays**

The part that breaks for other people is the public holiday logic. The app
reduces your fortnight by 7.6 hours for every public holiday falling Monday to
Friday, because it assumes you work all five. If you are part time, on a
nine-day fortnight, or anywhere outside Victoria, it will hand you figures that
look entirely reasonable and are wrong. There is no warning, because the app
cannot tell.

If that describes you, this is not the tool. The numbers are not adjustable in
settings.

---

## Install it

The app runs in a browser, but it is worth installing to the home screen: it
gets its own icon, opens without browser chrome, and keeps its data more
reliably than a browser tab does.

**iPhone and iPad.** Open the link in **Safari** — not Chrome, which cannot
install web apps on iOS. Tap the Share button, scroll down the list, and choose
**Add to Home Screen**. Open it from that icon from then on.

**Android.** Open the link in Chrome, then the ⋮ menu. Depending on the version
it offers **Install app** or **Add to home screen**.

**Computer.** Chrome and Edge show an install icon in the address bar, or the
option sits in the browser menu. Safari on macOS has **File → Add to Dock**.

---

## Back up your entries

**Your hours live only on the device you logged them on.** There is no account,
no server, no sync. Nothing is uploaded anywhere, which is why nobody else can
see your hours — and also why nothing can restore them for you.

Two things can wipe them:

- Deleting the home-screen icon, which on iOS can take the app's storage with it
- iOS clearing storage for a web app that has not been opened in some weeks

So: open **Backup**, tap **Copy**, and paste the text into Notes. Do it after
your first few entries and every few weeks after that. The app nags you with a
yellow line once a month has passed without one.

Restoring is the same panel in reverse — paste the text back in and tap
**Restore from text**. It adds anything missing and leaves existing entries
alone, so restoring twice does no harm.

---

## How it counts

A fortnight needs 76 hours, less 7.6 for each public holiday that falls Monday
to Friday inside it.

Everything you work counts towards that total, **any day of the week**. A
Saturday counts exactly like a Tuesday — there is no separate weekend rule,
and no daily overtime threshold.

Whatever you are over at the end of the fortnight becomes TIL. Whatever you are
under comes off.

**TIL taken** is a straight debit against the balance.

**Leave** — annual, personal, carer's, long service, other — counts towards the
fortnight as though you had worked it, which means it has no effect on your TIL
balance at all. That is deliberate: if leave simply did not count, a fortnight
containing a leave day would show a shortfall and quietly eat your TIL.

The headline figure counts **completed fortnights only**. The one in progress is
shown separately as hours still to go, so the app does not greet you on a Monday
morning with a 68-hour deficit.

---

## Settings

Open **Settings and older records** at the bottom of the app.

**First day of a fortnight period.** Every fortnight counts forward from this
Monday. The default is 14 December 2026. If your pay cycle runs on the opposite
fortnight to that, change it **before you log anything** — changing it later
re-slices every existing entry into different periods and your balance will move.

---

## Exporting

The Export panel takes a From and To date, with presets for this fortnight, last
fortnight, the last three months, and everything.

The file contains your daily rows, then a fortnight-by-fortnight summary showing
required, worked, leave, TIL taken and the net change — each marked **Complete**
or **In progress**, so a half-finished fortnight is not read as a deficit.

**Copy rows** is usually more reliable than **Download CSV** on an installed iOS
app, where downloads can vanish or open as a preview instead of saving. Copy,
then paste into an email or straight into a spreadsheet.

---

## Updating the app (maintainer notes)

The app's code and your data are completely separate. Replacing files in this
repository never touches anyone's entries.

1. Upload the changed files to this repository in **one commit**
   (**Add file → Upload files**). The files are `index.html`, `engine.js`,
   `sw.js`, `manifest.json` and the three icons. `index.html` and `engine.js`
   depend on each other, so never upload one without the other.
2. Wait for the amber dot next to the commit to turn into a green tick, which
   means GitHub Pages has rebuilt. A minute or two.
3. On the phone: open the app, **close it fully from the app switcher**, then
   open it again. The second launch shows the new version — the first is when
   the phone notices there is new code and fetches it.

Do not delete and re-add the home-screen icon to force an update. Back up first
if you ever must.

The service worker is network-first for `index.html` and `engine.js`, so new
code lands on its own without a cache version bump; icons and the manifest are
cache-first.

---

## Public holidays

Victorian holidays for 2026 and 2027 are built in, taken from
[Business Victoria](https://business.vic.gov.au/business-information/public-holidays).

**Grand Final Friday 2027 is missing** because the AFL had not set the date when
this was written. Until it is added, a day off that week needs logging as leave.

Holidays for 2028 onwards will need adding before January 2028.

---

## What it does not do

- No syncing between devices, and no way to see anyone else's hours
- No part-time, nine-day-fortnight or interstate support
- No overtime rates, project codes or cost centres
- No automatic filling of an employer's timesheet — export, then copy across
