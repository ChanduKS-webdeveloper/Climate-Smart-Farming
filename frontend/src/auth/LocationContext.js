import React, { createContext, useContext, useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const LocationContext = createContext(null);

/**
 * Global GPS + location resolver context.
 *
 * - On first mount, attempts to read navigator.geolocation coordinates.
 * - Posts lat/lng to Flask backend `/api/v1/location/resolve`.
 * - Exposes resolved `district`, `taluk`, `agro_climatic_zone` and raw coords.
 * - If outside Karnataka bounds, exposes a service-area error.
 */
export function LocationProvider({ children }) {
  const [coords, setCoords] = useState(null); // { lat, lng }
  const [resolvedLocation, setResolvedLocation] = useState(null); // { district, taluk, agro_climatic_zone }
  const [loadingLocation, setLoadingLocation] = useState(true);
  const [locationError, setLocationError] = useState('');
  const [permissionDenied, setPermissionDenied] = useState(false);

  const runResolve = useCallback(
    async (nextCoords) => {
      try {
        const res = await axios.post(`${API_BASE_URL}/v1/location/resolve`, {
          lat: nextCoords.lat,
          lng: nextCoords.lng,
        });
        setResolvedLocation(res.data || null);
        setLocationError('');
      } catch (err) {
        let msg = 'Unable to resolve farm location.';
        if (!err.response) {
          msg = 'Backend server unreachable. Please ensure the backend is running.';
        } else if (err.response.data && err.response.data.error) {
          msg = err.response.data.error;
        }
        setResolvedLocation(null);
        setLocationError(msg);
      } finally {
        setLoadingLocation(false);
      }
    },
    []
  );

  const setManualLocation = useCallback((districtName) => {
    setResolvedLocation({
      district: districtName,
      taluk: 'Manual Selection',
      agro_climatic_zone: 'Generic Karnataka',
      isManual: true,
    });
    setCoords({ lat: 12.9716, lng: 77.5946 }); // Default to Bengaluru if manual
    setLocationError('');
    setPermissionDenied(false);
    setLoadingLocation(false);
  }, []);

  const detectGps = useCallback(() => {
    if (!navigator.geolocation) {
      setPermissionDenied(false);
      setLocationError('Geolocation is not supported in this browser.');
      setLoadingLocation(false);
      return;
    }

    setLoadingLocation(true);
    setLocationError('');
    setPermissionDenied(false);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const next = { lat: latitude, lng: longitude };
        setCoords(next);
        runResolve(next);
      },
      (err) => {
        let msg = 'Unable to access GPS.';
        if (err.code === err.PERMISSION_DENIED) {
          setPermissionDenied(true);
          msg = 'Location access denied. Please enable GPS in your browser settings to see farm insights.';
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          msg = 'Location information is unavailable. Please ensure GPS is enabled on your device.';
        } else if (err.code === err.TIMEOUT) {
          msg = 'Location request timed out. Please try again or check your signal.';
        }

        setLocationError(msg);
        setCoords(null);
        setResolvedLocation(null);
        setLoadingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 60000,
      }
    );
  }, [runResolve]);

  // Trigger detection on first mount
  useEffect(() => {
    detectGps();
  }, [detectGps]);

  const value = {
    coords,
    resolvedLocation,
    loadingLocation,
    locationError,
    permissionDenied,
    refreshLocation: detectGps,
    setManualLocation,
  };

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export function useLocationContext() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocationContext must be used within a LocationProvider');
  return ctx;
}
