---
name: Days Counter
description: Countdowns and count-ups on a dark graphite app, where each event wears its own cover
colors:
  graphite-page: "#0b0b0d"
  graphite-card: "#151517"
  graphite-raised: "#1f1f23"
  graphite-raised-hover: "#28282d"
  ink: "#f4f4f5"
  ink-sub: "#a1a1aa"
  ink-faint: "#85858b"
  go-green: "#39d353"
  go-green-hover: "#56e06b"
  on-green: "#0b0b0d"
  ok: "#4cc38a"
  warn: "#f5b849"
  danger: "#f2686c"
  paper-page: "#fafafa"
  paper-card: "#ffffff"
  paper-raised: "#f1f1f3"
  paper-ink: "#171717"
  paper-ink-sub: "#525252"
  paper-ink-faint: "#6f6f76"
  paper-green: "#22c55e"
  paper-green-text: "#15803d"
  cover-ink: "#1e293b"
  cover-ocean: "#0f4c5c"
  cover-forest: "#1f4d3a"
  cover-plum: "#4a2545"
  cover-ember: "#9a3412"
  cover-sand: "#e7d9c4"
typography:
  counter:
    fontFamily: "Bricolage Grotesque, Geist, ui-sans-serif, sans-serif"
    fontSize: "96px"
    fontWeight: 600
    lineHeight: 0.9
    letterSpacing: "-0.03em"
  page-title:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  section-title:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.5
  body:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  label:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.4
  meta:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.4
  data:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.85
rounded:
  control-inner: "10px"
  control: "12px"
  segmented: "14px"
  row: "20px"
  card: "24px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
  3xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.go-green}"
    textColor: "{colors.on-green}"
    rounded: "{rounded.control}"
    padding: "0 20px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.go-green-hover}"
  button-secondary:
    backgroundColor: "{colors.graphite-card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 20px"
    height: "48px"
  button-secondary-hover:
    backgroundColor: "{colors.graphite-raised}"
  input:
    backgroundColor: "{colors.graphite-page}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "48px"
  section-card:
    backgroundColor: "{colors.graphite-card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "20px"
  event-row:
    backgroundColor: "{colors.graphite-card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.row}"
    padding: "8px 12px 8px 8px"
  event-row-hover:
    backgroundColor: "{colors.graphite-raised}"
  cover-tile:
    rounded: "{rounded.control}"
    size: "64px"
  new-event-fab:
    backgroundColor: "{colors.go-green}"
    textColor: "{colors.on-green}"
    rounded: "{rounded.pill}"
    padding: "0 20px 0 16px"
    height: "56px"
---

# Design System: Days Counter

## Overview

**Creative North Star: "The Lock Screen"**

Days Counter looks the way people expect a countdown app to look, on purpose. The owner picked the category standard over two more unusual directions, so convention is the commitment: a dark graphite app, rounded cards, a green button to add an event. The job of the design is to do that familiar thing with care, not to be different.

The app chrome stays quiet so the events can be loud. Every surface, border and label comes from one graphite ramp. The only colour that belongs to the app is one green, and it appears where something can be pressed or is selected. All other colour on screen belongs to an event: its cover colour or photo, chosen by the owner. The next event is the brightest thing on the home screen and nothing competes with it.

The number is the product. Counters are set large in Bricolage Grotesque with tabular figures, and everything else is Geist at ordinary app sizes.

**Key Characteristics:**
- Dark by default, with a light theme built from the same roles
- One graphite ramp, three text roles, one green accent
- Colour belongs to events, not to chrome
- Large counters, small quiet labels in sentence case
- Flat: depth from surface steps and hairlines, one shadow in the whole app

## Colors

Graphite neutrals and a single green; event covers supply everything else.

