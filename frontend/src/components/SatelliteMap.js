import React, { useEffect } from 'react';
import { MapContainer, TileLayer, ImageOverlay, useMap, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons in React Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
    iconUrl: require('leaflet/dist/images/marker-icon.png'),
    shadowUrl: require('leaflet/dist/images/marker-shadow.png')
});

const RecenterMap = ({ lat, lng }) => {
    const map = useMap();
    useEffect(() => {
        map.setView([lat, lng], map.getZoom());
    }, [lat, lng, map]);
    return null;
};

const SatelliteMap = ({ lat, lng, currentImage, historicalImage, historicalOpacity }) => {
    // 0.01 degrees is roughly 1km. The bbox used in backend is +/- 0.01
    const bounds = [
        [lat - 0.01, lng - 0.01],
        [lat + 0.01, lng + 0.01]
    ];

    return (
        <div style={{ height: '500px', width: '100%', borderRadius: '8px', overflow: 'hidden', position: 'relative' }}>
            <MapContainer center={[lat, lng]} zoom={14} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; OpenStreetMap contributors'
                />

                {/* Current Image (Base) */}
                {currentImage && (
                    <ImageOverlay
                        url={currentImage}
                        bounds={bounds}
                        opacity={1.0}
                    />
                )}

                {/* Historical Image (Overlay with variable opacity) */}
                {historicalImage && (
                    <ImageOverlay
                        url={historicalImage}
                        bounds={bounds}
                        opacity={historicalOpacity}
                    />
                )}

                <Marker position={[lat, lng]}>
                    <Popup>Selected Field Location</Popup>
                </Marker>

                <RecenterMap lat={lat} lng={lng} />
            </MapContainer>

            {/* Legend Overlay */}
            <div style={{
                position: 'absolute', bottom: '20px', left: '20px', zIndex: 1000,
                backgroundColor: 'rgba(255,255,255,0.9)', padding: '10px', borderRadius: '4px',
                boxShadow: '0 0 10px rgba(0,0,0,0.2)'
            }}>
                <h6 style={{ margin: '0 0 5px', fontSize: '14px', fontWeight: 'bold' }}>NDVI Legend</h6>
                <div style={{ display: 'flex', alignItems: 'center', fontSize: '12px', marginBottom: '4px' }}>
                    <span style={{ width: '15px', height: '15px', backgroundColor: '#993300', marginRight: '5px' }}></span>
                    Test (Red) &lt; 0.2
                </div>
                <div style={{ display: 'flex', alignItems: 'center', fontSize: '12px', marginBottom: '4px' }}>
                    <span style={{ width: '15px', height: '15px', backgroundColor: '#FFFF33', marginRight: '5px' }}></span>
                    Low Vigor (Yellow) 0.2-0.4
                </div>
                <div style={{ display: 'flex', alignItems: 'center', fontSize: '12px' }}>
                    <span style={{ width: '15px', height: '15px', backgroundColor: '#116611', marginRight: '5px' }}></span>
                    Healthy (Green) &gt; 0.6
                </div>
            </div>
        </div>
    );
};

export default SatelliteMap;
