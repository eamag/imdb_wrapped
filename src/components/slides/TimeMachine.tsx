import React from 'react';
import { motion } from 'framer-motion';
// removed unused Film import
import type { WrappedData, MovieMetadata } from '../../types';

interface TimeMachineProps {
    data: WrappedData;
    metadata: Record<string, MovieMetadata>;
}

export const TimeMachine: React.FC<TimeMachineProps> = ({ data, metadata }) => {
    const oldestMeta = metadata[data.oldestTitle.const];
    const newestMeta = metadata[data.newestTitle.const];

    return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-linear-to-bl from-zinc-900 via-stone-950 to-black p-8 text-center space-y-12">
            <div>
                <h2 className="text-zinc-500 font-black uppercase tracking-[0.2em] text-xs mb-12">Cinematic Time Machine</h2>
                <div className="grid grid-cols-2 gap-8 w-full max-w-sm">
                    <motion.div initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="space-y-4">
                        <div className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest">THE OLDEST</div>
                        <div className="aspect-[2/3] bg-zinc-800 rounded-xl overflow-hidden border border-white/5 shadow-2xl">
                            {oldestMeta?.posterPath ? (
                                <img src={oldestMeta.posterPath} alt={data.oldestTitle.Title} className="w-full h-full object-cover" crossOrigin="anonymous" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-zinc-600 font-black text-4xl">{data.oldestTitle.Year}</div>
                            )}
                        </div>
                        <div className="text-imdb-yellow font-black text-xl italic leading-none truncate w-full">{data.oldestTitle.Year}</div>
                    </motion.div>
                    <motion.div initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="space-y-4">
                        <div className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest">THE NEWEST</div>
                        <div className="aspect-[2/3] bg-zinc-800 rounded-xl overflow-hidden border border-white/5 shadow-2xl">
                            {newestMeta?.posterPath ? (
                                <img src={newestMeta.posterPath} alt={data.newestTitle.Title} className="w-full h-full object-cover" crossOrigin="anonymous" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-zinc-600 font-black text-4xl">{data.newestTitle.Year}</div>
                            )}
                        </div>
                        <div className="text-emerald-400 font-black text-xl italic leading-none truncate w-full">{data.newestTitle.Year}</div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};
