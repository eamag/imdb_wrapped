import React from 'react';
import { motion } from 'framer-motion';
import type { WrappedData } from '../../types';

interface MediaDietProps {
    data: WrappedData;
}

export const MediaDiet: React.FC<MediaDietProps> = ({ data }) => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-linear-to-br from-zinc-900 via-neutral-900 to-black p-12">
        <h2 className="text-zinc-500 font-black uppercase tracking-widest text-sm mb-12">Your Media Diet</h2>
        <div className="w-full max-w-xs space-y-6">
            {data.mediaDiet.map((item, i) => (
                <motion.div
                    key={item.type}
                    initial={{ scaleX: 0, opacity: 0 }}
                    animate={{ scaleX: 1, opacity: 1 }}
                    transition={{ delay: i * 0.1 }}
                    className="space-y-2"
                >
                    <div className="flex justify-between items-end">
                        <span className="text-white font-bold">{item.type}</span>
                        <span className="text-zinc-500 font-black text-xl">{item.count}</span>
                    </div>
                    <div className="h-3 bg-zinc-800 rounded-full overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${(item.count / data.totalTitles) * 100}%` }}
                            transition={{ duration: 1, delay: 0.5 + i * 0.1 }}
                            className="h-full bg-imdb-yellow"
                        />
                    </div>
                </motion.div>
            ))}
        </div>
    </div>
);
