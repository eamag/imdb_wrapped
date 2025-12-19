import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Film, Star } from 'lucide-react';
import type { WrappedData, MovieMetadata } from '../../types';

interface TopMoviesProps {
    data: WrappedData;
    metadata: Record<string, MovieMetadata>;
}

export const TopMovies: React.FC<TopMoviesProps> = ({ data, metadata }) => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-linear-to-tr from-emerald-950 via-teal-950 to-black p-8 relative">
        <div className="z-10 text-center space-y-12 w-full max-w-lg">
            <div className="space-y-2">
                <Trophy size={48} className="text-emerald-400 mx-auto mb-4" />
                <h2 className="text-5xl font-black italic tracking-tighter">THE ALL-STARS</h2>
                <p className="text-zinc-400 font-medium">Your definitive {data.year} favorites.</p>
            </div>

            <div className="space-y-4">
                {data.topRatedMovies.slice(0, 5).map((m, i) => {
                    const meta = metadata[m.const];
                    return (
                        <motion.div
                            key={m.const}
                            initial={{ y: 50, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.5 + (i * 0.2) }}
                            className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-md shadow-xl"
                        >
                            <div className="w-20 h-28 bg-zinc-800 rounded-lg overflow-hidden flex-shrink-0">
                                {meta?.posterPath ? (
                                    <img src={meta.posterPath} alt={m.Title} className="w-full h-full object-cover" crossOrigin="anonymous" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-zinc-600"><Film size={24} /></div>
                                )}
                            </div>
                            <div className="text-left flex-1 min-w-0">
                                <div className="text-white font-extrabold text-lg truncate pr-4 leading-tight">{m.Title}</div>
                                <div className="text-zinc-500 text-xs font-bold uppercase mb-2">{m.Year} • {m.Genres.split(',')[0]}</div>
                                <div className="flex gap-1.5 mt-1">
                                    {Array.from({ length: 5 }).map((_, j) => (
                                        <Star key={j} size={14} fill={Math.round(m.YourRating / 2) > j ? "#F5C518" : "transparent"} stroke={Math.round(m.YourRating / 2) > j ? "#F5C518" : "#444"} />
                                    ))}
                                </div>
                            </div>
                            <div className="text-imdb-yellow font-black text-4xl pr-2">{m.YourRating}</div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    </div>
);
