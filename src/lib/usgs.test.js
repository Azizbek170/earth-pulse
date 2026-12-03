/*
 * File: src/lib/usgs.test.js - tests for the USGS client (fetch is replaced by a fake)
 * Authors: Adil
 * Course: PED 379
 * Midterm 2 Project
 */
import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { buildUrl, fetchEarthquakes, normalize } from './usgs.js';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

const almaty = { name: 'Almaty', lat: 43.23, lon: 76.95 };
const params = {
  city: almaty,
  radiusKm: 1000,
  minMagnitude: 3,
  startDate: '2026-10-28',
  endDate: '2026-11-27',
  limit: 100,
};

function feature(id, mag, lon, lat, depth) {
  return {
    type: 'Feature',
    id,
    properties: { mag, place: `Place ${id}`, time: 1700000000000, url: `https://example.test/${id}` },
    geometry: { type: 'Point', coordinates: [lon, lat, depth] },
  };
}

function fakeResponse(status, body) {
  return {
    status,
    ok: status >= 200 && status < 300,
    json: async () => {
      if (body === undefined) throw new SyntaxError('Unexpected end of JSON input');
      return body;
    },
  };
}

test('buildUrl sets all parameters and adds one day to the end date', () => {
  const url = new URL(buildUrl(params));
  assert.equal(url.origin + url.pathname, 'https://earthquake.usgs.gov/fdsnws/event/1/query');
  const q = url.searchParams;
  assert.equal(q.get('format'), 'geojson');
  assert.equal(q.get('starttime'), '2026-10-28');
  assert.equal(q.get('endtime'), '2026-11-28');
  assert.equal(q.get('minmagnitude'), '3');
  assert.equal(q.get('latitude'), '43.23');
  assert.equal(q.get('longitude'), '76.95');
  assert.equal(q.get('maxradiuskm'), '1000');
  assert.equal(q.get('limit'), '100');
  assert.equal(q.get('orderby'), 'time');
});

test('buildUrl moves the end date over a month and a year boundary', () => {
  const url = new URL(buildUrl({ ...params, endDate: '2026-12-31' }));
  assert.equal(url.searchParams.get('endtime'), '2027-01-01');
});

test('normalize reads [lon, lat, depth] and computes the distance', () => {
  const event = normalize(feature('a', 4.5, 77.0, 43.5, 12.3), almaty);
  assert.equal(event.id, 'a');
  assert.equal(event.magnitude, 4.5);
  assert.equal(event.lon, 77.0);
  assert.equal(event.lat, 43.5);
  assert.equal(event.depthKm, 12.3);
  assert.equal(event.time, 1700000000000);
  assert.equal(event.url, 'https://example.test/a');
  assert.ok(event.distanceKm > 25 && event.distanceKm < 40);
});

test('normalize keeps a missing magnitude as null', () => {
  assert.equal(normalize(feature('a', null, 77, 43, 10), almaty).magnitude, null);
});

test('200 with two features returns two events', async () => {
  const body = { features: [feature('a', 4.5, 77, 43.5, 10), feature('b', 3.1, 70, 40, 350)] };
  globalThis.fetch = async () => fakeResponse(200, body);
  const events = await fetchEarthquakes(params, new AbortController().signal);
  assert.equal(events.length, 2);
  assert.deepEqual(events.map((e) => e.id), ['a', 'b']);
});

test('200 with an empty features list returns an empty list', async () => {
  globalThis.fetch = async () => fakeResponse(200, { type: 'FeatureCollection', features: [] });
  assert.deepEqual(await fetchEarthquakes(params, new AbortController().signal), []);
});

test('204 returns an empty list and never reads the body', async () => {
  let jsonCalled = false;
  globalThis.fetch = async () => ({
    status: 204,
    ok: true,
    json: async () => {
      jsonCalled = true;
      throw new SyntaxError('no body');
    },
  });
  assert.deepEqual(await fetchEarthquakes(params, new AbortController().signal), []);
  assert.equal(jsonCalled, false);
});

for (const status of [400, 500]) {
  test(`HTTP ${status} throws an error with kind "http"`, async () => {
    globalThis.fetch = async () => fakeResponse(status, {});
    await assert.rejects(fetchEarthquakes(params, new AbortController().signal), {
      kind: 'http',
      status,
    });
  });
}

test('invalid JSON throws an error with kind "parse"', async () => {
  globalThis.fetch = async () => fakeResponse(200, undefined);
  await assert.rejects(fetchEarthquakes(params, new AbortController().signal), { kind: 'parse' });
});

test('a network failure throws an error with kind "network"', async () => {
  globalThis.fetch = async () => {
    throw new TypeError('fetch failed');
  };
  await assert.rejects(fetchEarthquakes(params, new AbortController().signal), {
    kind: 'network',
  });
});

test('aborting the request throws an error with kind "abort"', async () => {
  globalThis.fetch = (url, { signal }) =>
    new Promise((resolve, reject) => {
      signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
    });
  const controller = new AbortController();
  const pending = fetchEarthquakes(params, controller.signal);
  controller.abort();
  await assert.rejects(pending, { kind: 'abort' });
});

test('abort while the body is being read throws "abort"', async () => {
  const controller = new AbortController();
  globalThis.fetch = async () => ({
    status: 200,
    ok: true,
    json: async () => {
      controller.abort();
      return { features: [feature('a', 4, 77, 43, 10)] };
    },
  });
  await assert.rejects(fetchEarthquakes(params, controller.signal), { kind: 'abort' });
});
