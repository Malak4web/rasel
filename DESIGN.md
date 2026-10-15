---
name: Raseel Travels & Tourism
description: The Gulf travel-site standard, executed with care. White, full width, navy ink, one calm teal, the logo gold kept rare.
colors:
  teal-action: "#0E7C86"
  teal-hover: "#0B6C75"
  teal-pressed: "#0A5F67"
  teal-ink: "#084F56"
  teal-mist: "#EAF6F6"
  teal-haze: "#D2ECED"
  teal-light: "#6FBEC5"
  logo-gold: "#FFC048"
  gold-soft: "#FFF4DC"
  gold-dark: "#B7791F"
  ink: "#0F172A"
  ink-heading-alt: "#1E293B"
  body-slate: "#475569"
  meta-slate: "#64748B"
  hint-slate: "#94A3B8"
  field-border: "#CBD5E1"
  hairline: "#E2E8F0"
  divider: "#F1F5F9"
  soft-surface: "#F8FAFC"
  paper: "#FFFFFF"
  success: "#059669"
  error: "#DC2626"
typography:
  display:
    fontFamily: "Tajawal, system-ui, sans-serif"
    fontSize: "clamp(2.35rem, 5vw, 3.6rem)"
    fontWeight: 800
    lineHeight: 1.2
  headline:
    fontFamily: "Tajawal, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 800
    lineHeight: 1.25
  page-title:
    fontFamily: "Tajawal, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1.25
  title:
    fontFamily: "Tajawal, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 700
    lineHeight: 1.375
  body:
    fontFamily: "Tajawal, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Tajawal, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 700
    lineHeight: 1.4
  meta:
    fontFamily: "Tajawal, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.4
  price:
    fontFamily: "Tajawal, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1.25
    fontFeature: "tnum"
rounded:
  chip: "8px"
  control: "12px"
  card: "14px"
  band: "18px"
  pill: "9999px"
spacing:
  gutter-mobile: "16px"
  gutter-sm: "24px"
  gutter-lg: "40px"
  gutter-xl: "56px"
  gutter-2xl: "80px"
  card-pad: "20px"
  section-gap: "96px"
components:
  button-primary:
    backgroundColor: "{colors.teal-action}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "14px 24px"
  button-primary-hover:
    backgroundColor: "{colors.teal-hover}"
  button-primary-active:
    backgroundColor: "{colors.teal-pressed}"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-heading-alt}"
    rounded: "{rounded.control}"
    padding: "14px 24px"
  button-secondary-hover:
    backgroundColor: "{colors.teal-mist}"
    textColor: "{colors.teal-ink}"
  button-light:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "14px 24px"
  button-sm:
    padding: "10px 16px"
  field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "12px 16px"
  field-label:
    textColor: "{colors.body-slate}"
    typography: "{typography.label}"
  surface:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.card}"
  package-card:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.card}"
    padding: "20px"
  status-chip:
    rounded: "{rounded.pill}"
    padding: "2px 10px"
  toast:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.card}"
    padding: "16px"
  admin-sidebar:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.field-border}"
    width: "288px"
  admin-sidebar-item-active:
    backgroundColor: "{colors.teal-action}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
---

# Design System: Raseel Travels & Tourism

## Overview

**Creative North Star: "The Well-Run Gulf Travel Desk"**

Raseel plays the Gulf travel-site convention straight (craft bar: Almosafer): a full-bleed real photograph with a strong search bar, white surfaces, navy ink and one calm teal for every action. A family should recognise how it works at once. The difference is in the execution: careful Arabic typography, honest prices with aligned figures, a real person one tap away on WhatsApp, and small, quiet motion.

The system has two modes. **Persuade** (public pages) is airy and photographic, with scroll reveal, card lift, a slow hero zoom and at most one aurora light band per section. **Operate** (admin, customer dashboard, B2B portal) is the same tokens made dense and still: full-width tables, status chips, shared buttons and fields, colour transitions only.

