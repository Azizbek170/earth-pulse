/*
 * File: src/lib/validators.test.js - tests for validateForm (node:test, no extra packages)
 * Authors: Birzhan
 * Course: PED 379
 * Midterm 2 Project
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { validateForm } from './validators.js';

// A fixed "today" so the tests give the same result every day. Month 11 is December.
const TODAY = new Date(2026, 11, 15, 10, 30);

// A form that is fully valid. Each test changes only the field it wants to check.
const VALID = {
  cityName: 'Almaty',
  radiusKm: '500',
  minMagnitude: '2.5',
  startDate: '2026-11-15',
  endDate: '2026-12-15',
  limit: '100',
};

function run(changes) {
  return validateForm({ ...VALID, ...changes }, TODAY);
}

// Checks that exactly one field has an error and that params is null.
function assertOnlyError(result, field) {
  assert.equal(result.ok, false);
  assert.equal(result.params, null);
  assert.deepEqual(Object.keys(result.errors), [field]);
  assert.ok(result.errors[field].length > 0);
}

test('valid form returns ok and params with the right types', () => {
  const result = validateForm(VALID, TODAY);
  assert.equal(result.ok, true);
  assert.deepEqual(result.errors, {});
  assert.deepEqual(result.params, {
    city: { name: 'Almaty', lat: 43.23, lon: 76.95 },
    radiusKm: 500,
    minMagnitude: 2.5,
    startDate: '2026-11-15',
    endDate: '2026-12-15',
    limit: 100,
  });
});

test('empty form gives an error for every required field and no crash', () => {
  const empty = { cityName: '', radiusKm: '', minMagnitude: '', startDate: '', endDate: '', limit: '' };
  const result = validateForm(empty, TODAY);
  assert.equal(result.ok, false);
  assert.equal(result.params, null);
  assert.deepEqual(Object.keys(result.errors).sort(), [
    'cityName',
    'endDate',
    'limit',
    'minMagnitude',
    'radiusKm',
    'startDate',
  ]);
});

test('missing values do not crash', () => {
  const result = validateForm({}, TODAY);
  assert.equal(result.ok, false);
  assert.equal(result.params, null);
});

// ---- city ----

test('city: every city from the list is accepted', () => {
  for (const cityName of ['Almaty', 'Tokyo', 'Los Angeles', 'Jakarta']) {
    assert.equal(run({ cityName }).ok, true, cityName);
  }
});

test('city: empty, unknown and wrong-case names are rejected', () => {
  assertOnlyError(run({ cityName: '' }), 'cityName');
  assertOnlyError(run({ cityName: 'Atlantis' }), 'cityName');
  assertOnlyError(run({ cityName: 'almaty' }), 'cityName');
});

// ---- radius ----

test('radius: boundaries 50 and 5000 are valid', () => {
  assert.equal(run({ radiusKm: '50' }).params.radiusKm, 50);
  assert.equal(run({ radiusKm: '5000' }).params.radiusKm, 5000);
});

test('radius: 49 and 5001 are rejected', () => {
  assertOnlyError(run({ radiusKm: '49' }), 'radiusKm');
  assertOnlyError(run({ radiusKm: '5001' }), 'radiusKm');
});

test('radius: empty, spaces, text, exponent and negative values are rejected', () => {
  for (const radiusKm of ['', '   ', 'abc', '1e3', '-100', '5e2', '12abc', '1,5']) {
    assertOnlyError(run({ radiusKm }), 'radiusKm');
  }
});

test('radius: spaces around a valid number are trimmed', () => {
  assert.equal(run({ radiusKm: ' 500 ' }).params.radiusKm, 500);
});

// ---- minimum magnitude ----

test('magnitude: boundaries 0 and 10 are valid', () => {
  assert.equal(run({ minMagnitude: '0' }).params.minMagnitude, 0);
  assert.equal(run({ minMagnitude: '10' }).params.minMagnitude, 10);
  assert.equal(run({ minMagnitude: '10.0' }).params.minMagnitude, 10);
  assert.equal(run({ minMagnitude: '0.1' }).params.minMagnitude, 0.1);
});

test('magnitude: -0.1 and 10.1 are rejected', () => {
  assertOnlyError(run({ minMagnitude: '-0.1' }), 'minMagnitude');
  assertOnlyError(run({ minMagnitude: '10.1' }), 'minMagnitude');
});

test('magnitude: more than one decimal digit is rejected', () => {
  assertOnlyError(run({ minMagnitude: '3.55' }), 'minMagnitude');
  assertOnlyError(run({ minMagnitude: '2.50' }), 'minMagnitude');
});

test('magnitude: empty, spaces, text, exponent are rejected', () => {
  for (const minMagnitude of ['', '  ', 'abc', '1e1', '-', '.5', '5.']) {
    assertOnlyError(run({ minMagnitude }), 'minMagnitude');
  }
});

// ---- dates ----

test('dates: start and end can both be today', () => {
  const result = run({ startDate: '2026-12-15', endDate: '2026-12-15' });
  assert.equal(result.ok, true);
});

test('dates: tomorrow is rejected for the end date and for the start date', () => {
  assertOnlyError(run({ endDate: '2026-12-16' }), 'endDate');
  const result = run({ startDate: '2026-12-16', endDate: '2026-12-16' });
  assert.equal(result.ok, false);
  assert.ok(result.errors.startDate);
  assert.ok(result.errors.endDate);
});

test('dates: a period of exactly 365 days is valid', () => {
  // 2025-12-15 to 2026-12-15 is 365 days.
  assert.equal(run({ startDate: '2025-12-15', endDate: '2026-12-15' }).ok, true);
});

test('dates: a period of 366 days is rejected', () => {
  assertOnlyError(run({ startDate: '2025-12-14', endDate: '2026-12-15' }), 'endDate');
});

test('dates: a period across a leap day is counted in real days', () => {
  // 2024-01-01 to 2024-12-31 is 365 days (2024 is a leap year). It is allowed.
  assert.equal(
    validateForm({ ...VALID, startDate: '2024-01-01', endDate: '2024-12-31' }, new Date(2026, 0, 1)).ok,
    true,
  );
  // One day more is 366 days. It is rejected.
  assertOnlyError(
    validateForm({ ...VALID, startDate: '2023-12-31', endDate: '2024-12-31' }, new Date(2026, 0, 1)),
    'endDate',
  );
});

test('dates: start after end is rejected', () => {
  assertOnlyError(run({ startDate: '2026-12-10', endDate: '2026-12-09' }), 'endDate');
});

test('dates: empty values are rejected', () => {
  assertOnlyError(run({ startDate: '' }), 'startDate');
  assertOnlyError(run({ endDate: '' }), 'endDate');
  assertOnlyError(run({ startDate: '   ' }), 'startDate');
});

test('dates: wrong format and impossible dates are rejected', () => {
  for (const startDate of ['abc', '15-12-2026', '2026/12/01', '2026-13-01', '2026-02-30', '2026-2-3']) {
    assertOnlyError(run({ startDate }), 'startDate');
  }
});

test('dates: a leap day is valid only in a leap year', () => {
  assert.equal(run({ startDate: '2024-02-29', endDate: '2024-03-01' }).ok, true);
  assertOnlyError(run({ startDate: '2025-02-29', endDate: '2025-03-01' }), 'startDate');
});

test('dates: "today" uses the local calendar date, not the time of day', () => {
  const lateEvening = new Date(2026, 11, 15, 23, 59, 59);
  const earlyMorning = new Date(2026, 11, 15, 0, 0, 1);
  for (const now of [lateEvening, earlyMorning]) {
    assert.equal(validateForm({ ...VALID, endDate: '2026-12-15' }, now).ok, true);
    assert.equal(validateForm({ ...VALID, endDate: '2026-12-16' }, now).ok, false);
  }
});

test('dates: the default "today" is the real current date', () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const todayText = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const result = validateForm({ ...VALID, startDate: todayText, endDate: todayText });
  assert.equal(result.ok, true);
});

// ---- limit ----

test('limit: 100, 250 and 500 are valid and become numbers', () => {
  for (const limit of [100, 250, 500]) {
    assert.equal(run({ limit: String(limit) }).params.limit, limit);
  }
});

test('limit: other values are rejected', () => {
  for (const limit of ['', '0', '99', '101', '1000', '20000', 'abc', '1e2', '-100']) {
    assertOnlyError(run({ limit }), 'limit');
  }
});

// ---- several errors at once ----

test('several wrong fields give several errors, keyed by field name', () => {
  const result = run({ cityName: '', radiusKm: '20', minMagnitude: '12', endDate: '2027-01-15' });
  assert.equal(result.ok, false);
  assert.equal(result.params, null);
  assert.deepEqual(Object.keys(result.errors).sort(), ['cityName', 'endDate', 'minMagnitude', 'radiusKm']);
});
