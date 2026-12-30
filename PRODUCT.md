# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

One person: the owner. A single-user personal tool, opened mostly as an installed app on a phone for a quick look at how far away (or how long ago) a date is. Desktop is the secondary place, used for longer sessions such as adding or restyling events and handling CSV backups.

## Product Purpose

Days Counter counts down to dates that are coming and counts up from dates that have passed. Success is a glance: open the app, read the number for the date that matters, close it.

## Positioning

Every event is a row in a CSV file in the owner's own Google Drive. There is no vendor database: the data stays a plain file the owner can open, edit, export and import.

## Operating Context

- Installed PWA on a phone home screen; also a desktop browser tab.
- Works offline first. Changes save on the device at once and are written to `events.csv` in Google Drive about a second later.
- Reminders arrive as browser notifications while the app is open or running in the background.

## Capabilities and Constraints

- **Events list.** Two timelines: Upcoming (counting down) and Since (counting up), with search and sorting.
- **Event detail.** The counter, a breakdown in other units (years/months/days, weeks/days, hours), notes, reminder, repeat, sync state, share, delete.
- **Event editor with live preview.** Title, date, notes, repeat (once, weekly, monthly, yearly), counter units (years, months, weeks, days), reminder, and a per-event look: cover colour or photo, picture dim, typeface, counter size, title size, text colour, divider line.
- **Date calculator.** The gap between two dates in chosen units, weekday count, optional inclusive end date, save the end date as an event.
- **Sync & data.** Sync status and manual sync, auto-sync setting, CSV export and import (merge or replace), CSV column list, account, theme (system, light, dark), notification permission, install.
- **Accounts.** Sign up, log in, log out. Every page except login and signup needs a session.
- The per-event look is stored in `events.csv` (`cover`, `image`, `dim`, `font`, `counter_size`, `title_size`, `color`, `divider`). `font` holds one of four keys: `display`, `sans`, `serif`, `mono`. Saved events must keep loading. The preset cover colours and the typeface behind each key may change; the set of controls stays.
- Photos are stored inline in the CSV, compressed to under 45,000 characters.
- Terminology: "event", "Upcoming", "Since", "counter", "cover".

## Brand Commitments

- Name: Days Counter.
- The app mark is the home-screen icon artwork in `public/icons/icon.svg`.
- Standing preference, chosen by the owner on 2026-12-30: the conventional look for this category (a dark app with rounded colour and photo cards and one bright action colour), executed with care, over more unusual directions. See DESIGN.md.

## Evidence on Hand

- Real user events exist only in the owner's account. Screens that show sample countdowns (login, signup) use illustrative events and must not imply real data or usage claims.
- No testimonials, user counts, or press. Do not fabricate any.

## Product Principles

1. The number is the product. Everything else on a screen is support for reading it.
2. A glance should be enough. The next date is readable without scrolling, searching or tapping.
3. Each event belongs to its owner. The look they chose for an event is respected everywhere that event appears.
4. The data is a file you own. Sync state and the CSV are always visible and never hidden behind product language.
5. Works with no signal. Nothing blocks on the network.
