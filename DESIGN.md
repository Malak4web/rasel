---
name: Raseel Travels & Tourism
description: The Gulf travel-site standard, executed with care. White, full width, in the logo's colours - navy ink, and the logo gold for every action and highlight.
colors:
  logo-gold: "#FFC048"
  gold-hover: "#F5AD22"
  gold-pressed: "#E9A21F"
  gold-ink: "#9A6605"
  gold-ink-deep: "#7A5104"
  gold-light: "#FFD272"
  gold-pale: "#FFE09B"
  gold-haze: "#FFEFC6"
  gold-mist: "#FFF8E7"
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
    fontSize: "3rem"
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
    backgroundColor: "{colors.logo-gold}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "14px 24px"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-heading-alt}"
    rounded: "{rounded.control}"
    padding: "14px 24px"
  button-secondary-hover:
    backgroundColor: "{colors.gold-mist}"
    textColor: "{colors.ink}"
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
  page-hero:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.page-title}"
    padding: "56px 0"
    height: "300px"
  admin-sidebar:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.field-border}"
    width: "288px"
  admin-sidebar-item-active:
    backgroundColor: "{colors.logo-gold}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
---

# Design System: Raseel Travels & Tourism

## Overview

**Creative North Star: "The Well-Run Gulf Travel Desk"**

Raseel plays the Gulf travel-site convention straight (craft bar: Almosafer): a full-bleed real photograph with a strong search bar, white surfaces, and the logo's own two colours - navy ink and the logo gold, which carries every action. A family should recognise how it works at once. The difference is in the execution: careful Arabic typography, honest prices with aligned figures, a real person one tap away on WhatsApp, and motion that evokes travel: buttons whose brand gradient keeps drifting, photographs that slowly zoom in and out (the home hero's sea also moves), and a small plane that loops an infinity route inside each hero.

The system has two modes. **Persuade** (public pages) is airy and photographic, with drifting gradient buttons, scroll reveal, card lift, a slow zoom on every hero and background photograph, a plane looping inside each hero, and at most one aurora light band per section. **Operate** (admin, customer dashboard, B2B portal) is the same tokens made dense and still: full-width tables, status chips, shared buttons and fields, colour transitions only.

Arabic (RTL) is the primary design and English (LTR) adapts to it. A retro paper/scrapbook world was tried and rejected by the owner, and an earlier teal accent was replaced by the logo gold at the owner's request.

**Key Characteristics:**
- White paper, navy ink, the logo gold for every action and highlight; text on gold is navy.
- Tajawal everywhere, extra-bold headings, bold labels, tabular figures for money.
- Full width, edge to edge, with responsive gutters; long text still keeps a measure.
- Real photography under navy legibility shades, on the home hero and on every inner page's header; drawn 1.75px line icons.
- Soft, offset, navy-tinted shadows; corners of 12 / 14 / 18px.
- Motion evokes travel (drifting button gradients, photo zoom, a moving sea, hero flights), is eased with `cubic-bezier(0.16, 1, 0.3, 1)`, stays compositor-friendly (transform, opacity, video), and is switched off under reduced motion.
- Every dropdown is searchable (`v-searchable` over the native `<select>`).

## Colors

A two-colour brand taken from the logo: navy ink on white, and the logo gold for every action. Gold is split into a bright action/highlight tone and a deep readable tone for gold text on white.

