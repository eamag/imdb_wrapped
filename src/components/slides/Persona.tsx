import React from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import type { WrappedData } from '../../types';

interface PersonaProps {
    data: WrappedData;
}

export const Persona: React.FC<PersonaProps> = ({ data }) => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-linear-to-br from-amber-900 via-orange-950 to-black p-12 text-center overflow-hidden">
        <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-48 h-48 bg-imdb-yellow rounded-full flex items-center justify-center mb-12 shadow-[0_0_80px_rgba(245,197,24,0.2)]"
        >
            <Star size={80} fill="black" />
        </motion.div>
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
            <h2 className="text-zinc-400 font-bold uppercase tracking-[0.3em] text-xs mb-4">Your Rating Persona</h2>
            <h1 className="text-6xl font-black tracking-tighter mb-6">{data.ratingPersona}</h1>
            <div className="inline-block px-6 py-2 bg-white/10 backdrop-blur-md rounded-full border border-white/10">
                <span className="text-white font-black text-2xl">{data.averageRating.toFixed(1)}</span>
                <span className="text-zinc-500 font-bold ml-2">avg rating</span>
            </div>
        </motion.div>
    </div>
);
