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

The states need member C's real `useEarthquakes` hook. Before that, `?preview=loading`,
`?preview=empty`, `?preview=error` and `?preview` (success) show made-up data.

| # | State | How to make it | Expected result |
|---|---|---|---|
| 33 | Loading | Send a normal request and look at the page at once (in DevTools, Network tab, set throttling to "Slow 3G" to see it longer). | A loading message is on the page. The button is disabled. |
| 34 | Success | Almaty, radius 1000, magnitude 2.5, the last 30 days, limit 100. | Message with the number of earthquakes, markers on the map, rows in the list, numbers in the statistics. |
| 35 | Empty | A small radius with a high magnitude: radius 50, magnitude 8, the last 30 days. | An "empty" message ("no earthquakes found"). No map markers, no list rows. No error styling. |
| 36 | Error | Turn the network off (DevTools, Network tab, "Offline"), then press Search. | An error message in the page, not in `alert()`. After the network is back, a new search works. |
| 37 | Console | Do all rows above with the DevTools Console open. | No red errors that are not handled. |
