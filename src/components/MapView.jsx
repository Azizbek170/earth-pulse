/*
 * File: src/components/MapView.jsx - world map with earthquake markers and a legend
 * Authors: [fill in names], Adil
 * Course: PED 379
 * Midterm 2 Project
 */
import mapUrl from '../../assets/images/world-map.jpg';
import { depthClass, markerRadius, projectLonLat } from '../lib/geo.js';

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
function EventMarker({ event, selected, onSelect }) {
  const { x, y } = projectLonLat(event.lon, event.lat, MAP_WIDTH, MAP_HEIGHT);
  const radius = markerRadius(event.magnitude ?? 0);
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
        aria-label={text}
        aria-pressed={selected}
        onClick={() => onSelect(event.id)}
        onKeyDown={handleKeyDown}
      >
        <title>{text}</title>
      </circle>
      {/* The ring is a second signal for the selected marker, not only a color change. */}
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
// Extra optional prop: city ({ name, lat, lon }) for the city marker.
export default function MapView({ events, selectedId, onSelect, city = null }) {
  // Big markers are drawn first, so a small marker is never hidden under a big one.
  // The selected marker is drawn last, so it is on top.
  const ordered = [...events].sort((a, b) => (b.magnitude ?? 0) - (a.magnitude ?? 0));
  const selected = ordered.find((event) => event.id === selectedId);
  const drawOrder = selected ? [...ordered.filter((event) => event !== selected), selected] : ordered;

  return (
    <section id="map" aria-labelledby="map-title">
      <h2 id="map-title">Map</h2>

      <div className="map">
        <div className="map-frame" role="group" aria-label="World map of earthquakes">
          <img
            className="map-image"
            src={mapUrl}
            width="2048"
            height="1024"
            alt="World map in equirectangular projection, from Natural Earth. Earthquake markers are drawn on top. The same events are in the list below."
          />

          <svg className="map-layer" viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}>
            {drawOrder.map((event) => (
              <EventMarker
                key={event.id}
                event={event}
                selected={event.id === selectedId}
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
          </ul>
        </div>
      </div>
    </section>
  );
}
