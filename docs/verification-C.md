<!--
File: docs/verification-C.md - checks for role C (USGS client, geo math, hook, map)
Authors: Adil
Course: PED 379
Midterm 2 Project
-->

# Verification, role C

Date: 2026-12-03. Tools: Node 22, Chrome for Testing 153 (headless) driven by
`playwright-core` from a global install (not part of the project), real USGS API.

**How the browser checks were run.** The form logic of member B is not in `main` yet. For the
browser checks I made a temporary copy outside the project: this branch plus a local merge of
`origin/feature/b-form-validation`. Nothing from that copy was committed. The merge was clean
(52 tests passed there). The script lives in `/tmp` and is not in the repository, so these browser
checks have to be repeated by hand once B's branch is merged.

| # | Check | Result | How it was checked |
|---|---|---|---|
| 1 | `npm test` passes | passed | 25 tests (13 in `usgs.test.js`, 12 in `geo.test.js`) |
| 2 | `npm run build` passes | passed | Vite build, no warnings (`grep -ci warn` on the output gives 0) |
| 3 | Real request from localhost works (CORS) | passed | Almaty, 1000 km, magnitude 3, 30 days: HTTP 200, events shown |
| 4 | Marker count equals event count | passed | 27 markers, 27 features in the response |
| 5 | List row count equals event count | passed | 27 rows |
| 6 | Statistics equal a manual count | passed | UI: 27 / M 5.3 / 480 km / 68 km. Manual calculation from the same JSON in Node: identical |
| 7 | City marker position (Almaty) | passed | DOM: x = 713.75, y = 129.92 (city list lat 43.23, lon 76.95). Target was 713.6 / 129.9 |
| 8 | Event marker cx, cy, r follow the formulas | passed | Largest marker compared with the formulas: cx 732.47, cy 132.79, r 14.6 |
| 9 | Success state | passed | `role="status"`: "Found 27 earthquakes near Almaty." |
| 10 | Empty state | passed | 50 km, magnitude 9: `role="status"`: "No earthquakes found. Try a lower magnitude or a larger radius." 0 markers |
| 11 | Error state, network blocked | passed | Request aborted in the browser: `role="alert"`: "Network error. Check your connection and try again." |
| 12 | Error state, HTTP 500 and 400 | passed | Faked responses: the two messages from the hook, in `role="alert"` |
| 13 | Loading state | passed | Request delayed by 3 s: `role="status"`: "Loading earthquakes from USGS…", submit button disabled |
| 14 | Cancellation | passed | Search 1 (1000 km, delayed 5 s), then search 2 (600 km). The first request ended with `net::ERR_ABORTED`. After 6.5 s the page still showed the 8 events of search 2 (search 1 would give 27). No console errors |
| 15 | Keyboard: Tab, Enter, Space | passed | Tab reaches the first marker (largest one). Enter selects it, the matching list row is highlighted and a ring appears. Space on the next marker selects it, only one marker stays selected, and the page does not scroll |
| 16 | List to map selection | passed | A click on a list row sets `aria-pressed` on the matching marker and draws the ring |
| 17 | No console errors | passed | Success, empty, keyboard, cancellation and mobile runs: none. With the network blocked, Chrome itself logs one line, `Failed to load resource: net::ERR_INTERNET_DISCONNECTED`. The app code logs nothing |
| 18 | No temporary `console.log` | passed | `grep -rn "console\." src` finds nothing |
| 19 | No new dependencies | passed | `git diff main -- package.json` adds only the `test` script |
| 20 | Commit authors | passed | `git log main..HEAD --format='%an %ae'` shows only one author: Adil (the member's own git identity) |
| 21 | Map image covers -180..180 and -90..90 | passed | World file of the original: pixel size 1/30 degree, 10800 x 5400, top-left corner at -180 / 90. The resized file is 2048 x 1024, 181 KB, checked by eye |
| 22 | Real phone, screen reader, Firefox or Safari | not checked | Only headless Chrome at 1280 px and 390 px wide |
| 23 | Browser checks on `main` without a local merge | not checked | B's form is not in `main` yet, see the note above |
| 24 | Merge with the other branches | passed | In a temporary worktree: `feature/a-polish` and `feature/b-form-validation` each merge with this branch without conflicts. With all three, only `README.md` conflicts, and that conflict is between A and B (both edit the TODO lines). This branch adds its README text at the end of the file. After the merge: 52 tests pass, build passes |

## API facts found while checking

- With `format=geojson`, an empty result is HTTP 200 with `"features": []`, not 204. The client
  still handles 204 (the same request without `format` returns 204), and both give the "empty"
  state.
- `limit=20001` returns HTTP 400 with a plain-text body.

## Notes

- `?preview` (member A's temporary sample data) is still in `App.jsx`, because A's branch
  `feature/a-polish` is not merged into `main`.
- The hook returns one extra field, `city`, and `MapView` has an optional `city` prop. They are
  used only for the diamond marker of the searched city.
