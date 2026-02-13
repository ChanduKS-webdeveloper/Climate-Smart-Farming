import React from 'react';
import { MapContainer, TileLayer, GeoJSON } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import karnatakaData from '../data/Karnataka_Districts.json';

const AgroEyeMap = ({ phenologyData, selectedCrop }) => {

    // Function to style each feature based on district status
    const style = (feature) => {
        // Get district name from GeoJSON properties
        const name = feature.properties.NAME_2 || feature.properties.DISTRICT || feature.properties.dtname || feature.properties.name;

        // Find data from backend
        let color = '#ff4d4d'; // Default Red (Not Grown)
        let fillOpacity = 0.5;

        if (phenologyData) {
            // Find key that matches (case insensitive)
            const key = Object.keys(phenologyData).find(k => k.toLowerCase() === name?.toLowerCase());
            if (key) {
                color = phenologyData[key].color;
                fillOpacity = 0.7;
            }
        }

        return {
            fillColor: color,
            weight: 1,
            opacity: 1,
            color: 'white',
            fillOpacity: fillOpacity
        };
    };

    const onEachFeature = (feature, layer) => {
        const name = feature.properties.NAME_2 || feature.properties.DISTRICT || feature.properties.dtname || feature.properties.name || "Unknown";

        let status = "Unknown";
        let cropInfo = "";

        if (phenologyData) {
            const key = Object.keys(phenologyData).find(k => k.toLowerCase() === name?.toLowerCase());
            if (key) {
                const d = phenologyData[key];
                status = d.status;
                cropInfo = d.crops.join(", ");
            }
        }

        // Add Popup for details
        layer.bindPopup(`
            <div style="text-align:center">
                <h6 style="margin:0"><strong>${name}</strong></h6>
                <div style="margin:5px 0">Status: <b>${status}</b></div>
                <div style="font-size:0.85em; color:#555">Crops: ${cropInfo}</div>
            </div>
        `);

        // Add Permanent Label (Tooltip)
        layer.bindTooltip(name, {
            permanent: true,
            direction: "center",
            className: "district-label" // We can style this in CSS if needed
        });
    };

    return (
        <MapContainer
            center={[15.3173, 75.7139]}
            zoom={7}
            minZoom={6}
            maxBounds={[
                [11.5, 74.0], // Southwest coordinates (approx)
                [18.7, 78.8]  // Northeast coordinates (approx)
            ]}
            maxBoundsViscosity={1.0} // Sticky bounds
            style={{ height: '600px', width: '100%', borderRadius: '8px' }}
        >
            {/* Background Layer removed as per request */}
            {/* <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            /> */}

            {/* Render GeoJSON if data file loaded */}
            {karnatakaData && (
                <GeoJSON
                    key={selectedCrop} // Force re-render when crop changes
                    data={karnatakaData}
                    style={style}
                    onEachFeature={onEachFeature}
                />
            )}

            {/* Floating Legend */}
            <div className="leaflet-bottom leaflet-left" style={{ margin: '20px', pointerEvents: 'auto' }}>
                <div style={{
                    backgroundColor: 'rgba(255,255,255,0.9)',
                    padding: '10px',
                    borderRadius: '5px',
                    boxShadow: '0 0 15px rgba(0,0,0,0.2)'
                }}>
                    <h6 style={{ margin: '0 0 8px', fontWeight: 'bold' }}>AgroEye Phenology</h6>
                    <LegendItem color="#D2B48C" label="Seeding / Bare Soil" />
                    <LegendItem color="#32CD32" label="Vegetative Growth" />
                    <LegendItem color="#228B22" label="Maturing" />
                    <LegendItem color="#006400" label="Peak Growth" />
                    <LegendItem color="#FFD700" label="Harvest Ready" />
                    <LegendItem color="#808080" label="Harvested" />
                    <LegendItem color="#ff4d4d" label="Crop Not Grown / Unknown" />
                </div>
            </div>
        </MapContainer>
    );
};

const LegendItem = ({ color, label }) => (
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px', fontSize: '12px' }}>
        <span style={{ width: '18px', height: '18px', backgroundColor: color, marginRight: '8px', border: '1px solid #ccc' }}></span>
        {label}
    </div>
);

export default AgroEyeMap;
