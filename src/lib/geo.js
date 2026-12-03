/*
 * File: src/lib/geo.js - map projection, distance, marker size, depth class and stats
 * Authors: Adil
 * Course: PED 379
 * Midterm 2 Project
 */

const EARTH_RADIUS_KM = 6371;

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

// Great-circle distance between two points, in kilometers (haversine formula).
export function haversineKm(lat1, lon1, lat2, lon2) {
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a));
}

// Converts longitude and latitude to a point on an equirectangular map
// (the map image covers -180..180 and -90..90). x grows to the east, y grows to the south.
export function projectLonLat(lon, lat, width, height) {
  return {
    x: ((lon + 180) / 360) * width,
    y: ((90 - lat) / 180) * height,
  };
}

// Marker radius in map units. Magnitude is already a logarithmic scale,
// so a linear radius is enough. A negative magnitude gets the smallest marker.
export function markerRadius(magnitude) {
  return 4 + 2 * Math.max(0, magnitude);
}

// CSS class for the depth band. The colors and outlines are defined in styles.css.
// A missing depth (null) is shown as shallow.
export function depthClass(depthKm) {
  if (depthKm >= 300) return 'depth-deep';
  if (depthKm >= 70) return 'depth-medium';
  return 'depth-shallow';
}

function pickBest(events, field, isBetter) {
  let best = null;
  for (const event of events) {
    const value = event[field];
    if (!Number.isFinite(value)) continue;
    if (best === null || isBetter(value, best[field])) best = event;
  }
  return best;
}

// Statistics for the result list. Events with a missing value are skipped for that value.
// strongest and closest are Event objects. They are null only when the list is empty:
// if no event has a value, the first event is used, so the page never reads null.
export function computeStats(events) {
  const depths = events.map((event) => event.depthKm).filter(Number.isFinite);
  const avgDepthKm =
    depths.length === 0
      ? null
      : Math.round((depths.reduce((sum, depth) => sum + depth, 0) / depths.length) * 10) / 10;

  return {
    count: events.length,
    strongest: pickBest(events, 'magnitude', (a, b) => a > b) ?? events[0] ?? null,
    closest: pickBest(events, 'distanceKm', (a, b) => a < b) ?? events[0] ?? null,
    avgDepthKm,
  };
}
