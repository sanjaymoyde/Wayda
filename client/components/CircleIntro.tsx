
import React, { useRef, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import { LOGO_URL, ELEMENT_ICONS } from '../constants';
import { getAppViewportHeight } from '../utils/viewport';

interface CircleIntroProps {
    setLogoHidden: (hidden: boolean) => void;
}

export const CircleIntro: React.FC<CircleIntroProps> = ({ setLogoHidden }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const { scrollY } = useScroll();
    const [vh, setVh] = useState(() => (typeof window !== 'undefined' ? getAppViewportHeight() : 0));
    const [imgError, setImgError] = useState(false);
    const lastHiddenState = useRef<boolean | null>(null);
    const [isProxyActive, setProxyActive] = useState(false);

    useEffect(() => {
        const updateVh = () => setVh(getAppViewportHeight());
        updateVh();
        window.addEventListener('resize', updateVh);
        window.addEventListener('orientationchange', updateVh);
        window.visualViewport?.addEventListener('resize', updateVh);
        return () => {
            window.removeEventListener('resize', updateVh);
            window.removeEventListener('orientationchange', updateVh);
            window.visualViewport?.removeEventListener('resize', updateVh);
        };
    }, []);

    // --- SCROLL LOGIC ---
    // CircleIntro is the 5th section (index 4)
    const scrollStart = vh * 4.0;
    const scrollPeak = vh * 4.3;
    const scrollEnd = vh * 4.6;

    const scrollRange = [scrollStart, scrollPeak, scrollEnd];

    const top = useTransform(scrollY, scrollRange, [24, vh * 0.12, 24]);
    const scale = useTransform(scrollY, scrollRange, [1, 1.275, 1]);
    const opacity = useTransform(scrollY,
        [scrollStart - 50, scrollStart, scrollEnd, scrollEnd + 50],
        [0, 1, 1, 0]
    );

    useMotionValueEvent(scrollY, "change", (latest) => {
        const isActive = latest > (scrollStart - 100) && latest < (scrollEnd + 100);
        if (isActive !== isProxyActive) {
            setProxyActive(isActive);
        }

        const shouldHideNavbarLogo = latest >= scrollStart && latest <= scrollEnd;
        if (shouldHideNavbarLogo !== lastHiddenState.current) {
            lastHiddenState.current = shouldHideNavbarLogo;
            setLogoHidden(shouldHideNavbarLogo);
        }
    });

    return (
        <section
            id="section-circle"
            ref={containerRef}
            className="relative w-full z-[60] bg-[#9fc1c0] overflow-hidden flex flex-col items-center justify-start"
            style={{ height: 'var(--app-vh)' }}
        >
            <div className="w-full h-full relative">

                {createPortal(
                    isProxyActive && (
                        <motion.div
                            style={{
                                top,
                                scale,
                                opacity,
                                x: '-50%',
                                position: 'fixed',
                                left: '50%'
                            }}
                            className="z-[200] origin-top pointer-events-none flex items-center justify-center w-full"
                        >
                            <div className="relative">
                                {!imgError ? (
                                    <img
                                        src={LOGO_URL}
                                        alt="way'da"
                                        onError={() => setImgError(true)}
                                        draggable="false"
                                        referrerPolicy="no-referrer"
                                        className="h-[44px] md:h-14 w-auto object-contain select-none"
                                    />
                                ) : (
                                    <span className="text-4xl font-bold tracking-tighter text-white">way'da</span>
                                )}
                            </div>
                        </motion.div>
                    ),
                    document.body
                )}

                {/* MOBILE CONTENT (Figma-Perfect Alignment) */}
                <div className="md:hidden w-full h-full relative overflow-hidden">
                    {/* CIRCLE Title */}
                    <div className="absolute left-1/2 -translate-x-1/2 text-[16px] font-normal text-white uppercase opacity-80 whitespace-nowrap" style={{ top: '81px', lineHeight: '1.52', fontFamily: 'Poppins' }}>
                        C I R C L E
                    </div>

                    {/* community. */}
                    <div className="absolute left-[36px]" style={{ top: '136px', width: '284px' }}>
                        <h2 className="text-[24px] font-[900] text-white leading-[1.2] mb-1">
                            community.
                        </h2>
                        <h3 className="text-[20px] font-semibold italic text-white/90 leading-[1.2]">
                            where interests find <br /> their centre.
                        </h3>
                    </div>

                    {/* Central Circle Interface (Figma: Width 267px, Height 258px, Top 209px, Left 63px) */}
                    <div className="absolute left-[63px]" style={{ top: '209px', width: '267px', height: '258px' }}>
                        <div className="relative w-full h-full flex items-center justify-center">
                            {/* Rock Shadow Image (Figma: Width 160px, Height 69px) */}
                            <div className="absolute left-[53px] w-[160px] h-[69px] opacity-40 mix-blend-multiply pointer-events-none" style={{ top: '206px' }}>
                                <img
                                    src="/photos/rock shadow.png"
                                    alt=""
                                    className="w-full h-full object-contain"
                                />
                            </div>

                            {/* way'da rock image */}
                            <div className="w-full h-full relative flex items-center justify-center z-10">
                                <img
                                    src="/photos/wayda rock.png"
                                    alt="way'da circle rock"
                                    className="w-full h-full object-contain select-none scale-110"
                                    referrerPolicy="no-referrer"
                                />
                            </div>
                        </div>
                    </div>

                    {/* way'da circle subtitle and description */}
                    <div className="absolute left-0 right-0 flex flex-col items-center px-6 text-center" style={{ top: '475px' }}>
                        <h4 className="text-[18px] font-bold text-white uppercase tracking-[0.2em] mb-1">way'da circle</h4>

                        <p className="text-[9px] font-semibold text-white/50 uppercase tracking-[0.05em] whitespace-nowrap mb-6" style={{ width: '271px', height: '17px', lineHeight: '1.52', fontFamily: 'Poppins' }}>
                            CURRENTLY ONLY IN INDORE, MADHYA PRADESH.
                        </p>

                        <p className="text-[13px] font-medium text-white/90 leading-[1.6] max-w-[320px] mb-8">
                            Step into the circle of words, play, art and music.
                            A shared space to disconnect from the noise and connect through culture.
                        </p>

                        <button className="px-10 py-3 rounded-full border border-white/20 text-[10px] font-bold text-white uppercase tracking-[0.2em] bg-white/5 backdrop-blur-md transition-all active:scale-95">
                            join the circle
                        </button>
                    </div>
                </div>

                {/* DESKTOP CONTENT */}
                <div className="flex w-full h-full relative z-10 items-center justify-between px-[8vw]">

                    {/* LEFT CONTENT */}
                    <div className="max-w-[520px]">
                        <div className="text-[16px] tracking-[0.4em] uppercase text-white/80 mb-10">
                            CIRCLE
                        </div>

                        <h2 className="text-[72px] font-black text-white leading-none mb-4">
                            community.
                        </h2>

                        <h3 className="text-[32px] italic font-semibold text-white/90 leading-tight mb-8">
                            where interests find their centre.
                        </h3>

                        <p className="text-[18px] leading-[1.8] text-white/90 mb-8">
                            Step into the circle of words, play, art and music.
                            A shared space to disconnect from the noise and connect through culture.
                        </p>

                        <p className="text-[12px] tracking-[0.2em] uppercase text-white/60 mb-10">
                            CURRENTLY ONLY IN INDORE, MADHYA PRADESH.
                        </p>

                        <button className="px-10 py-4 rounded-full border border-white/20 text-white uppercase tracking-[0.2em] bg-white/10 backdrop-blur-md hover:bg-white/20 transition-all">
                            Join the circle
                        </button>
                    </div>

                    {/* RIGHT IMAGE */}
                    <div className="relative flex items-center justify-center">

                        {/* Shadow */}
                        <img
                            src="/photos/rock shadow.png"
                            alt=""
                            className="absolute bottom-[-40px] w-[280px] opacity-40"
                        />

                        {/* Rock */}
                        <img
                            src="/photos/wayda rock.png"
                            alt="way'da circle rock"
                            className="relative w-[420px] object-contain z-10"
                        />
                    </div>
                </div>
            </div>
            {/* bottom mask to hide seam */}
            <div className="absolute bottom-0 left-0 w-full h-12 pointer-events-none" style={{ background: 'linear-gradient(0deg, #9fc1c0, transparent)' }} />
        </section>
    );
};
