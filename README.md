# Family Calendar

A shared family calendar that runs free on GitHub Pages.

- **Upcoming, week and month views**, color-coded by calendar, built for phones (add it to your Home Screen). Each kid has a color (the dot on their button, the initial on their events, their row on the chore chart). Swipe left/right to change weeks or months. Events that are over fade out.
- **+ Add** does everything: type it like a text (“Theo practice Thu 6pm at Mad Apple”), or fill it in from a file/photo, a paste, or your email. Whole-season schedules import from the link at the bottom of it.
- **Leave by**: the Next up card can show when to leave and the drive time (tap “When should we leave?” once to allow location). **Weather** shows on outdoor games and outings for the next 9 days. Both use free services with no keys (OpenStreetMap, OSRM, Open-Meteo).
- Deleting shows **Undo** for a few seconds instead of an “Are you sure?” box.
- **Drag and drop** `.ics` calendar files and schedule **PDFs** anywhere on the page, or paste a schedule from an email. Everything is shown for review before it's added.
- **Team feeds**: paste a GameChanger, SportsYou, TeamSnap or Google Calendar sync link into a calendar in Settings. A GitHub Action pulls them every 2 hours.
- **Email**: ask Claude to "scan my email for schedules" and it adds what it finds (via `scripts/add-events.mjs`).
- **Practices hidden for relatives**: every event has a type (game, practice, concert/program, church, school, other), guessed from the title or picked when you add it. Relatives see everything except practices unless they tap **Practices**; Sam & Emily see it all.
- **Lists**: a shared grocery list and chores (assign to a kid, once / every day / certain days / every week). The Chore chart tab has kids down the side and days across: pick or drag a chore (dishes, trash, feed the dogs…) into a kid's day, drag to move it, tap a kid's name for every day. The Today tab is for checking chores off. The kitchen display shows today's chores and groceries, and anyone can tap to check things off.
- **Stars**: every chore or morning step a kid checks off earns a ⭐ for the week (resets Sunday), shown by their name on the Today list and the kitchen display.
- **Meals**: Lists → 🍽️ Meals plans dinners for the week. Tonight's shows on the kitchen display's Today column, the rest under each day.
- **Countdowns**: tick 🎉 *Count down to it* on an event (More options) to show “Tom's Birthday · 145 days” at the top of the calendar and on the display. Birthdays can repeat **Every year**.
- **Kitchen display extras**: a forecast on every day, a seasonal trim along the bottom, and and a picture frame: once nobody has tapped it for 5 minutes (or someone taps **Photos** at the bottom), it shows family photos (Settings → Kitchen display → Photos) with the clock, date, weather and the next two events — not at night or 6:30–8:30 on weekday mornings. Photos taken this week (within 3 days) in past years come first ("5 years ago this week"); the date is read from the photo when it's added and kept in its id. Tap to go back. Photos only show on a paired display.
- **Notifications**: each phone can turn on reminders (30 min, 1 hr, 2 hr or the evening before), alerts when a time or place changes or something is cancelled, and a Sunday-night “week ahead”. On iPhone this only works from the Home Screen app.
- **Weekly email**: every Sunday evening relatives can get an email with the week’s games, concerts, church and school events (Settings → Weekly email).
- **Private**: all calendar data is encrypted with the family passcode before it's saved to this repo. Relatives get the link + passcode and can view; editors also add a GitHub token on their device.

## One-time setup

