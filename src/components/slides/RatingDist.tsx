import React from 'react';
import { motion } from 'framer-motion';
import { BarChart3 } from 'lucide-react';
import type { WrappedData } from '../../types';

interface RatingDistProps {
    data: WrappedData;
}

export const RatingDist: React.FC<RatingDistProps> = ({ data }) => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-linear-to-b from-zinc-900 to-black p-12">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-center mb-12">
            <BarChart3 size={48} className="text-zinc-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold uppercase tracking-[0.3em] text-zinc-500 mb-2">Grade Distribution</h2>
            <p className="text-4xl font-black tracking-tight">You are {data.averageRating > 7 ? 'Generous' : 'Critical'}</p>
        </motion.div>

        <div className="flex items-end gap-2 w-full max-w-xs h-48 border-b border-zinc-800 pb-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((rating) => {
                const count = data.ratingsDistribution[rating] || 0;
                const max = Math.max(...Object.values(data.ratingsDistribution));
                const height = max > 0 ? (count / max) * 100 : 0;
                return (
                    <div key={rating} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                        <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: `${height}%` }}
                            transition={{ duration: 1, delay: rating * 0.05 }}
                            className={`w-full rounded-t-[2px] ${rating > 7 ? 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.3)]' : rating > 4 ? 'bg-imdb-yellow' : 'bg-rose-500'}`}
                        />
                        <span className="text-[10px] font-bold text-zinc-700">{rating}</span>
                    </div>
                );
            })}
        </div>
    </div>
);
