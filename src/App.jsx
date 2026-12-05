/*
 * File: src/App.jsx - page layout that connects the components
 * Authors: [fill in names], Birzhan
 * Course: PED 379
 * Midterm 2 Project
 */
import { useState } from 'react';
import EventList from './components/EventList.jsx';
import MapView from './components/MapView.jsx';
import SearchForm from './components/SearchForm.jsx';
import Stats from './components/Stats.jsx';
import StatusView from './components/StatusView.jsx';
import useEarthquakes from './hooks/useEarthquakes.js';
import useSearchForm from './hooks/useSearchForm.js';

// All form values are strings because the inputs are controlled.
const INITIAL_VALUES = {
  cityName: '',
  radiusKm: '500',
  minMagnitude: '2.5',
  startDate: '',
  endDate: '',
  limit: '100',
};

export default function App() {
  const search = useEarthquakes();

  const { status, events, stats, message, radiusKm } = search;

  // Form logic: values, validation errors and the submit handler. It calls search only for valid data.
  const form = useSearchForm({
    initialValues: INITIAL_VALUES,
    onSearch: search.search,
  });

  const [selectedId, setSelectedId] = useState(null);

  return (
    <>
      <a className="skip-link" href="#search">
        Skip to search form
      </a>

      <header className="site-header">
        <div className="site-header__top">
          <div>
            <h1>Earth Pulse</h1>
            <p className="tagline">Explore recent earthquakes near a city</p>
          </div>
          <nav aria-label="Page sections">
            <ul>
              <li>
                <a href="#search">Search</a>
              </li>
              <li>
                <a href="#map">Map</a>
              </li>
              <li>
                <a href="#stats">Statistics</a>
              </li>
              <li>
                <a href="#events">Events</a>
              </li>
            </ul>
          </nav>
        </div>
        <p className="disclaimer">
          <span aria-hidden="true">⚠ </span>
          Educational tool, not an alert system.
        </p>
      </header>

      <main>
        <SearchForm
          values={form.values}
          errors={form.errors}
          onChange={form.handleChange}
          onSubmit={form.handleSubmit}
          disabled={status === 'loading'}
        />
        {/* The order here is also the visual order and the Tab order. */}
        <div className="results">
          <StatusView status={status} message={message} count={events.length} />
          <MapView
            events={events}
            selectedId={selectedId}
            onSelect={setSelectedId}
            city={search.city}
            radiusKm={radiusKm}
          />
          <Stats stats={stats} />
          <EventList events={events} selectedId={selectedId} onSelect={setSelectedId} />
        </div>
      </main>

      <footer className="site-footer">
        <p>Data: USGS Earthquake Catalog API. Map: Natural Earth. PED 379, Midterm 2 Project.</p>
      </footer>
    </>
  );
}
