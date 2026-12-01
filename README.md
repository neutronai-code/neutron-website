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
- `/ide` — NeutronAI IDE
- `/docs` — project references with stable section links
- `/about` — lab profile

## Content and design

**Project records:** `src/content.js` contains the project IDs, public paths, categories, descriptions, and overview sections. These records drive the index, model directory, detail layouts, and pre-rendered routes.

**Documentation:** edit `src/docs/<project-id>.md`. Trusted repository Markdown is compiled to HTML at build time; headings, lists, links, tables, and code blocks do not require component changes. Use `###` for subsections beneath each project heading. Stable links such as `/docs#hadron` point directly to the appropriate reference. The initial copy intentionally avoids unpublished specifications or results.

**Interface:** `src/components/` contains the shared site shell, figure frame, and interactive field. `src/App.jsx` composes the pages. Color, typography, layout, responsive breakpoints, and reduced-motion rules live in `src/style.css`.

**Artwork:** the hero is a seeded toroidal point field, drawn to a single RGBA buffer per frame. Motion responds to pointer position, respects reduced-motion preferences, and stops when paused, offscreen, or in a hidden tab. Its static poster and the four project studies are checked in as WebP images. Edit `src/art/field.js` or `scripts/FigureSource.jsx`, then run `npm run figures` to regenerate them.

**Checks:** `npm test` checks page titles, main headings, local files, internal navigation, and fragment links in the built HTML.
