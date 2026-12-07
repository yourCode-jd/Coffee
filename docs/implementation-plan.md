# Coffee Shop Landing Page: Design System & Implementation Plan

Source: Figma `Coffee-pages`, Page 1, frame **Home (50:369)**, 1440 × 11588 desktop.
Supporting concept frames: `Header (Drawer/splash layer)` 50:623, `Header (Animation concept)` 50:658, `Coffee moment (Expand)` 50:693, `Testimonials V2` 50:706.
Out of scope: About, Menu, Branch, Blog, Blog details, Reservation and 404 frames, and the unrelated "Rockjumper" birding slides on the same page.

Status: plan. **Approved tokens live in [`DESIGN-SYSTEM.md`](../DESIGN-SYSTEM.md)**, which takes precedence over §1–4 below.

---

## 1. Typography

All three families are on Google Fonts. We will self-host WOFF2 subsets for performance.

| Token | Family | Size / line-height | Usage |
|---|---|---|---|
| `--fs-display` | Boldonse | 80 / 120 | Hero title |
| `--fs-h2` | Boldonse | 48 / 86 | Section titles (centred, two lines), About statement |
| `--fs-h3` | Bayon | 28 / 36 | Card titles, prices, FAQ questions, testimonial quote, footer links, logo wordmark (28/28) |
| `--fs-name` | Bayon | 20 / 28 | Testimonial author |
| `--fs-ui` | Bayon | 18 / 24 | Nav, primary buttons |
| `--fs-ui-sm` | Bayon | 16 / 24 (20 for meta) | Small button, address and hours, blog meta, legal links |
| `--fs-body` | Cabin Condensed | 18 / 24 | Paragraph copy (80% opacity) |

- All Bayon and Boldonse text is uppercase in the design. Bayon has caps-only Latin glyphs; Figma layer text is mixed-case.
- Letter-spacing is 0 throughout.
- Secondary text uses opacity, not new colours: 80% for body, 70% for meta, 60% for legal.

## 2. Colour

| Token | Hex | Usage |
|---|---|---|
| `--c-espresso` | `#49291C` | Dark section background; primary text on light |
| `--c-roast` | `#381A0E` | Feature cards on dark; ribbon band |
| `--c-cream` | `#FEE8B4` | Text on dark |
| `--c-gold` | `#F9BD03` | Buttons, quote marks |
| `--c-latte` | `#79584A` | Collapsed FAQ question text |
| `--c-foam` | `#F8F5F1` | Card background on light |
| `--c-line` | `#E4DFDD` | Card border (1px) |
| `--c-white` | `#FFFFFF` | Light section background |

Sections alternate: Header (dark) → About, Menu (light) → Why (dark) → Moment, Branch, Testimonials, FAQ, Blog (light) → Footer (dark).

## 3. Spacing & layout

- **Spacing scale (px):** 4 · 8 · 12 · 16 · 24 · 32 · 48 · 96 · 120
- **Container:** 1280px content width with 80px gutters at 1440. The header uses 120px side padding.
- **Section rhythm:** 96px top padding to the title; title block is 172px tall (2 × 86); content starts at 316px from the section top on every light section. Bottom padding is about 96px.
- **Grids:**
  - Menu: 3 columns, 24px gap, cards about 411 × 490
  - Blog: 3 columns, 24px gap, cards 411 × 488
  - Branch: 2 columns, 24px gap, cards 628 × 588
  - FAQ: one column, 820px wide, 16px gap
- **Radii:** 8 (FAQ items) · 16 (cards, card images) · 100 (pill buttons) · full (inline image pills in About).

## 4. Components

