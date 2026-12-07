# Design System: Coffee Landing Page

**Source of truth:** Figma `Coffee-pages` › frame **Home (50:369)**, desktop at 1440px. The tokens are implemented in [`css/tokens.css`](css/tokens.css). Every value below comes from the Figma file unless it is marked **Proposed**.

## Colour

| Token | Hex | Role |
|---|---|---|
| `--color-espresso` | `#49291C` | Dark section background; primary text on light |
| `--color-roast` | `#381A0E` | Feature cards on dark; ribbon band |
| `--color-cream` | `#FEE8B4` | Text on dark |
| `--color-gold` | `#F9BD03` | Buttons; quote marks |
| `--color-latte` | `#79584A` | Collapsed FAQ question |
| `--color-foam` | `#F8F5F1` | Card background on light |
| `--color-line` | `#E4DFDD` | Card border; dividers |
| `--color-white` | `#FFFFFF` | Light section background |

- Semantic aliases sit on top of the palette: `--color-text`, `--color-text-inverse`, `--color-surface`, `--color-accent`, `--color-border`, and so on. **Components use the aliases.**
- **Secondary text** uses opacity, not extra colours: `--opacity-90` / `80` / `70` / `60`.

## Typography

| Family token | Font | Use |
|---|---|---|
| `--font-display` | Boldonse 400 | Hero and section titles |
| `--font-heading` | Bayon 400 | UI, nav, buttons, card text |
| `--font-body` | Cabin Condensed 400 | Paragraphs |

| Style | Size / line-height | Family | Used for |
|---|---|---|---|
| `display` | 80 / 120 | Boldonse | Hero title |
| `h2` | 48 / 86 | Boldonse | Section titles, about statement |
| `h3` | 28 / 36 | Bayon | Card titles, prices, FAQ question, quote, footer links |
| `logo` | 28 / 28 | Bayon | Wordmark |
| `name` | 20 / 28 | Bayon | Testimonial author |
| `ui` | 18 / 24 | Bayon | Nav, primary button |
| `body` | 18 / 24 | Cabin Condensed | Paragraphs (80% opacity) |
| `ui-sm` | 16 / 24 | Bayon | Small button, legal links |
| `meta` | 16 / 20 | Bayon | Address, hours, blog meta, roles |

- **Tokens:** each style is a pair, `--text-{style}-size` and `--text-{style}-lh`.
- **Letter-spacing:** 0.
- **Case:** Bayon and Boldonse are caps-only display faces. All their text renders uppercase.
- **Font files:** self-hosted WOFF2, Latin subset, with `font-display: swap`. All three are SIL OFL fonts and total 51 KB.
- **Verified:** I rendered the hero title, section title and card text in headless Chrome. They match the Figma render.

## Spacing

| Scale (`--space-N`) |
|---|
| 4 · 6 · 8 · 12 · 16 · 20 · 24 · 32 · 48 · 80 · 96 · 120 |

| Layout token | Value | Notes |
|---|---|---|
| `--page-width` | 1440 | Figma frame |
| `--container-width` | 1280 | Content width |
| `--gutter` | 80 | Side margin at 1440 |
| `--header-height` | 96 | Padding 24 / 120 |
| `--section-pad-y` | 96 | Section top to title; last content to section bottom |
| `--section-title-gap` | 48 | Two-line title block (172px), then content starting at 316px |
| `--grid-gap` | 24 | Card grids |
| `--stack-gap` | 16 | FAQ list; feature card inner gap |
| `--faq-width` | 820 | |
| `--feature-card-width` | 380 | |

## Shape

| Token | Value | Used on |
|---|---|---|
| `--radius-sm` | 8 | FAQ item |
| `--radius-md` | 16 | Cards, card images, photos |
| `--radius-pill` | 100 | Buttons, inline image pills |
| `--border` | 1px solid `--color-line` | Cards; dividers (CSS border, not an image) |

- **Shadows:** none in the design.

## Components

| Token | Value | Component |
|---|---|---|
| `--btn-pad-y` / `--btn-pad-x` | 12 / 32 | Primary button (Reservation, Explore menu) |
| `--btn-sm-pad-y` / `--btn-sm-pad-x` | 6 / 20 | Small button (Get directions) |
| `--nav-item-pad-y` / `--nav-item-pad-x` | 12 / 24 | Header and footer nav items |
| `--card-pad` | 24 | FAQ item |
| `--card-pad-lg` | 32 | Feature card |
| `--icon-size` | 36 | FAQ arrow |
| `--logo-mark-size` | 48 | Logo mark |

## Composition unit, motion, layers

| Token | Value | Notes |
|---|---|---|
| `--u` | `max(0.5px, min(100cqw, 1920px) / 1440)` | 1u = 1 Figma px at 1440. Hero and footer art use Figma coordinates × `--u`, so the composition scales with the section. Capped at 1920px; floored at 0.5px on phones. |
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Entrances. **Not in Figma**, taken from the approved loader. |
| `--ease-in-out` | `cubic-bezier(0.76, 0, 0.24, 1)` | Loader door sweep |
| `--dur-fast` / `--dur-enter` | 0.3s / 1.1s | Hover / entrance |
| `--z-header` / `--z-menu` / `--z-loader` | 100 / 200 / 1000 | |
| `--gutter` below 768px | 24 | **Proposed**; no mobile design |

