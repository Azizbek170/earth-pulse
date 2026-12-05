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
  haversineKm,
  layoutMarkers,
  markerRadius,
  panViewport,
  projectLonLat,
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
