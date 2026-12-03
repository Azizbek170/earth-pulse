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

TODO: add the names and roles of members A and C.

- **Member B (Birzhan): form and validation.** City list (`src/lib/cities.js`), form checks
  (`src/lib/validators.js` and its tests), form logic (`src/hooks/useSearchForm.js`), accessible
  error messages, and the manual test checklist (`docs/test-checklist.md`).

Members B and C worked on a shared computer.

## AI disclosure

TODO: members A and C add their own parts.

**Member B (form and validation).** Claude Code (Anthropic) wrote the first version of the city
list, `validators.js`, `validators.test.js`, the `useSearchForm.js` hook, the small changes in
`SearchForm.jsx` and `App.jsx`, `docs/test-checklist.md` and `docs/verification-B.md`. I gave the
task and the rules, and I read and approved each stage. Claude Code checked the code with
automatic tests and a headless browser, but I still have to repeat the checklist by hand, check
the city coordinates, and make sure I can explain every function (validation, controlled inputs,
`preventDefault`, ARIA attributes, dates) to the instructor.

## Design link

[Earth Pulse in Figma](https://www.figma.com/design/doVXWP7Fp5gYIZd0TKlfd0)

Design notes: [tokens](docs/design/tokens.md),
[decisions and exported frames](docs/design/design-decisions.md).
