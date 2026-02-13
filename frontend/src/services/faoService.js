// FAO agriculture statistics wrapper.
// In a production setup, this would call FAOSTAT or other FAO APIs.
// Here we return a compact synthetic sample that mimics FAO-style aggregates.

export async function getCropStatistics(countryCode = 'IN', options = {}) {
  const stats = [
    { year: 2018, crop: 'Rice', area: 44.2, production: 116.4 },
    { year: 2018, crop: 'Wheat', area: 29.6, production: 99.7 },
    { year: 2020, crop: 'Rice', area: 45.1, production: 118.9 },
    { year: 2020, crop: 'Wheat', area: 30.0, production: 107.6 },
    { year: 2022, crop: 'Rice', area: 46.0, production: 121.0 },
    { year: 2022, crop: 'Wheat', area: 30.5, production: 110.0 },
  ];

  return {
    countryCode,
    stats,
    source: 'FAO_STUB',
  };
}
