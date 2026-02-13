
import React from 'react';
import { Calendar, Droplet } from 'lucide-react';

const IrrigationSchedule = ({ recommendation }) => {
    if (!recommendation) return null;

    return (
        <div className="bg-gradient-to-br from-green-900/40 to-emerald-900/40 border border-green-500/30 p-6 rounded-2xl shadow-lg">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Calendar className="text-green-400" /> Irrigation Plan
            </h3>

            <div className="flex items-center gap-4 mb-4">
                <div className="bg-green-500/20 p-4 rounded-full border border-green-500/30">
                    <Droplet className="text-green-400 h-8 w-8" />
                </div>
                <div>
                    <p className="text-sm text-green-200">Next Watering</p>
                    <p className="text-2xl font-bold text-white">{recommendation.next_watering_date}</p>
                </div>
            </div>

            <div className="bg-black/20 p-3 rounded-lg border border-white/5">
                <p className="text-sm text-white/80 italic leading-relaxed">
                    "{recommendation.msg}"
                </p>
            </div>
        </div>
    );
};

export default IrrigationSchedule;
