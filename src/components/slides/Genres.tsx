import React from 'react';
import { motion } from 'framer-motion';
import type { WrappedData } from '../../types';

interface GenresProps {
    data: WrappedData;
}

export const Genres: React.FC<GenresProps> = ({ data }) => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-linear-to-br from-purple-950 via-indigo-950 to-black p-12 overflow-hidden">
        <motion.div className="text-center w-full max-w-lg">
            <h2 className="text-purple-400 font-black uppercase tracking-widest text-sm mb-12">Obsessed with...</h2>
            <div className="space-y-4">
                {data.topGenres.map((g, i) => (
                    <motion.div
                        key={g.genre}
                        initial={{ x: -100, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: i * 0.1 + 0.5 }}
                        className="flex items-center gap-6"
                    >
                        <div className="text-right w-24 text-zinc-500 font-bold text-xs uppercase">{g.count} logs</div>
                        <div
                            className="h-14 rounded-full flex items-center px-8 font-black text-2xl italic tracking-tight"
                            style={{
                                width: `${Math.max(40, 100 - (i * 12))}%`,
                                background: `linear-gradient(90deg, #A855F7 ${100 - (i * 12)}%, transparent)`,
                            }}
                        >
                            {g.genre}
                        </div>
                    </motion.div>
                ))}
            </div>
        </motion.div>
    </div>
);
