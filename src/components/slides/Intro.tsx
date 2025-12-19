import React from 'react';
import { motion } from 'framer-motion';
import { Film } from 'lucide-react';
import type { WrappedData } from '../../types';

interface IntroProps {
    data: WrappedData;
}

export const Intro: React.FC<IntroProps> = ({ data }) => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-linear-to-br from-zinc-900 via-zinc-950 to-black p-12 text-center">
        <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mb-8 p-6 bg-imdb-yellow rounded-[2.5rem] text-black rotate-3 shadow-[0_0_50px_rgba(245,197,24,0.3)]"
        >
            <Film size={64} strokeWidth={2.5} />
        </motion.div>
        <motion.h2
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-2xl font-bold text-imdb-yellow tracking-[0.2em] uppercase mb-4"
        >
            Your {data.year}
        </motion.h2>
        <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-8xl font-extrabold italic tracking-tighter leading-none"
        >
            YEAR IN<br />REVIEW
        </motion.h1>
    </div>
);
