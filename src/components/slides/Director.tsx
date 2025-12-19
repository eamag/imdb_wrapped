import React from 'react';
import { motion } from 'framer-motion';
import { Video } from 'lucide-react';
import type { WrappedData } from '../../types';

interface DirectorProps {
    data: WrappedData;
}

export const Director: React.FC<DirectorProps> = ({ data }) => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-linear-to-br from-zinc-900 via-stone-950 to-black p-12 overflow-hidden">
        <motion.div className="text-center w-full max-w-lg">
            <h2 className="text-stone-500 font-black uppercase tracking-widest text-sm mb-12">The Director's Cut</h2>

            <div className="space-y-8">
                {data.topDirectors.map((director, i) => (
                    <motion.div
                        key={director.name}
                        initial={{ x: -50, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.2 + i * 0.1 }}
                        className="flex items-center justify-between group"
                    >
                        <div className="flex items-center gap-4">
                            <span className="text-stone-700 font-black italic text-4xl group-hover:text-imdb-yellow transition-colors">0{i + 1}</span>
                            <div className="text-left">
                                <p className="text-2xl font-black text-white tracking-tight">{director.name}</p>
                                <p className="text-xs text-stone-500 font-bold uppercase tracking-widest">{director.count} Titles Watched</p>
                            </div>
                        </div>
                        <Video size={24} className="text-stone-800 group-hover:text-imdb-yellow/50 transition-colors" />
                    </motion.div>
                ))}
            </div>

            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1 }}
                className="mt-16 p-6 border border-stone-800 rounded-3xl bg-stone-900/20 backdrop-blur-sm"
            >
                <p className="text-stone-400 italic text-sm">"Cinema is a matter of what's in the frame and what's out."</p>
            </motion.div>
        </motion.div>
    </div>
);
