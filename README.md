# NeutronAI

A static research-lab website built with React and Vite. All pages, fonts, diagrams, and documentation are served locally. There is no backend, tracking, or API configuration.

## Run

Use Node.js 22.13 or later.

```sh
npm ci
npm run dev
```

## Build and verify

```sh
npm run build
npm test
npm run preview
```

Deploy the contents of `dist/` at the root of a static host. The build pre-renders each route to its own `index.html`; use ordinary directory indexes rather than an SPA catch-all. Configure the host to serve `404.html` for missing pages. The site content is present before React hydrates the interactive controls.

## Routes

- `/` — procedural particle study and filterable project index
- `/models` — language model directory
- `/models/hadron` and `/models/quark` — model overviews
- `/research` — research and training systems
- `/ide` — Neutron Foundry desktop IDE, screenshot showcase and capability status
- `/docs` — project references with stable section links
- `/about` — lab profile

## Content and design

**Project records:** `src/content.js` contains stable project IDs, public paths, descriptions, model repository IDs and page metadata. These drive the index, model directory and pre-rendered routes. Dedicated pages in `src/components/` compose reusable editorial sections, model evaluations and Foundry screenshots. The existing design tokens remain in `src/style.css`; extensions live in `src/editorial.css`.

**Documentation:** edit `src/docs/<project-id>.md`. Trusted repository Markdown is compiled to HTML at build time; headings, lists, links, tables, and code blocks do not require component changes. Use `###` for subsections beneath each project heading. Stable links such as `/docs#hadron` point directly to the appropriate reference. References are curated public copy, not imports of the offline context documents.

**Interface:** `src/components/` contains the shared site shell, figure frame, and interactive field. `src/App.jsx` composes the pages. Color, typography, layout, responsive breakpoints, and reduced-motion rules live in `src/style.css`.

**Artwork:** the hero is a seeded toroidal point field, drawn to a single RGBA buffer per frame. Motion responds to pointer position, respects reduced-motion preferences, and stops when paused, offscreen, or in a hidden tab. Its static poster and the four project studies are checked in as WebP images. Edit `src/art/field.js` or `scripts/FigureSource.jsx`, then run `npm run figures` to regenerate them.

**Benchmarks:** `src/benchmarks.js` records the reported values and sample sizes. `Benchmark.jsx` renders semantic tables with a visual bar layer, selectable measures and an expandable complete table. Hadron also switches between held-out and integration suites. Keep protocols, base-model comparisons, regressions and statistical caveats adjacent to the data; do not turn active-parameter ratios into measured speed claims.

**Foundry screenshots:** `public/foundry/` contains only the ten selected product screenshots and three used official marks. Responsive PNG previews are resized to 960px; the `-1800` files retain native resolution (up to 1800px) for closer inspection. PNG keeps small UI text crisp, strips unnecessary metadata and uses maximum lossless compression. Regenerate with `npm run screenshots` (requires the offline source assets in `context/assets/`). Images are lazy-loaded below the showcase, sized to prevent layout shifts, and have full-resolution links. No raw context Markdown is imported or copied to production. Foundry binary links are intentionally omitted until a verified distribution channel is available.

**Checks:** after `npm run build`, `npm test` runs native Node content/data/asset tests and checks generated HTML titles, metadata, main headings, unique IDs, image alternatives, responsive image files, internal navigation and fragments. It also guards benchmark caveats, capability status and exclusion of raw context from `dist/`. Run `npm run test:unit` independently of the build. Interactive controls start with deterministic SSR defaults so the content remains useful before hydration.
