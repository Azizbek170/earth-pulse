/*
 * File: src/lib/usgs.js - client for the USGS Earthquake Catalog API
 * Authors: Adil
 * Course: PED 379
 * Midterm 2 Project
 */
import { haversineKm } from './geo.js';

const ENDPOINT = 'https://earthquake.usgs.gov/fdsnws/event/1/query';

// Error with a "kind" so the UI can choose a message:
//   "http"    - the server answered with an error status (see error.status)
//   "network" - the request could not be sent or no answer came back
//   "abort"   - we cancelled the request on purpose
//   "parse"   - the answer was not valid JSON
export class UsgsError extends Error {
  constructor(kind, message, status = null) {
    super(message);
    this.name = 'UsgsError';
    this.kind = kind;
    this.status = status;
  }
}

// USGS reads "endtime=2026-11-27" as the start of that day (00:00 UTC),
// so we send the next day to include the whole end date.
// The math is done in UTC, so the local time zone cannot shift the day.
function nextDay(dateText) {
  const date = new Date(`${dateText}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

// params: { city: { name, lat, lon }, radiusKm, minMagnitude, startDate, endDate, limit }
export function buildUrl(params) {
  const query = new URLSearchParams({
    format: 'geojson',
    starttime: params.startDate,
    endtime: nextDay(params.endDate),
    minmagnitude: String(params.minMagnitude),
    latitude: String(params.city.lat),
    longitude: String(params.city.lon),
    maxradiuskm: String(params.radiusKm),
    limit: String(params.limit),
    orderby: 'time',
  });
  return `${ENDPOINT}?${query.toString()}`;
}

function numberOrNull(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

// Turns one GeoJSON feature into an Event.
// GeoJSON coordinates are [longitude, latitude, depth in km].
// USGS time is in milliseconds since 1970.
export function normalize(feature, city) {
  const [lon, lat, depth] = feature.geometry.coordinates;
  const props = feature.properties;
  return {
    id: feature.id,
    magnitude: numberOrNull(props.mag), // USGS can send null
    place: props.place || 'Unknown place',
    time: props.time,
    depthKm: numberOrNull(depth),
    lat,
    lon,
    url: props.url,
    distanceKm: haversineKm(city.lat, city.lon, lat, lon),
  };
}

function hasPosition(feature) {
  const coordinates = feature?.geometry?.coordinates;
  return (
    Array.isArray(coordinates) &&
    Number.isFinite(coordinates[0]) &&
    Number.isFinite(coordinates[1])
  );
}

function abortError() {
  return new UsgsError('abort', 'The request was cancelled.');
}

// Loads earthquakes. Returns an array of Event objects (it can be empty).
// Throws UsgsError. The signal comes from an AbortController.
export async function fetchEarthquakes(params, signal) {
  let response;
  try {
    response = await fetch(buildUrl(params), { signal });
  } catch (error) {
    if (signal?.aborted || error?.name === 'AbortError') throw abortError();
    throw new UsgsError('network', 'Could not reach the USGS service.');
  }

  // 204 means "no content": there is no body, so response.json() would fail.
  if (response.status === 204) return [];

  // fetch does not reject on HTTP errors, so we check response.ok ourselves.
  if (!response.ok) {
    throw new UsgsError('http', `USGS answered with status ${response.status}.`, response.status);
  }

  let data;
  try {
    data = await response.json();
  } catch (error) {
    if (signal?.aborted || error?.name === 'AbortError') throw abortError();
    throw new UsgsError('parse', 'The USGS answer was not valid JSON.');
  }

  // The request can be cancelled while the body is being read.
  if (signal?.aborted) throw abortError();

  // With format=geojson, USGS sends 200 and an empty features list when nothing matches.
  const features = Array.isArray(data?.features) ? data.features : [];
  return features.filter(hasPosition).map((feature) => normalize(feature, params.city));
}
