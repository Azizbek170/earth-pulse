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

function radiusPoints(city, radiusKm, width, height, steps) {
  return Array.from({ length: steps }, (_, index) => {
    const point = destinationPoint(city.lat, city.lon, radiusKm, (index / steps) * 360);
    return projectLonLat(point.lon, point.lat, width, height);
  });
}

export function radiusPolygonPoints(city, radiusKm, width, height, steps = 72) {
  if (!city || !Number.isFinite(radiusKm) || radiusKm <= 0 || steps < 3) return '';
  return radiusPoints(city, radiusKm, width, height, steps)
    .map(({ x, y }) => `${x},${y}`)
    .join(' ');
}

// The outline of the search area as SVG path data. The map does not wrap around, so an area
// that crosses the date line (longitude 180) is cut there: each piece ends at the map edge
// and the next piece starts at the opposite edge. Without this, the outline would draw
// a long line across the whole map.
export function radiusOutlinePath(city, radiusKm, width, height, steps = 72) {
  if (!city || !Number.isFinite(radiusKm) || radiusKm <= 0 || steps < 3) return '';
  const points = radiusPoints(city, radiusKm, width, height, steps);
  const format = (n) => Math.round(n * 100) / 100;
  const toText = (piece) => `M${piece.map(({ x, y }) => `${format(x)} ${format(y)}`).join(' L')} Z`;
  const jumps = (from, to) => Math.abs(to.x - from.x) > width / 2;

  const firstJump = points.findIndex((point, index) => jumps(point, points[(index + 1) % steps]));
  if (firstJump === -1) return toText(points);

  // Where the line from "from" to "to" meets the map edge, as two points: one on the edge
  // it leaves and one on the opposite edge, where the next piece starts.
  function crossing(from, to) {
    const leavingX = from.x > width / 2 ? width : 0;
    const enteringX = leavingX === width ? 0 : width;
    const unwrappedToX = to.x + (leavingX === width ? width : -width);
    const y = from.y + ((to.y - from.y) * (leavingX - from.x)) / (unwrappedToX - from.x);
    return { leaving: { x: leavingX, y }, entering: { x: enteringX, y } };
  }

  // Start right after a jump. The last step back to the first point is then a jump too.
  const ordered = [...points.slice(firstJump + 1), ...points.slice(0, firstJump + 1)];
  const pieces = [];
  let current = [ordered[0]];
  for (let index = 1; index < ordered.length; index++) {
    if (jumps(ordered[index - 1], ordered[index])) {
      const edge = crossing(ordered[index - 1], ordered[index]);
      current.push(edge.leaving);
      pieces.push(current);
      current = [edge.entering];
    }
    current.push(ordered[index]);
  }
  const closing = crossing(ordered[ordered.length - 1], ordered[0]);
  current.push(closing.leaving);
  pieces.push(current);
  pieces[0].unshift(closing.entering);
  return pieces.map(toText).join(' ');
}

// A viewport is the visible part of the map: { x, y, width, height } in map units.
// The map is width x height units. "margin" is extra room around it, so a marker on
// the edge (for example on the date line) is not cut off. The visible part never leaves
// the area from -margin to width + margin (and the same for y).
export function clampViewport(viewport, width, height, margin = 0) {
  const fullWidth = width + 2 * margin;
  const fullHeight = height + 2 * margin;
  const nextWidth = Math.min(fullWidth, Math.max(1, viewport.width));
  const nextHeight = Math.min(fullHeight, Math.max(1, viewport.height));
  return {
    x: Math.min(width + margin - nextWidth, Math.max(0 - margin, viewport.x)),
    y: Math.min(height + margin - nextHeight, Math.max(0 - margin, viewport.y)),
    width: nextWidth,
    height: nextHeight,
  };
}

// Zoom around the point (anchorX, anchorY): that point stays under the same pixel.
// factor 2 shows half of the width. maxZoom limits how far we can go in:
// zoom 1 is the whole area (with the margin), zoom 8 is one eighth of its width.
export function zoomViewport(
  viewport,
  factor,
  anchorX,
  anchorY,
  width,
  height,
  margin = 0,
  maxZoom = Infinity,
) {
  if (!Number.isFinite(factor) || factor <= 0) {
    return clampViewport(viewport, width, height, margin);
  }
  const minWidth = (width + 2 * margin) / maxZoom;
  const safeFactor = Math.min(factor, viewport.width / minWidth);
  const nextWidth = viewport.width / safeFactor;
  const nextHeight = viewport.height / safeFactor;
  const nextX = anchorX - (anchorX - viewport.x) / safeFactor;
  const nextY = anchorY - (anchorY - viewport.y) / safeFactor;
  return clampViewport(
    { x: nextX, y: nextY, width: nextWidth, height: nextHeight },
    width,
    height,
    margin,
  );
}

export function panViewport(viewport, dx, dy, width, height, margin = 0) {
  return clampViewport(
    { ...viewport, x: viewport.x + dx, y: viewport.y + dy },
    width,
    height,
    margin,
  );
}

const KM_PER_DEGREE = 111.32;

// The viewport that shows the whole search area of a city: a circle of radiusKm.
// options: { width, height, margin, maxZoom, padding }
//   padding: extra room around the area, as a share of its size (0.15 = 15% on each side).
//   maxZoom: the picture is 2048 px wide. At 8x each picture pixel is about 4 screen
//     pixels, so a bigger zoom would only show a blurry picture.
// The area is a box: radiusKm / 111.32 degrees of latitude, and
// radiusKm / (111.32 * cos(latitude)) degrees of longitude. It is a little smaller than the
// true circle far from the equator, and the padding covers that.
// The whole world (zoom 1) is returned when one box cannot show the area: the area touches
// a pole, or it crosses the date line (the map does not wrap around), or the input is bad.
export function fitBounds(city, radiusKm, options) {
  const { width, height, margin = 0, maxZoom = 8, padding = 0.15 } = options;
  const world = { x: -margin, y: -margin, width: width + 2 * margin, height: height + 2 * margin };
  if (!city || !Number.isFinite(city.lat) || !Number.isFinite(city.lon)) return world;
  if (!Number.isFinite(radiusKm) || radiusKm <= 0) return world;

  const latDelta = radiusKm / KM_PER_DEGREE;
  const cosLat = Math.cos(toRadians(city.lat));
  if (Math.abs(city.lat) + latDelta >= 90 || cosLat < 0.01) return world;
  const lonDelta = radiusKm / (KM_PER_DEGREE * cosLat);
  if (city.lon - lonDelta < -180 || city.lon + lonDelta > 180) return world;

  const grow = 1 + padding;
  const topLeft = projectLonLat(city.lon - lonDelta * grow, city.lat + latDelta * grow, width, height);
  const bottomRight = projectLonLat(city.lon + lonDelta * grow, city.lat - latDelta * grow, width, height);
  const aspect = world.width / world.height;
  const boxWidth = bottomRight.x - topLeft.x;
  const boxHeight = bottomRight.y - topLeft.y;

  // The viewport keeps the aspect ratio of the frame, so it is as wide as the box needs,
  // but not wider than the world and not narrower than the zoom limit allows.
  const viewWidth = Math.min(
    world.width,
    Math.max(boxWidth, boxHeight * aspect, world.width / maxZoom),
  );
  const viewHeight = viewWidth / aspect;
  const centerX = (topLeft.x + bottomRight.x) / 2;
  const centerY = (topLeft.y + bottomRight.y) / 2;
  return clampViewport(
    { x: centerX - viewWidth / 2, y: centerY - viewHeight / 2, width: viewWidth, height: viewHeight },
    width,
    height,
    margin,
  );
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
