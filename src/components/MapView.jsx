/*
 * File: src/components/MapView.jsx - world map with earthquake markers and a legend
 * Authors: [fill in names], Adil
 * Course: PED 379
 * Midterm 2 Project
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import mapUrl from '../../assets/images/world-map.jpg';
import {
  clampViewport,
  depthClass,
  fitBounds,
  markerRadius,
  panViewport,
  projectLonLat,
  radiusOutlinePath,
  zoomViewport,
} from '../lib/geo.js';

// The map is 1000 x 500 map units. MAP_MARGIN is extra room around it, so a marker on the
// edge (for example on the date line) is not cut off by the frame.
// Keep these numbers equal to --map-view-width and --map-view-height in styles.css.
const MAP_WIDTH = 1000;
const MAP_HEIGHT = 500;
const MAP_MARGIN = 32;
const VIEW_WIDTH = MAP_WIDTH + 2 * MAP_MARGIN;

// The picture is 2048 px wide. At 8x each picture pixel is about 4 screen pixels:
// more zoom would only make the picture blurry.
const MAX_ZOOM = 8;
const FIT_OPTIONS = { width: MAP_WIDTH, height: MAP_HEIGHT, margin: MAP_MARGIN, maxZoom: MAX_ZOOM };

const ANIMATION_MS = 250;
const KEY_PAN_STEP = 0.2; // an arrow key moves the map by 20% of what is visible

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
// markerRadius is the size at zoom 1. It is divided by the zoom, so the marker has the
// same size on the screen at every zoom. The position is always the real projection.
function EventMarker({ event, zoom, selected, onSelect, onReveal }) {
  const { x, y } = projectLonLat(event.lon, event.lat, MAP_WIDTH, MAP_HEIGHT);
  const baseRadius = markerRadius(event.magnitude ?? 0);
  const radius = baseRadius / zoom;
  const className = depthClass(event.depthKm);
  const text =
    `Magnitude ${formatMagnitude(event.magnitude)}, ${event.place}, ` +
    `${timeFormat.format(new Date(event.time))}, ${DEPTH_NAMES[className]}`;

  function handleKeyDown(keyEvent) {
    if (keyEvent.key === 'Enter' || keyEvent.key === ' ') {
      keyEvent.preventDefault(); // Space must not scroll the page
      onSelect(event.id);
    }
  }

  return (
    <g>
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
        onFocus={() => onReveal(x, y)}
        onKeyDown={handleKeyDown}
      >
        <title>{text}</title>
      </circle>
      {/* The ring is a second signal for the selected marker, not only a color change. */}
      {selected && <circle className="marker-ring" cx={x} cy={y} r={(baseRadius + 4) / zoom} />}
    </g>
  );
}

