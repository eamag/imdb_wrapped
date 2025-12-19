import React from 'react';
import { motion } from 'framer-motion';
import { TrendingDown, Star } from 'lucide-react';
import type { WrappedData, MovieMetadata } from '../../types';

interface ContrarianHaterProps {
    data: WrappedData;
    metadata: Record<string, MovieMetadata>;
}

export const ContrarianHater: React.FC<ContrarianHaterProps> = ({ data, metadata }) => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-linear-to-br from-slate-950 via-indigo-950 to-black p-8 overflow-hidden">
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8 shrink-0"
        >
            <div className="inline-flex items-center gap-2 text-indigo-500 mb-2">
                <TrendingDown size={20} />
                <span className="font-black uppercase tracking-[0.2em] text-xs">Unpopular Opinions</span>
            </div>
            <h2 className="text-4xl font-black text-white italic tracking-tighter">The World Was Wrong</h2>
            <p className="text-zinc-500 text-sm mt-2">Highly rated movies that didn't click for you</p>
        </motion.div>

        <div className="w-full max-w-sm space-y-4">
            {data.contrarianMovies.slice(5, 10).map((item, i) => (
                <motion.div
                    key={item.movie.const}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.2 + i * 0.1 }}
                    className="flex items-center gap-3 p-3 bg-white/5 rounded-2xl border border-white/10"
                >
                    <div className="w-10 h-14 bg-zinc-800 rounded-lg overflow-hidden shrink-0 border border-white/10">
                        {metadata[item.movie.const]?.posterPath && (
                            <img src={metadata[item.movie.const].posterPath!} alt="" className="w-full h-full object-cover" />
                        )}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-white truncate">{item.movie.Title}</p>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="px-1.5 py-0.5 bg-indigo-500 text-white text-[9px] font-black rounded-sm">{item.diff.toFixed(1)}</span>
                            <span className="text-[10px] text-zinc-500">IMDb: {item.movie.IMDbRating}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1 text-imdb-yellow">
                        <Star size={12} fill="currentColor" />
                        <span className="font-black text-sm">{item.movie.YourRating}</span>
                    </div>
                </motion.div>
            ))}
        </div>
    </div>
);
