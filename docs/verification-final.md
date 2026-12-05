<!--
File: docs/verification-final.md - final verification of the project before submission
Authors: Azizbek, Birzhan, Adil
Course: PED 379
Midterm 2 Project
-->

# Final verification

Date: 2026-12-05. Checked on `main` at commit `1240bc7` (merge of pull request #9) with the
changes of the branch `chore/final-docs` (file headers, README, AGENTS.md, this file,
`docs/contributions.md`). These changes do not touch the code logic.

Environment: Linux, Node.js v22.22.2, npm 10.9.7, Chromium through Playwright (a headless
browser run by scripts that are kept outside the repository), Vite dev server on port 5173.
USGS answers in the browser runs were replaced by saved answers (fixtures) recorded on 2026-12-05,
so the results do not depend on the network. The real API behavior was checked with `curl` on
2026-12-03 (see the README).

Result values: **passed**, **failed**, **not checked** (could not be checked here).
There are no failed checks in this table.

## Build, tests, setup

| Check | Result | How checked |
|---|---|---|
| `npm ci` on a clean clone | passed | `git clone` into a temporary folder outside the repository, then `npm ci`: 0 vulnerabilities. |
| `npm test` | passed | `node --test "src/lib/*.test.js"`: 65 tests, 65 pass, 0 fail (in the clean clone and in the working folder). |
| `npm run build` | passed | Vite build finished without warnings (in the clean clone). `dist/index.html` links `styles.css` output and has no `<style>` tag. |
| `npm run dev` | passed | The dev server started on a clean clone and answered HTTP 200. |

## Course requirements (checked in code and in the browser)

| Check | Result | How checked |
|---|---|---|
| Only HTML, CSS, JavaScript, React and Vite | passed | `package.json`: runtime dependencies are `react` and `react-dom` only. No Bootstrap, Tailwind, jQuery, UI kit, map or chart library (`grep` of `package.json`, `index.html` and `src`). |
| React and Vite approval | not checked | The approval from the instructor is pending. The README and AGENTS.md say so. |
| One stylesheet, no inline styles | passed | One `styles.css`. `git grep "style="` in `*.jsx` and `index.html`: no matches. In the browser: 0 elements with a `style` attribute. |
| No inline event attributes | passed | In the browser: 0 elements with an `on...` attribute, none in `index.html`. Events are attached in React (`onClick`, `onChange`, `onSubmit`, `onKeyDown`, `onPointer...`). |
| Semantic HTML | passed | Browser DOM: 1 `header`, 1 `nav`, 1 `main`, 5 `section`, 1 `footer`, 1 `h1`; `lang="en"`. |
| Labels for form controls | passed | Every `input` and `select` has a `label` with matching `for` and `id` (0 controls without a label). |
| Images have alt text | passed | The page has no `<img>`. The map picture is an SVG `<image>` with `role="img"` and an `aria-label` (0 without). |
| Flexbox or Grid, media query | passed | `styles.css` uses `display: flex` and `display: grid`, and has `@media (max-width: 768px)` and `(max-width: 480px)`. |
| `fetch`, async/await, JSON, try/catch | passed | `src/lib/usgs.js`: `await fetch(...)` in `try/catch`, `response.status === 204` before `response.json()`, `response.ok` check, `response.json()` in `try/catch`. |
| No `alert()` and no `innerHTML` | passed | `git grep` for `alert(`, `innerHTML`, `dangerouslySetInnerHTML`, `eval(`, `document.write` in `src` and `index.html`: no matches. No dialog opened in any browser run. |
| Disclaimer visible | passed | The text "not an alert system" is on the page. |
| Header comment in each source file | passed | Script over all tracked files except JSON, the lock file, images, fonts, `.gitkeep` and `LICENSE.txt`: each has the file purpose, Authors, "PED 379" and "Midterm 2 Project". |
| Authors in headers | passed | Every header lists the authors by name (Azizbek, Birzhan, Adil). No `[fill in names]` is left. |
| AGENTS.md is in the root and current | passed | It has the header, the group, the structure of the repository and the map rules (zoom, fit, date line). |
| Structure differs from the recommended one | passed | Explained in the README (Setup, "Why the structure differs"). |

## Secrets

| Check | Result | How checked |
|---|---|---|
| No secrets in the tree | passed | `git grep -i` for `api_key`, `secret`, `token`, `password`, `sk-ant`, `bearer`, `ghp_`, `AKIA`: every match is the word in a rule, a design token note or an earlier verification table. No value of a key. |
| No secrets in the history | passed | `git log --all -p -S` for the same words: the commits found contain only these words in text. `git log --all -p` with a search for key-shaped values (`sk-ant-...`, `ghp_...`, `AKIA...`, `BEGIN PRIVATE KEY`, `key = "..."`): no matches. |
| No `.env` or key files | passed | No `.env`, `.pem`, `.key` or credentials file is tracked or appears in the history. `.gitignore` keeps `node_modules`, `dist` and local settings. |

## Form (docs/test-checklist.md, section 1 and 2)

Run in Chromium at 1440 px with the real app and saved USGS answers.

| Check | Result | How checked |
|---|---|---|
| Checklist rows 1 to 24 (every field) | passed | A script filled each case and read the text under the field. All 24 rows gave the expected message or no message. |
| Row 25: empty city and dates | passed | Errors under City, Start date and End date, and 0 requests sent. |
| Row 26: fixing one field | passed | Only the error of the fixed field disappeared. |
| Rows 27 to 29: focus and ARIA | passed | Focus moved to City. The wrong field had `aria-invalid="true"` and `aria-describedby` with the error id, a correct field had `aria-invalid="false"`. |
| Row 30: keyboard | passed | Enter on a focused field sent exactly 1 request. |
| Rows 31 to 37 (valid submit, details) | not checked | Not repeated here; the valid submit was exercised by the state checks below. Row 31 and the later rows remain a manual list for the members. |

## Four screen states

| Check | Result | How checked |
|---|---|---|
| Loading | passed | With the answer delayed by 1.5 s, "Loading earthquakes from USGS…" was on the page. |
| Success | passed | Almaty, 500 km, M2.5, 365 days: "Found 45 earthquakes near Almaty." with 45 map markers and 45 list items, at 1440 px and at 390 px. |
| Empty: 200 with an empty list | passed | "No earthquakes found. Try a lower magnitude or a larger radius." 0 markers. |
| Empty: HTTP 204 | passed | The same empty state, and no JSON error. |
| Error: network failure | passed | The request was blocked: "Network error. Check your connection and try again." |
| Error: HTTP 400 | passed | "The request was not accepted. Check the form values." |
| Console errors | passed | No `pageerror` and no unhandled error in any run. In the two error runs the browser itself logs one "Failed to load resource" line for the blocked or rejected request; the app handles it. |

## Map, touch and responsive

| Check | Result | How checked |
|---|---|---|
| Marker size, position and automatic fit | passed | See `docs/visual-audit.md` (zoom section): size constant at 100%, 200%, 400%, 0 px displacement, all Almaty events in view after the fit. |
| Touch: vertical swipe scrolls the page | passed | Real touch events (Chrome DevTools Protocol) at 360 px and 390 px at zoom 800%: the page scrolled 83 to 84 px. |
| Touch: horizontal swipe moves the map | passed | The map moved 34 to 37 map units, the page did not scroll. A mostly diagonal swipe goes to the page or the map by its main direction. |
| Mouse drag on desktop | passed | At 1440 px a drag of 100 by 60 px moved the map by (-13.4, -8.1) map units, as before. |
| Buttons, keys | passed | The zoom-out button worked by tap at 360 and 390 px (width of the view 133 to 266 units). Arrow keys and `+` and `-` are in `docs/test-checklist.md` rows 38 to 55. |
| No horizontal scroll at 360 and 390 px | passed | `scrollWidth` equals `clientWidth` in the touch run. |
| Page zoom 200%, forced colors, Firefox, Safari | not checked | Not available or not run. |
| Real phone and touch screen | not checked | Only emulated touch was used. |
| Real screen reader | not checked | None was available. |
| Lighthouse | not checked | Not run. |
| Figma file opened | not checked | The Figma file needs a login. The exported frames in `docs/design/` were used. |

## Repository

| Check | Result | How checked |
|---|---|---|
| Public repository | passed | `gh repo view --json visibility` returned `PUBLIC` (see the final report for the command output). |
| Pull requests | passed | `gh pr list --state all`: pull requests 1 to 9 are merged. This documentation pull request is the last one. |
| Three authors in Git | passed | `git shortlog -sne origin/main --no-merges` at `1240bc7`: Azizbek170 26, Adil 8, Birzhan 6 commits (three authors, each with at least 3 commits). Later commits are only the documentation commits of pull requests #10 and #11, all by Azizbek170. Details in `docs/contributions.md`. |
| Submission archive | not checked here | The archive is made after this file is merged and is not committed. Its checks (file list, no `node_modules`, `.git`, `.env` or `dist`, `npm ci`, `npm test`, `npm run build`, sha256) are in the final report, not here, because the hash of an archive cannot be written inside the archive. |

## Things left for the members

- `[fill in]` in `README.md` (section, student IDs) and in `docs/contributions.md` and the README
  AI disclosure (who first wrote the zoom, pan and radius code).
- Instructor approval of React and Vite.
- The manual list in `docs/test-checklist.md`, on a real phone and with a screen reader.
