<!--
File: docs/contributions.md - what each author contributed, taken from git
Authors: Azizbek, Birzhan, Adil
Course: PED 379
Midterm 2 Project
-->

# Contributions by author

All numbers come from `git log` and `git shortlog` of `origin/main` at commit `1240bc7`
(merge of pull request #9), before the final documentation pull requests #10 and #11. Those add
only documentation and comment commits under `Azizbek170`, and they are not counted below.
Merge commits are not counted as contributions. Run the commands at the end of this file to repeat the numbers.

## Read this first

- **Every one of the 40 non-merge commits names Claude as co-author** (a `Co-Authored-By`
  trailer: Claude Sonnet 5.5, and Claude Sonnet 5 for two commits). The code, the Figma design, the
  tests and the documents were made with Claude Code, each member working on their own part.
- The author name of a commit is the Git account that ran `git commit`. It shows whose account
  and computer were used. It does **not** show who typed or generated the text. Details of what the
  AI did and what the members did are in the AI disclosure in `README.md`.
- Members B and C worked on a shared computer, and each one committed with their own Git
  identity (Birzhan and Adil).
- The 16 commits of 2026-12-05 under `Azizbek170` were made in Claude Code sessions. Four of them
  (`bb5ed72`, `33b9bbe`, `ee98aac`, `c67773c`) put into Git, without changes, code that was already
  in the working folder as uncommitted edits. Who wrote that code first is not recorded in Git.
  [fill in: how the zoom, pan and radius code was first written]

## Totals

| Author (Git name) | Role | Non-merge commits | Lines added / removed | First and last commit date |
|---|---|---|---|---|
| Azizbek170 (Azizbek) | A: design, markup, CSS, accessibility, map zoom and pan | 26 | 4072 / 392 | 2026-11-27 to 2026-12-05 |
| Birzhan | B: form and validation | 6 | 642 / 39 | 2026-12-03 |
| Adil | C: data, geo math, hook and map | 8 | 763 / 41 | 2026-12-03 |

Lines are the sum of `git log --numstat` of the author's non-merge commits. They include
`package-lock.json` (897 added lines under Azizbek170) and exclude binary files (images and fonts).
Lines of code are only a rough measure of work.

Merge commits (12, not counted): 9 pull request merges made on GitHub (`3be4cb3`, `6aa2f24`,
`68838bf`, `7c2364c`, `a87d7b7`, `08785b9`, `c29330f`, `3f1e21f`, `1240bc7`), and 3 merges of `main`
into a branch made under `Azizbek170` (`d917dfc`, `f4de49a`, `a64ccb5`).

## Azizbek (A): design, markup, CSS, accessibility, map zoom and pan

Files with the most changed lines: `styles.css` (895 added), `src/components/MapView.jsx` (383),
`src/lib/geo.js` (243), `src/App.jsx` (185), `src/lib/geo.test.js` (172), `src/components/SearchForm.jsx`
(161), `docs/visual-audit.md` (133). The Figma file itself is outside Git; its link, tokens and
exported frames are in `docs/design/`.

Key commits:

| Hash | Message |
|---|---|
| `9bc251a` | Add Figma design, tokens and design notes |
| `80efb98` | Implement responsive layout from Figma |
| `7ef9e77` | Polish accessibility and document role A |
| `569cc70` | Keep markers the same size at every zoom and fit the map to the search |
| `7304791` | Let a vertical swipe on the map scroll the page at every zoom |

Other commits of this author: project skeleton (`c0c2479`, `a00f2c1`), local Inter font and tokens
(`75b31d8`), the final cleanup and audit (`5ab11f7`, `3f42bd2`, `e66b75a`), the visual polish (`fd4b158`,
`7aa0c8a`, `20d4132`, `2b18669`, `7361524`) and the zoom and pan work (`bb5ed72` to `01c0ec8`, `1339650`,
`0f3f457`, `82e4a3e`).

## Birzhan (B): form and validation

Files with the most changed lines: `src/lib/validators.test.js` (228 added), `src/lib/validators.js`
(170), `docs/test-checklist.md` (74), `src/hooks/useSearchForm.js` (56), `docs/verification-B.md` (53),
`src/lib/cities.js` (26).

Key commits:

| Hash | Message |
|---|---|
| `6d7e1d1` | Add city list and form validators with tests |
| `de47a7f` | Add form logic with accessible validation errors |
| `8694a31` | Add form test checklist and document role B |
| `72900b4` | Add verification results for role B |

## Adil (C): data, geo math, hook and map

Files with the most changed lines: `src/lib/usgs.test.js` (155 added), `src/lib/usgs.js` (119),
`src/components/MapView.jsx` (110), `src/lib/geo.test.js` (86), `src/hooks/useEarthquakes.js` (77),
`src/lib/geo.js` (73), `docs/verification-C.md` (60).

Key commits:

| Hash | Message |
|---|---|
| `777a19c` | Add USGS client with error handling and tests |
| `d04abf8` | Add geo math and stats with tests |
| `f424930` | Implement useEarthquakes hook with request cancellation |
| `012da44` | Add SVG map, markers and result binding |
| `7bf898d` | Document role C and API behavior |

## Commands that repeat these numbers

```bash
git shortlog -sne origin/main --no-merges
git log origin/main --no-merges --author="Birzhan" --format='%h %s'
git log origin/main --no-merges --author="Birzhan" --format='' --numstat
git log origin/main --merges --format='%h %an %s'
```
