import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import AgroEyeMap from './AgroEyeMap';
import { API_BASE_URL } from '../config';

const AgroEyeDashboard = () => {
    const [phenologyData, setPhenologyData] = useState(null);
    const [realTime, setRealTime] = useState(false);
    const [loading, setLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState(null);

    // Filters
    const [selectedCrop, setSelectedCrop] = useState('All');

    const fetchData = async () => {
        setLoading(true);
        try {
            console.log('Fetching AgroEye data from:', `${API_BASE_URL}/v1/agroeye/phenology-map?real_time=${realTime}`);
            const res = await axios.get(`${API_BASE_URL}/v1/agroeye/phenology-map?real_time=${realTime}`);
            console.log('API Response:', res.data);
            console.log('Districts data:', res.data.districts);
            setPhenologyData(res.data.districts);
            setLastUpdated(res.data.timestamp);
        } catch (err) {
            console.error("AgroEye fetch error:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        // Polling every 30s if real-time enabled
        const interval = setInterval(() => {
            if (realTime) fetchData();
        }, 30000);
        return () => clearInterval(interval);
    }, [realTime]);

    // Derived filtering logic
    const filteredData = useMemo(() => {
        if (!phenologyData) return null;

        console.log('=== AgroEye Filtering Debug ===');
        console.log('Selected Crop:', selectedCrop);
        console.log('Phenology Data:', phenologyData);

        const result = {};

        Object.keys(phenologyData).forEach(districtName => {
            const data = phenologyData[districtName];

            // Filter by Crop
            if (selectedCrop !== 'All') {
                // Normalize crop names for comparison
                const selectedCropNorm = selectedCrop.toLowerCase().trim();
                const districtCrops = data.crops || [];

                // Check if district grows the selected crop
                const growsCrop = districtCrops.some(c => {
                    const cropNorm = c.toLowerCase().trim();
                    // Try both exact match and includes for flexibility
                    return cropNorm === selectedCropNorm ||
                        cropNorm.includes(selectedCropNorm) ||
                        selectedCropNorm.includes(cropNorm);
                });

                console.log(`${districtName}: crops=${JSON.stringify(districtCrops)}, growsCrop=${growsCrop}`);

                if (!growsCrop) {
                    // District doesn't grow this crop - mark as RED
                    result[districtName] = { ...data, status: 'Not Grown', color: '#ff4d4d' };
                    return;
                }
            }

            // District grows the crop (or "All" is selected) - use backend color
            result[districtName] = data;
        });

        console.log('Filtered Result:', result);
        return result;
    }, [phenologyData, selectedCrop]);

    // Extract unique lists for dropdowns
    const cropList = useMemo(() => {
        if (!phenologyData) return [];
        const allCrops = new Set();
        Object.values(phenologyData).forEach(d => {
            d.crops.forEach(c => allCrops.add(c));
        });
        return Array.from(allCrops).sort();
    }, [phenologyData]);

    return (
        <div className="container-fluid mt-4">
            <div className="row mb-3 align-items-center">
                <div className="col-md-5">
                    <h2>AgroEye-KA: Crop Phenology</h2>
                    <p className="text-muted small mb-0">
                        Real-time crop stage monitoring (Simulated)
                    </p>
                </div>

                {/* Controls */}
                <div className="col-md-7">
                    <div className="d-flex gap-2 justify-content-md-end flex-wrap">

                        {/* Crop Filter */}
                        <select
                            className="form-select w-auto"
                            value={selectedCrop}
                            onChange={(e) => setSelectedCrop(e.target.value)}
                        >
                            <option value="All">All Crops</option>
                            {cropList.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>

                        {/* Real Time Toggle */}
                        <div className="form-check form-switch p-2 border rounded bg-white d-flex align-items-center">
                            <input
                                className="form-check-input m-0 me-2"
                                type="checkbox"
                                id="realTimeSwitch"
                                checked={realTime}
                                onChange={(e) => setRealTime(e.target.checked)}
                            />
                            <label className="form-check-label small fw-bold" htmlFor="realTimeSwitch">
                                Live Sync
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            <div className="row">
                <div className="col-md-9">
                    <div className="card shadow-sm border-0">
                        <div className="card-body p-0">
                            {/* Pass filtered data to map */}
                            <AgroEyeMap phenologyData={filteredData} selectedCrop={selectedCrop} />
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card shadow-sm mb-3">
                        <div className="card-header bg-success text-white">
                            <h6 className="mb-0">Phenology Stats</h6>
                        </div>
                        <div className="card-body">
                            {loading && <div className="text-center p-3 small">Updating...</div>}

                            {!loading && filteredData && (
                                <div>
                                    <div className="d-flex justify-content-between mb-2">
                                        <span className="small text-muted">Active Districts:</span>
                                        <strong>{Object.keys(filteredData).length}</strong>
                                    </div>
                                    <hr className="my-2" />
                                    <ul className="list-group list-group-flush mb-3 small">
                                        <li className="list-group-item d-flex justify-content-between align-items-center px-0">
                                            Peak Growth
                                            <span className="badge bg-success rounded-pill">
                                                {Object.values(filteredData).filter(d => d.status === 'Peak Growth').length}
                                            </span>
                                        </li>
                                        <li className="list-group-item d-flex justify-content-between align-items-center px-0">
                                            Harvest Ready
                                            <span className="badge bg-warning text-dark rounded-pill">
                                                {Object.values(filteredData).filter(d => d.status === 'Harvest Ready').length}
                                            </span>
                                        </li>
                                        <li className="list-group-item d-flex justify-content-between align-items-center px-0">
                                            Seeding/Early
                                            <span className="badge bg-secondary rounded-pill">
                                                {Object.values(filteredData).filter(d => ['Seeding', 'Vegetative Growth', 'Bare Soil'].includes(d.status)).length}
                                            </span>
                                        </li>
                                    </ul>
                                </div>
                            )}
                            {!loading && (!filteredData || Object.keys(filteredData).length === 0) && (
                                <div className="text-center text-muted small py-4">
                                    No data matches filters.
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="card shadow-sm bg-light border-0">
                        <div className="card-body">
                            <h6 className="fw-bold text-dark small">Observation</h6>
                            <p className="small text-muted mb-0">
                                {selectedCrop !== 'All'
                                    ? `Showing status for regions growing '${selectedCrop}'.`
                                    : "Overview of all crop stages in Karnataka."}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AgroEyeDashboard;
