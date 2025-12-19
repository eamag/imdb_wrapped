import React from 'react';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import type { WrappedData } from '../../types';

interface StatsProps {
    data: WrappedData;
}

export const Stats: React.FC<StatsProps> = ({ data }) => {
    const hours = Math.round(data.totalRuntime / 60);
    const days = (data.totalRuntime / (60 * 24)).toFixed(1);

    return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-linear-to-br from-blue-950 via-slate-950 to-black p-12">
            <motion.div
                initial={{ scale: 0, rotate: -45 }}
                animate={{ scale: 1, rotate: 0 }}
                className="mb-12"
            >
                <Clock size={80} className="text-blue-400 drop-shadow-[0_0_20px_rgba(96,165,250,0.5)]" />
            </motion.div>
            <div className="space-y-12 text-center">
                <div>
                    <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="text-blue-400 font-bold uppercase tracking-widest text-sm mb-2">You rated</motion.div>
                    <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.4 }} className="text-9xl font-black tracking-tighter">{data.totalTitles}</motion.div>
                    <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }} className="text-2xl font-bold tracking-tight text-white/60">different titles</motion.div>
                </div>

                <motion.div
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 1 }}
                    className="bg-zinc-900/40 backdrop-blur-xl border border-white/10 rounded-3xl p-8"
                >
                    <div className="text-4xl font-black text-white mb-1">{hours} Hours</div>
                    <div className="text-zinc-500 font-bold text-xs uppercase tracking-widest mb-4">or {days} days on screen</div>
                    <div className="pt-4 border-t border-white/5">
                        <div className="text-blue-400 font-black text-xl">{data.activeDay.day}s</div>
                        <div className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Are your peak watch days</div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};
