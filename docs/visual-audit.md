<!--
File: docs/visual-audit.md - visual audit of the app and the CSS fixes that came from it
Authors: [fill in names]
Course: PED 379
Midterm 2 Project
-->

# Visual audit

Branch: `feature/visual-polish`. Only `styles.css` was changed. No JSX, hook, lib or test file was touched.
Screenshots are kept outside the repository.

## How the audit was done

- Headless Chromium 159 (Playwright, installed outside the project) against the Vite dev server.
- Sizes: 360x740, 390x844, 768x1024, 1024x768, 1440x900. Every screenshot is a full page (capped at 9000 px for the 500-event list).
- States: (a) start, (b) form errors (radius 49, empty start date, end date in the future), (c) loading (response delayed 8 s), (d) success (Almaty, 1000 km, M3, 30 days), (e) many events (Tokyo, 5000 km, M2.5, 365 days, limit 500), (f) empty (radius 50, M9), (g) error (earthquake.usgs.gov blocked), (h) selected event, (i) keyboard focus on the form, on a date field and on a marker, (j) the marker nearest to the right map edge, selected with the keyboard.
- The USGS answers were saved once and replayed for the "after" run, so "before" and "after" use the same events.
- Automatic checks on every size and state: horizontal scroll, elements outside the screen or their parent, overlap of the page blocks, clipped or truncated text, interactive elements under 44x44 px (map markers counted separately), focus ring cut by an ancestor with `overflow`, fixed and sticky elements, text contrast from computed styles (4.5:1), image alt, label `for`/`id`, marker size and overlap. The checks were tried on a deliberately broken page (30x44 link, light gray text), and they reported it.
- The design reference was `docs/design/*.png`. Figma needs a login, so it was not used.

## Result of the checks

No problem was found in: horizontal scroll, block overlap, text truncation (long place names wrap), touch targets (all non-map controls are at least 44 px high and wide), text contrast, alt text, labels, fixed or sticky elements (there are none), console (see below).

Console: the only message is `Failed to load resource: net::ERR_FAILED` in state (g). It is the browser logging the request that this audit blocks on purpose. There are no page errors and no React warnings in any other state.

## Defects

Priority: 1 breaks use, 2 clearly ugly, 3 small.

| Size | State | Defect | Priority | Fix | Commit | Status |
|---|---|---|---|---|---|---|
| all | e, i2, j | Markers on the date line were cut in half by `.map-frame` and `.map-layer` (`overflow: hidden`). Their focus ring was cut too. In the Tokyo data, 287 of 500 events are at the right edge. | 2 | Both are `overflow: visible`. The picture rounds its own corners. | fd4b158 | Fixed |
| all | d, e, h, i2 | Opaque fills let a larger marker hide the smaller ones under it, and the 2 px dark outlines of touching markers merged into dark masses. | 2 | On the map only: `fill-opacity: 0.7` and `stroke-width: 1.5`, so the markers underneath show through. In the Japan and Indonesia clusters every outline can now be seen. Dashed and dotted outlines are still readable at 360 px. | 7aa0c8a | Fixed |
| 360, 390 | c, d, f, g, h | The city diamond was about 6 px wide and hid between the markers. | 2 | `.map-layer .city-marker` is scaled 1.5 times around its center at 480 px and below. | 20d4132 | Fixed |
| all | e | About 290 events lie within a few pixels of each other at the date line (an aftershock series). Their outlines still add up to a dark disc, almost as before. | 3 | None. About 290 outlines in one spot cannot be fixed with CSS alone: a lighter outline would remove the dashed and dotted pattern, which is the depth signal that does not rely on color. The list shows every event. | - | Not fixed |
| 360, 390 | e | Markers are small: at 360 px, 357 of 500 are under 8 px wide (smallest 5.9 px), at 390 px 249 of 500. | 3 | None. The size formula must not change. Markers are not a touch target (see below). | - | Not fixed |
| 768 | j | The selection ring of a marker exactly on the date line touches the screen edge (about 2 px of it is outside). There is no horizontal scroll. | 3 | None. | - | Not fixed |
| 768 | all | In one column the form fields are about 700 px wide. | 3 | None. It is the existing one-column layout for widths up to 768 px. The design has frames only for 390 and 1440, so it does not cover this width. | - | Not fixed |

