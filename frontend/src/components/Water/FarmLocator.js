
import React, { useState } from 'react';
import { MapPin, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { resolveLocation } from '../../services/WaterService';

const FarmLocator = ({ onLocationFound }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [locationDetails, setLocationDetails] = useState(null);

    const handleLocate = () => {
        setLoading(true);
        setError(null);

        if (!navigator.geolocation) {
            setError("Geolocation is not supported by your browser");
            setLoading(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const { latitude, longitude } = position.coords;
                    const data = await resolveLocation(latitude, longitude);
                    setLocationDetails(data);
                    onLocationFound(data); // Pass data up to parent
                } catch (err) {
                    console.error(err);
                    setError("Failed to resolve location details.");
                } finally {
                    setLoading(false);
                }
            },
            (err) => {
                setError("Unable to retrieve your location.");
                setLoading(false);
            }
        );
    };

    return (
        <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-2xl shadow-xl">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <MapPin className="text-blue-400" /> Farm Location
            </h3>

            {!locationDetails && !loading && (
                <button
                    onClick={handleLocate}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-medium transition-all shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2"
                >
                    <MapPin size={20} /> Detect My Farm
                </button>
            )}

            {loading && (
                <div className="text-blue-200 flex items-center justify-center p-4">
                    <Loader2 className="animate-spin mr-2" /> Locating...
                </div>
            )}

            {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-200 p-3 rounded-lg flex items-center gap-2 mt-2">
                    <AlertCircle size={18} /> {error}
                </div>
            )}

            {locationDetails && (
                <div className="space-y-3 mt-2 animate-fade-in">
                    <div className="bg-green-500/10 border border-green-500/20 p-4 rounded-xl">
                        <div className="flex items-start gap-3">
                            <CheckCircle className="text-green-400 mt-1" size={20} />
                            <div>
                                <p className="text-sm text-green-200">Location Verified</p>
                                <p className="text-lg font-bold text-white leading-tight">{locationDetails.district}, {locationDetails.taluk}</p>
                                <p className="text-sm text-blue-300 mt-1">Basin: {locationDetails.basin}</p>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={handleLocate}
                        className="text-xs text-white/50 hover:text-white underline w-full text-center"
                    >
                        Update Location
                    </button>
                </div>
            )}
        </div>
    );
};

export default FarmLocator;