// The city is a diamond, so it differs from the round earthquake markers.
// Its size is divided by the zoom too.
function CityMarker({ city, zoom }) {
  const { x, y } = projectLonLat(city.lon, city.lat, MAP_WIDTH, MAP_HEIGHT);
  const size = 9 / zoom;
  const points = `${x},${y - size} ${x + size},${y} ${x},${y + size} ${x - size},${y}`;
  return (
    <polygon className="city-marker" points={points} role="img" aria-label={`City: ${city.name}`}>
      <title>{`City: ${city.name}`}</title>
    </polygon>
  );
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function blend(from, to, amount) {
  return {
    x: from.x + (to.x - from.x) * amount,
    y: from.y + (to.y - from.y) * amount,
    width: from.width + (to.width - from.width) * amount,
    height: from.height + (to.height - from.height) * amount,
  };
}

// Props contract: events, selectedId and onSelect.
// Extra optional props: city ({ name, lat, lon }) and radiusKm for the latest search.
export default function MapView({ events, selectedId, onSelect, city = null, radiusKm = null }) {
  // "home" is the view of the latest search area. Before a search it is the whole world.
  const home = useMemo(() => fitBounds(city, radiusKm, FIT_OPTIONS), [city, radiusKm]);
  // "view" is where the map is going. "shown" is what is drawn now (it moves during the animation).
  const [view, setView] = useState(home);
  const [shown, setShown] = useState(home);
  const [drag, setDrag] = useState(null);
  const shownRef = useRef(home);
  const frameRef = useRef(0);

  const radiusPath = useMemo(
    () => radiusOutlinePath(city, radiusKm, MAP_WIDTH, MAP_HEIGHT),
    [city, radiusKm],
  );
  // A sorted copy for drawing only: big markers first, so small ones are on top.
  // The selected marker is drawn last.
  const drawOrder = useMemo(() => {
    const ordered = [...events].sort((a, b) => (b.magnitude ?? 0) - (a.magnitude ?? 0));
    const selected = ordered.find((event) => event.id === selectedId);
    return selected ? [...ordered.filter((event) => event !== selected), selected] : ordered;
  }, [events, selectedId]);

  const zoom = VIEW_WIDTH / shown.width;
  const zoomPercent = Math.round((VIEW_WIDTH / view.width) * 100);
  const viewBox = `${shown.x} ${shown.y} ${shown.width} ${shown.height}`;

  function show(next) {
    shownRef.current = next;
    setShown(next);
  }

  // Moves the map to "next". Without animation (drag, reduced motion) it jumps.
  function moveTo(next, animate) {
    cancelAnimationFrame(frameRef.current);
    setView(next);
    if (!animate || prefersReducedMotion()) {
      show(next);
      return;
    }
    const from = shownRef.current;
    const start = performance.now();
    function step(now) {
      const t = Math.min(1, (now - start) / ANIMATION_MS);
      show(blend(from, next, 1 - (1 - t) ** 3));
      if (t < 1) frameRef.current = requestAnimationFrame(step);
    }
    frameRef.current = requestAnimationFrame(step);
  }

  // A new search (new "events" array) or a new area moves the map to the search area.
  useEffect(() => {
    moveTo(home, true);
    return () => cancelAnimationFrame(frameRef.current);
    // moveTo only uses refs and setters, so it does not need to be a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events, home]);

  function zoomBy(factor) {
    const centerX = view.x + view.width / 2;
    const centerY = view.y + view.height / 2;
    moveTo(
      zoomViewport(view, factor, centerX, centerY, MAP_WIDTH, MAP_HEIGHT, MAP_MARGIN, MAX_ZOOM),
      true,
    );
  }

  function panByShare(shareX, shareY) {
    moveTo(
      panViewport(
        view,
        shareX * view.width * KEY_PAN_STEP,
        shareY * view.height * KEY_PAN_STEP,
        MAP_WIDTH,
        MAP_HEIGHT,
        MAP_MARGIN,
      ),
      true,
    );
  }

  // A marker that gets keyboard focus outside the visible part is brought into view.
  function revealPoint(x, y) {
    const current = shownRef.current;
    const pad = 12 / (VIEW_WIDTH / current.width);
    const inside =
      x >= current.x + pad &&
      x <= current.x + current.width - pad &&
      y >= current.y + pad &&
      y <= current.y + current.height - pad;
    if (inside) return;
    moveTo(
      clampViewport(
        { ...current, x: x - current.width / 2, y: y - current.height / 2 },
        MAP_WIDTH,
        MAP_HEIGHT,
        MAP_MARGIN,
      ),
      true,
    );
  }

  // Keys work when the focus is on the map area (or on a marker in it).
  function handleKeyDown(keyEvent) {
    if (keyEvent.altKey || keyEvent.ctrlKey || keyEvent.metaKey) return;
    const handlers = {
      ArrowLeft: () => panByShare(-1, 0),
      ArrowRight: () => panByShare(1, 0),
      ArrowUp: () => panByShare(0, -1),
      ArrowDown: () => panByShare(0, 1),
      '+': () => zoomBy(2),
      '=': () => zoomBy(2),
      '-': () => zoomBy(0.5),
      _: () => zoomBy(0.5),
    };
    const handler = handlers[keyEvent.key];
    if (!handler) return;
    keyEvent.preventDefault(); // arrow keys must not scroll the page here
    handler();
  }

  function handlePointerDown(pointerEvent) {
    if (pointerEvent.target.closest('[data-map-marker]')) return;
    pointerEvent.currentTarget.setPointerCapture(pointerEvent.pointerId);
    setDrag({ pointerId: pointerEvent.pointerId, clientX: pointerEvent.clientX, clientY: pointerEvent.clientY });
  }

  function handlePointerMove(pointerEvent) {
    if (!drag || drag.pointerId !== pointerEvent.pointerId) return;
    const bounds = pointerEvent.currentTarget.getBoundingClientRect();
    const current = shownRef.current;
    const dx = ((drag.clientX - pointerEvent.clientX) / bounds.width) * current.width;
    const dy = ((drag.clientY - pointerEvent.clientY) / bounds.height) * current.height;
    moveTo(panViewport(current, dx, dy, MAP_WIDTH, MAP_HEIGHT, MAP_MARGIN), false);
    setDrag({ pointerId: drag.pointerId, clientX: pointerEvent.clientX, clientY: pointerEvent.clientY });
  }

  function handlePointerEnd(pointerEvent) {
    if (drag?.pointerId !== pointerEvent.pointerId) return;
    if (pointerEvent.currentTarget.hasPointerCapture(pointerEvent.pointerId)) {
      pointerEvent.currentTarget.releasePointerCapture(pointerEvent.pointerId);
    }
    setDrag(null);
  }

  const frameClass = ['map-frame', drag ? 'map-frame--dragging' : '', zoomPercent > 100 ? 'map-frame--zoomed' : '']
    .filter(Boolean)
    .join(' ');

  return (
    <section id="map" aria-labelledby="map-title">
      <h2 id="map-title">Map</h2>

      <div className="map">
        <div className="map-toolbar">
          <button type="button" onClick={() => zoomBy(2)} aria-label="Zoom in">
            +
          </button>
          <button type="button" onClick={() => zoomBy(0.5)} aria-label="Zoom out">
            −
          </button>
          <button type="button" onClick={() => moveTo(home, true)}>
            Reset view
          </button>
          {/* The text is the zoom of the target view, so it does not change on every animation frame. */}
          <span className="map-zoom" aria-live="polite">
            Zoom {zoomPercent}%
          </span>
        </div>
        <p id="map-help" className="map-help">
          Drag the map or use the arrow keys to move it. Plus and minus keys zoom.
        </p>

        <div
          className={frameClass}
          role="group"
          aria-label="World map of earthquakes"
          aria-describedby="map-help"
          tabIndex={0}
          onKeyDown={handleKeyDown}
        >
          <svg
            className="map-layer"
            viewBox={viewBox}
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
              role="img"
              aria-label="World map in equirectangular projection, from Natural Earth. Earthquake markers are drawn on top. The same events are in the list below."
            />
            {radiusPath && <path className="search-radius" d={radiusPath} />}
            {drawOrder.map((event) => (
              <EventMarker
                key={event.id}
                event={event}
                zoom={zoom}
                selected={event.id === selectedId}
                onSelect={onSelect}
                onReveal={revealPoint}
              />
            ))}
            {city && <CityMarker city={city} zoom={zoom} />}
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