1. **Settings → Pages**: Source = *Deploy from a branch*, Branch = `main`, folder `/ (root)`. Save.
2. Open `https://<you>.github.io/family-calendar/`. Pick a family passcode and paste a GitHub token
   ([create a fine-grained token](https://github.com/settings/personal-access-tokens/new): only this repo; **Contents**, **Actions** and **Workflows** = Read and write).
3. **Settings → Secrets and variables → Actions → New repository secret**: name `CAL_PASSCODE`, value = the family passcode. (Needed for team feed syncing.)
4. In the app, open ⚙︎ Settings and paste each team's calendar link.

## Turning on lists, notifications and the weekly email (one time)

These need the new database rules. In the [Firebase console](https://console.firebase.google.com/project/family-calendar-513401/firestore/rules) → **Firestore Database → Rules**, replace everything with the contents of `firestore.rules` and tap **Publish**. (Meals and display photos need the rules from Nov 29, 2026 or later.)

**Morning routine** (Lists → ✅ Today → ☀️ Morning) also needs the latest rules published. It's a checklist every kid gets on school mornings (water bottle, breakfast, teeth, snack — add or remove steps there). The Today list and the kitchen display show the morning routine until 11am, then the chores — or switch to chores as soon as every kid has checked off the morning routine. Tap ☀️ Morning / 🧹 Chores to switch by hand.

Notifications are sent by `.github/workflows/notify.yml` every 10 minutes using the secrets that are already there. Its first run makes the push keys (`data/vapid.enc`, `data/vapid-public.txt`). GitHub sometimes runs scheduled jobs late, so a reminder can be a few minutes off. To test the Sunday summary any time: **Actions → Notifications → Run workflow → Send the week-ahead summary now**.

For the weekly email, open Settings → Weekly email, list the addresses, and paste a Gmail [app password](https://myaccount.google.com/apppasswords) (needs 2-Step Verification). Only editors can read it.

## Echo Show / kitchen display

**Kitchen display:** on the Echo Show say “Alexa, open Silk Browser”, go to `samahlersmeyer-prog.github.io/family-calendar/tv` and enter the family code. Tap once for full screen. It shows today in big type, the next six days, who's driving, chores and groceries (tap to check off), and updates live. It shows practices and everything relatives see (add `?practices=0` to the address for a relative's screen). To show private events too (the Family calendar and 🔒 events, matching Alexa), tap the 🔒 line at the bottom: the Echo shows a 6-digit code, and Sam or Emily type it in the app under ⚙︎ Settings → Kitchen display. (Google sign-in doesn't work in the Echo's Silk browser, so the display pairs this way instead. One-time Firebase setup: Authentication → Sign-in method → turn on **Anonymous**, and publish the latest `firestore.rules`.)

**Mom’s birthday (Jan 27):** a chip on Today opens a picture of the house with five hens; tap each one and a kid hatches with a present, then the house lights up. Preview any day with `/tv/?mombday`. The names and presents are at the top of `tv/mom-bday.js`.

**New Year’s resolutions:** the kitchen display has a “🎯 2027 resolutions” chip on Today. Tap it, pick a person, and type a resolution or tap an idea (each idea comes with its own check-in question). Up to three each. Everyone picks an animal buddy (yes, the capybara with the orange) that climbs the trail map: each week with a check-in is a step, tough weeks included, ten steps reach the flag, and each season is a new climb. **See how it works** plays a practice season on the map without saving anything. The art is in `tv/trail/`. Every Sunday the chip asks for check-ins: Great, Okay or Tough. A tough week shows a tip and a “Make it easier” button. On Dec 26 it moves on to the next year. Ideas and questions are in `tv/goals.js`. Needs the latest `firestore.rules` published. (It replaced the 2026 Advent tree, which is in the git history as `tv/advent.js`.)

**Alexa's own calendar (Google Calendar copy):** every 30 minutes the Action copies the calendar into a Google Calendar, which you link in the Alexa app so events show on the Echo's home screen and Alexa can answer “what's on the calendar?”. One-time setup:

1. Google Calendar → **+ Other calendars → Create new calendar** named `Family Calendar (Echo)`. In its settings, copy the **Calendar ID**.
2. [console.cloud.google.com](https://console.cloud.google.com) → project **family-calendar-513401** → **APIs & Services → Library** → enable **Google Calendar API**.
3. **IAM & Admin → Service Accounts → Create service account** named `echo-sync`. Give it the role **Cloud Datastore Viewer** (read-only; lets it read private events). Open it → **Keys → Add key → JSON** (downloads a file).
4. Back in the new calendar's settings → **Share with specific people** → add the service account's email → **Make changes to events**.
5. GitHub → **Settings → Secrets and variables → Actions**: add `GOOGLE_SA_KEY` (paste the whole JSON file) and `GOOGLE_CALENDAR_ID`.
6. **Actions → Sync team feeds → Run workflow** to fill it now.
7. Alexa app → **More → Settings → Calendar & Email → Add account → Google**, then turn on only `Family Calendar (Echo)`.

The copy is one-way: change events in this app, not in Google. To leave out the Family calendar and 🔒 events, add `ECHO_INCLUDE_PRIVATE: 'false'` to that workflow step's `env`.

## Files

| Path | What it is |
| --- | --- |
| `index.html`, `app.js`, `style.css` | The app |
| `lib/` | Shared code: encryption, .ics reader, schedule text reader, time zones, icons (`icons.js`), leave-by + weather (`trip.js`) |
| `data/calendar.enc` | Your events and calendars (encrypted) |
| `data/feeds.enc` | Team feed events, written by the Action (encrypted) |
| `scripts/sync-feeds.mjs` | Team feed sync (run by `.github/workflows/sync-feeds.yml`) |
| `scripts/sync-google.mjs` | Copies the calendar into a Google Calendar for Alexa (same workflow) |
| `scripts/notify.mjs` | Reminders, change alerts, Sunday summary and weekly email (run by `.github/workflows/notify.yml`) |
| `scripts/firestore.mjs` | Reads Firebase as the service account (used by `notify.mjs`) |
| `tv/` | Kitchen display for the Echo Show |
| `lib/events.js` | Repeating events and team-feed merging, shared by the app, display and sync |
| `scripts/add-events.mjs` | Command-line import used for email: `CAL_PASSCODE=… node scripts/add-events.mjs events.json` |

If you ever change the passcode, update the `CAL_PASSCODE` secret too.

Chore emoji pictures on the kitchen display are from [Twemoji](https://github.com/jdecked/twemoji) (graphics CC-BY 4.0).
