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

function destinationPoint(lat, lon, distanceKm, bearing) {
  const angularDistance = distanceKm / EARTH_RADIUS_KM;
  const latitude = toRadians(lat);
  const longitude = toRadians(lon);
  const bearingRadians = toRadians(bearing);
  const destinationLatitude = Math.asin(
    Math.sin(latitude) * Math.cos(angularDistance) +
      Math.cos(latitude) * Math.sin(angularDistance) * Math.cos(bearingRadians),
  );
  const destinationLongitude =
    longitude +
    Math.atan2(
      Math.sin(bearingRadians) * Math.sin(angularDistance) * Math.cos(latitude),
      Math.cos(angularDistance) - Math.sin(latitude) * Math.sin(destinationLatitude),
    );
  const normalizedLongitude = ((destinationLongitude * 180) / Math.PI + 540) % 360 - 180;
  return { lat: (destinationLatitude * 180) / Math.PI, lon: normalizedLongitude };
}

export function radiusPolygonPoints(city, radiusKm, width, height, steps = 72) {
  if (!city || !Number.isFinite(radiusKm) || radiusKm <= 0 || steps < 3) return '';
  return Array.from({ length: steps }, (_, index) => {
    const point = destinationPoint(city.lat, city.lon, radiusKm, (index / steps) * 360);
    const projected = projectLonLat(point.lon, point.lat, width, height);
    return `${projected.x},${projected.y}`;
  }).join(' ');
}

export function clampViewport(viewport, width, height) {
  const nextWidth = Math.min(width, Math.max(1, viewport.width));
  const nextHeight = Math.min(height, Math.max(1, viewport.height));
  return {
    x: Math.min(width - nextWidth, Math.max(0, viewport.x)),
    y: Math.min(height - nextHeight, Math.max(0, viewport.y)),
    width: nextWidth,
    height: nextHeight,
  };
}

export function zoomViewport(viewport, factor, anchorX, anchorY, width, height) {
  if (!Number.isFinite(factor) || factor <= 0) return clampViewport(viewport, width, height);
  const nextWidth = viewport.width / factor;
  const nextHeight = viewport.height / factor;
  const nextX = anchorX - (anchorX - viewport.x) / factor;
  const nextY = anchorY - (anchorY - viewport.y) / factor;
  return clampViewport(
    { x: nextX, y: nextY, width: nextWidth, height: nextHeight },
    width,
    height,
  );
}

export function panViewport(viewport, dx, dy, width, height) {
  return clampViewport({ ...viewport, x: viewport.x + dx, y: viewport.y + dy }, width, height);
}

const OFFSET_DIRECTIONS = [
  [0, 0],
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [-1, 1],
  [1, -1],
  [-1, -1],
  [2, 0],
  [-2, 0],
  [0, 2],
  [0, -2],
  [2, 2],
  [-2, 2],
  [2, -2],
  [-2, -2],
];

export function layoutMarkers(events, width, height, gap = 4) {
  const placed = [];
  const ordered = [...events].sort((a, b) => (b.magnitude ?? 0) - (a.magnitude ?? 0));
  for (const event of ordered) {
    const anchor = projectLonLat(event.lon, event.lat, width, height);
    const radius = markerRadius(event.magnitude ?? 0);
    let position = anchor;
    for (const [directionX, directionY] of OFFSET_DIRECTIONS) {
      const candidate = { x: anchor.x + directionX * (radius + gap), y: anchor.y + directionY * (radius + gap) };
      const clear = placed.every((item) => {
        const distance = Math.hypot(candidate.x - item.x, candidate.y - item.y);
        return distance >= radius + item.radius + gap;
      });
      if (clear) {
        position = candidate;
        break;
      }
    }
    const marker = { event, x: position.x, y: position.y, anchorX: anchor.x, anchorY: anchor.y, radius };
    placed.push(marker);
  }
  return placed;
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
