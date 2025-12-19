import React from 'react';
import { motion } from 'framer-motion';
import { Frown, Film } from 'lucide-react';
import type { WrappedData, MovieMetadata } from '../../types';

interface RegretsProps {
    data: WrappedData;
    metadata: Record<string, MovieMetadata>;
}

export const Regrets: React.FC<RegretsProps> = ({ data, metadata }) => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-linear-to-tl from-rose-950 via-red-950 to-black p-8 relative">
        <div className="z-10 text-center space-y-12 w-full max-w-lg">
            <div className="space-y-2">
                <Frown size={48} className="text-rose-400 mx-auto mb-4" />
                <h2 className="text-5xl font-black italic tracking-tighter uppercase">The Regrets</h2>
                <p className="text-zinc-400 font-medium line-clamp-2">The things we should have skipped.</p>
            </div>

            <div className="space-y-4">
                {data.lowestRatedMovies.slice(0, 5).map((m, i) => {
                    const meta = metadata[m.const];
                    return (
                        <motion.div
                            key={m.const}
                            initial={{ x: i % 2 === 0 ? -50 : 50, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 0.5 + (i * 0.2) }}
                            className="flex items-center gap-4 bg-black/40 border border-white/5 rounded-2xl p-4 backdrop-blur-sm grayscale group hover:grayscale-0 transition-all duration-500"
                        >
                            <div className="w-20 h-28 bg-zinc-800 rounded-lg overflow-hidden flex-shrink-0">
                                {meta?.posterPath ? (
                                    <img src={meta.posterPath} alt={m.Title} className="w-full h-full object-cover opacity-50 group-hover:opacity-100 transition-opacity" crossOrigin="anonymous" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-zinc-600"><Film size={24} /></div>
                                )}
                            </div>
                            <div className="text-left flex-1 min-w-0">
                                <div className="text-white font-bold truncate pr-4 text-lg">{m.Title}</div>
                                <div className="text-rose-500 font-black text-2xl">Rating: {m.YourRating}/10</div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    </div>
);
