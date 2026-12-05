/*
 * File: src/components/MapView.jsx - world map with earthquake markers and a legend
 * Authors: [fill in names], Adil
 * Course: PED 379
 * Midterm 2 Project
 */
import { useMemo, useState } from 'react';
import mapUrl from '../../assets/images/world-map.jpg';
import {
  depthClass,
  layoutMarkers,
  panViewport,
  projectLonLat,
  radiusPolygonPoints,
  zoomViewport,
} from '../lib/geo.js';

// The SVG uses these map units. Its viewBox is "0 0 1000 500".
const MAP_WIDTH = 1000;
const MAP_HEIGHT = 500;

// Magnitudes shown in the size legend. Their CSS sizes follow the map width.
const LEGEND_SIZES = [2, 4, 6];

// Depth classes are defined in styles.css.
const LEGEND_DEPTHS = [
  { className: 'depth-shallow', label: 'Shallow, under 70 km (solid)' },
  { className: 'depth-medium', label: 'Medium, 70 to under 300 km (dashed)' },
  { className: 'depth-deep', label: 'Deep, 300 km or more (dotted)' },
];

const DEPTH_NAMES = {
  'depth-shallow': 'shallow',
  'depth-medium': 'medium depth',
  'depth-deep': 'deep',
};

const timeFormat = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

// USGS can send an event without a magnitude.
function formatMagnitude(magnitude) {
  return Number.isFinite(magnitude) ? magnitude.toFixed(1) : '?';
}

// One marker. It works like a button: Tab focuses it, Enter or Space selects it.
function EventMarker({ marker, selected, onSelect }) {
  const { event, x, y, anchorX, anchorY, radius } = marker;
  const className = depthClass(event.depthKm);
  const text =
    `Magnitude ${formatMagnitude(event.magnitude)}, ${event.place}, ` +
    `${timeFormat.format(new Date(event.time))}, ${DEPTH_NAMES[className]}`;

  function handleKeyDown(keyEvent) {
    if (keyEvent.key === 'Enter' || keyEvent.key === ' ') {
      keyEvent.preventDefault();
      onSelect(event.id);
    }
  }

  return (
    <g>
      {x !== anchorX || y !== anchorY ? (
        <line className="marker-leader" x1={anchorX} y1={anchorY} x2={x} y2={y} />
      ) : null}
      <circle
        className={className}
        cx={x}
        cy={y}
        r={radius}
        tabIndex={0}
        role="button"
        data-map-marker="true"
        aria-label={text}
        aria-pressed={selected}
        onClick={() => onSelect(event.id)}
        onKeyDown={handleKeyDown}
      >
        <title>{text}</title>
      </circle>
      {selected && <circle className="marker-ring" cx={x} cy={y} r={radius + 4} />}
    </g>
  );
}

// The city is a diamond, so it differs from the round earthquake markers.
function CityMarker({ city }) {
  const { x, y } = projectLonLat(city.lon, city.lat, MAP_WIDTH, MAP_HEIGHT);
  const size = 9;
  const points = `${x},${y - size} ${x + size},${y} ${x},${y + size} ${x - size},${y}`;
  return (
    <polygon className="city-marker" points={points} role="img" aria-label={`City: ${city.name}`}>
      <title>{`City: ${city.name}`}</title>
    </polygon>
  );
}

