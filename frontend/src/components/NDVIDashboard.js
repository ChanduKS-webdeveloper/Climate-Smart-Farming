import React, { useState, useEffect } from 'react';
import SatelliteMap from './SatelliteMap';
import { satelliteService } from '../services/satelliteService';

const NDVIDashboard = () => {
    const [lat, setLat] = useState(12.9716); // Default: Bangalore
    const [lng, setLng] = useState(77.5946);
    const [districtInfo, setDistrictInfo] = useState(null);
    const [loading, setLoading] = useState(false);
    const [dates, setDates] = useState({
        start: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
        end: new Date().toISOString().split('T')[0]
    });

    const [currentImage, setCurrentImage] = useState(null);
    const [historicalImage, setHistoricalImage] = useState(null);
    const [historicalOpacity, setHistoricalOpacity] = useState(0.5);

    const fetchAnalysis = async () => {
        setLoading(true);
        setCurrentImage(null);
        setHistoricalImage(null);
        setDistrictInfo(null);

        // 1. Get Geo Info
        const info = await satelliteService.resolveDistrict(lat, lng);
        setDistrictInfo(info);

        // 2. Fetch Images
        // Current
        const curBlob = await satelliteService.fetchNDVIImage(lat, lng, dates.start, dates.end, false);
        if (curBlob) setCurrentImage(curBlob);

        // Historical (1 Year Ago)
        const histBlob = await satelliteService.fetchNDVIImage(lat, lng, dates.start, dates.end, true);
        if (histBlob) setHistoricalImage(histBlob);

        setLoading(false);
    };

    useEffect(() => {
        // Optional: Auto-fetch on mount if desired, but user might want to set location first.
        // fetchAnalysis();
    }, []);

    return (
        <div className="container mt-4">
            <h2 className="mb-4">Satellite Health Map (NDVI)</h2>

            <div className="row mb-4">
                <div className="col-md-4">
                    <div className="card p-3">
                        <h5>Location & Date</h5>
                        <div className="mb-2">
                            <label>Latitude</label>
                            <input type="number" className="form-control" value={lat} onChange={e => setLat(parseFloat(e.target.value))} />
                        </div>
                        <div className="mb-2">
                            <label>Longitude</label>
                            <input type="number" className="form-control" value={lng} onChange={e => setLng(parseFloat(e.target.value))} />
                        </div>
                        <div className="mb-3">
                            <label>End Date</label>
                            <input type="date" className="form-control" value={dates.end} onChange={e => setDates({ ...dates, end: e.target.value })} />
                        </div>
                        <button className="btn btn-primary w-100" onClick={fetchAnalysis} disabled={loading}>
                            {loading ? 'Analyzing...' : 'Analyze Health'}
                        </button>
                    </div>

                    {districtInfo && (
                        <div className="card p-3 mt-3 bg-light">
                            <h5>Region Context</h5>
                            <p><strong>District:</strong> {districtInfo.district}</p>
                            <p><strong>Taluk:</strong> {districtInfo.taluk}</p>
                            <p><strong>Zone ID:</strong> {districtInfo.zone_id}</p>
                            <p><strong>Drought Threshold:</strong> {districtInfo.drought_ndvi_threshold}</p>
                        </div>
                    )}
                </div>

                <div className="col-md-8">
                    <div className="card p-3">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h5>NDVI Visualization</h5>
                            {historicalImage && (
                                <div style={{ width: '200px' }}>
                                    <label style={{ fontSize: '0.8rem' }}>Current vs 1-Year Ago</label>
                                    <input
                                        type="range"
                                        className="form-range"
                                        min="0" max="1" step="0.1"
                                        value={historicalOpacity}
                                        onChange={e => setHistoricalOpacity(e.target.value)}
                                    />
                                    <div className="d-flex justify-content-between" style={{ fontSize: '0.7rem' }}>
                                        <span>Current</span>
                                        <span>Historical</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        <SatelliteMap
                            lat={lat}
                            lng={lng}
                            currentImage={currentImage}
                            historicalImage={historicalImage}
                            historicalOpacity={historicalOpacity}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NDVIDashboard;