## Already present, not changed

- `MapView` already draws a sorted copy of `events` (largest magnitude first, so small markers are on top) and draws the selected marker last. The `events` array is not changed.
- Long place names wrap (`overflow-wrap: break-word` on `body`, `min-width: 0` on the list item), nothing is cut, and the full text stays in the DOM for screen readers. Map markers also have `aria-label` and `<title>` with the full text.

## Marker hit areas on a phone

No bigger hit area was added. Reasons:

- Keyboard and screen reader users do not use the hit area: each marker is focusable (`tabindex="0"`, `role="button"`), opens with Enter or Space and has an `aria-label`. A bigger invisible circle would change nothing for them.
- A 44 px invisible target is about 135 map units at 360 px. With 500 markers in one region such targets cover each other and a touch would select a wrong event.
- The event list is the accessible alternative for every marker. Each of its controls is at least 44 px high, and the map text says that the same events are in the list.

## Difference from the design

- The frames show opaque markers on a placeholder map. The app uses 70% opaque fills on the map because real data has many overlapping events. The legend swatches stay opaque, so the legend still shows the exact colors.

## Not checked or not fixed

- Figma was not opened (login needed). The comparison used the exported PNGs in `docs/design`.
- Only Chromium was used. Firefox and Safari were not run. `transform-box: fill-box` is supported by current versions of all three, but it was only seen working in Chromium.
- The `Loading…` label on the map is a `::after` pseudo-element and is not seen by the contrast script. By the CSS its color is `--color-text` on `--color-surface`, which is far above 4.5:1.
- Contrast of marker outlines against the map picture (a 3:1 rule for graphics) was judged by eye, not measured.
- Not tested: page zoom of 200%, forced-colors mode, a real screen reader, touch hardware, real network slowness (the delay was simulated).
- The USGS data is a snapshot from 2026-12-05. Other days have other clusters.

## Map zoom, pan and automatic fit (branch `feature/map-zoom-pan`)

