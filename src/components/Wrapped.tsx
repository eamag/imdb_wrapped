import React, { useState, useEffect, useRef } from 'react';
import type { WrappedData, MovieMetadata } from '../types';
import { fetchMovieMetadata, fetchMovieCredits } from '../tmdb';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, Share2, Loader2 } from 'lucide-react';
import { toBlob } from 'html-to-image';

import { Intro } from './slides/Intro';
import { Stats } from './slides/Stats';
import { Persona } from './slides/Persona';
import { MediaDiet } from './slides/MediaDiet';
import { Genres } from './slides/Genres';
import { TopMovies } from './slides/TopMovies';
import { Regrets } from './slides/Regrets';
// import { Binge } from './slides/Binge';
import { TimeMachine } from './slides/TimeMachine';
import { RatingDist } from './slides/RatingDist';
import { Summary } from './slides/Summary';
import { Director } from './slides/Director';
// import { Cast } from './slides/Cast';
import { Decade } from './slides/Decade';
import { PeakMonth } from './slides/PeakMonth';
import { ContrarianLover } from './slides/ContrarianLover';
import { ContrarianHater } from './slides/ContrarianHater';

interface WrappedProps {
    data: WrappedData;
    apiKey: string;
}

export const Wrapped: React.FC<WrappedProps> = ({ data, apiKey }) => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [movieMetadata, setMovieMetadata] = useState<Record<string, MovieMetadata & { tmdbId?: number; mediaType?: 'movie' | 'tv' }>>({});
    const [loadingMetadata, setLoadingMetadata] = useState(true);
    const [processedData, setProcessedData] = useState<WrappedData>(data);
    const [sharing, setSharing] = useState(false);
    const [currentBlob, setCurrentBlob] = useState<Blob | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const loadMetadata = async () => {
            const topMovies = data.topRatedMovies;
            const bottomMovies = data.lowestRatedMovies;
            const contrarians = data.contrarianMovies.map(c => c.movie);
            const extras = [data.oldestTitle, data.newestTitle];
            const allMovies = [...topMovies, ...bottomMovies, ...contrarians, ...extras];

            const uniqueIds = Array.from(new Set(allMovies.map(m => m?.const).filter(Boolean)));
            const metadata: Record<string, MovieMetadata & { tmdbId?: number; mediaType?: 'movie' | 'tv' }> = {};

            for (const id of uniqueIds) {
                const meta = await fetchMovieMetadata(id, apiKey);
                if (meta) metadata[id] = meta;
            }

            const actorCount: Record<string, number> = {};
            const moviesForCredits = data.topRatedMovies.slice(0, 15);

            for (const m of moviesForCredits) {
                const meta = metadata[m.const];
                if (meta?.tmdbId && meta.mediaType) {
                    const cast = await fetchMovieCredits(meta.tmdbId, meta.mediaType, apiKey);
                    cast.forEach((actor: string) => {
                        actorCount[actor] = (actorCount[actor] || 0) + 1;
                    });
                }
            }

            const topActors = Object.entries(actorCount)
                .map(([name, count]) => ({ name, count }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 5);

            setMovieMetadata(metadata);
            setProcessedData({ ...data, topActors });
            setLoadingMetadata(false);
        };

        loadMetadata();
    }, [data, apiKey]);

    const captureOptions = {
        cacheBust: true,
        style: { transform: 'scale(1)', transformOrigin: 'top left' },
        filter: (node: HTMLElement) => {
            const exclusionClasses = ['share-ignore'];
            return !exclusionClasses.some(cls => node.classList?.contains(cls));
        }
    };

    useEffect(() => {
        setCurrentBlob(null);
        const timer = setTimeout(async () => {
            if (!containerRef.current) return;
            try {
                const blob = await toBlob(containerRef.current, {
                    ...captureOptions,
                    width: containerRef.current.offsetWidth,
                    height: containerRef.current.offsetHeight,
                });
                if (blob) setCurrentBlob(blob);
            } catch (err) {
                console.error('Pre-generation failed:', err);
            }
        }, 2500);

        return () => clearTimeout(timer);
    }, [currentSlide, loadingMetadata]);

    const handleShare = async () => {
        if (!containerRef.current || sharing) return;

        try {
            setSharing(true);
            let blob = currentBlob;

            if (!blob) {
                blob = await toBlob(containerRef.current, {
                    ...captureOptions,
                    width: containerRef.current.offsetWidth,
                    height: containerRef.current.offsetHeight,
                });
            }

            if (!blob) {
                alert('Image is still generating. Please wait a second and try again.');
                return;
            }

            const slideNames = ['intro', 'stats', 'persona', 'diet', 'directors', 'genres', 'star-power', 'all-stars', 'regrets', 'decades', 'peak-month', 'gem', 'opinion', 'binge', 'time-machine', 'distribution', 'summary'];
            const fileName = `imdb-wrapped-${data.year}-${slideNames[currentSlide] || currentSlide}.png`;
            const file = new File([blob], fileName, { type: 'image/png' });

            const shareText = `My ${data.year} in cinema. Get your own at: https://imdb-wrapped.eamag.me 🎬✨ #IMDbWrapped`;
            const shareData = {
                files: [file],
                title: `IMDb Wrapped ${data.year}`,
                text: shareText,
            };

            const downloadImage = () => {
                const url = URL.createObjectURL(blob!);
                const a = document.createElement('a');
                a.href = url;
                a.download = fileName;
                a.click();
                URL.revokeObjectURL(url);
            };

            const canShareFiles = navigator.canShare ? navigator.canShare(shareData) : true;

            if (!navigator.share) {
                downloadImage();
                alert('Sharing is not supported on this device. Downloaded the image instead.');
                return;
            }

            if (!canShareFiles) {
                downloadImage();
                alert('Your device cannot share images. Downloaded the image instead.');
                return;
            }

            try {
                await navigator.share(shareData);
            } catch (shareErr) {
                downloadImage();
                alert('Sharing failed. Downloaded the image instead.');
            }
        } catch (err) {
            console.error('Share failed:', err);
            alert('Sharing failed. Try downloading instead.');
        } finally {
            setSharing(false);
        }
    };

    const slides = [
        <Intro data={processedData} />,
        <Stats data={processedData} />,
        <TopMovies data={processedData} metadata={movieMetadata} />,
        <Regrets data={processedData} metadata={movieMetadata} />,
        <ContrarianLover data={processedData} metadata={movieMetadata} />,
        <ContrarianHater data={processedData} metadata={movieMetadata} />,
        <Persona data={processedData} />,
        <MediaDiet data={processedData} />,
        <Director data={processedData} />,
        <Genres data={processedData} />,
        // <Cast data={processedData} />,
        // <Binge data={processedData} />,
        <Decade data={processedData} />,
        <PeakMonth data={processedData} />,
        <TimeMachine data={processedData} metadata={movieMetadata} />,
        <RatingDist data={processedData} />,
        <Summary data={processedData} metadata={movieMetadata} onShare={handleShare} sharing={sharing} />
    ];

    const next = () => setCurrentSlide(Math.min(slides.length - 1, currentSlide + 1));
    const prev = () => setCurrentSlide(Math.max(0, currentSlide - 1));

    return (
        <div className="relative w-full h-[100dvh] bg-black overflow-hidden select-none">
            <div ref={containerRef} className="w-full h-full bg-black relative">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentSlide}
                        initial={{ opacity: 0, scale: 1.1, x: 50 }}
                        animate={{ opacity: 1, scale: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.9, x: -50 }}
                        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                        className="w-full h-full"
                    >
                        {slides[currentSlide]}
                    </motion.div>
                </AnimatePresence>

                <div className="absolute bottom-24 left-0 right-0 flex justify-center items-center pointer-events-none z-20 transition-opacity">
                    <span className="text-white/40 font-black tracking-[0.3em] text-[10px] uppercase">imdb-wrapped.eamag.me</span>
                </div>
            </div>

            <div className="absolute top-10 right-4 z-50 share-ignore">
                <button
                    onClick={handleShare}
                    disabled={sharing}
                    className="p-4 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 text-white shadow-2xl hover:bg-white/20 active:scale-95 transition-all disabled:opacity-50"
                >
                    {sharing ? <Loader2 size={24} className="animate-spin" /> : <Share2 size={24} />}
                </button>
            </div>

            <div className="absolute top-4 left-4 right-4 flex gap-1.5 z-50 share-ignore">
                {slides.map((_, i) => (
                    <div key={i} className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-white"
                            initial={{ width: '0%' }}
                            animate={{ width: i < currentSlide ? '100%' : (i === currentSlide ? '100%' : '0%') }}
                            transition={{ duration: i === currentSlide ? 5 : 0.3, ease: i === currentSlide ? "linear" : "easeOut" }}
                        />
                    </div>
                ))}
            </div>

            {currentSlide < slides.length - 1 && (
                <div className="absolute inset-0 flex share-ignore">
                    <div className="w-1/2 h-full cursor-pointer z-40" onClick={prev} />
                    <div className="w-1/2 h-full cursor-pointer z-40" onClick={next} />
                </div>
            )}

            <div className="absolute bottom-8 left-0 right-0 flex justify-center items-center gap-12 z-50 pointer-events-none share-ignore">
                <button
                    onClick={prev}
                    disabled={currentSlide === 0}
                    className={`p-4 rounded-full bg-white/10 backdrop-blur-md border border-white/10 pointer-events-auto transition-opacity ${currentSlide === 0 ? 'opacity-0' : 'opacity-100 hover:bg-white/20'}`}
                >
                    <ChevronLeft />
                </button>
                <button
                    onClick={next}
                    disabled={currentSlide === slides.length - 1}
                    className={`p-4 rounded-full bg-white/10 backdrop-blur-md border border-white/10 pointer-events-auto transition-opacity ${currentSlide === slides.length - 1 ? 'opacity-0' : 'opacity-100 hover:bg-white/20'}`}
                >
                    <ChevronRight />
                </button>
            </div>

            {loadingMetadata && currentSlide > 4 && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center z-50 share-ignore">
                    <div className="w-16 h-16 border-4 border-imdb-yellow border-t-transparent rounded-full animate-spin mb-4" />
                    <p className="font-bold tracking-widest uppercase text-xs text-zinc-400">Fetching Cinematics...</p>
                </div>
            )}
        </div>
    );
};