| Component | Spec |
|---|---|
| **Header bar** | Height 96, padding 24/120. Logo (48px bean mark + "COFFEE" wordmark, 8px gap). Nav: 4 items, padding 12/24, 80% opacity. Reservation button. |
| **Button / primary** | Gold background, espresso text, Bayon 18/24, padding 12/32, pill. Used for Reservation and Explore menu. |
| **Button / small** | Same style at 16/24 with padding 6/20. Used for Get directions. |
| **Card (base)** | Foam background, 1px line border, radius 16, overflow clip. |
| **Menu card** | Product image (transparent PNG, centred, top-aligned). Title and price row at y=421, Bayon 28, space-between. |
| **Branch card** | Inset image 596 × 392 (r16, 15px inset). Title and small button row. Address, a 48px vertical divider, then hours. |
| **Blog card** | Inset image 395 × 320 (r16, 7px inset). Meta row: category, 20px divider, date. Title in Bayon 28 / 36. |
| **Feature card (dark)** | Roast background, r16, padding 32, width 380, gap 16. Bayon 28 title plus Cabin body. |
| **FAQ item** | 24px padding, r8. Collapsed: latte text with ↓ icon (36px). Open: espresso text with ↑ icon, answer below at 24px gap. |
| **Ribbon** | Curved band (SVG path) with drink names set on a `<textPath>`. Appears in the Hero (over the cups) and the Footer (top). |
| **Section title** | Boldonse 48/86, centred, two forced lines. |

## 5. Imagery

All imagery is supplied in Figma. Assets will be exported from Figma, never substituted.

- **Hero:** three cup PNGs (shared source image, cropped differently) and two coffee-splash PNGs at the left and right edges, rotated or mirrored.
- **About:** two inline pill images (a bean, and two cups) set inside the statement, plus the "CUP" product render (670 × 580).
- **Menu:** six transparent product PNGs. Each has slightly different dimensions and must keep its exact Figma crop.
- **Why:** tilted cup (432 × 600) centred, with splash PNGs at top-right and bottom-left.
- **Moment:** six interior photos (about 300 × 360, r16) around a central "COFFEE!" bean composition.
- **Branch:** two interior photos, `object-fit: cover`.
- **Testimonials:** wooden-tray PNG (910 × 498) as the card, with splash PNGs either side.
- **Blog:** three photos, `object-fit: cover`.
- **Footer:** cup and splashes centred; giant "COFFEE" SVG wordmark (1280 × 365) cropped by the bottom edge.
- **SVGs:** logo, both ribbons, quote mark, FAQ arrows, dividers.

**Delivery:**
- Export at 2× from Figma, then compress with `sharp`, run as a one-off tool and not a project dependency.
- Serve AVIF with a WebP fallback via `<picture>`, keeping alpha for transparent renders.
- Responsive `srcset`/`sizes` at 1×, 2× and a mobile width.
- Explicit `width`/`height` or `aspect-ratio` on every image to prevent layout shift.
- `loading="lazy"` and `decoding="async"` below the fold.
- Hero cups are the LCP candidate: no lazy-loading, `fetchpriority="high"` and a `<link rel="preload">` for the centre cup.
- Only assets used on this page are exported.

## 6. Sections & animation intent

| # | Section | Interactions & motion (proposed) |
|---|---|---|
| 0 | **Intro splash** (concept frames) | Full-screen coffee bean over the hero. On load it cracks and its two halves slide apart to reveal the hero (`Drawer/splash layer` → `Animation concept`). |
| 1 | **Hero** | Title reveals line by line; cups rise in with stagger; splashes drift with slight parallax; ribbon text scrolls continuously along its path. |
| 2 | **About statement** | Text reveals word by word on scroll, inline pills scale in, CUP render rises with parallax. |
| 3 | **Menu** | Cards stagger-reveal; hover lifts the product image. |
| 4 | **Why choose us** | Cup slowly rotates or floats on scroll; feature cards slide in from their sides. |
| 5 | **Coffee moment** | Scroll-pinned: photos start stacked as a collage (`Expand` frame), then fan out to the Home layout while "COFFEE!" scales in. |
| 6 | **Branch** | Image reveal (clip-path), hover zoom on images. |
| 7 | **Testimonials** | Tray rises in; splashes parallax; quotes cycle (see open question 2). |
| 8 | **FAQ** | Accessible accordion (one open at a time), height animated. |
| 9 | **Blog** | Stagger reveal, image hover zoom. |
| 10 | **Footer** | Ribbon marquee; giant COFFEE letters rise up as the footer enters. |

