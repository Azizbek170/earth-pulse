/*
 * File: src/hooks/useEarthquakes.js - loads earthquake data and keeps the request state
 * Authors: Adil, Azizbek
 * Course: PED 379
 * Midterm 2 Project
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { computeStats } from '../lib/geo.js';
import { fetchEarthquakes } from '../lib/usgs.js';

const MESSAGES = {
  empty: 'No earthquakes found. Try a lower magnitude or a larger radius.',
  network: 'Network error. Check your connection and try again.',
  badRequest: 'The request was not accepted. Check the form values.',
  server: 'The USGS service has a problem. Try again later.',
  other: 'Something went wrong. Try again.',
};

function errorMessage(error) {
  if (error?.kind === 'network') return MESSAGES.network;
  if (error?.kind === 'http') {
    if (error.status === 400) return MESSAGES.badRequest;
    if (error.status >= 500) return MESSAGES.server;
  }
  return MESSAGES.other; // other HTTP codes (404, 429...) and unreadable answers
}

const IDLE = { status: 'idle', events: [], stats: null, message: '', city: null, radiusKm: null };

// Returns { status, events, stats, message, search, city }.
//   city:    the city of the latest search ({ name, lat, lon }) or null. Extra field for the map.
//   status:  'idle' | 'loading' | 'success' | 'empty' | 'error'
//   search:  async function that takes
//            { city: { name, lat, lon }, radiusKm, minMagnitude, startDate, endDate, limit }
export default function useEarthquakes() {
  const [state, setState] = useState(IDLE);
  // The controller of the newest request. Older requests are ignored.
  const controllerRef = useRef(null);

  // Cancel the running request when the component goes away.
  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
      controllerRef.current = null;
    };
  }, []);

  const search = useCallback(async (params) => {
    controllerRef.current?.abort(); // cancel the previous request
    const controller = new AbortController();
    controllerRef.current = controller;

    const { city, radiusKm } = params;
    setState({ status: 'loading', events: [], stats: null, message: '', city, radiusKm });

    try {
      const events = await fetchEarthquakes(params, controller.signal);
      // A newer search (or unmount) has started: this answer is old, drop it.
      if (controllerRef.current !== controller) return;

      if (events.length === 0) {
        setState({ status: 'empty', events: [], stats: null, message: MESSAGES.empty, city, radiusKm });
        return;
      }
      const noun = events.length === 1 ? 'earthquake' : 'earthquakes';
      setState({
        status: 'success',
        events,
        stats: computeStats(events),
        message: `Found ${events.length} ${noun} near ${city.name}.`,
        city,
        radiusKm,
      });
    } catch (error) {
      // A cancelled request is not an error for the user.
      if (error?.kind === 'abort' || controllerRef.current !== controller) return;
      setState({ status: 'error', events: [], stats: null, message: errorMessage(error), city, radiusKm });
    }
  }, []);

  return { ...state, search };
}