Arabic (RTL) is the primary design and English (LTR) adapts to it. A retro paper/scrapbook world was tried and rejected by the owner.

**Key Characteristics:**
- White paper, navy-slate ink, one teal accent; the logo gold is rare.
- Tajawal everywhere, extra-bold headings, bold labels, tabular figures for money.
- Full width, edge to edge, with responsive gutters; long text still keeps a measure.
- Real photography under dark legibility shades; drawn 1.75px line icons.
- Soft, offset, navy-tinted shadows; corners of 12 / 14 / 18px.
- Motion is small, eased with `cubic-bezier(0.16, 1, 0.3, 1)`, and switched off under reduced motion.

## Colors

A restrained palette: neutral slate ink on white, a single teal for actions, and the logo gold kept for the brand mark and ratings.

### Primary
- **Gulf Teal** (teal-action): every primary action, the active nav underline, the focus ring, the text caret, field focus border, the active admin sidebar item, small icon tints next to labels. Text on it is always white. In markup it is Tailwind `amber-400` (the whole `amber` scale is remapped to teal); `amber-500` and `amber-600` are its hover and pressed steps.
- **Deep Teal Ink** (teal-ink / `amber-700`): accent text on light surfaces (hover text of secondary buttons, link-arrow hover). `amber-600` is the resting accent-text colour.
- **Teal Mist** (teal-mist / `amber-50`) and **Teal Haze** (teal-haze / `amber-100`): icon chips, the tint that fills secondary buttons on hover, emphasised value cards and the B2B band, the hover border of lifted cards.

### Secondary
- **Logo Gold** (logo-gold, `gold`): the logo, filled rating stars, the second line of the hero headline over the photo, footer icons and the footer B2B link on navy.
- **Gold Soft / Gold Dark** (`gold-soft`, `gold-dark`): the warning toast only.

### Neutral
- **Navy Ink** (ink, `slate-900`): headings, prices, the closing CTA band, the footer, the admin sidebar, the photo shade colour (as `rgba(15, 23, 42, …)`).
- **Body Slate** (`slate-600`): body copy. **Meta Slate** (`slate-500`): subtitles under headings, meta lines, table headers. **Hint Slate** (`slate-400`): placeholders and quiet icons.
- **Field Border** (`slate-300`), **Hairline** (`slate-200`), **Divider** (`slate-100`): control borders, card borders, row and card-footer dividers.
- **Soft Surface** (`slate-50`): utility bar, table headers, review cards, row hover.
- **Success / Error** (`emerald-*`, `red-*`): status chips, toasts, WhatsApp icon buttons use emerald.

### Named Rules
**The One Teal Rule.** Every action is teal. No second action colour exists; secondary actions are white with a slate border.

**The Rare Gold Rule.** Gold is never a button, a background fill or a gradient. It appears on the logo, stars, the hero's second line, footer icons on navy and the warning toast, and nowhere else.

**The Remap Rule.** Write `amber-*` for teal and `gold` for gold. Never use the unused `brand` scale; never assume `amber` is yellow.

## Typography

**Display Font:** Tajawal (with system-ui, sans-serif)
**Body Font:** Tajawal
**Label/Mono Font:** Tajawal, with `tabular-nums` for prices, phone numbers and table cells

**Character:** One Arabic-first grotesque in three weights. Extra-bold carries headings, bold carries labels and buttons, regular carries reading text; hierarchy comes from size and weight, never from a second family.

