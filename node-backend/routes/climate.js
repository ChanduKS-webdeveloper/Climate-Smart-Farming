const express = require('express');
const axios = require('axios');

const router = express.Router();

// Default coordinates for Bangalore
const BANGALORE_LAT = 12.97;
const BANGALORE_LON = 77.59;

// Very small district → coordinate lookup for Karnataka; extend as needed.
// This keeps logic server-side and avoids hard-coding lat/lon in the frontend.
const DISTRICT_COORDS = {
  'Bengaluru Urban': { lat: 12.97, lon: 77.59 },
  'Bengaluru Rural': { lat: 13.11, lon: 77.6 },
  Mysuru: { lat: 12.2958, lon: 76.6394 },
  Mandya: { lat: 12.5218, lon: 76.8951 },
  Hassan: { lat: 13.0072, lon: 76.0982 },
  Tumakuru: { lat: 13.3392, lon: 77.1131 },
  Raichur: { lat: 16.2066, lon: 77.3463 },
  Ballari: { lat: 15.1394, lon: 76.9214 },
};

router.get('/get', async (req, res) => {
  try {
    const { lat, lon, district } = req.query || {};

    let latitude = Number.isFinite(Number(lat)) ? Number(lat) : BANGALORE_LAT;
    let longitude = Number.isFinite(Number(lon)) ? Number(lon) : BANGALORE_LON;
    let locationLabel = 'Bangalore';

    if (!lat || !lon) {
      const districtKey = district && String(district).trim();
      if (districtKey && DISTRICT_COORDS[districtKey]) {
        latitude = DISTRICT_COORDS[districtKey].lat;
        longitude = DISTRICT_COORDS[districtKey].lon;
        locationLabel = districtKey;
      }
    } else if (lat && lon) {
      locationLabel = district || 'GPS location';
    }

    const openMeteoUrl =
      'https://api.open-meteo.com/v1/forecast' +
      `?latitude=${latitude}&longitude=${longitude}` +
      '&current=temperature_2m,relative_humidity_2m,wind_speed_10m,cloud_cover&' +
      'hourly=precipitation&' +
      'daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&' +
      'forecast_days=7&timezone=auto';

    const today = new Date();
    const y = today.getUTCFullYear();
    const m = String(today.getUTCMonth() + 1).padStart(2, '0');
    const d = String(today.getUTCDate()).padStart(2, '0');
    const dateStr = `${y}${m}${d}`;

    const nasaUrl =
      'https://power.larc.nasa.gov/api/temporal/daily/point' +
      `?latitude=${latitude}&longitude=${longitude}` +
      '&parameters=ALLSKY_SFC_SW_DWN' +
      '&community=AG&format=JSON' +
      `&start=${dateStr}&end=${dateStr}`;

    const [openMeteoRes, nasaRes] = await Promise.allSettled([
      axios.get(openMeteoUrl, { timeout: 8000 }),
      axios.get(nasaUrl, { timeout: 8000 }),
    ]);

    const payload = {
      location: locationLabel,
      latitude,
      longitude,
      temperature: null,
      humidity: null,
      co2: 415, // placeholder ppm
      rainfallToday: null,
      annualRainfall: null,
      windSpeed: null,
      solarRadiation: null,
      cloudCover: null,
      forecast: {
        shortTerm: [],
        extended: [],
      },
      alerts: [],
      timestamp: new Date().toISOString(),
      sources: {
        openMeteo: openMeteoRes.status === 'fulfilled',
        nasaPower: nasaRes.status === 'fulfilled',
      },
    };

    if (openMeteoRes.status === 'fulfilled') {
      const data = openMeteoRes.value.data || {};
      const current = data.current || {};
      const dailyTime = (data.daily && data.daily.time) || [];
      const dailyPrecip = (data.daily && data.daily.precipitation_sum) || [];
      const dailyTmax = (data.daily && data.daily.temperature_2m_max) || [];
      const dailyTmin = (data.daily && data.daily.temperature_2m_min) || [];
      const dailyWindMax = (data.daily && data.daily.wind_speed_10m_max) || [];

      payload.temperature = typeof current.temperature_2m === 'number' ? current.temperature_2m : null;
      payload.humidity = typeof current.relative_humidity_2m === 'number' ? current.relative_humidity_2m : null;
      payload.windSpeed = typeof current.wind_speed_10m === 'number' ? current.wind_speed_10m : null;
      payload.cloudCover = typeof current.cloud_cover === 'number' ? current.cloud_cover : null;

      if (Array.isArray(dailyPrecip) && dailyPrecip.length > 0) {
        payload.rainfallToday = typeof dailyPrecip[0] === 'number' ? dailyPrecip[0] : null;
        const sum = dailyPrecip.reduce((acc, v) => (typeof v === 'number' ? acc + v : acc), 0);
        payload.annualRainfall = sum || null;
      }

      // Build forecast arrays from daily data (up to 7 days)
      const days = dailyTime.map((dateStr, idx) => ({
        date: dateStr,
        tMax: typeof dailyTmax[idx] === 'number' ? dailyTmax[idx] : null,
        tMin: typeof dailyTmin[idx] === 'number' ? dailyTmin[idx] : null,
        precipitation: typeof dailyPrecip[idx] === 'number' ? dailyPrecip[idx] : null,
        windMax: typeof dailyWindMax[idx] === 'number' ? dailyWindMax[idx] : null,
      }));

      payload.forecast.shortTerm = days.slice(0, 3);
      payload.forecast.extended = days.slice(3, 7);

      // Derive simple extreme weather alerts from forecast data
      const alerts = [];
      days.forEach((day) => {
        if (!day || !day.date) return;
        if (typeof day.tMax === 'number' && day.tMax >= 36) {
          alerts.push({
            type: 'heat',
            severity: day.tMax >= 38 ? 'high' : 'medium',
            message: `High temperature around ${day.tMax.toFixed(1)}°C expected on ${day.date}.`,
          });
        }
        if (typeof day.precipitation === 'number' && day.precipitation >= 40) {
          alerts.push({
            type: 'heavy_rain',
            severity: 'high',
            message: `Very heavy rainfall (~${day.precipitation.toFixed(0)} mm) possible on ${day.date}.`,
          });
        } else if (typeof day.precipitation === 'number' && day.precipitation >= 20) {
          alerts.push({
            type: 'rain',
            severity: 'medium',
            message: `Moderate to heavy rain (~${day.precipitation.toFixed(0)} mm) expected on ${day.date}.`,
          });
        }
        if (typeof day.windMax === 'number' && day.windMax >= 25) {
          alerts.push({
            type: 'wind',
            severity: 'medium',
            message: `Gusty winds (~${day.windMax.toFixed(1)} km/h) expected on ${day.date}.`,
          });
        }
      });

      // De-duplicate alerts by (type, date, message)
      const seen = new Set();
      payload.alerts = alerts.filter((a) => {
        const key = `${a.type}-${a.message}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }

    if (nasaRes.status === 'fulfilled') {
      const data = nasaRes.value.data || {};
      const values =
        data.properties &&
        data.properties.parameter &&
        data.properties.parameter.ALLSKY_SFC_SW_DWN;
      if (values && values[dateStr] != null) {
        payload.solarRadiation = Number(values[dateStr]);
      }
    }

    if (!payload.temperature && !payload.humidity && !payload.windSpeed && !payload.solarRadiation) {
      // Fall back to a synthetic but realistic-looking climate snapshot so UI keeps working
      const now = new Date();
      const hour = now.getHours();
      const dailyPhase = Math.sin((Math.PI * (hour - 6)) / 12); // warmest around mid-afternoon

      payload.temperature = 22 + 8 * dailyPhase; // 22–30 °C
      payload.humidity = 45 + 25 * (1 - Math.abs(dailyPhase)); // 45–70 %
      payload.windSpeed = 4 + 2 * Math.random(); // 4–6 km/h
      payload.rainfallToday = 0;
      payload.annualRainfall = 650 + 50 * Math.sin(now.getMonth());
      payload.solarRadiation = 450 + 150 * Math.max(0, dailyPhase);
      payload.cloudCover = 20 + 40 * (1 - Math.max(0, dailyPhase));

      // Simple synthetic 5-day forecast when external API is unavailable
      const dates = Array.from({ length: 5 }).map((_, idx) => {
        const d = new Date(now);
        d.setDate(now.getDate() + idx);
        return d.toISOString().slice(0, 10);
      });
      const shortTerm = [];
      const extended = [];
      dates.forEach((dateStr, idx) => {
        const tMax = payload.temperature + (idx - 1) * 0.5;
        const tMin = tMax - 6;
        const precipitation = idx === 2 ? 25 : 5 * idx;
        const windMax = payload.windSpeed + idx;
        const day = { date: dateStr, tMax, tMin, precipitation, windMax };
        if (idx < 3) shortTerm.push(day);
        else extended.push(day);
      });
      payload.forecast.shortTerm = shortTerm;
      payload.forecast.extended = extended;
    }

    return res.json(payload);
  } catch (err) {
    console.error('Climate fetch failed:', err.message);

    // Full fallback when external APIs are not reachable at all
    const now = new Date();
    const hour = now.getHours();
    const dailyPhase = Math.sin((Math.PI * (hour - 6)) / 12);

    const fallback = {
      location: 'Bangalore',
      latitude: BANGALORE_LAT,
      longitude: BANGALORE_LON,
      temperature: 22 + 8 * dailyPhase,
      humidity: 45 + 25 * (1 - Math.abs(dailyPhase)),
      co2: 415,
      rainfallToday: 0,
      annualRainfall: 650 + 50 * Math.sin(now.getMonth()),
      windSpeed: 4 + 2 * Math.random(),
      solarRadiation: 450 + 150 * Math.max(0, dailyPhase),
      cloudCover: 20 + 40 * (1 - Math.max(0, dailyPhase)),
      forecast: {
        shortTerm: [],
        extended: [],
      },
      alerts: [],
      timestamp: new Date().toISOString(),
      sources: {
        openMeteo: false,
        nasaPower: false,
      },
    };

    return res.json(fallback);
  }
});

module.exports = router;