- **Stack:** GSAP + ScrollTrigger, plus Lenis smooth scroll (justified by the pinned Moment sequence and parallax). Everything else uses CSS transitions.
- **Reduced motion:** `prefers-reduced-motion` turns off the splash intro, pinning, parallax and the marquee, and shows the final state.

## 7. Responsive plan

The file contains **desktop only (1440)**. There are no tablet or mobile frames.

Proposed breakpoints: ≥1440 (design), 1024–1439 (fluid scale), 768–1023 (tablet), <768 (mobile).

- **Fluid type** with `clamp()` anchored to the 1440 values.
- **Grids:** Menu and Blog go 3 → 2 → 1 columns. Branch goes 2 → 1.
- **Why:** the scattered feature cards become a 2×2 grid around the cup on tablet, then a stacked list under the cup on mobile.
- **Moment:** the radial layout becomes a 2-column masonry on mobile, with the fan-out animation simplified.
- **Header:** the nav collapses to a menu button and drawer below 1024. No design exists for this, so it needs your input.
- **Footer:** the link columns stack, and the COFFEE wordmark scales to the viewport width.

## 8. Project structure (proposed)

```
index.html
assets/
  fonts/      self-hosted woff2
  images/     exported from Figma
  svg/
css/
  tokens.css     variables
  base.css       reset, typography, utilities
  components.css buttons, cards, accordion, ribbon
  sections.css   per-section layout
js/
  main.js        Lenis + GSAP init, reduced-motion gate
  animations.js  per-section timelines
  accordion.js
```

No build step. GSAP and Lenis are vendored locally, not loaded from a CDN, unless you prefer a CDN.

## 9. Performance, SEO & accessibility (applied in every section, not at the end)

**Performance**
- Fonts: WOFF2 Latin subsets, `font-display: swap`, preload the hero fonts only.
- GSAP: one Lenis/ScrollTrigger tick loop, no raw scroll listeners. Animate `transform` and `opacity` only, and use `will-change` sparingly.
- Off-screen timelines are created lazily per section.
- JS loads with `defer`. Third-party code is limited to GSAP, ScrollTrigger and Lenis.

**SEO**
- One `<h1>` (hero), then an `<h2>` per section and `<h3>` for cards.
- `<title>`, meta description, canonical, Open Graph and Twitter card tags, and an OG image taken from the hero.

**Accessibility**
- Semantic landmarks (`header`, `nav`, `main`, `section[aria-labelledby]`, `footer`) and a skip link.
- Visible focus styles. The FAQ uses `button[aria-expanded]` with `aria-controls`.
- Descriptive `alt` text; decorative splashes get `alt=""`.
- Contrast is checked on every text and background pair.
- Under reduced motion, everything shows in its final state.

**Verification per section**
- Headless Chrome screenshots at 1440 compared against the Figma render.
- Lighthouse checks for LCP, CLS and INP at milestones.

## 10. Scope

- Landing page only. The nav links scroll to sections on this page: About → About statement, Menu → Menu, Branch → Branch, Blog → Blog.
- Reservation has no section on this page, so its target is still open.
- No other pages or features.

## 11. Delivery: one section at a time

Process for each section: implement → browser preview (served locally, with screenshots) → comparison with Figma → report of changed files → **wait for your explicit approval** → next section. Approved sections are not touched unless you ask.

0. Foundation: tokens, fonts, base styles, `<head>` SEO/meta, Lenis and GSAP setup.
1. Header and hero, including the intro splash.
2. About statement.
3. Menu.
4. Why choose us.
5. Coffee moment.
6. Branch.
7. Testimonials.
8. FAQ.
9. Blog.
10. Footer.

Responsive behaviour is built into each section as it goes. A final cross-section QA pass is the last step.
