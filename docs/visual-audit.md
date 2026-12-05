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
