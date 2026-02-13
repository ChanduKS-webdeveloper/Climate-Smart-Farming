// NDVI / remote sensing provider wrapper.

export async function getNDVITimeSeries(district, options = {}) {
  return {
    district,
    series: [], // [{ date, ndvi }]
    source: 'NDVI_STUB',
  };
}

export async function getNDVIMapTileUrl(district, options = {}) {
  return {
    district,
    tileUrlTemplate: null,
    source: 'NDVI_STUB',
  };
}