### Primary
- **Go Green** (`go-green`, #39d353 dark / #22c55e light): the primary action (Add event, Save, Log in, the floating New event button), the active tab in the bottom bar, switches that are on, and slider fills. Text on it is always near-black (`on-green`). As text or as a focus ring on the light theme it darkens to `paper-green-text` (#15803d) to keep 4.5:1.

### Neutral
- **Graphite Page** (#0b0b0d): the page background and the fill of inputs.
- **Graphite Card** (#151517): cards, the sidebar, the bottom bar, list rows.
- **Graphite Raised** (#1f1f23): segmented control track, hover on rows and secondary buttons, the active sidebar item, stat tiles.
- **Ink** (#f4f4f5): primary text.
- **Ink Sub** (#a1a1aa): secondary text, hints, inactive navigation.
- **Ink Faint** (#85858b): icons beside text, placeholders, chevrons. Never body text.
- **Hairline**: Ink at 9% for borders and dividers, 18% for control outlines that need to be seen (swatches, input hover).
- The light theme swaps each role for its `paper-*` counterpart. Use the role, never a hex.

### Semantic
- **OK** (#4cc38a), **Warn** (#f5b849), **Danger** (#f2686c): sync state, validation and delete only. Danger is a text and border colour; the one solid danger fill is the confirm-delete button.

### Event covers
- **Ink, Ocean, Forest, Plum, Ember, Sand**: the six preset covers. They are data, stored per event in `events.csv`. Sand takes dark text; the others take white.

### Named Rules
**The Event Owns the Colour Rule.** A cover colour or photo appears only inside that event's own card, tile or poster. Chrome never borrows it.

**The One Green Rule.** Green means "press this" or "this is on". It is never decoration, never a background wash, never a glow.

## Typography

**Display Font:** Bricolage Grotesque (fallback Geist). Counters only.
**Body Font:** Geist (fallback system sans). Everything in the interface.
**Mono Font:** Geist Mono. Data that is literally data: slider read-outs and the CSV column list.

Each event also stores a typeface key for its own poster: Display (Bricolage Grotesque), Sans (Geist), Serif (Fraunces), Mono (Geist Mono).

### Hierarchy
- **Counter** (600, 96px phone / 120px desktop, 0.9, -0.03em): the next event's number. Drops to 56px when the counter has several units, such as "1y 1m 1d".
- **Page title** (600, 28px, -0.01em): one per screen. Names the screen, never greets.
- **Section title** (600, 16px): the heading of a card.
- **Body** (400, 15px): values, notes, paragraphs. Paragraphs cap at 65ch.
- **Label** (500, 14px): form labels, buttons in compact form, navigation.
- **Meta** (400, 13px, Ink Sub): hints, dates under titles, sync state. Nothing in the app is smaller than 11px.

### Named Rules
**The 600 Ceiling Rule.** Weights are 400, 500 and 600. Hierarchy comes from size and text role, not from bolder type.

**The Sentence Case Rule.** No uppercase labels, no letter-spaced labels, no exclamation marks, no trailing full stop on labels, buttons or hints.

## Layout

- Phone first. A fixed bottom tab bar with three destinations (Events, Calculator, Sync), page padding 20px, a single column.
- From 768px the tab bar becomes a 256px sidebar and page padding becomes 32px. Content caps at 1152px (list), 1024px (calculator, sync) and 768px (event detail).
- The events list is one column on a phone, two from 768px, three from 1280px. The next event spans the full width above it.
- Every spacing value sits on a 4px grid. Inside a control 4 to 12px, between rows 12px, between cards 16px, between a page title and its content 24px.
- The editor and the calculator put controls on the left and the live result on the right on desktop. On a phone the editor's preview sticks under the header.
- Touch targets are 44px or taller. Text fields and buttons are 48px.

## Elevation & Depth

Flat. Depth comes from the three graphite steps (page, card, raised) and from hairlines. Cards do not cast shadows.

**Shadow Vocabulary**
- `0 8px 24px rgb(0 0 0 / 0.5)` (0.14 alpha on the light theme): the floating New event button, the only element that sits over scrolling content.
- `0 1px 2px rgb(0 0 0 / 0.12)`: the selected segment of a segmented control on the light theme. On the dark theme the same state is a surface step with no shadow.

**The No Glow Rule.** Shadows are neutral black with an offset. Nothing has a coloured shadow or a halo.

## Shapes

Rounded, with radii that nest: an inner radius is the outer radius minus the padding between them.

- Controls (buttons, inputs, selects, unit chips, typeface tiles, swatches): 12px
- Segmented control: 14px track, 10px segment (4px padding)
- Event row: 20px, holding a 64px cover tile at 12px (8px padding)
- Cards and the next-event card: 24px
- Fully round: the floating New event button, the sync chip, switches, round icon buttons over a cover, text-colour swatches

Borders are 1px hairlines. No one-sided accent borders.

## Components

### Buttons
Solid and plain. Primary is Go Green with near-black text; secondary is a card-coloured button with a hairline; danger is a secondary button with Danger text and border. All are 48px tall (44px in the editor header and sidebar), 12px radius, 15px semibold. Hover changes the fill, press scales to 0.98, disabled drops to 50% opacity. One primary button per screen.

### Segmented control
A raised track with the selected option lifted to the next surface step. Used for the Upcoming / Since timeline, repeat, theme and import mode. Options share the width equally.

### Switch
A 48 by 28px pill. Green when on. Used for every on/off setting: reminder, divider line, auto-sync, include end date. In a settings row the whole row is the label.

### Inputs
48px tall, 12px radius, page-coloured fill with a hairline. Focus draws the border and a 2px ring in the accent text colour. Errors turn the border Danger and put the message directly under the field. Native date, colour and range inputs are kept, themed with `color-scheme` and `accent-color`.

### Section card
The container for a group of settings or fields: card fill, hairline, 24px radius, 20px padding, a 16px semibold title, 20px between items.

### Event row
A card row with the event's 64px cover tile on the left (count and unit inside it), the title and date in the middle, and a faint chevron. Hover lifts the row to the raised surface.

### Next-event card (signature)
The first event of the list, drawn full width in its own cover: a quiet line saying "Next up" or "Longest running", the counter at display size, the title, the date, and a thin progress line running from the day the event was added to its date. It is the one bright element on the home screen.

### Counter poster
The event as its owner styled it: cover colour or photo with a dim layer, counter, optional divider, title and date, centred, in the event's own typeface and sizes. Shown as the header of the event page and as the live preview in the editor.

### Navigation
Bottom tab bar on a phone: icon over a 12px label, the active item in green. Sidebar on desktop: the mark and name, the primary New event button, three 40px rows where the active one sits on the raised surface, then sync state and the account.

### Sync chip
A 36px pill with a 16px status icon and a short phrase ("Synced 2 min ago", "Offline · 3 queued"). The icon carries the semantic colour; the text stays Ink Sub.

## Do's and Don'ts

### Do:
- **Do** take every colour from a token role (`bg-card`, `text-sub`, `border-line`), so both themes stay correct.
- **Do** keep an event's cover inside that event's card, tile or poster.
- **Do** use Go Green for the one primary action on a screen and for selected or on states.
- **Do** keep spacing on the 4px grid and nest radii (outer minus padding).
- **Do** use the Switch for on/off, the Segmented control for one-of-few, and native inputs for dates, colours and ranges.
- **Do** write labels in sentence case, with no full stop and no exclamation mark.
- **Do** render locale-formatted dates only after mount (`useMounted`), so server and client markup match.

### Don't:
- **Don't** add gradients, gradient text, glows, coloured shadows or blurred glass panels.
- **Don't** use uppercase or letter-spaced labels, or weights above 600.
- **Don't** put a kicker label above a page title, or greet the user in a heading.
- **Don't** add `animate-pulse`, bounce, or hover scaling. Motion is a 150ms colour change or a 0.98 press, on one curve (`cubic-bezier(0.22, 1, 0.36, 1)`); the only loop is the spinning sync icon while a sync is running.
- **Don't** introduce a second accent colour or tint the chrome with an event's colour.
- **Don't** shrink text below 11px or touch targets below 44px.
