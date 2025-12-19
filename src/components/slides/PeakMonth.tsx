import React from 'react';
import { motion } from 'framer-motion';
import type { WrappedData } from '../../types';

interface PeakMonthProps {
    data: WrappedData;
}

export const PeakMonth: React.FC<PeakMonthProps> = ({ data }) => {
    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const maxCount = Math.max(...Object.values(data.monthlyStats));

    return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-linear-to-b from-zinc-900 to-black p-8 px-4">
            <h2 className="text-zinc-500 font-black uppercase tracking-widest text-sm mb-16">The Year In Review</h2>

            <div className="flex items-end justify-between w-full h-64 gap-1.5 max-w-md">
                {months.map((month, i) => {
                    const count = data.monthlyStats[month] || 0;
                    const height = maxCount > 0 ? (count / maxCount) * 100 : 0;

                    return (
                        <div key={month} className="flex-1 flex flex-col items-center h-full group">
                            <div className="flex-1 w-full flex flex-col justify-end">
                                <motion.div
                                    initial={{ height: 0 }}
                                    animate={{ height: `${height}%` }}
                                    transition={{ duration: 1, delay: i * 0.05, ease: "backOut" }}
                                    className={`w-full rounded-t-lg transition-all duration-300 ${count === maxCount ? 'bg-imdb-yellow shadow-[0_0_20px_rgba(245,197,24,0.4)]' : 'bg-zinc-700 group-hover:bg-zinc-500'}`}
                                />
                            </div>
                            <span className={`mt-4 text-[8px] font-black uppercase tracking-tighter rotate-[-45deg] origin-top-left ${count === maxCount ? 'text-imdb-yellow' : 'text-zinc-600'}`}>
                                {month.substring(0, 3)}
                            </span>
                        </div>
                    );
                })}
            </div>

            <div className="mt-20 text-center">
                <p className="text-zinc-500 font-bold uppercase tracking-widest text-[10px] mb-2">Busiest Month</p>
                <h3 className="text-4xl font-black text-white italic tracking-tighter">
                    {Object.entries(data.monthlyStats).sort((a, b) => b[1] - a[1])[0][0]}
                </h3>
            </div>
        </div>
    );
};
