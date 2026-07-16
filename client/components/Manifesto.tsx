import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Play, Pause, ChevronDown } from 'lucide-react';

interface HeroProps {
    isNight: boolean;
}

export const Manifesto: React.FC<HeroProps> = ({ isNight }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isPlaying, setIsPlaying] = useState(true);
    const containerRef = useRef<HTMLDivElement>(null);

    const { scrollY } = useScroll();

    // Map scroll pixels directly to avoid iOS Safari dynamic vh bugs
    const videoOpacity = useTransform(scrollY, [0, 600], [1, 0.3]);
    const videoScale = useTransform(scrollY, [0, 800], [1, 1.1]);

    const togglePlay = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    return (
        <section
            id="hero-section"
            ref={containerRef}
            className="relative w-full h-[var(--app-vh)] overflow-hidden z-[100] bg-black"
        >
            {/* Background Layer */}
            <motion.div
                style={{ opacity: videoOpacity, scale: videoScale }}
                className="absolute inset-0 z-0"
            >
                <video
                    ref={videoRef}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                >
                    <source src="/videos/watermarked_preview.mp4" type="video/mp4" />
                </video>

                {/* Gradient Overlay for Legibility */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent z-[1]" />
            </motion.div>

 {/* Content Layer */}
<div 
    className="relative z-10 h-full w-full flex items-end justify-start px-6 md:px-12 lg:px-20 pb-24 md:pb-20 lg:pb-12"
    style={{ transform: 'translateZ(10px)', WebkitTransform: 'translateZ(10px)' }}
>
    <div
        className="max-w-3xl lg:translate-y-12" // Pulls the content block down by another 48px specifically on desktop screens
    >
        <div className="pt-10">
            <span className="block text-white text-xs md:text-sm uppercase tracking-[0.4em] mb-4 font-semibold opacity-90">
                The Paradox of Being.
            </span>
            <h1 className="text-white text-2xl md:text-5xl lg:text-7xl font-bold uppercase tracking-wider leading-[1.1] mb-6 drop-shadow-lg">
                Cities are evolving. <br className="hidden md:block" />Your body... <br />not so much.
            </h1>
            <p className="text-white/90 text-sm md:text-lg lg:text-xl max-w-lg mb-10 leading-relaxed font-medium">
                Protect yourself from the pollution your nose can't smell. A personal care system inspired by the five fundamental forces of nature.
            </p>

            <a
                href="#section-elements"
                className="inline-block px-8 py-3 mb-2 rounded-full border border-white/40 text-xs font-bold text-white uppercase tracking-[0.2em] bg-white/10 backdrop-blur-sm transition-all duration-300 hover:scale-105 active:scale-95"
                onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('section-elements')?.scrollIntoView({ behavior: 'smooth' });
                }}
            >
                Explore now
            </a>
        </div>
    </div>
</div>
            {/* Video Controls (Custom Styled) */}
            <button
                onClick={togglePlay}
                className="absolute right-6 bottom-28 md:bottom-15 z-30 w-12 h-12 rounded-full border border-white/40 bg-black/30 backdrop-blur-md flex items-center justify-center text-white transition-all duration-300 hover:bg-white hover:text-black group"
                aria-label={isPlaying ? "Pause video" : "Play video"}
            >
                {isPlaying ? <Pause size={18} fill="currentColor" className="group-hover:fill-black" /> : <Play size={18} fill="currentColor" className="group-hover:fill-black" />}
            </button>

            {/* Scroll Indicator */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5, duration: 1 }}
                className="absolute bottom-24 md:bottom-12 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 text-white/60"
            >
                <motion.div
                    animate={{ y: [0, 5, 0] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                >
                    <ChevronDown size={16} />
                </motion.div>
            </motion.div>
        </section>
    );
};
