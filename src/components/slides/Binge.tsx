import React from 'react';
import { motion } from 'framer-motion';
import type { WrappedData } from '../../types';

interface BingeProps {
    data: WrappedData;
}

export const Binge: React.FC<BingeProps> = ({ data }) => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-linear-to-br from-zinc-900 via-emerald-950 to-black p-12 text-center">
        <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="space-y-8"
        >
            <h2 className="text-emerald-400 font-black uppercase tracking-[0.3em] text-xs">The Binge Peak</h2>
            <div className="space-y-2">
                <div className="text-9xl font-black italic text-white tracking-tighter">{data.bingeStreak.count}</div>
                <div className="text-2xl font-bold text-zinc-400 uppercase">Ratings in a day</div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <div className="text-zinc-500 font-bold text-[10px] uppercase tracking-widest mb-1">It happened on</div>
                <div className="text-white font-black text-2xl uppercase tracking-tighter">
                    {new Date(data.bingeStreak.date).toLocaleDateString('default', { month: 'long', day: 'numeric', year: 'numeric' })}
                </div>
            </div>
        </motion.div>
    </div>
);