The zoom, pan and search outline code was in the working folder as uncommitted edits. It was
committed first (`bb5ed72`, `33b9bbe`, `ee98aac`, `c67773c`), then `origin/main` (PR #7) was merged
(`a64ccb5`), then the defects below were fixed.

Merge: `styles.css` merged without a text conflict, but two PR #7 rules do not work with zoom.
Kept: `fill-opacity: 0.7`, `stroke-width: 1.5` for map markers, the bigger city diamond at 480 px and
below. Changed: `overflow: visible` on `.map-frame` and `.map-layer`. With a zoom made by `viewBox`,
it drew the picture over the whole page. Both are `overflow: hidden` again. The "markers on the date
line are not cut" goal is kept in another way: the visible area has a 32 map unit margin around the map.

How it was checked: Chromium 159, 360, 390, 768 and 1440 px, 12 states (world, Almaty 500 km M2.5,
Almaty 1000 km M3, Tokyo 5000 km M2.5 with 500 events, Almaty 50 km M2, three clicks on +, then -,
reset, arrow keys, a new search, marker sizes at 100%, 200% and 400%, a keyboard run). The data is a
saved USGS snapshot of 2026-12-05. The old version was measured in a separate worktree.

| Size | State | Defect | Priority | Fix | Commit | Status |
|---|---|---|---|---|---|---|
| all | any zoom | The zoomed picture was drawn over the whole page (the map frame did not clip) and caught the clicks: the Search button could not be pressed after zooming. | 1 | `overflow: hidden` on the frame and the SVG, with a margin around the map. | 569cc70 | Fixed |
| all | zoom 200%, Almaty 500 km | Markers grew with the zoom: 42 to 55 px wide at 1440 px (the legend says 17 to 34 px). | 2 | Marker, ring and city diamond sizes are divided by the zoom. | 569cc70 | Fixed |
| all | zoom 200%, Almaty 500 km | `layoutMarkers` moved markers up to 91 px from their real place and drew dashed lines to them. | 2 | Not used any more, then removed. Markers are at the real projection (largest difference measured: 0 px). | 569cc70, 01c0ec8 | Fixed |
| all | after a search | The zoom started in the middle of the world, so the results were out of sight. | 2 | `fitBounds`: the map moves to the search area after each search. **Reset view** returns to it. | d569f94, 569cc70 | Fixed |
| 360 | all with a map | The zoom buttons were on top of the map and covered about 90% of its width, and the markers under them. | 2 | The buttons are above the map, in a row that wraps. | 569cc70 | Fixed |
| all | Tokyo 5000 km | The search outline crossed the date line and drew long horizontal lines over the whole map. | 2 | `radiusOutlinePath` cuts the outline at the map edges. | d569f94, 569cc70 | Fixed |
| 360, 390 | zoomed in (the usual state after a search) | One finger on the map could not scroll the page (`touch-action: none` when zoomed in). | 2 | `touch-action: pan-y pinch-zoom` at every zoom. Tested with real touch events at 360 and 390 px, from an empty part of the map: a vertical swipe scrolled the page by 83 to 84 px, a horizontal swipe moved the map by 34 to 37 units and did not scroll the page, a diagonal swipe goes to the page or to the map by its main direction. The mouse drag on desktop works as before. | 569cc70, then feature/touch-scroll | Fixed. The map cannot be moved up and down by touch, only by the arrow keys and the buttons. |
| all | any | The map picture had lost its description when it moved into the SVG, and the "Reset map view" label did not contain the visible text "Reset view". | 3 | The picture has `role="img"` and the old text. The button name is its visible text. | 569cc70 | Fixed |
| all | zoom 800% | The picture (2048 px wide) is blurry at the highest zoom. | 3 | The zoom limit is 8x. At 8x each picture pixel is about 4 screen pixels. | 569cc70 | Limit chosen, not fixed |
| 360, 390 | Tokyo 500 events | Markers are small (smallest 5.5 px wide at 360 px). The size formula must not change. | 3 | None. The list shows every event. | - | Not fixed |
| all | Tokyo 500 events | Many markers cover each other (45150 pairs overlap by more than half at 100% zoom). Real positions are kept on purpose, with a see-through fill. | 3 | None. | - | Not fixed |

Measured on the state of the screenshot (Almaty, radius 500, magnitude 2.5, zoom 200%, 45 events in the
last 365 days; the same view in both versions):

| | Before | After |
|---|---|---|
| Marker width at 1440 px | 42 to 55 px | 20 to 26 px |
| Marker width at 360 px | 14 to 18 px | 6 to 9 px |
| Largest distance from the real position | 91 px | 0 px |
| Dashed lines from displaced markers | 8 | 0 |
| Pairs that overlap by more than half | 314 | 176 |
| Pairs that overlap by more than half, after the automatic fit (800%) | - | 21 |
| Legend circles (M 2, M 4, M 6) at 1440 px | 17.9, 25.8, 33.7 px | 16.9, 24.4, 31.8 px |

Checks after the fixes (all pass, on all four sizes): the marker size does not change at 100%,
200% and 400% (difference under 1 px); every marker center is at the expected projection of its
latitude and longitude (largest difference 0 px); after the automatic fit all events of the
Almaty searches (45, 27 and 1) are in the visible area; the number of markers is the number of
events (also 500 for Tokyo); the legend circles match the markers (formula and measured marker
size); no horizontal scroll; the toolbar buttons are 44 x 44 px at 360 px. The keyboard run:
Tab goes to **+**, **−**, **Reset view**, the map area and then the markers; Enter and Space press
the buttons; the arrow keys move the map by a fifth of the visible part; `+` and `-` zoom; a marker
outside the visible part is brought into view when it gets the focus. With "reduce motion" the map
jumps, without it the move takes 250 ms. The console had no errors or warnings, except the blocked
request in the error state.

Not checked here: a real touch screen (only emulated touch events were used), pinch zoom,
Firefox and Safari, a screen reader reading the zoom label, forced-colors mode with the new toolbar.
The Tokyo date line cluster (about 290 events within a few pixels) still forms a dark disc, as in the first audit.

