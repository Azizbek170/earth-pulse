/*
 * File: src/hooks/useSearchForm.js - state and submit logic of the search form
 * Authors: Birzhan
 * Course: PED 379
 * Midterm 2 Project
 */
import { useEffect, useRef, useState } from 'react';
import { validateForm } from '../lib/validators.js';

// Same order as the fields on the page. Each id in the markup equals the field name.
const FIELD_ORDER = ['cityName', 'radiusKm', 'minMagnitude', 'startDate', 'endDate', 'limit'];

// initialValues: the first form values (all strings).
// onSearch: called with the search params, only when the form is valid.
export default function useSearchForm({ initialValues, onSearch }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  // Set to true after a failed submit, so the next render moves focus to the first wrong field.
  const needsFocus = useRef(false);

  // Runs after React has put the new error attributes (aria-invalid) into the page.
  useEffect(() => {
    if (!needsFocus.current || !submitted) return;
    needsFocus.current = false;
    const firstWrong = FIELD_ORDER.find((name) => errors[name]);
    if (firstWrong) document.getElementById(firstWrong)?.focus();
  }, [errors, submitted]);

  // Controlled fields: the state is the single source of truth for what the input shows.
  function handleChange(event) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
    // Remove only the error of the field the user is fixing.
    setErrors((previous) => {
      if (!previous[name]) return previous;
      const { [name]: removed, ...rest } = previous;
      return rest;
    });
  }

  function handleSubmit(event) {
    // Stop the browser from reloading the page.
    event.preventDefault();
    setSubmitted(true);
    const result = validateForm(values);
    setErrors(result.errors);
    if (result.ok) {
      onSearch(result.params);
    } else {
      needsFocus.current = true;
    }
  }

  return { values, errors, submitted, handleChange, handleSubmit };
}
