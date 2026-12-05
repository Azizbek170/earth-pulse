/*
 * File: src/lib/geo.test.js - tests for the geo math and the statistics
 * Authors: Adil
 * Course: PED 379
 * Midterm 2 Project
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  clampViewport,
  computeStats,
  depthClass,
  fitBounds,
  haversineKm,
  layoutMarkers,
  markerRadius,
  panViewport,
  projectLonLat,
  radiusOutlinePath,
  radiusPolygonPoints,
  zoomViewport,
} from './geo.js';

test('projection: (0, 0) is the center of a 1000 x 500 map', () => {
  assert.deepEqual(projectLonLat(0, 0, 1000, 500), { x: 500, y: 250 });
});

test('projection: (-180, 90) is the top-left corner', () => {
  assert.deepEqual(projectLonLat(-180, 90, 1000, 500), { x: 0, y: 0 });
});

test('projection: (180, -90) is the bottom-right corner', () => {
  assert.deepEqual(projectLonLat(180, -90, 1000, 500), { x: 1000, y: 500 });
});

test('projection: Almaty is near x = 714, y = 130', () => {
  const { x, y } = projectLonLat(76.95, 43.23, 1000, 500);
  assert.ok(Math.abs(x - 714.0) < 0.5);
  assert.ok(Math.abs(y - 130.2) < 0.5);
});

test('haversine: Almaty to Astana is about 970 km', () => {
  const km = haversineKm(43.238, 76.945, 51.169, 71.449);
  assert.ok(Math.abs(km - 970) < 20, `got ${km}`);
});

test('haversine: the same point has distance 0', () => {
  assert.equal(haversineKm(10, 20, 10, 20), 0);
});

test('markerRadius: 0, 5 and a negative magnitude', () => {
  assert.equal(markerRadius(0), 4);
  assert.equal(markerRadius(5), 14);
  assert.equal(markerRadius(-1.5), 4);
});

test('radius polygon surrounds the city projection', () => {
  const points = radiusPolygonPoints({ lat: 43.23, lon: 76.95 }, 1000, 1000, 500, 4);
  assert.equal(points.split(' ').length, 4);
  const coordinates = points.split(' ').map((point) => point.split(',').map(Number));
  const city = projectLonLat(76.95, 43.23, 1000, 500);
  assert.ok(coordinates[0][1] < city.y);
  assert.ok(coordinates[1][0] > city.x);
  assert.ok(coordinates[2][1] > city.y);
  assert.ok(coordinates[3][0] < city.x);
});

test('viewport helpers stay inside the world and zoom around an anchor', () => {
  const world = { x: 0, y: 0, width: 1000, height: 500 };
  assert.deepEqual(clampViewport({ x: -20, y: 30, width: 1200, height: 600 }, 1000, 500), world);
  assert.deepEqual(zoomViewport(world, 2, 500, 250, 1000, 500), {
    x: 250,
    y: 125,
    width: 500,
    height: 250,
  });
  assert.deepEqual(panViewport({ x: 250, y: 125, width: 500, height: 250 }, 100, -50, 1000, 500), {
    x: 350,
    y: 75,
    width: 500,
    height: 250,
  });
});

test('radiusOutlinePath: one closed shape when the area is inside the map', () => {
  const path = radiusOutlinePath({ lat: 43.23, lon: 76.95 }, 500, 1000, 500);
  assert.equal(path.match(/M/g).length, 1);
  assert.ok(path.endsWith('Z'));
  assert.equal(radiusOutlinePath(null, 500, 1000, 500), '');
});

test('radiusOutlinePath: an area over the date line is cut at the map edges', () => {
  const path = radiusOutlinePath({ lat: 35.69, lon: 139.69 }, 5000, 1000, 500);
  // Several pieces, and no point outside the map: no line goes across the whole map.
  assert.ok(path.match(/M/g).length >= 2);
  const numbers = path.replace(/[MLZ]/g, ' ').trim().split(/\s+/).map(Number);
  for (let i = 0; i < numbers.length; i += 2) {
    assert.ok(numbers[i] >= 0 && numbers[i] <= 1000);
  }
  // Every segment between two points of one piece is short.
  for (const piece of path.split('M').filter(Boolean)) {
    const xs = piece.replace(/[LZ]/g, ' ').trim().split(/\s+/).map(Number).filter((n, i) => i % 2 === 0);
    for (let i = 1; i < xs.length; i++) assert.ok(Math.abs(xs[i] - xs[i - 1]) < 500);
  }
});

test('viewport helpers keep the margin and respect the zoom limit', () => {
  const full = { x: -32, y: -32, width: 1064, height: 564 };
  // The margin lets the viewport go 32 units outside the map, but not further.
  assert.deepEqual(clampViewport({ x: -100, y: -100, width: 2000, height: 2000 }, 1000, 500, 32), full);
  assert.deepEqual(panViewport(full, 50, 50, 1000, 500, 32), full);
  // maxZoom 4 stops at a quarter of the width, even for factor 100.
  const zoomed = zoomViewport(full, 100, 500, 250, 1000, 500, 32, 4);
  assert.equal(zoomed.width, 1064 / 4);
  assert.equal(zoomed.height, 564 / 4);
});

const FIT = { width: 1000, height: 500, margin: 32, maxZoom: 8 };
const WORLD = { x: -32, y: -32, width: 1064, height: 564 };
const fitZoom = (viewport) => 1064 / viewport.width;

// True when every point of the search circle is inside the viewport.
function circleInside(viewport, city, radiusKm) {
  const points = radiusPolygonPoints(city, radiusKm, 1000, 500, 360)
    .split(' ')
    .map((point) => point.split(',').map(Number));
  return points.every(
    ([x, y]) =>
      x >= viewport.x &&
      x <= viewport.x + viewport.width &&
      y >= viewport.y &&
      y <= viewport.y + viewport.height,
  );
}

test('fitBounds: no city or a bad radius shows the whole world', () => {
  assert.deepEqual(fitBounds(null, 500, FIT), WORLD);
  assert.deepEqual(fitBounds({ lat: 43.23, lon: 76.95 }, 0, FIT), WORLD);
  assert.deepEqual(fitBounds({ lat: 43.23, lon: 76.95 }, NaN, FIT), WORLD);
  assert.deepEqual(fitBounds({ lat: NaN, lon: 76.95 }, 500, FIT), WORLD);
});

test('fitBounds: a 2000 km area (Almaty) is fully visible and zoomed in', () => {
  const almaty = { lat: 43.23, lon: 76.95 };
  const view = fitBounds(almaty, 2000, FIT);
  assert.ok(circleInside(view, almaty, 2000));
  assert.ok(fitZoom(view) > 1 && fitZoom(view) < 8);
  // The viewport keeps the aspect ratio of the frame.
  assert.ok(Math.abs(view.width / view.height - 1064 / 564) < 1e-9);
});

test('fitBounds: a 500 km area (Almaty) is fully visible, at the zoom limit', () => {
  const almaty = { lat: 43.23, lon: 76.95 };
  const view = fitBounds(almaty, 500, FIT);
  assert.ok(circleInside(view, almaty, 500));
  assert.equal(fitZoom(view), 8);
});

test('fitBounds: radius 50 is limited by the zoom limit and centered on the city', () => {
  const almaty = { lat: 43.23, lon: 76.95 };
  const view = fitBounds(almaty, 50, FIT);
  assert.equal(fitZoom(view), 8);
  const city = projectLonLat(almaty.lon, almaty.lat, 1000, 500);
  assert.ok(Math.abs(view.x + view.width / 2 - city.x) < 1e-9);
  assert.ok(Math.abs(view.y + view.height / 2 - city.y) < 1e-9);
  assert.ok(circleInside(view, almaty, 50));
});

test('fitBounds: radius 5000 around Tokyo crosses the date line, so the world is shown', () => {
  assert.deepEqual(fitBounds({ lat: 35.69, lon: 139.69 }, 5000, FIT), WORLD);
});

test('fitBounds: high latitudes', () => {
  // Tromso: the longitude range is much wider than the latitude range.
  const tromso = { lat: 69.65, lon: 18.96 };
  const view = fitBounds(tromso, 500, FIT);
  assert.ok(circleInside(view, tromso, 500));
  // The area touches the pole: the whole world.
  assert.deepEqual(fitBounds({ lat: 85, lon: 10 }, 1000, FIT), WORLD);
  assert.deepEqual(fitBounds({ lat: -80, lon: 10 }, 1500, FIT), WORLD);
});

test('fitBounds: near longitude 180 and -180', () => {
  // 100 km from the city to the date line is about 0.9 degrees: the box fits.
  const near = { lat: 0, lon: 178 };
  const view = fitBounds(near, 100, FIT);
  assert.ok(circleInside(view, near, 100));
  assert.ok(view.x + view.width <= 1000 + 32 + 1e-9);
  // The area crosses the date line: the whole world.
  assert.deepEqual(fitBounds({ lat: 0, lon: 179.5 }, 100, FIT), WORLD);
  assert.deepEqual(fitBounds({ lat: 0, lon: -179.5 }, 100, FIT), WORLD);
});

test('fitBounds: the viewport never leaves the map and its margin', () => {
  for (const [lat, lon, radius] of [[43.23, 76.95, 50], [-33.9, 151.2, 5000], [64.1, -21.9, 300], [0, 0, 5000], [-54.8, -68.3, 800]]) {
    const view = fitBounds({ lat, lon }, radius, FIT);
    assert.ok(view.x >= -32 - 1e-9 && view.y >= -32 - 1e-9);
    assert.ok(view.x + view.width <= 1032 + 1e-9);
    assert.ok(view.y + view.height <= 532 + 1e-9);
  }
});

test('layoutMarkers separates overlapping events deterministically', () => {
  const events = [
    { id: 'a', lon: 10, lat: 20, magnitude: 4 },
    { id: 'b', lon: 10, lat: 20, magnitude: 3 },
  ];
  const first = layoutMarkers(events, 1000, 500);
  const second = layoutMarkers(events, 1000, 500);
  assert.deepEqual(first, second);
  assert.notDeepEqual(first[0].x, first[1].x);
  assert.ok(Math.hypot(first[0].x - first[1].x, first[0].y - first[1].y) >= first[0].radius + first[1].radius + 4);
});

test('depthClass: band borders', () => {
  assert.equal(depthClass(0), 'depth-shallow');
  assert.equal(depthClass(69.9), 'depth-shallow');
  assert.equal(depthClass(70), 'depth-medium');
  assert.equal(depthClass(299.9), 'depth-medium');
  assert.equal(depthClass(300), 'depth-deep');
  assert.equal(depthClass(650), 'depth-deep');
});

test('computeStats: empty list', () => {
  assert.deepEqual(computeStats([]), {
    count: 0,
    strongest: null,
    closest: null,
    avgDepthKm: null,
  });
});

test('computeStats: three events', () => {
  const a = { id: 'a', magnitude: 4.1, depthKm: 10, distanceKm: 300 };
  const b = { id: 'b', magnitude: 5.2, depthKm: 25.5, distanceKm: 120 };
  const c = { id: 'c', magnitude: 3.0, depthKm: 100, distanceKm: 500 };
  const stats = computeStats([a, b, c]);
  assert.equal(stats.count, 3);
  assert.equal(stats.strongest, b);
  assert.equal(stats.closest, b);
  assert.equal(stats.avgDepthKm, 45.2); // (10 + 25.5 + 100) / 3 = 45.17
});

test('computeStats: events with a null magnitude or depth are skipped for that value', () => {
  const a = { id: 'a', magnitude: null, depthKm: null, distanceKm: 50 };
  const b = { id: 'b', magnitude: 3.2, depthKm: 20, distanceKm: 90 };
  const stats = computeStats([a, b]);
  assert.equal(stats.count, 2);
  assert.equal(stats.strongest, b);
  assert.equal(stats.closest, a);
  assert.equal(stats.avgDepthKm, 20);
});

test('computeStats: all magnitudes missing still gives an Event for strongest', () => {
  const only = { id: 'a', magnitude: null, depthKm: 5, distanceKm: 1 };
  assert.equal(computeStats([only]).strongest, only);
});
