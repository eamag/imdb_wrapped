import React from 'react';
import { motion } from 'framer-motion';
import { Film, Loader2 } from 'lucide-react';
import type { WrappedData, MovieMetadata } from '../../types';

interface SummaryProps {
    data: WrappedData;
    metadata: Record<string, MovieMetadata>;
    onShare: () => void;
    sharing: boolean;
}

export const Summary: React.FC<SummaryProps> = ({ data, metadata, onShare, sharing }) => {
    const topMovie = data.topRatedMovies[0];
    const meta = topMovie ? metadata[topMovie.const] : null;

    return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-black p-8 relative overflow-hidden">
            {meta?.posterPath && (
                <div
                    className="absolute inset-0 opacity-40 blur-3xl scale-150 rotate-12"
                    style={{ backgroundImage: `url(${meta.posterPath})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
                />
            )}

            <motion.div
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="w-full max-w-sm bg-linear-to-br from-zinc-900 to-black border border-white/20 rounded-[2.5rem] p-10 shadow-3xl relative z-10"
            >
                <div className="flex justify-between items-start mb-8">
                    <div>
                        <div className="text-imdb-yellow font-black italic text-2xl">IMDb</div>
                        <div className="text-white font-black text-4xl tracking-tighter uppercase leading-none">Wrapped<br />{data.year}</div>
                    </div>
                </div>

                <div className="space-y-5">
                    <div className="flex justify-between border-b border-white/5 pb-4">
                        <span className="text-zinc-500 font-bold text-[10px] uppercase tracking-widest">Total Logs</span>
                        <span className="text-white font-black text-2xl">{data.totalTitles}</span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-4">
                        <span className="text-zinc-500 font-bold text-[10px] uppercase tracking-widest">Top Genre</span>
                        <span className="text-white font-black text-2xl">{data.topGenres[0]?.genre}</span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-4">
                        <span className="text-zinc-500 font-bold text-[10px] uppercase tracking-widest">Persona</span>
                        <span className="text-white font-black text-lg">{data.ratingPersona}</span>
                    </div>

                    <div className="pt-4">
                        <div className="text-zinc-500 font-bold text-[10px] uppercase tracking-widest mb-4">YOUR #1 WATCH</div>
                        <div className="flex gap-5">
                            <div className="w-20 h-28 bg-zinc-800 rounded-xl overflow-hidden flex-shrink-0 border border-white/10 shadow-lg">
                                {meta?.posterPath ? (
                                    <img src={meta.posterPath} alt={topMovie?.Title} className="w-full h-full object-cover" crossOrigin="anonymous" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-zinc-600"><Film size={24} /></div>
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="text-white font-black text-xl leading-tight mb-2 line-clamp-2">{topMovie?.Title}</div>
                                <div className="text-zinc-500 text-xs font-bold uppercase tracking-tight">{topMovie?.Year} • {topMovie?.Genres.split(',')[0]}</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-12 text-center relative z-50">
                    <button
                        onClick={onShare}
                        disabled={sharing}
                        className="w-full py-5 bg-imdb-yellow text-black font-black uppercase tracking-widest rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_20px_40px_rgba(245,197,24,0.15)] italic flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed pointer-events-auto"
                    >
                        {sharing ? (
                            <>
                                <Loader2 size={20} className="animate-spin" />
                                Generating...
                            </>
                        ) : (
                            'Share Your Year'
                        )}
                    </button>
                    <div className="mt-8 text-zinc-600 text-[9px] uppercase tracking-[0.3em] font-bold share-ignore">
                        Made with ❤️ by <a href="https://eamag.me" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">eamag.me</a>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};
