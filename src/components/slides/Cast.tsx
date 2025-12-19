import React from 'react';
import { motion } from 'framer-motion';
import { User2 } from 'lucide-react';
import type { WrappedData } from '../../types';

interface CastProps {
    data: WrappedData;
}

export const Cast: React.FC<CastProps> = ({ data }) => {
    const topActor = data.topActors?.[0];

    return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-linear-to-br from-blue-950 via-slate-950 to-black p-12 text-center overflow-hidden">
            <h2 className="text-blue-500 font-black uppercase tracking-widest text-sm mb-12">Your Main Character</h2>

            {topActor ? (
                <>
                    <motion.div
                        initial={{ scale: 0, rotate: -20 }}
                        animate={{ scale: 1, rotate: 0 }}
                        className="relative mb-8"
                    >
                        <div className="w-48 h-48 bg-blue-600 rounded-full flex items-center justify-center shadow-[0_0_80px_rgba(37,99,235,0.4)]">
                            <User2 size={80} className="text-white" />
                        </div>
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                            className="absolute -inset-4 border-2 border-dashed border-blue-400/30 rounded-full"
                        />
                    </motion.div>

                    <motion.h1
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="text-6xl font-black text-white italic tracking-tighter mb-2"
                    >
                        {topActor.name}
                    </motion.h1>
                    <motion.p
                        initial={{ y: 10, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="text-blue-400 font-black uppercase tracking-widest text-sm"
                    >
                        Starred in {topActor.count} of your favorites
                    </motion.p>
                </>
            ) : (
                <div className="text-zinc-500 italic">Finding your star...</div>
            )}

            <div className="mt-16 grid grid-cols-2 gap-4 w-full max-w-xs">
                {data.topActors?.slice(1, 5).map((actor, i) => (
                    <motion.div
                        key={actor.name}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 + i * 0.1 }}
                        className="p-3 bg-white/5 rounded-xl border border-white/10 text-left"
                    >
                        <p className="text-[10px] text-blue-500 font-black uppercase tracking-tighter">Backup Role</p>
                        <p className="text-sm font-bold text-white truncate">{actor.name}</p>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};