### Primary
- **Logo Gold** (logo-gold, `amber-400`, also `gold`): every primary action, the active nav underline, the active admin sidebar item, filled icon tiles, rating stars, the logo, the hero headline's second line and PageHero subtitles over photos, footer icons on navy, the scrollbar thumb hover. Text on it is always navy (`text-slate-900`). The whole Tailwind `amber` scale is remapped to the logo gold; `amber-500` (#F5AD22) is the deep stop of the button gradient.
- **Gold Ink** (gold-ink / `amber-600`, #9A6605) and **Deep Gold Ink** (gold-ink-deep / `amber-700`, #7A5104): the readable gold for text and icons on white and light surfaces - icon tints beside labels, `link-arrow` (600 resting, 700 hover), hover text of utility links, the text caret, the field focus border, chip text.
- **Gold Mist** (gold-mist / `amber-50`) and **Gold Haze** (gold-haze / `amber-100`): icon chips, the face the secondary button tints to on hover, emphasised value cards and the B2B / FAQ / About bands (mist fill, haze border), the hover border of lifted cards.
- **Gold Light / Gold Pale** (`amber-300` #FFD272, `amber-200` #FFE09B): a stop in the secondary button's moving border, stops in the primary button gradient, the two aurora lights; gold-pale is also the text selection colour.
- **Gold Hover** (`amber-500`, #F5AD22): the deep stop of the primary button gradient.

### Secondary
- **Gold Soft / Gold Dark** (`gold-soft`, `gold-dark`): the warning toast only.

### Neutral
- **Navy Ink** (ink, `slate-900`): headings, prices, text on gold, the focus outline, the active nav link text, the closing CTA band, the footer, the admin sidebar, the PageHero base and the photo shade colour (as `rgba(15, 23, 42, …)`).
- **Body Slate** (`slate-600`): body copy. **Meta Slate** (`slate-500`): subtitles under headings, meta lines, table headers. **Hint Slate** (`slate-400`): placeholders and quiet icons.
- **Field Border** (`slate-300`), **Hairline** (`slate-200`), **Divider** (`slate-100`): control borders, card borders, row and card-footer dividers.
- **Soft Surface** (`slate-50`): utility bar, table headers, review cards, row hover.
- **Success / Error** (`emerald-*`, `red-*`): status chips, toasts, WhatsApp icon buttons use emerald.

### Named Rules
**The Logo Gold Rule.** Every action is the logo gold with navy text. No second action colour exists; secondary actions are white, framed by a moving gold-to-navy gradient border.

**The Two-Golds Rule.** Bright gold (#FFC048, `amber-400` / `gold`) is a fill, a bar, a star, or text on navy and photos only. Gold as text or an icon on white is always the deep gold `amber-600` / `amber-700` (#9A6605 / #7A5104, 4.9:1 and 7:1 on white), never the bright tone.

**The Navy Focus Rule.** The keyboard focus outline is navy (2px, offset 2px), never gold, so it stays visible on gold buttons and white alike.

**The Remap Rule.** Write `amber-*` for the action gold and `gold` for the bright logo gold on dark or photo surfaces. Never use the unused `brand` scale; never assume `amber` is stock Tailwind amber.

## Typography

**Display Font:** Tajawal (with system-ui, sans-serif)
**Body Font:** Tajawal
**Label/Mono Font:** Tajawal, with `tabular-nums` for prices, phone numbers and table cells

**Character:** One Arabic-first grotesque in three weights. Extra-bold carries headings, bold carries labels and buttons, regular carries reading text; hierarchy comes from size and weight, never from a second family.

### Hierarchy
- **Display** (800, 2.35rem mobile to 3.6rem at lg, line-height 1.18 to 1.25): the home hero headline only, white on the photo, second line in gold.
- **Page title** (800, `text-3xl sm:text-4xl lg:text-5xl`, 1.875 / 2.25 / 3rem, `leading-tight`): the white h1 of every inner page's PageHero, followed by a bold gold subtitle (16 to 18px).
- **Headline** (800, 1.5rem to 2rem): section h2s. A subtitle sits under it (`mt-1.5`, meta slate), never above.
- **Title** (700, 17px, snug): card titles; modal titles at 1.25rem/800.
- **Body** (400, 15px, relaxed 1.625): paragraphs, max width around `max-w-xl` to `max-w-3xl`. Card blurbs drop to 14px.
- **Label** (700, 13px): field labels, footer column heads (15px), toast titles (14px).
- **Meta** (400, 13px, meta slate): locations, durations, captions, table headers, breadcrumbs.
- **Price** (800, 1.5rem, tabular): "from" prices on cards, with the unit at 14px/500 in meta slate.

### Named Rules
**The Subtitle-Below Rule.** A heading is never preceded by a small label. Supporting text goes beneath it as a subtitle. (The PageHero breadcrumb is navigation, not a label: it is a `nav` with `aria-current`, and the gold subtitle sits below the h1.)

**The Aligned Money Rule.** Prices, amounts, phone numbers and table cells use tabular figures; numbers that read left-to-right inside Arabic text are wrapped in `dir="ltr"`.

## Layout

- **Full width.** Pages use the `wrap` container: full width with side gutters of 16 / 24 / 40 / 56 / 80px at base / sm / lg / xl / 2xl. Boxed `max-w-7xl` containers are not used. Reading text and the hero copy keep a measure (`max-w-xl` to `max-w-3xl`); the home search bar caps at `max-w-6xl`.
- **Rhythm.** Public sections stack at `pt-20` to `pt-24` (80 to 96px); section header to content `mb-8`; card grids `gap-6`, tile mosaics `gap-4`.
- **Grids gain columns, cards do not stretch:** `md:grid-cols-2 lg:grid-cols-3`, extending to `xl:3 / 2xl:4` where content allows. Values use a 4/8 split on a 12-column grid.
- **Home hero.** 600 / 660 / 720px tall, full-bleed photo, copy on the start side, the white search bar overlapping its bottom edge (`-mt-14`), then a trust line.
- **Inner-page header.** Every inner public page opens with `PageHero`: full width, at least 300px (360px from sm), padding 56 / 80 / 96px, content anchored to the bottom.
- **Header.** Sticky white bar 76px tall, a 40px slate-50 utility bar above it from lg, full nav from xl, hamburger below.
- **Operate.** Admin uses a fixed 288px navy sidebar on the start side and a full-width content area with tables and editors in drawers.
- **Responsive floor and ceiling:** every surface works at 390px and at 1600px and wider.

### Named Rules
**The Mirror Rule.** Layout is written with logical properties (`start/end`, `ps/pe`, `ms/me`, `border-s`, `inset-inline`) so RTL is primary and LTR mirrors. Directional icons take `flip`; the hero and PageHero shades and the HeroFlight loop (`scaleX(-1)`) change direction under `[dir="ltr"]`, and the HeroFlight box is placed with logical `end-*` offsets.

**The Photo Header Rule.** Every inner public page (About, Contact, FAQ, Policies, Blog, Offers, Destinations, Packages, Reviews/Gallery, Booking inquiry, B2B registration) opens with `PageHero` and its own photograph, chosen for that page. No plain title band, and no two pages share a header photo.

## Elevation & Depth

A hybrid: surfaces are flat and bordered at rest, and soft, offset, navy-tinted shadows mark things that float or respond. Shadows never glow and are never coloured, except the faint gold under the primary button; the flight plane carries no shadow (no animated filters).

### Shadow Vocabulary
- **Card** (`box-shadow: 0 1px 2px rgba(15,23,42,0.06), 0 6px 20px -8px rgba(15,23,42,0.12)`): the scrolled header, badges on photos, resting raised items.
- **Lift** (`box-shadow: 0 2px 4px rgba(15,23,42,0.06), 0 18px 40px -16px rgba(15,23,42,0.22)`): the hero search bar and toasts.
- **Lift hover** (`0 2px 4px rgba(15,23,42,0.06), 0 22px 44px -18px rgba(15,23,42,0.25)` with `translateY(-4px)`, border to gold-haze): cards and tiles with `lift` on hover.
- **Modal** (`shadow-2xl`, `0 6px 12px -4px rgba(15,23,42,0.08), 0 28px 48px -18px rgba(15,23,42,0.24)`): dialogs over a `slate-900/50` scrim.

### Named Rules
**The Border-First Rule.** Group content with a 1px `slate-200` border before reaching for a shadow; a shadow is earned by floating (search bar, toast, modal) or by hover.

## Shapes

Gently rounded and consistent by size: 8px for badges and small tags, 12px (`rounded-xl`) for buttons, fields and icon chips, 14px (`rounded-2xl`) for cards, surfaces, tiles, toasts and modals, 18px (`rounded-3xl`) for large bands and photo panels, full pill for status chips, avatars and stat icons. Photos are always clipped to their container's radius and `object-cover`; the full-bleed hero and PageHero photos are square-edged.

## Components

### Buttons
- **Shape:** gently rounded (12px), bold 15px label, 14px by 24px padding, icon gap 8px; `btn-sm` is 10px by 16px at 14px.
- **Never flat (owner request):** every button carries a brand gradient that keeps drifting back and forth to evoke a journey in motion. The gradient lives on a `::before` layer 260% of the button's width that slides with transform only (`travelDrift`: `translate3d(0)` to `translate3d(-61.5%)`, `cubic-bezier(0.45, 0, 0.55, 1)`, infinite alternate), so it runs on the compositor instead of repainting the button.
- **Primary:** a 110deg gold gradient (#FFC048, #FFD98A, #F5AD22, #FFC048, #FFE09B) drifting over 7s on a #FFC048 base, navy text, faint gold under-shadow. Hover rises 1px, deepens the gold under-shadow and sends a soft white sheen across (`::after`, 0.8s); press returns to rest. Disabled at 60% opacity. Legacy `button.bg-amber-400` / `a.bg-amber-400` get a static gold gradient (#FFC048, #FFD98A, #F5AD22) with no animation.
- **Secondary:** a 1.5px moving gold-to-navy gradient border (#FFC048, #0F172A, #FFD272, #0F172A, #FFC048 on the drifting `::before`, 8s) around a white `::after` face inset 1.5px, slate-800 text. Hover tints the face to gold-mist (0.3s), rises 1px and turns the text navy.
- **Light:** white button with navy text for photos and navy bands, a faint gold haze (#FFF3D6 / #FFECC2 stops on white) drifting on the `::before` layer over 8s; hover rises 1px.
- **Icon button:** 40px square, 12px radius, bordered; always carries `aria-label` (and `title`). WhatsApp icon buttons are emerald.

### Chips
- **Status chips (Operate):** full pill, 2px by 10px, 12px bold, tinted pairs (`emerald-50/700`, gold `amber-50/700`, `red-50/700`, `slate-100/600`).
- **Photo badge:** 8px radius, white, 12px bold, card shadow, placed `top-3 start-3`.

### Cards / Containers
- **Corner Style:** 14px.
- **Background:** white; `slate-50` for quotes; gold-mist with gold-haze border for the one emphasised group.
- **Shadow Strategy:** border at rest, `lift` on hover (see Elevation).
- **Border:** 1px `slate-200`; card footers split by `slate-100`.
- **Internal Padding:** 20px on package cards, 24 to 28px on value cards, 32 to 48px on bands.
- **Package card:** 4:3 photo (16:10 at 2xl) zooming to 1.04 on hover, meta line with pin and gold star rating, title, two-line blurb, duration, then a divided footer with the "from" price and WhatsApp / Details / Book actions.
- **Destination mosaic:** photo tiles with a bottom-up navy shade, white extra-bold names; the first tile spans 2 by 2 at lg.

### Inputs / Fields
- **Style:** `field`: white, 1px `slate-300`, 12px radius, 12px by 16px, 15px text, `slate-400` placeholder; hover border `slate-400`.
- **Focus:** border turns deep gold (`amber-600`) and a 4px logo-gold ring at 30% opacity appears; the caret is deep gold.
- **Label:** `field-label`, 13px bold slate-700, 6px above the control, always linked by `for`/`id` (enforced by test).

### Searchable Select (`v-searchable`)
`src/directives/searchableSelect.js`, registered globally in `main.js` and on every `<select>`. The native select stays where Vue rendered it (v-model, forms, labels and tests keep working) and is visually hidden (`.ss-native`); a trigger button that takes the select's look classes (usually `field`) and a popup listbox are inserted after it, and choosing an option sets the select and dispatches `change`.
- **Trigger** (`.ss-trigger`): the current label with an ellipsis and a chevron at 55% opacity that turns 180deg when open; named by the linked label plus the value.
- **Panel** (`.ss-panel`): white, 1px `slate-200`, 14px radius, lift-style navy shadow, at least 14rem wide, 6px below the trigger (above it when space below is short), entering over 0.16s. A search row (16px search icon, 14px input, "ابحث…" / "Search…") over a list up to 15rem tall.
- **Options** (`.ss-option`): 14px, 10px radius; hover and keyboard-active on gold-mist; the selected option bold in deep gold (#7A5104); disabled at 45%; an empty state in 13px meta slate.
- **Behaviour:** ArrowUp/Down, Enter or Space open; arrows move, Enter chooses, Escape closes, Tab leaves; `aria-activedescendant` and `aria-selected` on the listbox. Matching ignores Arabic diacritics and tatweel and unifies alef, yaa and taa marbuta.

### Navigation
- **Public header:** white, sticky, gains the card shadow on scroll. Nav links are 15px bold slate-700 with 10px-radius hover on slate-50; the active link turns navy with a 3px logo-gold bar sitting on the header's bottom border. Utility links hover to deep gold with deep-gold icons. The small primary "Book now" button stays at the end. Tablet (md to xl): a 40px bordered menu button opening a stacked list with chevrons (active item deep gold) and a two-column action grid. Phones (below md): the header is 64px with the logo, a WhatsApp icon button (emerald-50) and the language button; no menu button, because navigation lives in the phone app shell below.
- **Phone app shell (`MobileTabBar`, below md):** a fixed bottom tab bar, 64px plus `env(safe-area-inset-bottom)`, white/95 with a blur and a soft upward shadow. Five cells: Home, Packages, a raised 48px logo-gold round **Book** action in the middle (white 4px ring, opens the booking sheet), Destinations, and **More**. The active tab gets a gold-mist pill behind its 22px icon and navy text; labels are 11px bold. **More** opens a bottom sheet (24px top corners, grab handle, `v-dialog`) with a 3-column grid of page tiles (slate-50, 16px radius, white icon chips in deep gold), an account / B2B / language list, and Call + WhatsApp buttons. The page root gets `has-tabbar` (bottom padding for the bar). The package details page swaps the tabs for its own sticky action bar (`has-actionbar`): price from, a WhatsApp icon button and the primary Book button. The floating WhatsApp button and its bubble show from md up only.
- **Phone type scale:** below 640px the small steps go up a notch (Tajawal sets small): `text-[11px]` 12px, `text-xs` 13px, `text-[13px]` 14px, `text-sm` 15px; tab labels 12px; the home h1 is 2rem, page and package h1s 1.75rem, section h2s 24px. Nothing on a phone is under 12px.
- **Phone patterns:** `.swipe-rail` turns a card grid into one horizontally snapping row below 640px (cards at 84%, the next one peeking, no scrollbar; used for featured packages and reviews on the home page); destinations become a 2-column tile grid; the packages filter shows the destination and folds duration, price and sort behind one button with a count of the ones in use; dashboard and B2B booking tables become cards; every modal opens as a bottom sheet (`.phone-sheet-host` + `.phone-sheet`); fields use 16px text so iOS does not zoom; every button presses to 0.97 on tap with no grey tap flash.
- **Footer:** navy (`slate-900`), 12-column layout (on phones the two link columns sit side by side), `slate-300` links turning white on hover, bright gold icons and B2B link, `slate-800` divider.
- **Admin sidebar:** navy, 13px items with 17px icons, 12px-radius rows; active row logo gold with navy bold text and `aria-current="page"`; group labels 11px bold slate-500.

### Page Hero (PageHero)
`src/components/ui/PageHero.vue`, the inner-page header. Props: `image` (required), `title` (required), `subtitle`, `description`, `crumb` (short breadcrumb label when the title is long), and a default slot for actions.
- **Photo:** full-width `object-cover` image with `ken-burns`, `alt=""`, `fetchpriority="high"`, over a `slate-900` base, with a `HeroFlight` (`box-class="top-[12%] end-[2%] w-[30%] h-[56%]"`, 18s loop) over the shade.
- **Shade:** navy, bottom-up (0.9 at the bottom, 0.55 at mid, 0.3 at the top) plus a start-side wash (0.45 fading out by 70%); the side wash mirrors under `[dir="ltr"]`.
- **Content** (inside `wrap`, anchored to the bottom): a breadcrumb `nav` (13px white/75, Home link hovering to gold, flipped chevron, current page white bold with `aria-current="page"`), the white extra-bold h1 (page-title, `max-w-4xl`), a bold gold subtitle, an optional 15 to 16px white/85 description at `max-w-2xl`, and the optional slot.
- **Motion:** h1, subtitle, description and slot fade up 14px over 0.8s on load.

### Toasts
White, 14px radius, slate-200 border, lift shadow, max 384px wide, stacked at the bottom-left (above the WhatsApp button on public pages). A 36px round tinted icon (success emerald / error red / warning gold-soft with gold-dark / info gold-mist with deep gold), a 14px bold title, slate-600 text, a named close button. `role="status"`; they slide up and scale in over 300ms.

### Modals
Every full-screen overlay uses `v-dialog`: `role="dialog"`, `aria-modal`, labelled by its first heading, focus moves to the first field, Tab is trapped, Escape closes and focus returns to the opener. On phones they open as bottom sheets (rounded top only, rising 40px over 0.32s). Visual: `slate-900/50` scrim, white 14px-radius panel up to `max-w-xl` and 92vh, header with a gold-mist icon chip, 20px extra-bold title, 13px subtitle, close icon button; enters with a 0.22s fade-up.

### Icons (AppIcon)
One drawn line set: 24px grid, 1.75px stroke, round caps and joins, `currentColor`, `aria-hidden`. Usual sizes 15 to 24px. `flip` mirrors directional icons in RTL. Filled star: `class="fill-current text-gold"`. Icon tints on white use `text-amber-600`. Names: arrow, chevron, chevron-down, pin, clock, search, phone, whatsapp, briefcase, check, check-circle, star, close, menu, plus, edit, trash, user, users, logout, globe, calendar, wallet, ticket, plane, shield, heart, bolt, gem, eye, mail, instagram, chart, box, tag, pen, question, lock, external, print, copy, download, filter, info, alert, camera, refresh, moon, sparkle, home, suitcase, grid.

### Signature: Hero and Search
Full-bleed real footage under `ken-burns` (scale 1.06, 40s): Mixkit stock video 44496 (sunset waves on a beach, 4K source, temporary placeholder), a seamless 7.09s loop (the last second crossfaded into the first). Tablets and desktops load `public/media/hero-beach-2560.mp4` (2560x1440, 5.8MB, sharp at 150% scaling); phones (max-width 639px) load `hero-beach-phone.mp4`, a centre portrait crop (1080x1496, 3.2MB). Posters are each file's first frame; under reduced motion only the poster shows. Never go back to animating a still photo (displacement looked fake and soft): the hero must be real footage at or above the display's physical width. Hero height 540px on phones and `clamp(560px, 78vh, 780px)` from sm. The breaking waves always sit opposite the copy: as shot (waves on the left) in Arabic, mirrored in English (`[dir=ltr] .hero-media { scaleX(-1) }`). The copy sits on the start side (right in Arabic, left in English). In Arabic the whole photo (still and sea band together, `.hero-cover`) is mirrored with `scaleX(-1)` so the sea lies on the left, away from the copy (owner request); English shows the original with the sea on the right. The navy legibility shade is dark on the start side (end-to-start gradient from 0.78 to 0.05; on phones bottom-up 0.72 to 0.22 so the footage stays visible), white display headline with the gold second line, 18px white/85 lead, primary + light buttons, and a `HeroFlight` (box `top-[14%] end-[2%] w-[30%] h-[50%]`, 34% at 2xl, 16s loop) over the sea on the end side; the caption line sits bottom-end; on phones the two hero buttons are full width; HeroFlight shows from lg up only, so it never crosses the headline. The copy and the search bar settle in once on load (0.9s fade-up, search delayed 0.18s).

### Signature: Hero Flight (HeroFlight)
`src/components/ui/HeroFlight.vue`: a decorative SVG (`aria-hidden`, `pointer-events-none`) over a hero photo. A small white plane loops a closed infinity route inside a box on the side away from the text and never leaves it, with no rest between laps (SMIL `animateMotion`, `rotate="auto"`, linear). Behind it, a faint full route (white at 0.16, 1.6px, dotted 1/11) and a dotted gold contrail (#FFC048, 2.8px, 12 round dots over the last 24% of the loop) drawn with a dash pattern and a moving `stroke-dashoffset`: no mask and no drop shadow. Props: `boxClass` (logical placement; default `top-[14%] end-[2%] w-[30%] h-[50%]`; the home hero uses the same end-side box) and `seconds` (default 16; PageHero 18). Mirrored with `scaleX(-1)` in LTR; hidden below `lg` and under reduced motion.

### Signature: Aurora Band
`aurora`: two blurred radial lights, both gold (gold-light #FFD272 at start-top, gold-pale #FFE09B at end-bottom at 0.7x), drifting over 18s and 22s behind a band, opacity set per band with `--aurora-opacity` (default 0.35; 0.28 on navy, 0.35 to 0.45 on gold-mist). Public pages only; one per section, never on Operate surfaces.

### Motion Grammar
Easing `cubic-bezier(0.16, 1, 0.3, 1)` for movement, `ease` for colour, `cubic-bezier(0.45, 0, 0.55, 1)` (sine-like) for the endless loops. Colour 0.15 to 0.3s; button rise 0.25s; card lift 0.35s; photo zoom in cards 0.5 to 0.7s; PageHero text 0.8s fade-up of 14px; `v-reveal` 0.7s fade-up of 18px with an 80ms stagger per index (capped at 6; use `i % 3` in grids). Button gradients drift over 7 to 8s; `ken-burns` zooms in and out endlessly (scale 1 to 1.12 with a slight translate and back, 36s, infinite, origin 55% 50%); the home hero sea loops every 8s; HeroFlight loops every 16 to 18s; dropdown panels open in 0.16s. `v-reveal` only prepares elements below the fold and does nothing without IntersectionObserver or under reduced motion, so content is never hidden. `prefers-reduced-motion: reduce` collapses every animation and transition to 0.01ms site-wide (the button gradients and ken-burns come to rest), the hero video does not autoplay, and HeroFlight is hidden.

**The Compositor Rule.** Motion stays compositor-friendly: animate `transform` and `opacity`, or play a video. Never animate filters, masks or `background-position` on large areas (measured on the home hero: about 28fps with those, about 57fps after moving to transform-only layers and a video).

## Do's and Don'ts

### Do:
- **Do** use `btn-primary` / `btn-secondary` / `btn-light` (+ `btn-sm`), `field` + `field-label`, `surface`, `lift`, `link-arrow` and `PageHero` instead of ad-hoc classes.
- **Do** open every inner public page with `PageHero` and a photograph of its own.
- **Do** wrap every page in `wrap` and keep long reading text at a measure.
- **Do** put text on gold in navy, use `amber-600` / `amber-700` for gold text and icons on white, and keep prices, phones and amounts tabular and `dir="ltr"`.
- **Do** write layout with logical properties and pass `flip` to directional icons.
- **Do** keep Persuade effects (`v-reveal`, `lift`, `ken-burns` on every hero and background photograph, `HeroFlight` in heroes, one `aurora` per section) on public pages, and keep Operate surfaces dense and still with `transition-colors` only.
- **Do** style Operate tables with a `slate-50` header at 13px meta slate and rows divided by `slate-100` with `slate-50` hover.
- **Do** put `v-searchable` on every `<select>` rather than building a separate custom dropdown.
- **Do** give every icon-only button an `aria-label`, link every label to its control, and put `v-dialog` on every full-screen overlay; tests enforce all three.
- **Do** keep every string bilingual through `langStore.t({ ar, en })` or `tr()`.

### Don't:
- **Don't** use gradients, except the navy legibility shades over photos, the gold aurora drift lights, the drifting brand gradients on buttons (gold fill, gold-to-navy border, gold haze, the static legacy gold) and the primary button's hover sheen.
- **Don't** use glass or `backdrop-blur`, coloured glow shadows, gradient text, pulsing or pinging dots, or `animate-bounce`.
- **Don't** use emoji as icons; use `AppIcon`.
- **Don't** put an eyebrow label above a heading.
- **Don't** reintroduce teal or any second accent colour; the brand is navy and the logo gold.
- **Don't** put white text on gold, or bright `#FFC048` text on white.
- **Don't** fill a section with a wall of identical white icon-tile cards; give one item emphasis, or use a list or split layout.
- **Don't** use `aurora`, `ken-burns`, `PageHero`, `HeroFlight` or `v-reveal` in admin, the customer dashboard or the B2B portal.
- **Don't** use the legacy `glass-panel`, `glass-panel-gold`, `gold-gradient-text` or `gold-border-glow` helpers or the `brand` colour scale in new markup.
