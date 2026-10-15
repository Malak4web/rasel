# Raseel restyle brief (for every page)

Approved direction: **the Gulf travel-site standard, executed with care** (craft bar: Almosafer). Clean, white, full-width, calm, one accent. The owner approved the home page — it is the reference:
- `src/views/HomeView.vue`, `src/components/Navbar.vue`, `src/components/Footer.vue`, `src/App.vue` (toasts)
- Design tokens: `tailwind.config.js`; shared classes: `src/style.css`. Read both before editing.

## Tokens (already configured)
- Ink/neutral: Tailwind `slate` (navy-gray). Body text `text-slate-600`, headings `text-slate-900`, meta `text-[13px] text-slate-500`, borders `border-slate-200`, soft surfaces `bg-slate-50`.
- **Accent = Tailwind `amber`** (remapped to teal: `amber-400` #0E7C86 is the action colour, `amber-50` light tint, `amber-600/700` accent text). Text on `bg-amber-400/500/600` must be `text-white`.
- `gold` (#FFC048, `gold-soft`, `gold-dark`): logo gold — only stars/ratings and very small highlights. Never as button colour, never as gradients.
- Errors `red-*`, success `emerald-*`.
- Font: Tajawal (already global). Weights: headings `font-extrabold`, labels `font-bold`.
- Shadows: `shadow-card` (resting), `shadow-lift` (raised). Corners: buttons/fields `rounded-xl`, cards `rounded-2xl`, large bands/photos `rounded-3xl`.

## Shared classes (use these instead of ad-hoc button/field classes)
- `wrap` — full-width page container (edge to edge with responsive gutters). **Replace every `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` (or similar boxed container) with `wrap`.** Long reading text still keeps a measure (`max-w-3xl` etc.).
- `btn-primary`, `btn-secondary`, `btn-light` (on photos/dark bands), add `btn-sm` for small. They already animate (sheen / tint fill / lift).
- `field` + `field-label` for inputs/selects/textareas.
- `surface` (white, border, rounded-2xl) for grouped content.
- `lift` — card hover rise. `link-arrow` — text link with arrow.
- `aurora` (+ optional `style="--aurora-opacity: 0.3"`) — slow drifting teal/gold light behind ONE feature band per page (public pages only).
- `ken-burns` — very slow zoom, only on a page's hero photograph.
- `v-reveal` (global directive) — fade-up on scroll; `v-reveal="i"` staggers list items (use `i % 3` in grids). Use on section headers and card lists of public pages.
- `<AppIcon name="..." :size="18" />` (global component, `flip` mirrors arrows in RTL). Names: arrow chevron chevron-down pin clock search phone whatsapp briefcase check check-circle star close menu plus edit trash user users logout globe calendar wallet ticket plane shield heart bolt gem eye mail instagram chart box tag pen question lock external print copy download filter info alert camera refresh moon sparkle. For a filled star add `class="fill-current text-gold"`.

## Rules
1. **Keep every text exactly** (Arabic and English sides of `langStore.t({ ar, en })` / `tr()`), every `data-testid`, every `id`/`for` pair, `v-dialog`, aria attributes, props, emits, logic and API calls. This is a visual restyle only.
2. Replace emoji used as icons (📍 ⏳ 💼 🔍 ✨ 🗑️ ✏️ ✕ etc. in their own span or as a label prefix) with `AppIcon`. If an emoji is inside the translated string itself, remove only the emoji character(s) and the space next to them from BOTH ar and en — never change words.
3. No gradients except dark legibility shades over photos; no `backdrop-blur`/glass; no coloured glow shadows; no gradient text; no pulsing/pinging dots; no `animate-bounce`.
4. No "eyebrow" label above a heading: move that text to a subtitle line under the heading (`mt-1.5 text-slate-500`).
5. Avoid walls of identical white cards with icon tiles: give hierarchy (lists, split layouts, one emphasised item), use `surface` sparingly, borders over heavy shadows.
6. Page headers: a clean title band (h1 `text-3xl sm:text-4xl font-extrabold text-slate-900`, subtitle `text-slate-600`), optionally a hero photo strip with `ken-burns` on public pages.
7. Public pages (Persuade): `wrap`, `v-reveal`, `lift`, at most one `aurora` band. **Back-office pages (admin, customer dashboard, B2B portal) are Operate mode**: full width, dense and calm, no `aurora`/`ken-burns`/`v-reveal`; just the shared buttons/fields, `transition-colors`, clean tables (header `bg-slate-50 text-[13px] text-slate-500`, rows `border-b border-slate-100 hover:bg-slate-50`), status chips `rounded-full px-2.5 py-0.5 text-xs font-bold` (emerald/amber(teal)/red/slate tints). The admin sidebar stays dark navy (`bg-slate-900`) with the teal active item.
8. Responsive: works at 390px and at 1600px+ (grids gain columns on wide screens instead of stretching cards: e.g. `md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4` where it makes sense).
9. Do not edit files outside your list. Do not commit. Do not start dev servers.

## Check before you finish
- `npx vitest run tests/frontend` → all pass (tests run in Arabic; they assert some exact texts, ids and testids).
- `node scripts/find-unknown-tailwind-classes.mjs` → no new unknown classes from your files.
- `node scripts/link-form-labels.mjs` → "would link 0 labels".
- Report: files changed, what you restructured, anything you could not do.