**Motion stack:** GSAP 3.15 + ScrollTrigger, plus Lenis 1.3 for smooth scroll. All three are vendored in `js/vendor/` (about 52 KB gzipped), with no npm dependency. JS eases are `expo.out` (≈ `--ease-out`) and `power3.inOut` (≈ `--ease-in-out`). Each art piece has three layers: a wrapper for position and scroll, `__media` for the entrance, and the `img` for static flips. Under `prefers-reduced-motion` nothing animates and native scroll is used.

## Breakpoints: Proposed, pending approval

These are **not in Figma**, which has no mobile or tablet frames. CSS variables can't be used inside `@media`, so the values are written directly in media queries.

| Name | Range |
|---|---|
| desktop | ≥ 1440 (design reference) |
| laptop | 1024–1439 |
| tablet | 768–1023 |
| mobile | < 768 |

- **Not yet defined:** fluid type scaling and motion (duration and easing) tokens. Both depend on the responsive and animation decisions.

## Folder structure

```
index.html                 page: loader, header, hero, footer (other sections added after approval)
DESIGN-SYSTEM.md           this file
css/
  tokens.css               design tokens
  fonts.css                @font-face
  base.css                 reset, defaults, utilities (.container, .visually-hidden, .skip-link)
  lenis.css                Lenis base styles (vendored)
  loader.css               page loader
  components.css           shared: .btn, .logo, .ribbon, .section-title
  sections/                one file per section: header.css, hero.css, footer.css, …
js/
  loader.js                page loader (classic script, runs first)
  main.js                  ES module entry
  motion.js                shared GSAP helpers: eases, media queries, --u in JS, loader stages, path draw, revealLines (section titles)
  modules/                 smooth-scroll.js (Lenis), nav.js (mobile menu), ribbon.js (curved marquee)
  sections/                one motion file per section: hero.js, footer.js, …
  vendor/                  gsap.min.js, ScrollTrigger.min.js, lenis.min.js (+ licence)
assets/
  fonts/                   *.woff2, Latin subset
  icons/                   UI SVGs: logo-mark, arrow (currentColor), quote-mark, quote-mark-sm
  images/<section>/        optimised AVIF + WebP, named <name>-<width>.<ext>
    shared/ intro/ hero/ about/ menu/ moment/ branch/ testimonials/ blog/ footer/
design-source/             not served; originals and tooling
  figma-exports/<section>/ original PNG/SVG exports, untouched
  figma-reference/         Figma renders of every section, for comparison
  optimize-images.mjs      regenerates assets/images (resizes and pre-crops) from figma-exports; pass a dir name (e.g. about) to redo one
docs/implementation-plan.md
```

## Asset rules

- **Originals:** kept untouched in `design-source/figma-exports/`, 60 MB of raster.
- **Optimised copies:** 6.8 MB in total across all variants.
  - Each raster has a 1× and a 2× width, taken from its rendered size in Figma and capped at the source width.
  - AVIF at quality 60, plus WebP at 82 as the fallback. Alpha is preserved.
  - Checked at 100% against the originals: no visible loss.
- **Markup:** `<picture>` with AVIF, then WebP, plus `srcset`/`sizes`, explicit `width`/`height`, and lazy loading below the fold. The hero image is not lazy-loaded.
- **Duplicates:** the cup, splash and small-cup images were identical across sections, so each is stored once in `shared/`.
- **Pre-crops:** where the design only ever shows part of an image, that region is exported on its own: the hero cups, the splash, the footer cup (also used at 66px in Coffee moment, hence a 132w variant), the About pills and CUP render, and the Coffee moment "COFFEE!" wordmark. The splash is used in four sections, and the mirrored copies are flipped with CSS `scaleX(-1)`.
- **Reuse:** the Why cup uses exactly the hero centre cup's crop, so it loads `hero/cup-center-*`. The Why splashes are the shared splash in landscape, turned back with a CSS rotate. Neither needs an extra file.
- **Motion-only assets:** the floating beans in the hero and around the About CUP render (`shared/bean-*`, 64/128/192w) are the whole bean from the About bean-pill export, cropped to its edges. They and the hero glow are added by `js/sections/hero.js` only when motion is allowed, so the reduced-motion page is exactly the Figma frame. The hero's pinned scroll scene (≥1024px) gets its 90vh of scroll room from CSS (`hero.css`), not from ScrollTrigger, so pinning causes no layout shift.
- **Placed images (Menu):** each product image is its own box in Figma, with a slightly different size and offset. The offset is baked into a transparent image of the box's shape (`PLACED` in `optimize-images.mjs`), so the card only needs an `<img>` that fills the box.
- **Ribbons:** rebuilt as live SVG `<textPath>` text from the Figma path data: Bayon 36 on a 68px band in the hero, 48 on 92 in the footer, both `#381A0E`. The outlined Figma exports are kept in `design-source/` only.
- **Regenerating:** `NODE_PATH=<dir with sharp> node design-source/optimize-images.mjs`. `sharp` is a one-off tool, not a project dependency.