### Hierarchy
- **Display** (800, 2.35rem mobile to 3.6rem at lg, line-height 1.18 to 1.25): the hero headline only, white on the photo, second line in gold.
- **Page title** (800, `text-3xl sm:text-4xl`): the h1 of every inner page's title band.
- **Headline** (800, 1.5rem to 2rem): section h2s. A subtitle sits under it (`mt-1.5`, meta slate), never above.
- **Title** (700, 17px, snug): card titles; modal titles at 1.25rem/800.
- **Body** (400, 15px, relaxed 1.625): paragraphs, max width around `max-w-xl` to `max-w-3xl`. Card blurbs drop to 14px.
- **Label** (700, 13px): field labels, footer column heads (15px), toast titles (14px).
- **Meta** (400, 13px, meta slate): locations, durations, captions, table headers.
- **Price** (800, 1.5rem, tabular): "from" prices on cards, with the unit at 14px/500 in meta slate.

### Named Rules
**The Subtitle-Below Rule.** A heading is never preceded by a small label. Supporting text goes beneath it as a subtitle.

**The Aligned Money Rule.** Prices, amounts, phone numbers and table cells use tabular figures; numbers that read left-to-right inside Arabic text are wrapped in `dir="ltr"`.

## Layout

- **Full width.** Pages use the `wrap` container: full width with side gutters of 16 / 24 / 40 / 56 / 80px at base / sm / lg / xl / 2xl. Boxed `max-w-7xl` containers are not used. Reading text and the hero copy keep a measure (`max-w-xl` to `max-w-3xl`); the home search bar caps at `max-w-6xl`.
- **Rhythm.** Public sections stack at `pt-20` to `pt-24` (80 to 96px); section header to content `mb-8`; card grids `gap-6`, tile mosaics `gap-4`.
- **Grids gain columns, cards do not stretch:** `md:grid-cols-2 lg:grid-cols-3`, extending to `xl:3 / 2xl:4` where content allows. Values use a 4/8 split on a 12-column grid.
- **Hero.** 600 / 660 / 720px tall, full-bleed photo, copy on the start side, the white search bar overlapping its bottom edge (`-mt-14`), then a trust line.
- **Header.** Sticky white bar 76px tall, a 40px slate-50 utility bar above it from lg, full nav from xl, hamburger below.
- **Operate.** Admin uses a fixed 288px navy sidebar on the start side and a full-width content area with tables and editors in drawers.
- **Responsive floor and ceiling:** every surface works at 390px and at 1600px and wider.

### Named Rules
**The Mirror Rule.** Layout is written with logical properties (`start/end`, `ps/pe`, `ms/me`, `border-s`, `inset-inline`) so RTL is primary and LTR mirrors. Directional icons take `flip`; the hero shade and the secondary-button fill change direction under `[dir="ltr"]`.

## Elevation & Depth

A hybrid: surfaces are flat and bordered at rest, and soft, offset, navy-tinted shadows mark things that float or respond. Shadows never glow and are never coloured, except the faint teal under the primary button.

### Shadow Vocabulary
- **Card** (`box-shadow: 0 1px 2px rgba(15,23,42,0.06), 0 6px 20px -8px rgba(15,23,42,0.12)`): the scrolled header, badges on photos, resting raised items.
- **Lift** (`box-shadow: 0 2px 4px rgba(15,23,42,0.06), 0 18px 40px -16px rgba(15,23,42,0.22)`): the hero search bar and toasts.
- **Lift hover** (`0 2px 4px rgba(15,23,42,0.06), 0 22px 44px -18px rgba(15,23,42,0.25)` with `translateY(-4px)`): cards and tiles with `lift` on hover.
- **Modal** (`shadow-2xl`, `0 6px 12px -4px rgba(15,23,42,0.08), 0 28px 48px -18px rgba(15,23,42,0.24)`): dialogs over a `slate-900/50` scrim.

### Named Rules
**The Border-First Rule.** Group content with a 1px `slate-200` border before reaching for a shadow; a shadow is earned by floating (search bar, toast, modal) or by hover.

## Shapes

