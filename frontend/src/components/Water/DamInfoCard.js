
import React from 'react';
import { Droplets, ArrowDown, ArrowUp, Waves } from 'lucide-react';

const DamInfoCard = ({ damData }) => {
    if (!damData) return null;

    return (
        <div className="bg-gradient-to-br from-blue-900/50 to-indigo-900/50 backdrop-blur-md border border-blue-500/30 p-6 rounded-2xl shadow-xl">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                        <Waves className="text-blue-400" /> {damData.dam_name} Status
                    </h3>
                    <p className="text-sm text-blue-200">Nearest Reservoir</p>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-bold border ${damData.availability_status === 'High' ? 'bg-green-500/20 border-green-500 text-green-300' : 'bg-yellow-500/20 border-yellow-500 text-yellow-300'}`}>
                    {damData.availability_status} Supply
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="bg-black/20 p-3 rounded-lg">
                    <p className="text-xs text-blue-300 mb-1">Water Level</p>
                    <div className="flex items-end gap-1">
                        <span className="text-2xl font-bold text-white">{damData.water_level_ft}</span>
                        <span className="text-sm text-white/60 mb-1">ft</span>
                    </div>
                    <p className="text-xs text-white/40">Max: {damData.max_level_ft} ft</p>
                </div>

                <div className="space-y-2">
                    <div className="bg-black/20 p-2 rounded-lg flex justify-between items-center">
                        <span className="text-xs text-blue-300 flex items-center gap-1"><ArrowDown size={12} /> Inflow</span>
                        <span className="text-sm font-bold text-white">{damData.inflow_cusecs}</span>
                    </div>
                    <div className="bg-black/20 p-2 rounded-lg flex justify-between items-center">
                        <span className="text-xs text-blue-300 flex items-center gap-1"><ArrowUp size={12} /> Outflow</span>
                        <span className="text-sm font-bold text-white">{damData.outflow_cusecs}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DamInfoCard;
