import apiClient from './apiClient';

// NASA POWER or similar endpoints can be wrapped here.
// For now, these are stubs ready to be wired with real API keys and params.

export async function getClimateByDistrict(district, options = {}) {
  // Placeholder: in a real setup, map district -> lat/lon and call NASA APIs.
  // Returning a mocked structure so UI can be built against it.
  return {
    district,
    temperature: null,
    rainfall: null,
    humidity: null,
    windSpeed: null,
    source: 'NASA_STUB',
  };
}

export async function getGDDSeries(district, crop, options = {}) {
  return {
    district,
    crop,
    series: [], // [{ date, gdd }]
    source: 'NASA_STUB',
  };
}
