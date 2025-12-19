import React, { useState } from 'react';
import { Upload, Link as LinkIcon, Info, Clapperboard } from 'lucide-react';
import { motion } from 'framer-motion';

interface LandingProps {
    onDataLoaded: (csvContent: string, apiKey: string, year: number) => void;
}

export const Landing: React.FC<LandingProps> = ({ onDataLoaded }) => {
    const apiKey = '19f84e11932abbc79e6d83f82d6d1045';
    const [year, setYear] = useState(2025);
    const [activeTab, setActiveTab] = useState<'upload' | 'link'>('upload');

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const content = event.target?.result as string;
            onDataLoaded(content, apiKey, year);
        };
        reader.readAsText(file);
    };

    return (
        <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 bg-linear-to-b from-zinc-900 to-black">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-2xl w-full text-center space-y-8"
            >
                <div className="space-y-2">
                    <motion.div
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                        className="inline-block p-3 rounded-2xl bg-imdb-yellow text-black mb-4"
                    >
                        <Clapperboard size={48} strokeWidth={2.5} />
                    </motion.div>
                    <h1 className="text-6xl font-black tracking-tighter sm:text-7xl">
                        IMDb <span className="text-imdb-yellow">Wrapped</span>
                    </h1>
                    <p className="text-zinc-400 text-lg sm:text-xl font-medium">
                        Your cinematic year in review. Made by <a href="https://eamag.me" target="_blank" rel="noopener noreferrer" className="text-white hover:text-imdb-yellow transition-colors underline decoration-imdb-yellow/30 underline-offset-8">eamag.me</a>
                    </p>
                </div>

                <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 backdrop-blur-xl space-y-6 shadow-2xl">
                    <div className="grid grid-cols-1 gap-4">
                        <div className="space-y-2 text-left">
                            <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-1">Year</label>
                            <input
                                type="number"
                                value={year}
                                onChange={(e) => setYear(parseInt(e.target.value) || new Date().getFullYear())}
                                placeholder="e.g. 2025"
                                className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 focus:outline-hidden focus:ring-2 focus:ring-imdb-yellow transition-all text-sm"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row p-1 bg-zinc-800/50 rounded-xl border border-zinc-700 gap-1 sm:gap-0">
                        <button
                            onClick={() => setActiveTab('upload')}
                            className={`flex-1 flex items-center justify-center gap-2 py-3 sm:py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'upload' ? 'bg-zinc-700 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'
                                }`}
                        >
                            <Upload size={16} className="shrink-0" />
                            CSV Upload
                        </button>
                        <button
                            onClick={() => setActiveTab('link')}
                            className={`flex-1 flex items-center justify-center gap-2 py-3 sm:py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'link' ? 'bg-zinc-700 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'
                                }`}
                        >
                            <LinkIcon size={16} className="shrink-0" />
                            Public Ratings Link
                        </button>
                    </div>

                    <div className="min-h-[200px] flex flex-col items-center justify-center border-2 border-dashed border-zinc-800 rounded-2xl p-8 bg-black/20">
                        {activeTab === 'upload' ? (
                            <div className="space-y-4 w-full">
                                <div className="text-zinc-400 text-sm space-y-4">
                                    <p>1. Open <a href="https://www.imdb.com" target="_blank" className="text-imdb-yellow hover:underline">imdb.com</a> and go to your <b>Profile</b> (top right).</p>
                                    <p>2. Click on <b>"Your ratings"</b>.</p>
                                    <p>3. Click the <b>"Export" <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="inline-block mb-1 mx-1"><path d="M19 13v5c0 .55-.45 1-1 1H6c-.55 0-1-.45-1-1v-5c0-.55-.45-1-1-1s-1 .45-1 1v6c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-6c0-.55-.45-1-1-1s-1 .45-1 1zm-6-.33l1.88-1.88a.996.996 0 1 1 1.41 1.41l-3.59 3.59a.996.996 0 0 1-1.41 0L7.7 12.2a.996.996 0 1 1 1.41-1.41L11 12.67V4c0-.55.45-1 1-1s1 .45 1 1v8.67z"></path></svg></b> button (top right of the list).</p>
                                    <p>4. You'll be redirected to the <a href="https://www.imdb.com/exports/" target="_blank" className="text-imdb-yellow hover:underline">exports page</a>. Download the <b>.csv</b> and upload it here.</p>
                                </div>
                                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-zinc-800 border-dashed rounded-xl cursor-pointer hover:bg-zinc-800/20 transition-all hover:border-imdb-yellow group">
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                        <Upload className="text-zinc-500 group-hover:text-imdb-yellow mb-3 transition-colors" size={32} />
                                        <p className="mb-2 text-sm text-zinc-400"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                                        <p className="text-xs text-zinc-500">IMDB Ratings CSV (ratings.csv)</p>
                                    </div>
                                    <input type="file" className="hidden" accept=".csv" onChange={handleFileUpload} disabled={!apiKey} />
                                </label>
                            </div>
                        ) : (
                            <div className="space-y-4 w-full text-center">
                                <div className="bg-zinc-800/50 p-4 rounded-xl flex items-start gap-3 text-left">
                                    <Info className="text-imdb-yellow flex-shrink-0" size={20} />
                                    <p className="text-xs text-zinc-400 leading-relaxed">
                                        Note: Due to browser security (CORS), direct fetching of public links doesn't work. Please help me fix it on <a href="https://github.com/eamag/imdb_wrapped" target="_blank" className="text-white hover:text-imdb-yellow font-bold underline transition-colors">Github</a>!
                                        CSV upload is the most reliable method. To use a link, ensure your ratings are set to <b>Public</b>.
                                    </p>
                                </div>
                                <input
                                    type="text"
                                    placeholder="https://www.imdb.com/user/urXXXXXXXX/ratings/"
                                    className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-4 focus:outline-hidden focus:ring-2 focus:ring-imdb-yellow transition-all text-sm font-mono"
                                    disabled
                                />
                                <button className="w-full py-4 bg-zinc-800 text-zinc-500 font-bold rounded-xl cursor-not-allowed border border-zinc-700">
                                    Fetch Ratings (CORS issue, help to fix it on <a href="https://github.com/eamag/imdb_wrapped" target="_blank" className="text-white hover:text-imdb-yellow font-bold underline transition-colors">Github</a>!)
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-12">
                    <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/5 backdrop-blur-sm text-center">
                        <div className="text-imdb-yellow font-black uppercase tracking-widest text-[10px] mb-2">Private</div>
                        <p className="text-zinc-500 text-xs leading-relaxed">No data leaves your browser. All parsing happens locally.</p>
                    </div>
                    <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/5 backdrop-blur-sm text-center">
                        <div className="text-white font-black uppercase tracking-widest text-[10px] mb-2">Open Source</div>
                        <p className="text-zinc-500 text-xs leading-relaxed">
                            Contribute on <a href="https://github.com/eamag/imdb_wrapped" target="_blank" rel="noopener noreferrer" className="text-white font-bold underline hover:text-imdb-yellow transition-colors">Github</a> to add features.
                        </p>
                    </div>
                </div>

                <div className="mt-16 text-center">
                    <p className="text-zinc-700 text-[10px] uppercase tracking-[0.2em] max-w-sm mx-auto leading-relaxed opacity-60">
                        IMDB Wrapped is a fan project and is not affiliated with IMDb.com. Metadata by <a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer" className="text-zinc-600 underline hover:text-white transition-colors">TMDB</a>.
                    </p>
                </div>
            </motion.div>
        </div>
    );
};
