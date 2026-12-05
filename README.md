<!--
File: README.md - project overview, setup, API notes, roles, AI disclosure and known limitations
Authors: Azizbek, Birzhan, Adil
Course: PED 379
Midterm 2 Project
-->

# Earth Pulse

PED 379, Midterm 2 Project, SDU. Section: [fill in].

## Concept

Earth Pulse is an educational web app. The user picks a city, a radius, a minimum
magnitude and a date range. The app asks the USGS Earthquake Catalog for the matching
earthquakes and shows them on a world map, in a list and in simple statistics (count,
strongest, closest, average depth).

**Educational tool, not an alert system.** The page says this in the interface too.

Target users: students and curious people who want to see how often and where earthquakes
happen around a place they know, and to practice reading magnitude, depth and distance.
It is not meant for emergency use or for any safety decision.

## Setup

You need Node.js 20.19+ or 22.12+ (Vite 8 requirement). The steps below were checked on a clean
clone in a temporary folder outside this repository, on Node.js v22.22.2 and npm 10.9.7: `npm ci`
(0 vulnerabilities), `npm test` (65 tests pass), `npm run build` (ok) and `npm run dev`
(the server answers HTTP 200).

```bash
git clone https://github.com/Azizbek170/earth-pulse.git
cd earth-pulse
npm ci
npm run dev
```

Other commands: `npm test` runs the unit tests (`node --test`, no extra dependency),
`npm run build` makes the production build in `dist/`, and `npm run preview` serves that build.
No API key and no `.env` file are needed.

> **Approval status:** the use of React and the Vite project structure is
> **pending instructor approval**.

### Why the structure differs from the recommended one

The recommended structure is `index.html`, `styles.css` and `app.js`. This project uses React with
Vite, so the entry script is `src/main.jsx` (with `src/App.jsx` and the components, hooks and plain
JavaScript helpers in `src/`) instead of one `app.js`. `index.html` and the single `styles.css`
stay in the repository root. There is no CSS framework, UI kit, map library or chart library, and
the only runtime dependencies are `react` and `react-dom`. This choice needs the instructor's
approval (see above).

## API

Data comes from the
[USGS Earthquake Catalog API](https://earthquake.usgs.gov/fdsnws/event/1/) (`/fdsnws/event/1/query`,
`format=geojson`). It does not need an API key. The app allows 100, 250 or 500 events per request
(the API limit is 1 to 20000).

What was checked with `curl` on 2026-12-03:

| Request | Result |
|---|---|
| `format=geojson&limit=1&minmagnitude=5` | HTTP 200 with one feature |
| `format=geojson`, 50 km around Almaty, magnitude 9, last 30 days | HTTP **200** with `"features": []` (not 204) |
| Same request **without** `format` | HTTP 204 with an empty body |
| `format=geojson&limit=20001` | HTTP 400 with a plain-text message: `Bad limit value "20001"` |

How the code handles this (`src/lib/usgs.js`, `src/hooks/useEarthquakes.js`):

- `fetch` does not reject on HTTP errors, so the code checks `response.ok`. A 400 or 500 becomes an
  error with kind `http` and the screen shows the error state.
- HTTP 204 has no body, so the code checks `response.status === 204` before `response.json()` and
  returns an empty list.
- An empty list (from a 200 with `"features": []` or from a 204) shows the "empty" state, which is
  different from the error state.
- A network failure gives kind `network`, a bad JSON body gives kind `parse`, and a cancelled
  request (`AbortController`, when a new search starts) is ignored.

Other facts the code relies on: `time` is in milliseconds, coordinates are
`[longitude, latitude, depth]`, and a date-only `endtime` means the start of that day, so the app
sends the end date plus one day.

## Features

- Search by city, radius (50 to 5000 km), minimum magnitude (0 to 10) and date range (up to 365
  days). Every error is shown next to its field, and no request is sent while the form is invalid.
- World map (SVG markers on a Natural Earth picture). Marker size shows magnitude, color and
  outline show depth. Markers are always at their real position.
- Map zoom (buttons, `+` and `-` keys, 100% to 800%) and pan (drag or arrow keys). Markers keep the
  same size on the screen at every zoom. After a search the map moves to the search area, and
  **Reset view** returns to it (before the first search it shows the whole world). A vertical swipe
  on a phone scrolls the page, a horizontal swipe moves the map.
