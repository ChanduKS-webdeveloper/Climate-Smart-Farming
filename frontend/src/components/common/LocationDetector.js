import React, { useEffect, useState } from 'react';
import { MapPin, Loader2, AlertTriangle } from 'lucide-react';
import apiClient from '../../services/apiClient';

/**
 * LocationDetector Component
 * 
 * Auto-detects user GPS location on mount.
 * Calls backend to resolve District/Taluk/Zone.
 * Passes the resolved location data and status up to the parent via onLocationResolved.
 */
const LocationDetector = ({ onLocationResolved }) => {
  const [status, setStatus] = useState('initializing'); // initializing, detecting, resolved, error
  const [message, setMessage] = useState('Initializing location services...');

  useEffect(() => {
    if (!navigator.geolocation) {
      setStatus('error');
      const msg = 'Geolocation is not supported in this browser.';
      setMessage(msg);
      if (onLocationResolved) onLocationResolved(null, msg, 'error');
      return;
    }

    setStatus('detecting');
    setMessage('Auto-detecting GPS location...');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          // Pass raw coords immediately
          if (onLocationResolved) onLocationResolved({ lat: latitude, lng: longitude }, 'GPS acquired. Resolving region...', 'detecting');

          const res = await apiClient.post('/v1/geo/resolve', {
            lat: latitude,
            lng: longitude,
          });

          const data = res.data || {};
          setStatus('resolved');
          setMessage(`Resolved: ${data.district || 'Karnataka'}, ${data.agro_climatic_zone_name || 'Zone'}`);
          
          if (onLocationResolved) onLocationResolved({ ...data, lat: latitude, lng: longitude }, 'Location verified.', 'resolved');

        } catch (err) {
          console.error('Geo resolve error', err);
          let errorMsg = 'Unable to resolve location service area.';
          if (err.response && err.response.data && err.response.data.error) {
             errorMsg = err.response.data.error;
          }
          setStatus('error');
          setMessage(errorMsg);
          if (onLocationResolved) onLocationResolved(null, errorMsg, 'error');
        }
      },
      (error) => {
        console.error('GPS error', error);
        setStatus('error');
        let msg = 'Unable to access GPS.';
        if (error.code === 1) msg = 'Location permission denied.';
        else if (error.code === 2) msg = 'Location unavailable.';
        else if (error.code === 3) msg = 'Location request timed out.';
        
        setMessage(msg);
        if (onLocationResolved) onLocationResolved(null, msg, 'error');
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 60000,
      }
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (status === 'resolved') {
    return (
      <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 px-3 py-2 rounded-lg border border-green-100 animate-in fade-in duration-500">
        <MapPin size={16} />
        <span className="font-medium">{message}</span>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 px-3 py-2 rounded-lg border border-red-100">
        <AlertTriangle size={16} />
        <span className="font-medium">{message}</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-sm text-amber-700 bg-amber-50 px-3 py-2 rounded-lg border border-amber-100 animate-pulse">
      <Loader2 size={16} className="animate-spin" />
      <span>{message}</span>
    </div>
  );
};

export default LocationDetector;
