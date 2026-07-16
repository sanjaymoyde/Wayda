import React, { useRef, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { LOGO_URL, ELEMENT_ICONS } from '../constants';
import { getAppViewportHeight } from '../utils/viewport';

interface ElementsIntroProps {
    setLogoHidden: (hidden: boolean) => void;
    products?: any[];
}

const isAndroidTouchDevice = (): boolean => {
    if (typeof navigator === 'undefined') return false;
    return /Android/i.test(navigator.userAgent || '') && navigator.maxTouchPoints > 0;
};

// Precise Grid Dot based on Figma
const GridDot = ({ x, y }: { x: number | string; y: number | string }) => (
    <div
        className="absolute w-[6px] h-[6px] bg-white rounded-full z-30 -translate-x-1/2 -translate-y-1/2 shadow-[0_0_8px_rgba(255,255,255,0.8)]"
        style={{ left: x, top: y }}
    />
);

// Faded Line based on Figma
const FadedLine = ({ type, pos, length, start = 0 }: { type: 'h' | 'v'; pos: number | string; length: number | string; start?: number | string }) => {
    const style: React.CSSProperties = type === 'h'
        ? { left: start, top: pos, width: length, height: '1.5px' }
        : { left: pos, top: start, width: '1.5px', height: length };

    return (
        <div
            className="absolute bg-white/70 z-10"
            style={{
                ...style,
                background: `linear-gradient(${type === 'h' ? 'to right' : 'to bottom'}, transparent, rgba(255,255,255,0.9) 10%, rgba(255,255,255,0.9) 95%, transparent)`
            }}
        />
    );
};

export const ElementsIntro: React.FC<ElementsIntroProps> = ({ setLogoHidden, products = [] }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const { scrollY } = useScroll();
    const [vh, setVh] = useState(() => (typeof window !== 'undefined' ? getAppViewportHeight() : 0));
    const [imgError, setImgError] = useState(false);
    const lastHiddenState = useRef<boolean | null>(null);
    const [isProxyActive, setProxyActive] = useState(false);
    const [activeDescription, setActiveDescription] = useState<string>("");
    const [androidTouch] = useState(isAndroidTouchDevice);

    const defaultDesc = "Start where your body meets the world. A <span class=\"font-extrabold\">personal care</span> system inspired by the 5 fundamental forces of nature.";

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

    useEffect(() => {
        setActiveDescription(defaultDesc);
    }, []);

    const scrollStart = vh * 0.8;
    const scrollPeak = vh * 1.0;
    const scrollEnd = vh * 1.2;

    const scrollRange = [scrollStart, scrollPeak, scrollEnd];

    const top = useTransform(scrollY, scrollRange, [28, vh * 0.04, 28]);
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

    const elementsList = [
        { name: 'Earth', icon: ELEMENT_ICONS.EARTH },
        { name: 'Water', icon: ELEMENT_ICONS.WATER },
        { name: 'Fire', icon: ELEMENT_ICONS.FIRE },
        { name: 'Air', icon: ELEMENT_ICONS.AIR },
        { name: 'Ether', icon: ELEMENT_ICONS.ETHER },
    ];

    const handleIconClick = (name: string) => {
        let screenIndex = 0;
        if (name === 'Earth') screenIndex = 2.0;
        else if (name === 'Water') screenIndex = 3.0;
        else screenIndex = 4.0;

        const vhVal = getAppViewportHeight();
        window.scrollTo({ top: (screenIndex * vhVal), behavior: 'smooth' });
    };

    return (
        <section
            id="section-elements"
            ref={containerRef}
            className="relative w-full  -mt-[1px]"
            style={{ height: 'calc(var(--app-vh) * 2)' }}
        >
            {/* Secondary Snap Point for the 2nd half of Elements Intro */}
            <div className="absolute top-[100vh] left-0 w-full h-[1px] snap-start snap-always pointer-events-none" />
            <div
                className="sticky top-0 w-full bg-[#bca2d1] overflow-hidden"
                style={{ height: 'var(--app-vh)' }}
            >
                <div className="w-full relative flex flex-col items-center justify-start h-full">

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
                        {/* ELEMENTS Title */}
                        <div className="absolute left-1/2 -translate-x-1/2 text-[21.2px] font-normal text-white uppercase opacity-80 whitespace-nowrap" style={{ top: '90px', lineHeight: '1.52', fontFamily: 'Poppins' }}>
                            E L E M E N T S
                        </div>

                        {/* Centering Container for Mobile Content */}
                        <div className="relative translate-x-3 w-full h-full">
                            {/* skin. */}
                            <h2 className="absolute text-[24px] font-[900] text-white leading-[1.52]" style={{ top: '177px', left: '58px' }}>
                                skin.
                            </h2>



                            {/* your first line of defence. */}
                            <h3 className="absolute text-[20px] font-semibold italic text-white leading-[1.2] w-[140px]" style={{ top: '262px', left: '58px' }}>
                                your first line <br /> of defence.
                            </h3>

                            {/* Description */}
                            <div className="absolute text-[13.25px] font-medium leading-[1.52] text-white/90" style={{ top: '348px', left: '57px', width: '263px' }}>
                                <p dangerouslySetInnerHTML={{ __html: activeDescription || defaultDesc }} />
                            </div>

                            {/* Grid Overlay (Adding lines one by one) */}
                            <div className="absolute inset-0 pointer-events-none">
                                {/* Vertical Line 1 (Figma: Left 40px, Top 223px, Height 406px) */}
                                <FadedLine type="v" pos={40} length="406px" start="223px" />

                                {/* Vertical Line 2 (Figma: Left 337px, Top 141px, Height 406px) */}
                                <FadedLine type="v" pos={337} length="406px" start="141px" />

                                {/* Horizontal Line 1 (Figma: Top 522px, Left 17px, Width 320px) */}
                                <FadedLine type="h" pos={522} length="320px" start="17px" />

                                {/* Vertical Line 3 (Figma: Left 139px, Top 427px, Height 188px) */}
                                <FadedLine type="v" pos={139} length="188px" start="427px" />

                                {/* Horizontal Line 2 (Figma: Top 237px, Left 17px, Width 320px) */}
                                <FadedLine type="h" pos={237} length="320px" start="17px" />

                                {/* Horizontal Line 3 (Figma: Top 332px, Left 17px, Width 320px) */}
                                <FadedLine type="h" pos={332} length="320px" start="17px" />

                                {/* Horizontal Line 4 (Figma: Top 427px, Left 17px, Width 320px) */}
                                <FadedLine type="h" pos={427} length="320px" start="17px" />

                                {/* Vertical Line 4 (Figma: Left 238px, Top 141px, Height 191px) */}
                                <FadedLine type="v" pos={238} length="191px" start="141px" />

                                {/* Vertical Line 5 (Figma: Left 139px, Top 141px, Height 96px) */}
                                <FadedLine type="v" pos={139} length="96px" start="141px" />

                                {/* Vertical Line 6 (Figma: Left 238px, Top 427px, Height 95px) */}
                                <FadedLine type="v" pos={238} length="95px" start="427px" />

                                {/* Intersection Dots */}
                                <GridDot x={139} y={237} />
                                <GridDot x={238} y={237} />
                                <GridDot x={337} y={237} />

                                <GridDot x={238} y={332} />
                                <GridDot x={337} y={332} />

                                <GridDot x={139} y={427} />
                                <GridDot x={238} y={427} />
                                <GridDot x={337} y={427} />

                                <GridDot x={139} y={522} />
                                <GridDot x={238} y={522} />
                                <GridDot x={337} y={522} />
                            </div>

                            {/* Icons (Positioned in cells 40px to 337px) */}
                            <div className="absolute z-20" style={{ top: '427px', left: '40px', width: '297px' }}>
                                <div className="grid grid-cols-3 w-full h-[95px]">
                                    {elementsList.slice(0, 3).map((el, i) => (
                                        <div
                                            key={el.name}
                                            onClick={() => i < 2 && handleIconClick(el.name)}
                                            className={`flex items-center justify-center p-4 cursor-pointer ${i >= 2 ? 'opacity-40' : ''}`}
                                        >
                                            <img src={el.icon} alt={el.name} className="w-14 h-14 object-contain brightness-0 invert" />
                                        </div>
                                    ))}
                                </div>
                                <div className="grid grid-cols-3 w-full h-[95px]">
                                    {elementsList.slice(3, 5).map((el, i) => (
                                        <div
                                            key={el.name}
                                            className="flex items-center justify-center p-4 opacity-40"
                                        >
                                            <img src={el.icon} alt={el.name} className="w-14 h-14 object-contain brightness-0 invert" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* DESKTOP CONTENT */}
                    <div className="hidden md:flex w-full h-full relative z-10 flex-col items-start px-16 justify-center pt-20">
                        <div className="max-w-2xl flex flex-col justify-start">
                            <h2 className="text-6xl font-bold text-white leading-none mb-2">skin.</h2>
                            <h3 className="text-2xl font-medium italic text-white/80 leading-tight mb-8">your first line of defence.</h3>
                            <p className="text-lg font-medium leading-relaxed text-white/90" dangerouslySetInnerHTML={{ __html: activeDescription || defaultDesc }} />
                        </div>

                        <div className="absolute right-[10vw] top-1/2 -translate-y-1/2 flex flex-col items-center gap-10">
                            <div className="flex items-center gap-16">
                                {elementsList.slice(0, 2).map((el, i) => (
                                    <motion.div
                                        key={el.name}
                                        onClick={() => handleIconClick(el.name)}
                                        whileHover={{ scale: 1.1, opacity: 1 }}
                                        className="flex flex-col items-center gap-4 group cursor-pointer opacity-100"
                                    >
                                        <div className="w-20 h-20 relative flex items-center justify-center">
                                            <img src={el.icon} alt={el.name} className="w-full h-full object-contain brightness-0 invert select-none" />
                                        </div>
                                        <span className="text-sm uppercase tracking-widest font-bold text-white">{el.name}</span>
                                    </motion.div>
                                ))}
                            </div>
                            <div className="flex items-center gap-12">
                                {elementsList.slice(2).map((el, i) => (
                                    <div key={el.name} className="flex flex-col items-center gap-3 opacity-40">
                                        <div className="w-20 h-20 relative flex items-center justify-center">
                                            <img src={el.icon} alt={el.name} className="w-full h-full object-contain brightness-0 invert select-none" />
                                        </div>
                                        <span className="text-[10px] uppercase tracking-widest font-bold text-white">{el.name}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="absolute bottom-[20%] md:bottom-24 left-0 right-0 flex flex-col items-center justify-center text-white z-20 gap-2 pointer-events-none">
                        <p className="text-xs md:text-sm font-extrabold uppercase tracking-widest opacity-90 scale-90 drop-shadow-md">5 elements. 1 routine.</p>
                        <motion.div animate={{ y: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }} className="text-white">
                            <ChevronDown size={24} strokeWidth={3} />
                        </motion.div>
                    </div>
                </div>
            </div>
        </section>
    );
};
