# Fairfax County CJA Academy Prep — App Development Progress

**Repository:** `https://github.com/ClayFolks/fairfax-cja-academy-prep`  
**Live PWA:** `https://clayfolks.github.io/fairfax-cja-academy-prep/pwa/`  
**Purpose:** Chronological development and feature-addition log prepared for Fairfax County IT Division review and handoff.  
**Architecture & Privacy Summary:** Static HTML/CSS/JavaScript Progressive Web App (PWA) with offline Service Worker caching, zero external backend servers, and zero third-party analytics or tracking. All recruit study progress, schedules, field sheets, recruit intake records, and Admin customizations stay locally on-device (`localStorage`) with explicit JSON/CSV export and import.

---

## Development Stages

| Stage | Date | Commit(s) | Milestone | Features & Functions Added |
| :--- | :--- | :--- | :--- | :--- |
| **1** | Dec 29, 2026 | `144308d` | **3rd Edition Foundation** | Installable offline PWA with 35 Virginia legal study units, flashcards, practice exams, and Reference & Handbook. |
| **2** | Dec 30, 2026 | `d3de0bf`–`fbda1c8` | **GitHub Pages Deployment & App Catalog** | Static GitHub Pages hosting (`.nojekyll`), clean root redirect, live links, and updated `HOW_TO_USE_APP_CATALOG.md` / `.pdf`. |
| **3** | Dec 30, 2026 | `246a71a` | **4th Edition Core Platform** | Admin/Commander Schedule Editor, category colors, printable schedule sheets, birthdays, Microsoft Teams materials, staff directory, field sheets, reminders, legal courses, and PT/CT & Gym modules. |
| **4** | Dec 31, 2026 | `ae5a9c4` | **Videos Library & Session 93** | Built-in compressed 4th Edition academy video library and 30-week Session 93 schedule structure. |
| **5** | Dec 31, 2026 | `1673538`–`f0c007e` | **Curriculum Order, Control Tactics & Tele-Course** | Commander curriculum order control (Original Standard Routine), Control Tactics tab & editable handbook/rules, Instructor Coverage & Tele-Course button, calendar dates on schedule headers, and official DCJS-chartered Fairfax CJA identity. |
| **6** | Dec 31, 2026 | `576ee0b`–`118b0a3` | **Printable Schedule Formats & Traffic Materials** | Academy Wall Board Grid, Compact Weekly Table, and Daily Briefing print layouts; Week 17 schedule; traffic practical materials; New Year holiday display; Admin UI labels. |
| **7** | Dec 31, 2026 | `a6cf633`–`8e429a1` | **Field Sheets, MSR & Athletic Trainer** | Offline field sheet uploads and custom sheet tabs, fillable/printable Medical Status Report (MSR), dedicated Athletic Trainer tab, and populated academy staff directory. |
| **8** | Dec 31, 2026 | `849d3a0`–`d5d0ba8` | **Role-Based Staff Permissions & Class 11 Video** | Staff Tab Access permissions with `Acting as` enforcement, plus Class 11 Records Privacy & Security video. |
| **9** | Dec 31, 2026 – Jan 1, 2027 | `e631272`–`56a27bd` | **Pledge of Allegiance & Admin Agency Alerts** | Official Pledge of Allegiance (`4 U.S.C. § 4`) with recruit etiquette on Home and Reference & Handbook, plus Full Admin–only Agency Update Alerts panel (`DCJS`, `Virginia LIS`, `Fairfax CJA`, `FCSO`). |
| **10** | Jan 1, 2027 | `1daa71b`, `609c140` | **Role-Split How to Use & Full Admin IT Lock** | Split How to Use into a recruit-only guide and a separate Admin & Instructor guide inside the Admin Console; removed all IT & Source Code sections and GitHub links from recruit views. |
| **11** | Jan 1, 2027 | `4c47344`, `609c140`, `ef1ea21` | **DUI / SFST Illustrated Handbook & Mobile Refresh** | Scrubbed and added the 42-page DUI / SFST Illustrated Handbook PDF to the top of Study Materials and Reference & Handbook (directly beneath the Pledge of Allegiance on top), with network-first Service Worker refresh for installed phones. |
| **12** | Jan 1, 2027 | `4ddf5b7` | **Ms. Couch Weekly Schedule Verification** | Dedicated weekly schedule verification for Ms. Couch (`dir-staff-couch`) and Full Admin; recruits can view and print weekly sheets only when this week or the upcoming week is verified. |
| **13** | Jan 1, 2027 | `73500ed` | **Session Recruits Roster & Recruit Intake** | Local on-device Session Recruits roster for commanders and authorized instructors, with whole-session view, editable platoon and breakout-group tabs, recruit profiles and photos, course and practical progress, and recruit self-submission that locks after submission until an administrator restores access. |
| **14** | Jan 1, 2027 | `d4b3946` | **Stage-Based Recruit Equipment Carry Checklist & Admin Editor** | Cumulative equipment checklist in Recruit Reminders, showing newly added and carried-forward items with persistent daily checks and reset; editable stages, active stage, and equipment in Admin Console → Reminders; checklist distribution through Monthly Update Bundles; offline cache v26. |
| **15** | Jan 1, 2027 | `d08eb73` | **Study Unit Video Links** | Direct links from Study Materials cards and individual study units to all matching videos, matched by topic; deep links open, highlight, scroll to, and play the selected video. 29 of 35 study units link to corresponding videos; units without a matching video show no video button. Offline cache v27. |
| **16** | Jan 1, 2027 | `faef028` | **FCPD & FCSO Commercial Licensing Grant & Admin IT Notice** | Added `AGENCY_LICENSING_GRANT.md` and `LICENSE`, granting FCPD and FCSO perpetual, irrevocable, worldwide, royalty-free permission to license or sell the application or parts of its data, curriculum content, templates, or modules to other counties and public-safety agencies for profit; excluded locally stored recruit PII. Added a Full Admin–only notice and direct grant link to the IT & Source Code cards and the Full Admin–only IT section of the Admin How to Use guide. Offline cache v28. |

| **17** | Jan 1, 2027 | `67f928c` | **Admin Equipment Editor Stay-in-Place & Admin Mode How to Use Routing Fix** | Hardened the Admin Equipment Carry Checklist editor in `#/commander/reminders` so every stage and item edit re-renders strictly in place (in-place `innerHTML` update with height lock, scroll preservation, `action="javascript:void(0)"`, and `UI.handleSubmit` registration) without resetting to Overview or triggering a reload; preserved sub-tab hashes across Admin PIN unlock and eliminated Overview flashing on extra Admin tabs. Updated `#/how-to` routing so Full Admin and logged-in Instructors/Staff automatically see the Admin & Instructor How to Use guide (with an optional Preview Recruit Guide link), while logged-out Recruit views remain strictly Recruit-only and `#/commander/how-to` stays locked. Offline cache v29. |
---

## Ongoing Maintenance Rule
Every future addition to `ClayFolks/fairfax-cja-academy-prep` appends a new numbered row to the table above (date, commit hash, milestone, and summary of features/functions added) so Fairfax County IT Division receives a complete, up-to-date audit trail at handoff.
