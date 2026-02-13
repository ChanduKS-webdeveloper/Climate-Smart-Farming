
import React from 'react';
import { Gauge } from 'lucide-react';

const SoilMoistureEstimator = ({ moistureData }) => {
    if (!moistureData) return null;

    const { capacity_mm, current_pct } = moistureData;

    // Gauge Color Logic
    let colorClass = "text-green-500";
    if (current_pct < 40) colorClass = "text-red-500";
    else if (current_pct < 70) colorClass = "text-yellow-500";

    return (
        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl shadow-lg flex flex-col items-center justify-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-50"></div>

            <h3 className="text-md font-medium text-blue-200 mb-4 flex items-center gap-2 z-10">
                <Gauge size={18} /> Soil Moisture
            </h3>

            <div className="relative w-32 h-32 flex items-center justify-center">
                {/* Simple SVG Gauge */}
                <svg className="w-full h-full transform -rotate-90">
                    <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="currentColor"
                        strokeWidth="12"
                        fill="transparent"
                        className="text-white/10"
                    />
                    <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="currentColor"
                        strokeWidth="12"
                        fill="transparent"
                        strokeDasharray={351} // 2 * pi * 56
                        strokeDashoffset={351 - (351 * current_pct) / 100}
                        className={`${colorClass} transition-all duration-1000 ease-out`}
                        strokeLinecap="round"
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-3xl font-bold ${colorClass}`}>{current_pct}%</span>
                    <span className="text-xs text-white/50">Capacity</span>
                </div>
            </div>

            <div className="mt-4 text-center z-10">
                <p className="text-xs text-white/60">Max Holding Capacity</p>
                <p className="text-lg font-semibold text-white">{capacity_mm} mm/m</p>
            </div>
        </div>
    );
};

export default SoilMoistureEstimator;
