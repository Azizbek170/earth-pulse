<!--
File: docs/verification-final.md - final cleanup and release verification
Authors: [fill in names]
Course: PED 379
Midterm 2 Project
-->

# Final verification

Date: 2026-12-03. Branch at verification start: `chore/final-cleanup`, commit
`5ab11f7`. Browser checks requiring Chromium/Chrome, Playwright, or Lighthouse could
not be run in the available environment because none of those tools was installed.

| Check | Result | How checked |
|---|---|---|
| Preview/placeholder audit in live source | passed | `git grep -n -i -E 'preview|placeholder' -- src` returned no matches. |
| Preview/placeholder audit in `docs` and `README.md` | passed | No literal query-mode or unresolved placeholder references remained. Remaining `preview` matches are the normal Vite preview command and historical wording such as production preview. |
| `npm install` | passed | Confirmed by the member: 22 packages installed, 0 vulnerabilities. The command was not repeated. |
| `npm test` | passed | `node --test "src/lib/*.test.js"`: 52 tests passed, 0 failed. |
| `npm run build` | passed | Vite transformed 28 modules and completed successfully without warnings. |
| Running application HTTP smoke test | passed | Existing Vite process served `http://localhost:5173/` with HTTP 200 and 944 bytes. |
| Checklist 1: city required | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 2: valid city | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 3: radius 49 | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 4: radius 50 | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 5: radius 5000 | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 6: radius 5001 | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 7: negative radius | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 8: empty radius | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 9: exponent radius | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 10: magnitude -0.1 | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 11: magnitude 0 | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 12: magnitude 10 | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 13: magnitude 10.1 | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 14: magnitude with two decimals | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 15: empty magnitude | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 16: empty start date | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 17: empty end date | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 18: future end date | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 19: future start and end dates | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 20: same start and end date | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 21: start after end | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 22: exactly 365 days | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 23: 366 days | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 24: allowed event limits | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 25: multiple required-field errors | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 26: clear one error at a time | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 27: focus first invalid field | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 28: invalid ARIA attributes | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 29: valid ARIA attributes | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 30: keyboard-only form use | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 31: valid submit contract | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 32: disabled loading submit | not checked | Requires a real browser DOM interaction; browser tooling was unavailable. |
| Checklist 33: real loading state | not checked | Requires a real browser and throttled network; browser tooling was unavailable. |
| Checklist 34: real success state | not checked | Requires a real USGS request in a browser; browser tooling was unavailable. |
| Checklist 35: real empty state | not checked | Requires a real USGS request in a browser; browser tooling was unavailable. |
| Checklist 36: offline error and recovery | not checked | Requires browser DevTools Offline mode; browser tooling was unavailable. |
| Checklist 37: console during all states | not checked | Requires a browser console; browser tooling was unavailable. |
| Manual C: Almaty, 1000 km, M3, last 30 days | not checked | Requires a real browser and live USGS request; browser tooling was unavailable. |
| Manual C: radius 50 km, M9, last 30 days empty result | not checked | Requires a real browser and live USGS request; browser tooling was unavailable. |
| Manual C: network off and recovery | not checked | Requires browser DevTools Offline mode; browser tooling was unavailable. |
| Manual C: marker Tab, Enter, and Space | not checked | Requires browser keyboard interaction; browser tooling was unavailable. |
| Manual C: viewport 390px | not checked | Requires browser viewport inspection; browser tooling was unavailable. |
| Manual C: no horizontal scroll at 360px | not checked | Requires browser viewport inspection; browser tooling was unavailable. |
| Lighthouse mobile accessibility | not checked | No Chrome/Chromium or Lighthouse executable was available; no score is claimed. |
| README sections and placeholders | passed | Sections for members A, B, and C remain; unknown names remain `[fill in]`, with no invented IDs or section. |
| Shared-computer sentence count | passed | `Members B and C worked on a shared computer.` occurs exactly once in `README.md`. |
| React/Vite approval note | passed | README retains the pending instructor approval note. |
| Package test script | passed | `package.json` contains exactly `node --test "src/lib/*.test.js"`. |
| App form wiring | passed | `App.jsx` passes form values/errors and `form.handleSubmit` to `SearchForm`; valid searches call `search.search`. |
| App city wiring | passed | `App.jsx` passes `search.city` to `MapView`. |
| Dependency changes | passed | `package.json` and `package-lock.json` had no changes from installation/build. |
| Secret scan | passed | The requested key-pattern search returned no matches in the final tree. |

## Git shortlog

Output of `git shortlog -sne HEAD`:

```text
    10\tAzizbek170 <azizbrat77@gmail.com>
     8\tAdil <240116021@sdu.edu.kz>
     6\tBirzhan <kurokotetsuya3939@gmail.com>
     4\tAzizbek Erkinov <148667795+Azizbek170@users.noreply.github.com>
```

## Limitations

The command gate and static integration checks passed. The real-browser checklist,
network-off recovery, marker keyboard interaction, viewport checks, console review,
and Lighthouse score remain to be repeated in an environment with a browser and
Lighthouse installed.