- List of earthquakes, and simple statistics: count, strongest, closest, average depth.
- Four screen states: loading, success, empty and error, shown on the page (never with `alert()`).
- Responsive layout (designed for 390 px and 1440 px) with keyboard use, visible focus, labelled
  controls and support for reduced motion.

## Group members and individual roles

| Member | GitHub | Student ID | Section | Role |
|---|---|---|---|---|
| A: Azizbek | [Azizbek170](https://github.com/Azizbek170) | [fill in] | [fill in] | Design in Figma, HTML markup, CSS, accessibility, map zoom and pan |
| B: Birzhan | [kurokotetsuya3939-ui](https://github.com/kurokotetsuya3939-ui) | [fill in] | [fill in] | Form and validation |
| C: Adil | [240116021-cmd](https://github.com/240116021-cmd) | [fill in] | [fill in] | USGS data, geo math, the data hook and the map |

- **Azizbek (A):** Figma design and tokens (`docs/design/`), `index.html`, `styles.css`, the
  components `StatusView`, `Stats`, `SearchForm` and `EventList` markup, accessibility fixes, the
  visual audit (`docs/visual-audit.md`), and map zoom, pan and automatic fit.
- **Birzhan (B):** city list (`src/lib/cities.js`), form checks (`src/lib/validators.js` and its
  tests), form logic (`src/hooks/useSearchForm.js`), accessible error messages and the manual test
  checklist (`docs/test-checklist.md`).
- **Adil (C):** USGS client (`src/lib/usgs.js`), geo math (`src/lib/geo.js`), the request hook
  (`src/hooks/useEarthquakes.js`) with request cancellation, and the SVG map
  (`src/components/MapView.jsx`).

Members B and C worked on a shared computer. What each author committed, taken from Git, is in
[docs/contributions.md](docs/contributions.md).

## Design

[Earth Pulse in Figma](https://www.figma.com/design/doVXWP7Fp5gYIZd0TKlfd0)

The design was made in Figma (through Claude Code with the Figma MCP). It is used **instead of a
Canva mockup**: the Figma file holds the tokens (colors, type, spacing), the components and the
desktop (1440 px) and mobile (390 px) frames for the initial, validation error, loading, success,
empty and error screens. Exported frames and notes: [tokens](docs/design/tokens.md),
[decisions and exported frames](docs/design/design-decisions.md).

## AI disclosure

Claude was used in two places. Everything below describes what was done with it. Nothing here
claims that a member wrote a file by hand, unless the member says so in a place marked [fill in].

- **Planning (Claude in the chat, before any code):** the idea, the choice of the USGS API and the
  project plan were made with Claude in the chat. The members chose from the proposals.
- **Everything else (Claude Code):** the Figma design, the code, the tests and the documents were
  made with Claude Code, each member working on their own part. The rules for Claude Code are in
  [AGENTS.md](AGENTS.md). Claude is named as co-author in every commit (`Co-Authored-By` trailer).
  Members B and C worked on a shared computer.

### Member A: Azizbek (design, markup, CSS, accessibility, map zoom and pan)

- **Done by Claude Code:** `.gitignore`, the first README, the Vite and React setup, the component
  and hook stubs, the Figma variables, components and screens (with the Figma MCP), the files in
  `docs/design/`, the markup in `App.jsx` and the components, `styles.css`, the accessibility fixes,
  the automated checks, `docs/verification-A.md`, the visual audit and its CSS fixes
  (`docs/visual-audit.md`), the map zoom, pan, automatic fit and touch behavior, the map tests in
  `src/lib/geo.test.js`, and the final documents. Claude Code downloaded the Inter font from its
  official release. It made the commits and pull requests under Azizbek's Git account.
- **Decided by Azizbek:** the tasks and their order, a local Inter font, legend sizes that match the
  map markers, the rules for the map (constant marker size, automatic fit with about 15% room,
  markers never moved from their real position, touch behavior), the acceptance of the design and
  the acceptance of each merge.
- **Where Git does not say who wrote it:** the first version of the zoom, pan, search radius and a
  marker spreading function was in the working folder as uncommitted edits before the last
  sessions, and Claude Code committed it without changes (commits `bb5ed72`, `33b9bbe`, `ee98aac`,
  `c67773c`). [fill in: how this code was first written (by hand, or with which tool)]. The spreading
  function was later removed.
- **Still to do by hand:** review the design and the code, be able to explain every part, test with
  a screen reader, a real phone and another browser.

### Member B: Birzhan (form and validation)

- **Done by Claude Code:** the first version of the city list, `validators.js`,
  `validators.test.js`, the `useSearchForm.js` hook, the small changes in `SearchForm.jsx` and
  `App.jsx`, `docs/test-checklist.md` and `docs/verification-B.md`. It checked the code with
  automatic tests and a headless browser.
- **Done by Birzhan:** gave the task and the rules, ran the work on the shared computer and made
  the commits under his own Git identity.
- **Still to do by hand:** repeat the checklist by hand, check the city coordinates, and be able to
  explain every function (validation, controlled inputs, `preventDefault`, ARIA attributes, dates).

### Member C: Adil (data, geo math, hook and map)

- **Done by Claude Code:** the first version of `usgs.js`, `geo.js`, their tests,
  `useEarthquakes.js`, `MapView.jsx`, the small changes in `EventList.jsx`, `App.jsx` and
  `styles.css`, the map image conversion and `docs/verification-C.md`. It ran the tests and a
  headless browser check, and pushed the branch under Adil's Git account.
- **Done by Adil:** gave the task and the rules, ran the work on the shared computer and made the
  commits under his own Git identity.
- **Still to do by hand:** a real search in his own browser, keyboard use of the markers, the
  loading, empty and error states with the network off, the map position of two or three cities,
  and be able to explain `fetch` with 204 and `response.ok`, `AbortController`, the projection
  formula, the haversine formula, the GeoJSON coordinate order and the React effect cleanup.

### Documents and final checks

The final audit, `docs/verification-final.md`, `docs/contributions.md` and this README were written
by Claude Code from the repository, the Git history and test runs, and are to be reviewed by the
members. Facts that only the members know (student ID, section, first author of the early map code)
are left as [fill in].

## Credits

- **Earthquake data:** [USGS Earthquake Catalog](https://earthquake.usgs.gov/fdsnws/event/1/), U.S.
  Geological Survey (public domain).
- **Map picture:** [Natural Earth](https://www.naturalearthdata.com/), Natural Earth I with Shaded
  Relief and Water, 1:50m, public domain. The original is a 10800 x 5400 equirectangular image
  (longitude -180 to 180, latitude 90 to -90). It was reduced to 2048 x 1024 and saved as
  `assets/images/world-map.jpg` (about 180 KB).
- **Font:** [Inter](https://github.com/rsms/inter) 4.1 (Regular 400 and SemiBold 600), copyright The
  Inter Project Authors, under the [SIL Open Font License 1.1](assets/fonts/LICENSE.txt). The files
  come from the official release.
- **Libraries:** React and Vite (MIT licenses). Nothing else is used at runtime.

## Known limitations

From [docs/visual-audit.md](docs/visual-audit.md) and the final verification:

- At zoom 800% the map picture (2048 px wide) is blurry. The limit of 8x was chosen for this reason.
- On 360 px and 390 px screens many markers are small (the smallest are about 5.5 px wide). The
  size formula is not changed, and the list shows every event.
- Many events in one place (for example about 290 near the date line in Tokyo's search) form a
  dark disc, because markers are not moved from their real position on purpose.
- The selection ring of a marker exactly on the date line can touch the screen edge at 768 px.
- At 768 px the form fields in one column are about 700 px wide. The design has frames only for
  390 px and 1440 px.
- On a phone a vertical finger move on the map scrolls the page, so the map moves up and down only
  with the arrow keys and the buttons.
- The map does not wrap around the date line. A search area that crosses it is cut there.
- Not tested: a real phone and touch screen (only emulated touch events), Firefox and Safari, a real
  screen reader, pinch zoom of the map, page zoom of 200%, real network slowness.
- React and Vite are still **pending instructor approval**.