// Props contract: events, selectedId and onSelect.
// Extra optional props: city ({ name, lat, lon }) and radiusKm for the latest search.
export default function MapView({ events, selectedId, onSelect, city = null, radiusKm = null }) {
  const [viewport, setViewport] = useState({ x: 0, y: 0, width: MAP_WIDTH, height: MAP_HEIGHT });
  const [drag, setDrag] = useState(null);
  const radiusPoints = useMemo(
    () => radiusPolygonPoints(city, radiusKm, MAP_WIDTH, MAP_HEIGHT),
    [city, radiusKm],
  );
  const ordered = useMemo(
    () => [...events].sort((a, b) => (b.magnitude ?? 0) - (a.magnitude ?? 0)),
    [events],
  );
  const markers = useMemo(() => layoutMarkers(ordered, MAP_WIDTH, MAP_HEIGHT), [ordered]);
  const selected = markers.find((marker) => marker.event.id === selectedId);
  const drawOrder = selected
    ? [...markers.filter((marker) => marker.event !== selected.event), selected]
    : markers;
  const viewBox = `${viewport.x} ${viewport.y} ${viewport.width} ${viewport.height}`;
  const zoomPercent = Math.round((MAP_WIDTH / viewport.width) * 100);

  function zoom(factor) {
    setViewport((current) =>
      zoomViewport(
        current,
        factor,
        current.x + current.width / 2,
        current.y + current.height / 2,
        MAP_WIDTH,
        MAP_HEIGHT,
      ),
    );
  }

  function resetView() {
    setViewport({ x: 0, y: 0, width: MAP_WIDTH, height: MAP_HEIGHT });
  }

  function handlePointerDown(pointerEvent) {
    if (pointerEvent.target.closest('[data-map-marker], [data-map-control]')) return;
    pointerEvent.currentTarget.setPointerCapture(pointerEvent.pointerId);
    setDrag({ pointerId: pointerEvent.pointerId, clientX: pointerEvent.clientX, clientY: pointerEvent.clientY });
  }

  function handlePointerMove(pointerEvent) {
    if (!drag || drag.pointerId !== pointerEvent.pointerId) return;
    const bounds = pointerEvent.currentTarget.getBoundingClientRect();
    const dx = ((drag.clientX - pointerEvent.clientX) / bounds.width) * viewport.width;
    const dy = ((drag.clientY - pointerEvent.clientY) / bounds.height) * viewport.height;
    setViewport((current) => panViewport(current, dx, dy, MAP_WIDTH, MAP_HEIGHT));
    setDrag({ pointerId: drag.pointerId, clientX: pointerEvent.clientX, clientY: pointerEvent.clientY });
  }

  function handlePointerEnd(pointerEvent) {
    if (drag?.pointerId !== pointerEvent.pointerId) return;
    if (pointerEvent.currentTarget.hasPointerCapture(pointerEvent.pointerId)) {
      pointerEvent.currentTarget.releasePointerCapture(pointerEvent.pointerId);
    }
    setDrag(null);
  }

  return (
    <section id="map" aria-labelledby="map-title">
      <h2 id="map-title">Map</h2>

      <div className="map">
        <div className={`map-frame${drag ? ' map-frame--dragging' : ''}`} role="group" aria-label="World map of earthquakes">
          <div className="map-controls" data-map-control="true">
            <button type="button" data-map-control="true" onClick={() => zoom(2)} aria-label="Zoom in">
              +
            </button>
            <button type="button" data-map-control="true" onClick={() => zoom(0.5)} aria-label="Zoom out">
              −
            </button>
            <button type="button" data-map-control="true" onClick={resetView} aria-label="Reset map view">
              Reset view
            </button>
            <span className="map-zoom" aria-live="polite">Zoom {zoomPercent}%</span>
          </div>
          <svg
            className="map-layer"
            viewBox={viewBox}
            aria-label="World map of earthquakes with an interactive searched area"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
          >
            <image
              href={mapUrl}
              x="0"
              y="0"
              width={MAP_WIDTH}
              height={MAP_HEIGHT}
              preserveAspectRatio="none"
              aria-hidden="true"
            />
            {radiusPoints && <polygon className="search-radius" points={radiusPoints} />}
            {drawOrder.map((marker) => (
              <EventMarker
                key={marker.event.id}
                marker={marker}
                selected={marker.event.id === selectedId}
                onSelect={onSelect}
              />
            ))}
            {city && <CityMarker city={city} />}
          </svg>
        </div>

        <div className="legend">
          <h3>Size = magnitude</h3>
          <ul className="legend__list legend__list--sizes">
            {LEGEND_SIZES.map((magnitude) => (
              <li key={magnitude}>
                <span
                  className={`legend__circle legend__circle--m${magnitude}`}
                  aria-hidden="true"
                />
                M {magnitude}
              </li>
            ))}
          </ul>

          <h3>Color and outline = depth</h3>
          <ul className="legend__list">
            {LEGEND_DEPTHS.map((depth) => (
              <li key={depth.className}>
                <svg className="depth-mark" viewBox="0 0 24 24" aria-hidden="true">
                  <circle className={depth.className} cx="12" cy="12" r="10" />
                </svg>
                {depth.label}
              </li>
            ))}
            <li>
              <svg className="depth-mark" viewBox="0 0 24 24" aria-hidden="true">
                <polygon className="city-marker" points="12,2 22,12 12,22 2,12" />
              </svg>
              Diamond = the searched city
            </li>
            <li>
              <span className="legend__radius" aria-hidden="true" />
              Dashed area = approximate search radius
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
