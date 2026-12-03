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
