<!--
File: docs/verification-B.md - checks of member B's work (validation, form logic, accessible errors)
Authors: Birzhan
Course: PED 379
Midterm 2 Project
-->

# Verification, role B

Checks run by Claude Code on 2026-12-03. The member should repeat the manual items from
`docs/test-checklist.md` by hand.

**Environment:** Linux, Node.js 22.22.2, Google Chrome for Testing 153 in headless mode, driven over
the DevTools protocol with `puppeteer-core` 26. The check tools were temporary and were kept outside
the project (`/tmp`); `package.json` got no new dependencies, only the `test` script.

**Scope:** the app with the stub hook `useEarthquakes` (member C's real hook is not merged yet). For
the check of the search call, one temporary `console.log` was put into the stub. It was removed after
the check (`grep console src` finds nothing). No request to USGS was made.

## Results

| # | Check | Result | How verified |
|---|---|---|---|
| 1 | `npm test` passes | passed | 27 tests of `validators.test.js`, 0 failed. |
| 2 | `npm run build` passes | passed | Vite build finished without errors. |
| 3 | Radius 49, 50, 5000, 5001 (and -100, empty, `1e3`) | passed | In Chrome, filled the form and pressed the button. 49, 5001, -100 give "Enter a radius from 50 to 5000 km."; empty and `1e3` give "Enter the radius as a number, for example 500."; 50 and 5000 are sent. |
| 4 | Magnitude -0.1, 0, 10, 10.1, 3.55 (and empty) | passed | Same method. -0.1 and 10.1 give the range message; 3.55 gives "Use only one digit after the decimal point, for example 2.5."; 0 and 10 are sent. |
| 5 | End date tomorrow; start and end tomorrow | passed | Dates were computed from the real date of the computer. Messages "The end date cannot be in the future." and "The start date cannot be in the future." |
| 6 | Period of 365 days and of 366 days | passed | 365 is sent. 366 gives "The period cannot be longer than 365 days." |
| 7 | Start later than end; start = end = today | passed | First gives "The end date must be the same as or after the start date."; second is sent. |
| 8 | Empty start date, empty end date, empty city | passed | "Choose the start date.", "Choose the end date.", "Choose a city from the list." |
| 9 | Completely empty form | passed | Five errors (city, radius, magnitude, start, end), each next to its field. No search call. |
| 10 | Wrong fields have `aria-invalid="true"`, correct fields have `"false"` | passed | Read the attribute of all six fields after every submit in rows 3-9. |
| 11 | `aria-describedby` points to an existing error element | passed | `document.getElementById` found the element for all six fields in every case. The text of that element is the message in the checks above. |
| 12 | After a failed submit, focus is on the first wrong field | passed | `document.activeElement.id` was the first wrong field in field order in every failed case, also with Enter in the radius field on an empty form (focus went to the city). |
| 13 | A valid submit calls `search` with the contract object | passed | Tokyo, 1200, 4.5, 250 gave `{"city":{"name":"Tokyo","lat":35.69,"lon":139.69},"radiusKm":1200,"minMagnitude":4.5,"startDate":"2026-11-03","endDate":"2026-12-03","limit":250}`: numbers are numbers, dates are `YYYY-MM-DD`, keys in contract order. |
| 14 | No search call when the form is invalid | passed | The call counter stayed 0 in every failed case. |
| 15 | Fixing one field clears only its error | passed | Four wrong fields, then the radius was fixed: the radius error disappeared, the magnitude error stayed. |
| 16 | The submit button is disabled in the loading state | passed | Opened `?preview=loading` (made by member A, it feeds `status: 'loading'` through `App`): `disabled` is true and the text is "Searching…". With `?preview=idle` the button is enabled. |
| 17 | The form can be sent with the keyboard only (Tab and Enter) | passed | Selected "Tokyo" in the list by typing, moved with Tab to every field, typed both dates, reached the button with Tab, pressed Enter. The search call was correct. No mouse was used. |
| 18 | No errors in the console | passed | Collected `console.error` and `pageerror` during all checks: the list was empty. |
| 19 | No temporary `console.log` left in the repository | passed | `grep -rn "console\." src` found nothing. |
| 20 | `package.json` has no new dependencies | passed | `git diff main -- package.json` shows only the new `test` script. |
| 21 | All my commits have my name and e-mail only | passed | `git log main..HEAD --format='%an | %ae'` shows only Birzhan and the e-mail of the git config. |
| 22 | The test script from the task, `node --test src/lib`, works | not passed, fixed | On Node 22 it tries to load the folder as a module and fails. The script is now `node --test "src/lib/*.test.js"`. |
| 23 | Push of the branch | passed, after a fix of access | The first `git push` was refused (HTTP 403): the account of the member had only read access. After the owner gave Write access, `git push -u origin feature/b-form-validation` worked. The commits are now on the server. |
| 24 | Loading, success, empty and error states with real requests (checklist rows 33-37) | not verified | The real hook of member C does not exist yet, so no request can be made. The stub always has the status `idle`. |
| 25 | Screen reader announces the errors | not verified | No screen reader was available. Only the attributes were checked (rows 10-12). |
| 26 | Other browsers (Firefox, Safari) and a phone | not verified | Only headless Chrome was used. |
| 27 | Typing by a real mouse and keyboard into the number and date fields | partly verified | Most cases set the value with a script and sent the `input` event. Real key presses were used only in row 17. |
| 28 | City coordinates | passed | Compared with the Wikipedia coordinates API (rounded to 2 places). |