Gently rounded and consistent by size: 8px for badges and small tags, 12px (`rounded-xl`) for buttons, fields and icon chips, 14px (`rounded-2xl`) for cards, surfaces, tiles, toasts and modals, 18px (`rounded-3xl`) for large bands and photo panels, full pill for status chips, avatars and stat icons. Photos are always clipped to their container's radius and `object-cover`.

## Components

### Buttons
- **Shape:** gently rounded (12px), bold 15px label, 14px by 24px padding, icon gap 8px; `btn-sm` is 10px by 16px at 14px.
- **Primary:** teal fill, white text, faint teal under-shadow. Hover deepens to teal-hover, rises 1px and sends a soft white sheen across (0.8s); press returns to rest at teal-pressed. Disabled at 60% opacity.
- **Secondary:** white with a `slate-300` border and slate-800 text. Hover fills a teal-mist tint from the start side (0.45s), border to teal-light, text to deep teal.
- **Light:** white button for photos and navy bands, same tint fill on hover.
- **Icon button:** 40px square, 12px radius, bordered; always carries `aria-label` (and `title`). WhatsApp icon buttons are emerald.

### Chips
- **Status chips (Operate):** full pill, 2px by 10px, 12px bold, tinted pairs (`emerald-50/700`, teal `amber-50/700`, `red-50/700`, `slate-100/600`).
- **Photo badge:** 8px radius, white, 12px bold, card shadow, placed `top-3 start-3`.

### Cards / Containers
- **Corner Style:** 14px.
- **Background:** white; `slate-50` for quotes; teal-mist with teal-haze border for the one emphasised group.
- **Shadow Strategy:** border at rest, `lift` on hover (see Elevation).
- **Border:** 1px `slate-200`; card footers split by `slate-100`.
- **Internal Padding:** 20px on package cards, 24 to 28px on value cards, 32 to 48px on bands.
- **Package card:** 4:3 photo (16:10 at 2xl) zooming to 1.04 on hover, meta line with pin and gold star rating, title, two-line blurb, duration, then a divided footer with the "from" price and WhatsApp / Details / Book actions.
- **Destination mosaic:** photo tiles with a bottom-up navy shade, white extra-bold names; the first tile spans 2 by 2 at lg.

### Inputs / Fields
- **Style:** `field`: white, 1px `slate-300`, 12px radius, 12px by 16px, 15px text, `slate-400` placeholder; hover border `slate-400`.
- **Focus:** border turns teal and a 4px teal ring at 15% opacity appears.
- **Label:** `field-label`, 13px bold slate-700, 6px above the control, always linked by `for`/`id` (enforced by test).

### Navigation
- **Public header:** white, sticky, gains the card shadow on scroll. Nav links are 15px bold slate-700 with 10px-radius hover on slate-50; the active link turns teal-pressed with a 3px teal bar sitting on the header's bottom border. The small primary "Book now" button stays at the end. Mobile: a 40px bordered menu button opening a stacked list with chevrons and a two-column action grid.
- **Footer:** navy (`slate-900`), 12-column layout, `slate-300` links turning white on hover, gold icons, `slate-800` divider.
- **Admin sidebar:** navy, 13px items with 17px icons, 12px-radius rows; active row teal with white text and `aria-current="page"`; group labels 11px bold slate-500.

### Toasts
White, 14px radius, slate-200 border, lift shadow, max 384px wide, stacked at the bottom-left (above the WhatsApp button on public pages). A 36px round tinted icon (success emerald / error red / warning gold-soft / info teal), a 14px bold title, slate-600 text, a named close button. `role="status"`; they slide up and scale in over 300ms.

### Modals
Every full-screen overlay uses `v-dialog`: `role="dialog"`, `aria-modal`, labelled by its first heading, focus moves to the first field, Tab is trapped, Escape closes and focus returns to the opener. Visual: `slate-900/50` scrim, white 14px-radius panel up to `max-w-xl` and 92vh, header with a teal-mist icon chip, 20px extra-bold title, 13px subtitle, close icon button; enters with a 0.22s fade-up.

