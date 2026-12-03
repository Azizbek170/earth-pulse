/*
 * File: src/lib/validators.js - checks the search form values (plain JS, no React)
 * Authors: Birzhan
 * Course: PED 379
 * Midterm 2 Project
 */
import { findCity } from './cities.js';

const RADIUS_MIN = 50;
const RADIUS_MAX = 5000;
const MAGNITUDE_MIN = 0;
const MAGNITUDE_MAX = 10;
const MAX_RANGE_DAYS = 365;
const ALLOWED_LIMITS = [100, 250, 500];
const MS_PER_DAY = 24 * 60 * 60 * 1000;

// Only plain decimal numbers: "12", "-3", "2.5". This rejects "", "abc" and "1e3".
const NUMBER_PATTERN = /^-?\d+(\.\d+)?$/;
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

// Form values may be missing, so turn anything into a trimmed string first.
function clean(value) {
  return String(value ?? '').trim();
}

// Returns a number for text like "2.5", or null when the text is not a plain number.
function parseNumber(text) {
  return NUMBER_PATTERN.test(text) ? Number(text) : null;
}

// Counts the digits after the decimal point: "3.55" -> 2, "3" -> 0.
function countDecimals(text) {
  const dot = text.indexOf('.');
  return dot === -1 ? 0 : text.length - dot - 1;
}

// Turns "YYYY-MM-DD" into a number of days since 1970 (UTC).
// Using UTC makes every day exactly 24 hours, so daylight saving time cannot change the result.
// Returns null for text that is not a real calendar date, such as "2026-02-30".
function parseDay(text) {
  const match = DATE_PATTERN.exec(text);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const ms = Date.UTC(year, month - 1, day);
  const check = new Date(ms);
  // new Date rolls over invalid days (Feb 30 becomes Mar 2), so compare the parts back.
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    return null;
  }
  return ms / MS_PER_DAY;
}

// Today's calendar date in the user's local time zone, in the same "days" unit as parseDay.
function localToday(today) {
  return Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / MS_PER_DAY;
}

function checkCity(values, errors) {
  const city = findCity(clean(values.cityName));
  if (!city) {
    errors.cityName = 'Choose a city from the list.';
    return null;
  }
  return { name: city.name, lat: city.lat, lon: city.lon };
}

function checkRadius(values, errors) {
  const text = clean(values.radiusKm);
  const radius = parseNumber(text);
  if (radius === null) {
    errors.radiusKm = 'Enter the radius as a number, for example 500.';
    return null;
  }
  if (radius < RADIUS_MIN || radius > RADIUS_MAX) {
    errors.radiusKm = `Enter a radius from ${RADIUS_MIN} to ${RADIUS_MAX} km.`;
    return null;
  }
  return radius;
}

function checkMagnitude(values, errors) {
  const text = clean(values.minMagnitude);
  const magnitude = parseNumber(text);
  if (magnitude === null) {
    errors.minMagnitude = 'Enter the magnitude as a number, for example 2.5.';
    return null;
  }
  if (magnitude < MAGNITUDE_MIN || magnitude > MAGNITUDE_MAX) {
    errors.minMagnitude = `Enter a magnitude from ${MAGNITUDE_MIN} to ${MAGNITUDE_MAX}.`;
    return null;
  }
  if (countDecimals(text) > 1) {
    errors.minMagnitude = 'Use only one digit after the decimal point, for example 2.5.';
    return null;
  }
  return magnitude;
}

function checkLimit(values, errors) {
  const limit = parseNumber(clean(values.limit));
  if (!ALLOWED_LIMITS.includes(limit)) {
    errors.limit = 'Choose 100, 250 or 500 events.';
    return null;
  }
  return limit;
}

// Checks one date field alone: required, real date, not in the future.
// Returns the day number, or null after writing an error.
function checkOneDate(values, errors, field, label, todayDay) {
  const text = clean(values[field]);
  if (text === '') {
    errors[field] = `Choose the ${label} date.`;
    return null;
  }
  const day = parseDay(text);
  if (day === null) {
    errors[field] = `Enter the ${label} date as YYYY-MM-DD.`;
    return null;
  }
  if (day > todayDay) {
    errors[field] = `The ${label} date cannot be in the future.`;
    return null;
  }
  return day;
}

// Checks both dates, then the rules that need both: order and length of the period.
function checkDates(values, errors, today) {
  const todayDay = localToday(today);
  const startDay = checkOneDate(values, errors, 'startDate', 'start', todayDay);
  const endDay = checkOneDate(values, errors, 'endDate', 'end', todayDay);
  if (startDay === null || endDay === null) return false;

  if (startDay > endDay) {
    errors.endDate = 'The end date must be the same as or after the start date.';
    return false;
  }
  if (endDay - startDay > MAX_RANGE_DAYS) {
    errors.endDate = `The period cannot be longer than ${MAX_RANGE_DAYS} days.`;
    return false;
  }
  return true;
}

// Main function. values: the strings from the form. today: injected so tests can fix the date.
// Returns { ok, errors, params }. errors is keyed by field name. params is null when ok is false.
export function validateForm(values, today = new Date()) {
  const errors = {};
  const city = checkCity(values, errors);
  const radiusKm = checkRadius(values, errors);
  const minMagnitude = checkMagnitude(values, errors);
  const datesOk = checkDates(values, errors, today);
  const limit = checkLimit(values, errors);

  const ok = Object.keys(errors).length === 0 && datesOk;
  const params = ok
    ? {
        city,
        radiusKm,
        minMagnitude,
        startDate: clean(values.startDate),
        endDate: clean(values.endDate),
        limit,
      }
    : null;

  return { ok, errors, params };
}
