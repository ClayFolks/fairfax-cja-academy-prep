# Fairfax County Criminal Justice Academy Prep — iOS & Android Complete Package — 4th Edition

Fairfax County Criminal Justice Academy · Academy Prep Study & Schedule Companion.

The Fairfax County Criminal Justice Academy (FCCJA) is an official Virginia Department of Criminal Justice Services (DCJS)–chartered government law enforcement and corrections training academy. It serves its member agencies: the Fairfax County Police Department, Fairfax County Sheriff's Office, Town of Vienna Police Department, and Town of Herndon Police Department. Statutory text and agency policies are subject to legislative and administrative updates. Recruits and officers should always verify current statutory language on the Virginia Legislative Information System (law.lis.virginia.gov) and follow current Fairfax County CJA and member-agency General Orders / SOPs.

**Live App (Installable PWA):** https://clayfolks.github.io/fairfax-cja-academy-prep/
**GitHub Repository (IT & Source Code):** https://github.com/ClayFolks/fairfax-cja-academy-prep

**4th Edition.** Current session: Session 93: Monday, August 3, 2026 through Thursday, March 4, 2027 — 7-month session: 1 mo Deputy School (4 wks) + 6 mo Joint School — Deputies & Police Officers (26 wks), approximately 30 weeks. **Practical: Traffic Direction & Foot Pursuit** is scheduled for Wednesday, December 30, 2026.

Free for academy and recruit use. All features unlocked.

- `pwa/` — installable offline web app for iPhone (Safari → Add to Home Screen), Android (Chrome → Install app), and desktop.
- **4th Edition adds:** Commander Schedule Editor (add, edit, delete, and switch schedule items, written exams, and practicals between Done and Upcoming), Category Color Editor with custom categories, printable color-coded US Letter schedule sheets, recruit birthday reminders with CSV/JSON roster import, Microsoft Teams materials sync and import, an Instructors & Supervisors Directory with commander-defined custom fields, Field Sheets & Forms (tow sheet, crime scene log, EPO, ECO, TDO, Merrifield Crisis Response Center, field interview & Miranda), random recruit reminders, a Legal Courses page, and a PT / CT & Gym page with gym sheets, home exercises, and a personal PT log. All commander data is included in JSON backups and 30-day offline update bundles.
- `mobile/` — native Expo / React Native (TypeScript) project for iOS and Android (4th Edition; additional academy pages ship in the pwa/ web app, which is the deployed app). Run `npm install`, then build with EAS.
- `handbook/` — Virginia Law Enforcement & Sheriff's Office Handbook (PDF), Fairfax County Criminal Justice Academy edition.
- `shared/` — shared study data, practical checklists, and shared academy logic.
- Includes Commander Mode (Commander PIN set on the device at first use; no default PIN), exam and practical 2nd/3rd attempt scheduling, lock/unlock controls, the mandatory 30-day offline update with SHA-256 checksum-verified bundles, and the holiday-aware session timelapse manager.
- Start with `AGENCY_HANDOFF_AND_INSTALL_GUIDE.pdf`.
- **Live App (iPhone / Android / Desktop PWA):** https://clayfolks.github.io/fairfax-cja-academy-prep/
- **IT & Source Code (GitHub):** https://github.com/ClayFolks/fairfax-cja-academy-prep

## Commander curriculum order (dual routine)

Commander Mode → **Curriculum & Schedule Order** lets commanders set the exact order of classes, practicals, and exams with Move Up / Move Down, a direct week (1–30), day, time, type, phase (Deputy School / Joint School), and day-position editor, plus Add, Duplicate, and Delete. The built-in **Original Standard Routine** is always preserved separately from the **Commander Custom Schedule**. Commanders can switch the active routine, turn **Offer Both to Recruits** on or off (recruits then see a Commander Schedule | Original Routine switch), reset the custom schedule to the original with one click, and restore the previous custom order from the automatic backup. Holiday Auto-Reflow keeps the custom order and can be undone. Monthly update bundles carry the routine mode, the Offer Both setting, and the custom schedule.

## Admin agency update alerts

The authenticated Full Admin Console displays **Agency Update Alerts** from pwa/data/agency-alerts.json. Keep the root data/agency-alerts.json and pwa/data/agency-alerts.json copies synchronized.

The feed contains lastChecked (an ISO 8601 timestamp), monitoredAgencies (an array of agency names), and alerts (an array, newest first). Each alert has a stable, unique id, severity (urgent, update, or info), agency, date (YYYY-MM-DD), title, summary, and an HTTPS sourceUrl. Optional sourceLabel and additional sources (label and url) are supported. Add only verified agency updates, and do not include personal or confidential information because the deployed feed is a static file. Preserve existing IDs so saved read and dismissed states remain associated with the correct alerts. Read and dismissed states are stored in the browser's local storage.

**Refresh Alerts** reloads the published feed using a cache-busting request. The service worker loads this feed from the network first and uses its saved copy when offline.

## Videos library

The Videos library contains legal unit videos, class course videos, exam reviews, and practical demonstrations. It is free and unlocked by default; a commander can lock or unlock the Videos Library under Commander Mode → Lock / Unlock. The web app caches videos as they are watched for offline replay. Native iOS and Android builds bundle the same compressed videos from `pwa/videos/`, so keep the repository's folder structure when building the mobile app.

To add or refresh videos, install FFmpeg and run:

```bash
python3 shared/sync_videos.py --source /path/to/academy/videos
```

The source folder can contain `unit-01.mp4`, `class-01.mp4`, or named files such as `Academy Class 11 - Records Privacy and Security.mp4`. Titles are read from `progress.md` beside the source folder (or from `--progress`) and from named files. Unchanged videos are skipped. Use `--force` to re-encode all videos and `--verify` to fully decode every output. The script updates both copies of `videos-manifest.json` and the native asset list.

**Built by [ClayFolks](https://github.com/ClayFolks/fairfax-cja-academy-prep)**
