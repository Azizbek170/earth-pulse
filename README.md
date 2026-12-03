<!--
File: README.md - project overview and setup instructions
Authors: [fill in names]
Course: PED 379
Midterm 2 Project
-->

# Earth Pulse

## Concept

Earth Pulse is an educational web app. The user picks a city, a radius, a
minimum magnitude and a date range. The app shows the matching earthquakes on a
world map, in a list and in simple statistics.

**Educational tool, not an alert system.**

## Setup

You need Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

> **Approval status:** the use of React and the Vite project structure is
> **pending instructor approval**.

## API

Data comes from the
[USGS Earthquake Catalog API](https://earthquake.usgs.gov/fdsnws/event/1/).
It does not need an API key.

## Features

Planned for this project:

- Search by city, radius, minimum magnitude and date range
- World map with markers (size shows magnitude, color shows depth)
- List of earthquakes
- Simple statistics: count, strongest, closest, average depth
- Loading, success, empty and error states
- Responsive layout for desktop and mobile

## Font

The app uses [Inter](https://github.com/rsms/inter) 4.1 (Regular 400 and SemiBold 600),
copyright The Inter Project Authors, under the
[SIL Open Font License 1.1](assets/fonts/LICENSE.txt). The files come from the official release.

## Group members and roles

TODO: add member names and roles.

## AI disclosure

TODO: describe how AI tools were used.

## Design link

[Earth Pulse in Figma](https://www.figma.com/design/doVXWP7Fp5gYIZd0TKlfd0)

Design notes: [tokens](docs/design/tokens.md),
[decisions and exported frames](docs/design/design-decisions.md).

## Map image

The world map is a raster from [Natural Earth](https://www.naturalearthdata.com/)
(Natural Earth I with Shaded Relief and Water, 1:50m, public domain). The original is a
10800 x 5400 equirectangular image that covers longitude -180 to 180 and latitude 90 to -90.
It was reduced to 2048 x 1024 and saved as `assets/images/world-map.jpg` (about 180 KB).

## Member C: data, geo math and map

Members B and C worked on a shared computer.

Role C covers the data and the result area:

- `src/lib/usgs.js`: builds the request URL, calls `fetch`, normalizes GeoJSON into events and
  turns failures into errors with a kind (`http`, `network`, `abort`, `parse`).
- `src/lib/geo.js`: map projection, haversine distance, marker radius, depth classes and
  statistics.
- `src/hooks/useEarthquakes.js`: request state (idle, loading, success, empty, error) and
  cancellation of the previous request with `AbortController`.
- `src/components/MapView.jsx`: SVG markers on the Natural Earth image. The hook also returns
  the searched `city`, and `MapView` has an optional `city` prop for the city marker.
- Tests: `npm test` runs `src/lib/usgs.test.js` and `src/lib/geo.test.js`. The tests replace
  `fetch` with a fake, so they do not use the network.

### USGS API behavior (checked with curl on 2026-12-03)

| Request | Result |
|---|---|
| `format=geojson&limit=1&minmagnitude=5` | HTTP 200 with one feature |
| `format=geojson`, 50 km around Almaty, magnitude 9, last 30 days | HTTP **200** with `"features": []` (not 204) |
| Same request **without** `format` | HTTP 204 with an empty body |
| `format=geojson&limit=20001` | HTTP 400 with a plain-text message: `Bad limit value "20001"` |

So an empty result has two forms. With `format=geojson` it is a normal 200 answer with an empty
list. A 204 can still happen, so the code checks `response.status === 204` before
`response.json()`. Both cases show the "empty" state.

Other facts the code relies on: `time` is in milliseconds, coordinates are
`[longitude, latitude, depth]`, `fetch` does not reject on HTTP errors, and a date-only
`endtime` means the start of that day, so the app sends the end date plus one day.

### AI disclosure (member C)

Claude Code (Anthropic) wrote the first version of all role C files: `usgs.js`, `geo.js`, their
tests, `useEarthquakes.js`, `MapView.jsx`, the small changes in `EventList.jsx`, `App.jsx` and
`styles.css`, the map image conversion, this section and `docs/verification-C.md`. It also made
the commits and pushed the branch under my Git account (commits name Claude as co-author). It ran
the tests and a headless browser check. I gave the task and the rules.

I still have to check by hand: a real search in my own browser, the keyboard use of the markers
(Tab, Enter, Space), the loading, empty and error states with the network off, and the map
position of two or three cities. I also have to be able to explain `fetch` with 204 and
`response.ok`, `AbortController`, the projection formula, the haversine formula, the GeoJSON
coordinate order and the React effect cleanup.
