# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary (public site):** Kuwaiti and Gulf families planning a holiday abroad, often with children. They want the trip fully arranged and safe, and they decide together, usually on a phone, frequently in Arabic.
- **B2B agents:** partner travel agencies in Kuwait who book packages at agency rates through the B2B portal and pay from a prepaid wallet.
- **Staff:** Raseel employees with roles (super admin, operations, sales, content, SEO…) who manage bookings, agents, wallets, catalog content and SEO in the admin dashboard.

## Product Purpose

Raseel Travels & Tourism (شركة رسيل للسياحة والسفر), Kuwait — "بوابتك من الكويت إلى العالم / From Kuwait to the World". The site sells complete tour packages (stay, transfers, guided activities) and takes booking inquiries; agencies book at net prices; staff run the whole operation from one dashboard. Success: a family leaves the site confident enough to send a booking request or message on WhatsApp; an agency books in minutes and trusts the charged amount.

## Positioning

Confirmed by the owner as real differentiators:

- Long experience (25+ years in the market).
- Personal follow-up by a real person on WhatsApp from first message to return.
- Specialisation in a few destinations known in depth: Egypt (Sharm El Sheikh, Hurghada, Nile cruise), Turkey (Istanbul, Bursa), Georgia, UAE.
- Strong agency rates (direct contracts), which is also what makes the B2B portal viable.

## Operating Context

- Families browse on mobile, compare packages, then message on WhatsApp (+965 22284645) or send the quick booking form; staff reply and confirm.
- Prices are in KWD (3 decimals) with EGP/USD shown for reference; B2B net price = public price minus the agency commission.
- Agencies top up their wallet by bank transfer; staff approve top-ups; bookings paid from the wallet are confirmed immediately.
- Arabic is the default language (RTL); English is fully supported (LTR) through a toggle.

## Capabilities and Constraints

- Vue 3 + Pinia + vue-router, Tailwind CSS 3.4, Vite; Laravel 12 API. Existing accessibility work (linked labels, named icon buttons, `v-dialog` modals with focus trap) and the bilingual `langStore.t({ ar, en })` / `tr()` convention must be kept.
- Surfaces: public site (home, packages + detail, destinations, offers, blog, reviews, FAQ, contact, policies, booking inquiry, B2B registration), login, customer/agent dashboard, B2B portal, admin dashboard (11 tabs).
- Catalog content (packages, destinations, offers, blog, reviews, FAQ) comes from the API and is edited by staff.

## Brand Commitments

- Name: شركة رسيل للسياحة والسفر / Raseel Travels & Tourism. Slogan: بوابتك من الكويت إلى العالم / From Kuwait to the World.
- Logo: `public/logo.png` — gold (#FFC048-ish) geometric mark, Latin "R" glyph plus an Arabic-inspired upward arrow/tower form; it is drawn for dark backgrounds.
- Contact: +965 22284645 (WhatsApp), info@raseeltravels.com.kw, Instagram @raseel_travel.
- Owner's direction (2026-10-15): the current UI reads as generic "AI-made"; it must feel human, crafted, elegant and distinctive.
- Visual direction chosen by the owner (2026-10-15): the Gulf travel-site standard executed at full craft (large real photography, a strong search, clean white surfaces, one calm accent), at the craft level of Almosafer. Convention is the commitment; distinction comes from execution quality, not novelty. A retro paper/scrapbook world was tried and rejected.

## Evidence on Hand

- All imagery is temporary Unsplash placeholders; there are no real trip or customer photos yet. Do not present them as Raseel's own trips.
- The figures in `src/data/travelData.js` (25+ years, 200,000+ clients, 99% satisfaction) are NOT confirmed — only "25+ years of experience" is confirmed as a real differentiator. Do not add new statistics, testimonials, awards or press.
- Reviews shown on the site come from the reviews API (staff-moderated).

## Product Principles

1. Trust before sale: a family must feel a real, experienced company with real people behind it.
2. Arabic first, never translated-looking: RTL layouts and Arabic typography are the primary design, English adapts.
3. One tap to a human: WhatsApp and the booking request are always close.
4. Honest numbers: prices, net amounts and wallet charges shown are exactly what the server charges.
5. Staff and agents work fast: back-office screens favour scanability over decoration.

## Accessibility & Inclusion

Keep WCAG 2.1 AA as the floor (the project already enforces label linking, named buttons and accessible modals by tests); respect reduced motion; RTL and LTR must both be first-class.
