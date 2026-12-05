<!--
File: docs/test-checklist.md - manual test checklist for the search form and the four screen states
Authors: Birzhan
Course: PED 379
Midterm 2 Project
-->

# Manual test checklist (form and screen states)

Run `npm run dev` and open the address it prints. The default values are radius 500, magnitude 2.5
and limit 100. Fill the other fields with a valid value, change only the field under test, and
press **Search earthquakes**. The error text must appear under the field that is wrong.

Today's date in the examples is called `TODAY`. Use the real date of your computer.

## 1. Form fields

| # | Field | Input | Expected result |
|---|---|---|---|
| 1 | City | Nothing chosen ("Choose a city") | "Choose a city from the list." |
| 2 | City | Any city from the list | No error |
| 3 | Radius | `49` | "Enter a radius from 50 to 5000 km." |
| 4 | Radius | `50` | No error |
| 5 | Radius | `5000` | No error |
| 6 | Radius | `5001` | "Enter a radius from 50 to 5000 km." |
| 7 | Radius | `-100` | "Enter a radius from 50 to 5000 km." |
| 8 | Radius | Empty field | "Enter the radius as a number, for example 500." |
| 9 | Radius | `1e3` | "Enter the radius as a number, for example 500." |
| 10 | Minimum magnitude | `-0.1` | "Enter a magnitude from 0 to 10." |
| 11 | Minimum magnitude | `0` | No error |
| 12 | Minimum magnitude | `10` | No error |
| 13 | Minimum magnitude | `10.1` | "Enter a magnitude from 0 to 10." |
| 14 | Minimum magnitude | `3.55` | "Use only one digit after the decimal point, for example 2.5." |
| 15 | Minimum magnitude | Empty field | "Enter the magnitude as a number, for example 2.5." |
| 16 | Start date | Empty | "Choose the start date." |
| 17 | End date | Empty | "Choose the end date." |
| 18 | End date | Tomorrow (`TODAY` + 1 day) | "The end date cannot be in the future." |
| 19 | Start date | Tomorrow, end date tomorrow | "The start date cannot be in the future." (and the end date message too) |
| 20 | Start and end date | Start = `TODAY`, end = `TODAY` | No error |
| 21 | Start and end date | Start later than end | "The end date must be the same as or after the start date." |
| 22 | Start and end date | Period of exactly 365 days (end = `TODAY`, start = `TODAY` minus 365 days) | No error |
| 23 | Start and end date | Period of 366 days | "The period cannot be longer than 365 days." |
| 24 | Maximum events | 100, 250, 500 (the only choices) | No error |
| 25 | Whole form | Clear the city and the dates, then press Search | Errors under City, Start date and End date. No request is sent. |
| 26 | Whole form | Fix one wrong field | Only the error of that field disappears. |

## 2. Accessibility of the errors

| # | Action | Expected result |
|---|---|---|
| 27 | Submit a form with errors | Focus moves to the first wrong field (City, Radius, Magnitude, Start, End order). |
| 28 | Inspect a wrong field in DevTools | `aria-invalid="true"` and `aria-describedby` points to the id of the error text under it. |
| 29 | Inspect a correct field | `aria-invalid="false"`. |
| 30 | Use only the keyboard: Tab through the fields, choose values, press Enter | The form is sent (or the errors are shown) without the mouse. |

## 3. Valid submit

| # | Action | Expected result |
|---|---|---|
| 31 | Fill a valid form and press Search | No error text. `search` gets numbers as numbers (`radiusKm`, `minMagnitude`, `limit`), dates as `YYYY-MM-DD`, and `city` with `name`, `lat`, `lon`. |
| 32 | Press Search while the status is "loading" | The button is disabled and says "Searching…". |

## 4. Four screen states

The states use real requests to the USGS API through member C's `useEarthquakes` hook. The
sample-data design mode was removed before final integration.

| # | State | How to make it | Expected result |
|---|---|---|---|
| 33 | Loading | Send a normal request and look at the page at once (in DevTools, Network tab, set throttling to "Slow 3G" to see it longer). | A loading message is on the page. The button is disabled. |
| 34 | Success | Almaty, radius 1000, magnitude 2.5, the last 30 days, limit 100. | Message with the number of earthquakes, markers on the map, rows in the list, numbers in the statistics. |
| 35 | Empty | A small radius with a high magnitude: radius 50, magnitude 8, the last 30 days. | An "empty" message ("no earthquakes found"). No map markers, no list rows. No error styling. |
| 36 | Error | Turn the network off (DevTools, Network tab, "Offline"), then press Search. | An error message in the page, not in `alert()`. After the network is back, a new search works. |
| 37 | Console | Do all rows above with the DevTools Console open. | No red errors that are not handled. |

## 5. Map: zoom, pan, reset and automatic fit

Use these searches (last 365 days unless written otherwise). Markers must always be in the real
place of the earthquake: nothing is moved away from its coordinates.

| # | Action | Expected result |
|---|---|---|
| 38 | Before any search, look at the map. | The whole world, "Zoom 100%". |
| 39 | Search Almaty, radius 500, magnitude 2.5, limit 100. | The map moves by itself to the search area (a dashed outline). The label says "Zoom 800%". All markers and the city diamond are inside the map. |
| 40 | Search Almaty, radius 50, magnitude 2. | The same zoom limit (800%). The dashed outline is small and in the middle. |
| 41 | Search Tokyo, radius 5000, magnitude 2.5, limit 500. | The whole world ("Zoom 100%"). Markers on the date line are whole, both on the left and on the right edge. The dashed outline is cut at the edges, with no line across the map. |
| 42 | Click **+** three times, then **−** once. | The zoom label changes (100%, 200%, 400%, 800% at most). The markers keep the same size on the screen. The map never goes over 800% or under 100%. |
| 43 | Click **Reset view** after you zoomed and moved the map. | The map returns to the area of the last search. Before the first search it returns to the whole world. |
| 44 | Drag the map with the mouse (zoomed in). | The map moves with the pointer. At 100% it does not move. |
| 45 | Click on the map area (or Tab to it), press the arrow keys. | The map moves by a fifth of what is visible. The page does not scroll. |
| 46 | With the focus on the map, press `+` and `-`. | The map zooms in and out. |
| 47 | Tab through the toolbar. | Order: **+**, **−**, **Reset view**, the map area, then the markers. Each one shows a visible focus ring. Space and Enter press the buttons. |
| 48 | Zoom in, then Tab to a marker that is outside the visible part. | The map moves so that the marker is visible with its focus ring. |
| 49 | Zoom in, then run a new search. | The map moves to the new search area again. |
| 50 | Compare the legend circles (M 2, M 4, M 6) with markers of the same magnitude. At 360 px and at 1440 px. | The sizes match, at every zoom. |
| 51 | Turn on "reduce motion" in the system settings and click **+**. | The map jumps at once, without the animation. |
| 52 | On a phone (or a touch emulator), at any zoom, swipe up or down with a finger that starts on an empty part of the map. Then swipe left or right. | The up and down swipe scrolls the page (the map may move a few pixels before the scroll starts). The left and right swipe drags the map and the page does not scroll. A swipe that starts on a marker does not drag the map. For vertical moves of the map use the arrow keys (keyboard) or the buttons. |
| 53 | Look at the page at 360 px wide. | No horizontal scroll. The toolbar buttons are at least 44 px high. |
| 54 | Search with the network off (DevTools "Offline"). | The error message appears. The map shows the area of the search and no markers. |
| 55 | Search Almaty, radius 50, magnitude 9 (no earthquakes). | The "empty" message. The map moves to the area, with no markers. |
