/*
 * File: src/lib/cities.js - list of cities the user can choose (name, lat, lon)
 * Authors: Birzhan
 * Course: PED 379
 * Midterm 2 Project
 */

// Coordinates are in decimal degrees, rounded to 2 places.
// Checked against the Wikipedia coordinates API. lat: north is positive, lon: east is positive.
export const CITIES = [
  { name: 'Almaty', lat: 43.23, lon: 76.95 },
  { name: 'Astana', lat: 51.13, lon: 71.43 },
  { name: 'Shymkent', lat: 42.32, lon: 69.6 },
  { name: 'Tashkent', lat: 41.31, lon: 69.28 },
  { name: 'Bishkek', lat: 42.87, lon: 74.61 },
  { name: 'Istanbul', lat: 41.01, lon: 28.96 },
  { name: 'Tokyo', lat: 35.69, lon: 139.69 },
  { name: 'Los Angeles', lat: 34.05, lon: -118.25 },
  { name: 'Santiago', lat: -33.44, lon: -70.65 },
  { name: 'Jakarta', lat: -6.18, lon: 106.83 },
];

// Returns the city object with this exact name, or undefined if there is none.
export function findCity(name) {
  return CITIES.find((city) => city.name === name);
}
