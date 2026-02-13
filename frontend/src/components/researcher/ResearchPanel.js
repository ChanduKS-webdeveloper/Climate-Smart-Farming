import React, { useState, useEffect } from 'react';
import { Filter, Calendar, MapPin, Leaf } from 'lucide-react';
import Select from 'react-select';

const KARNATAKA_DISTRICTS = [
    'Bagalkote', 'Belagavi', 'Bengaluru Rural', 'Bengaluru Urban', 'Bidar',
    'Chamarajanagar', 'Chikkaballapura', 'Chikkamagaluru', 'Chitradurga',
    'Dakshina Kannada', 'Davanagere', 'Dharwad', 'Gadag', 'Hassan', 'Haveri',
    'Kalaburagi', 'Kodagu', 'Kolar', 'Koppal', 'Mandya', 'Mysuru', 'Raichur',
    'Ramanagara', 'Shivamogga', 'Tumakuru', 'Udupi', 'Uttara Kannada',
    'Vijayapura', 'Yadgir'
];

const DISTRICT_CROPS = {
    'Vijayapura': ['Sorghum', 'Maize', 'Sunflower', 'Jowar'],
    'Kodagu': ['Coffee', 'Pepper', 'Cardamom'],
    'Davanagere': ['Cotton', 'Maize', 'Groundnut'],
    'Belagavi': ['Sugarcane', 'Maize', 'Jowar'],
    'Mysuru': ['Sugarcane', 'Ragi', 'Maize'],
    'default': ['Rice', 'Maize', 'Sorghum', 'Cotton', 'Sugarcane', 'Groundnut']
};

const CLIMATE_VARIABLES = [
    { value: 'tmax', label: 'Maximum Temperature (Tmax)' },
    { value: 'tmin', label: 'Minimum Temperature (Tmin)' },
    { value: 'rainfall', label: 'Rainfall' },
    { value: 'rh', label: 'Relative Humidity' },
    { value: 'soil_moisture', label: 'Soil Moisture' },
    { value: 'solar_radiation', label: 'Solar Radiation' }
];

const ResearchPanel = ({ onAnalyze }) => {
    const [selectedDistricts, setSelectedDistricts] = useState([]);
    const [selectedCrop, setSelectedCrop] = useState(null);
    const [timeScale, setTimeScale] = useState('historical');
    const [selectedVariables, setSelectedVariables] = useState(['tmax', 'rainfall']);
    const [availableCrops, setAvailableCrops] = useState([]);

    useEffect(() => {
        // Update available crops based on selected districts
        if (selectedDistricts.length === 0) {
            setAvailableCrops(DISTRICT_CROPS['default']);
        } else if (selectedDistricts.length === 1) {
            const district = selectedDistricts[0].value;
            setAvailableCrops(DISTRICT_CROPS[district] || DISTRICT_CROPS['default']);
        } else {
            // Multiple districts - show common crops
            setAvailableCrops(DISTRICT_CROPS['default']);
        }
    }, [selectedDistricts]);

    const handleAnalyze = () => {
        if (onAnalyze) {
            onAnalyze({
                districts: selectedDistricts.map(d => d.value),
                crop: selectedCrop?.value,
                timeScale,
                variables: selectedVariables
            });
        }
    };

    const districtOptions = KARNATAKA_DISTRICTS.map(d => ({ value: d, label: d }));
    const cropOptions = availableCrops.map(c => ({ value: c, label: c }));

    return (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
                <Filter className="text-blue-600" size={24} />
                <h2 className="text-xl font-bold text-gray-800">Research Control Panel</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* District Selection */}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
                        <MapPin size={16} />
                        Select Districts (Multi-select)
                    </label>
                    <Select
                        isMulti
                        options={districtOptions}
                        value={selectedDistricts}
                        onChange={setSelectedDistricts}
                        placeholder="Select one or more districts..."
                        className="text-sm"
                    />
                </div>

                {/* Crop Selection */}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
                        <Leaf size={16} />
                        Select Crop
                    </label>
                    <Select
                        options={cropOptions}
                        value={selectedCrop}
                        onChange={setSelectedCrop}
                        placeholder="Select crop..."
                        isClearable
                        className="text-sm"
                    />
                    {selectedDistricts.length === 1 && (
                        <p className="text-xs text-gray-500 mt-1">
                            Showing typical crops for {selectedDistricts[0].label}
                        </p>
                    )}
                </div>

                {/* Time Scale */}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
                        <Calendar size={16} />
                        Time Scale
                    </label>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setTimeScale('historical')}
                            className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${timeScale === 'historical'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            Historical (30 Years)
                        </button>
                        <button
                            onClick={() => setTimeScale('current')}
                            className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${timeScale === 'current'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            Current Season
                        </button>
                        <button
                            onClick={() => setTimeScale('future')}
                            className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${timeScale === 'future'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            Future Projections
                        </button>
                    </div>
                </div>

                {/* Variable Selection */}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Climate Variables
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                        {CLIMATE_VARIABLES.map(variable => (
                            <label key={variable.value} className="flex items-center gap-2 text-sm">
                                <input
                                    type="checkbox"
                                    checked={selectedVariables.includes(variable.value)}
                                    onChange={(e) => {
                                        if (e.target.checked) {
                                            setSelectedVariables([...selectedVariables, variable.value]);
                                        } else {
                                            setSelectedVariables(selectedVariables.filter(v => v !== variable.value));
                                        }
                                    }}
                                    className="rounded text-blue-600 focus:ring-blue-500"
                                />
                                <span className="text-gray-700">{variable.label}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </div>

            {/* Analyze Button */}
            <div className="mt-6 flex justify-end">
                <button
                    onClick={handleAnalyze}
                    disabled={selectedDistricts.length === 0}
                    className="px-6 py-2 bg-blue-600 text-white rounded-full font-semibold hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                    Run Analysis
                </button>
            </div>
        </div>
    );
};

export default ResearchPanel;
