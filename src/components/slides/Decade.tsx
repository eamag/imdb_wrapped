import React from 'react';
import { motion } from 'framer-motion';
import type { WrappedData } from '../../types';

interface DecadeProps {
    data: WrappedData;
}

export const Decade: React.FC<DecadeProps> = ({ data }) => {
    const decades = Object.entries(data.decadeDistribution)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

    return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-linear-to-br from-orange-900 via-amber-950 to-black p-12 overflow-hidden">
            <h2 className="text-orange-500 font-black uppercase tracking-widest text-sm mb-12">The Decade Hopper</h2>

            <div className="w-full max-w-sm space-y-10">
                {decades.map(([decade, count], i) => {
                    const percentage = (count / data.totalTitles) * 100;
                    return (
                        <div key={decade} className="relative">
                            <div className="flex justify-between items-end mb-2">
                                <span className="text-4xl font-black text-white italic tracking-tighter">{decade}</span>
                                <span className="text-orange-500 font-black text-sm">{count} Titles</span>
                            </div>
                            <div className="h-4 bg-black/40 rounded-full overflow-hidden border border-white/10 p-0.5">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${percentage}%` }}
                                    transition={{ duration: 1, delay: 0.5 + i * 0.1, ease: "circOut" }}
                                    className="h-full bg-linear-to-r from-orange-600 to-amber-400 rounded-full shadow-[0_0_15px_rgba(249,115,22,0.5)]"
                                />
                            </div>
                        </div>
                    );
                })}
            </div>

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5 }}
                className="mt-16 text-[10px] text-orange-700 font-black uppercase tracking-[0.4em]"
            >
                A year of time traveling
            </motion.div>
        </div>
    );
};
