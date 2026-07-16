
import React, { useState } from 'react';
import { motion, PanInfo } from 'framer-motion';
import { ChevronsRight } from 'lucide-react';
import { ELEMENT_ICONS } from '../constants';

interface FireCarouselProps {
    isNight: boolean;
}

export const FireCarousel: React.FC<FireCarouselProps> = ({ isNight }) => {
    const [index, setIndex] = useState(0);
    const scrollRef = React.useRef<HTMLDivElement>(null);
    const totalSlides = 2;

    const handleScroll = () => {
        if (!scrollRef.current) return;
        const newIndex = Math.round(scrollRef.current.scrollLeft / scrollRef.current.clientWidth);
        if (newIndex !== index && newIndex >= 0 && newIndex < totalSlides) {
            setIndex(newIndex);
        }
    };

    const scrollToNext = () => {
        if (scrollRef.current) {
            scrollRef.current.scrollTo({
                left: scrollRef.current.clientWidth,
                behavior: 'smooth'
            });
        }
    };

    const bgColor = isNight ? 'bg-black' : 'bg-[#C85D50]';
    const textColor = isNight ? 'text-[#C85D50]' : 'text-white';

    return (
        <section
            id="element-fire"
            className={`relative w-full z-[70] ${bgColor} overflow-hidden`}
            style={{ height: 'var(--app-vh)' }}
        >
            <div className="w-full h-full relative flex flex-col supports-[height:100svh]:!h-[100svh]">
                {/* Elements Header */}
                <div className="absolute w-full text-center z-20 pointer-events-none" style={{ top: '82px' }}>
                    <span className={`text-[16px] font-normal tracking-[0.4em] uppercase ${textColor} opacity-80`} style={{ fontFamily: 'Poppins', lineHeight: '1.52' }}>
                        {index === 0 ? 'ELEMENTS' : 'ELEMENT OF FIRE'}
                    </span>
                </div>

                <div className="flex-1 relative w-full overflow-hidden pt-20">
                    <div
                        ref={scrollRef}
                        onScroll={handleScroll}
                        className="flex h-full w-full overflow-x-auto snap-x snap-mandatory scrollbar-hide"
                        style={{ touchAction: "auto", WebkitOverflowScrolling: 'touch' }}
                    >
                        {/* SLIDE 0: ELEMENTS INTRO */}
                        <div className="w-full h-full flex-shrink-0 snap-start snap-always relative overflow-hidden">
                            <h2 
                                className="absolute text-[24px] font-[900] text-white leading-[1.52] tracking-tight" 
                                style={{ top: '179px', left: '37px', fontFamily: 'Poppins' }}
                            >
                                skin.
                            </h2>

                            <h3 
                                className="absolute text-[20px] font-semibold italic text-white leading-[1.2] tracking-tight" 
                                style={{ top: '218px', left: '36px', fontFamily: 'Poppins' }}
                            >
                                your first line of defence.
                            </h3>

                            <p 
                                className="absolute text-[13px] font-medium leading-[1.52] text-white/90" 
                                style={{ top: '268px', left: '35px', width: '263px', fontFamily: 'Poppins' }}
                            >
                                Start where your body meets the world. A personal care system inspired by the 5 fundamental forces of nature.
                            </p>

                            <svg 
                                className="absolute overflow-visible" 
                                style={{ top: '410px', left: '0', width: '28%', height: '80px' }}
                                viewBox="0 0 150 80"
                            >
                                <path d="M150,0 C100,5 40,15 0,40" fill="none" stroke="white" strokeWidth="2" strokeOpacity="1" />
                            </svg>
                            <svg 
                                className="absolute overflow-visible" 
                                style={{ top: '410px', right: '0', width: '28%', height: '80px' }}
                                viewBox="0 0 150 80"
                            >
                                <path d="M0,0 C50,5 110,15 150,40" fill="none" stroke="white" strokeWidth="2" strokeOpacity="1" />
                            </svg>

                            <div 
                                className="absolute" 
                                style={{ top: '365px', left: '50%', transform: 'translateX(-50%)', width: '101px', height: '101px' }}
                            >
                                <img src={ELEMENT_ICONS.FIRE} alt="Fire" className="w-full h-full object-contain brightness-0 invert" />
                            </div>

                            <h4 
                                className="absolute text-[20px] font-semibold text-white lowercase tracking-[0.2em]" 
                                style={{ top: '475px', left: '50%', transform: 'translateX(-50%)', fontFamily: 'Poppins', lineHeight: '1.52', width: 'auto', whiteSpace: 'nowrap' }}
                            >
                                fire
                            </h4>
                            
                            <p className="absolute text-[13px] font-medium text-white/80 leading-[1.52] text-center" style={{ top: '510px', left: '50%', transform: 'translateX(-50%)', width: '220px', fontFamily: 'Poppins' }}>
                                Start where your body meets the world. A personal care system inspired by the 5 fundamental forces of nature.
                            </p>
                            <button className="absolute h-[40px] px-10 rounded-full border border-white/40 text-[11px] font-bold text-white lowercase tracking-[0.2em] bg-white/10 backdrop-blur-sm transition-all active:scale-95" style={{ top: '575px', left: '50%', transform: 'translateX(-50%)', width: '150px' }}>
                                coming soon
                            </button>

                            <button
                                onClick={scrollToNext}
                                className={`absolute flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-widest ${textColor} drop-shadow-md opacity-60 transition-all hover:opacity-100`}
                                style={{ top: '630px', left: '50%', transform: 'translateX(-50%)', width: '170px', height: '17px' }}
                            >
                                <span>Swipe to know more</span>
                                <motion.div
                                    animate={{ x: [0, 4, 0] }}
                                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                                >
                                    <ChevronsRight size={16} strokeWidth={2} />
                                </motion.div>
                            </button>
                        </div>

                        {/* SLIDE 1: COMING SOON PLACEHOLDER */}
                        <div className="w-full h-full flex-shrink-0 snap-start snap-always flex flex-col items-center justify-center p-6 relative">
                            <h2 className={`text-4xl md:text-6xl font-bold leading-none ${textColor} mb-4`}>coming soon</h2>
                            <p className={`text-sm md:text-xl font-medium leading-relaxed max-w-lg italic ${textColor} text-center`}>
                                A new element is rising. Stay tuned.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Bottom Actions */}
                <div className="absolute bottom-32 md:bottom-36 left-0 w-full px-6 md:px-12 z-40 pointer-events-none">
                    <div className="flex justify-between items-center w-full h-full relative">
                        <div className="opacity-0 w-20" />

                        {/* Navigation Dots */}
                        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2 pointer-events-auto">
                            <div className="flex gap-2">
                                {Array.from({ length: totalSlides }).map((_, i) => (
                                    <div key={i} className={`rounded-full transition-all duration-300 ${index === i ? `w-2 h-2 ${isNight ? 'bg-white' : 'bg-white'}` : `w-2 h-2 ${isNight ? 'bg-white/30' : 'bg-white/30'}`}`} />
                                ))}
                            </div>
                        </div>

                        <div className="opacity-0 w-20" />
                    </div>
                </div>
            </div>
        </section>
    );
};