### Icons (AppIcon)
One drawn line set: 24px grid, 1.75px stroke, round caps and joins, `currentColor`, `aria-hidden`. Usual sizes 15 to 24px. `flip` mirrors directional icons in RTL. Filled star: `class="fill-current text-gold"`. Names: arrow, chevron, chevron-down, pin, clock, search, phone, whatsapp, briefcase, check, check-circle, star, close, menu, plus, edit, trash, user, users, logout, globe, calendar, wallet, ticket, plane, shield, heart, bolt, gem, eye, mail, instagram, chart, box, tag, pen, question, lock, external, print, copy, download, filter, info, alert, camera, refresh, moon, sparkle.

### Signature: Hero and Search
Full-bleed photo with `ken-burns` (scale 1 to 1.08 over 24s, alternating), a navy legibility shade only on the reading side (end-to-start gradient from 0.78 to 0.05; bottom-up on mobile), white display headline with the gold second line, 18px white/85 lead, primary + light buttons. The copy and the search bar settle in once on load (0.9s fade-up, search delayed 0.18s).

### Signature: Aurora Band
`aurora`: two blurred radial lights (teal-light at start-top, logo gold at end-bottom) drifting over 18s and 22s behind a band, opacity set per band with `--aurora-opacity` (0.28 on navy, 0.45 on teal-mist). Public pages only; one per section, never on Operate surfaces.

### Motion Grammar
Easing `cubic-bezier(0.16, 1, 0.3, 1)` for movement, `ease` for colour. Colour 0.15 to 0.3s; button rise 0.25s; card lift 0.35s; photo zoom in cards 0.5 to 0.7s; `v-reveal` 0.7s fade-up of 18px with an 80ms stagger per index (capped at 6; use `i % 3` in grids). `v-reveal` only prepares elements below the fold and does nothing without IntersectionObserver or under reduced motion, so content is never hidden. `prefers-reduced-motion: reduce` collapses every animation and transition to 0.01ms site-wide.

## Do's and Don'ts

### Do:
- **Do** use `btn-primary` / `btn-secondary` / `btn-light` (+ `btn-sm`), `field` + `field-label`, `surface`, `lift` and `link-arrow` instead of ad-hoc classes.
- **Do** wrap every page in `wrap` and keep long reading text at a measure.
- **Do** put text on teal in white, and keep prices, phones and amounts tabular and `dir="ltr"`.
- **Do** write layout with logical properties and pass `flip` to directional icons.
- **Do** keep Persuade effects (`v-reveal`, `lift`, `ken-burns` on the hero photo only, one `aurora` per section) on public pages, and keep Operate surfaces dense and still with `transition-colors` only.
- **Do** style Operate tables with a `slate-50` header at 13px meta slate and rows divided by `slate-100` with `slate-50` hover.
- **Do** give every icon-only button an `aria-label`, link every label to its control, and put `v-dialog` on every full-screen overlay; tests enforce all three.
- **Do** keep every string bilingual through `langStore.t({ ar, en })` or `tr()`.

### Don't:
- **Don't** use gradients, except the navy legibility shades over photos, the aurora drift lights and the primary button's hover sheen.
- **Don't** use glass or `backdrop-blur`, coloured glow shadows, gradient text, pulsing or pinging dots, or `animate-bounce`.
- **Don't** use emoji as icons; use `AppIcon`.
- **Don't** put an eyebrow label above a heading.
- **Don't** use gold for buttons, fills or large areas.
- **Don't** fill a section with a wall of identical white icon-tile cards; give one item emphasis, or use a list or split layout.
- **Don't** use `aurora`, `ken-burns` or `v-reveal` in admin, the customer dashboard or the B2B portal.
- **Don't** use the legacy `glass-panel`, `glass-panel-gold`, `gold-gradient-text` or `gold-border-glow` helpers or the `brand` colour scale in new markup.
