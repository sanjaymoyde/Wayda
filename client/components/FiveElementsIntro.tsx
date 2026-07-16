import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';
import { ELEMENT_ICONS } from '../constants';

interface FiveElementsIntroProps {
    isNight: boolean;
    onAddToCart?: (id: string) => void;
}

export const FiveElementsIntro: React.FC<FiveElementsIntroProps> = ({ isNight, onAddToCart }) => {
    const [index, setIndex] = useState(0);
    const scrollRef = useRef<HTMLDivElement>(null);
    const [isLg, setIsLg] = useState(false);

    useEffect(() => {
        const checkLg = () => setIsLg(window.innerWidth >= 1024);
        checkLg();
        window.addEventListener('resize', checkLg);
        return () => window.removeEventListener('resize', checkLg);
    }, []);

    const totalSlides = 5;

    const elements = [
        {
            id: 'earth',
            name: 'earth',
            bgColor: isNight ? 'bg-black' : 'bg-brand-mesa',
            textColor: isNight ? 'text-brand-mesa' : 'text-white',
            icon: ELEMENT_ICONS.EARTH,
            description: "Stay rooted in what's real, even as everything else evolves.",
            buttonText: 'mesa',
            buttonWidth: '135px',
            isProduct: true,
            productName: 'mesa',
            productSubtitle: 'cleansing mud',
            productPrice: '₹800',
            linkTo: '/product/mesa'
        },
        {
            id: 'water',
            name: 'water',
            bgColor: isNight ? 'bg-black' : 'bg-brand-crest',
            textColor: isNight ? 'text-brand-crest' : 'text-white',
            icon: ELEMENT_ICONS.WATER,
            description: 'What you absorb, internally and externally, becomes you.',
            buttonText: 'crest',
            buttonWidth: '135px',
            isProduct: true,
            productName: 'crest',
            productSubtitle: 'skin sorbet',
            productPrice: '₹1200',
            linkTo: '/product/crest'
        },
        {
            id: 'air',
            name: 'air',
            bgColor: isNight ? 'bg-black' : 'bg-[#C4CD50]',
            textColor: isNight ? 'text-[#C4CD50]' : 'text-white',
            icon: ELEMENT_ICONS.AIR,
            description: "What surrounds you shapes you, even when you don't notice it.",
            buttonText: 'coming soon',
            buttonWidth: '150px',
            isProduct: false
        },
        {
            id: 'fire',
            name: 'fire',
            bgColor: isNight ? 'bg-black' : 'bg-[#C85D50]',
            textColor: isNight ? 'text-[#C85D50]' : 'text-white',
            icon: ELEMENT_ICONS.FIRE,
            description: 'Start where your body meets the world. Inspired by nature’s five forces.',
            buttonText: 'coming soon',
            buttonWidth: '150px',
            isProduct: false
        },
        {
            id: 'ether',
            name: 'ether',
            bgColor: isNight ? 'bg-black' : 'bg-[#B4A0D0]',
            textColor: isNight ? 'text-[#B4A0D0]' : 'text-white',
            icon: ELEMENT_ICONS.ETHER,
            description: 'Start where your body meets the world. Inspired by nature’s five forces.',
            buttonText: 'coming soon',
            buttonWidth: '150px',
            isProduct: false
        }
    ];

    const { scrollXProgress } = useScroll({ container: scrollRef });

    useMotionValueEvent(scrollXProgress, 'change', (latest) => {
        const raw = latest * (totalSlides - 1);
        const newIndex = Math.round(raw);
        if (Math.abs(raw - newIndex) < 0.15 && newIndex !== index) {
            setIndex(newIndex);
        }
    });

    return (
        <section
            className={`relative w-full z-[90] overflow-hidden ${elements[index].bgColor} transition-colors duration-700`}
            style={{ height: 'var(--app-vh, 100vh)' }}
        >
            <div className="w-full h-full relative flex flex-col">

                {/* Elements Header — static, always on top */}
                <div className="absolute w-full text-center z-20" style={{ top: 'calc(82px + env(safe-area-inset-top, 0px))' }}>
                    <span
                        className="text-[16px] font-normal tracking-[0.4em] uppercase text-white opacity-80"
                        style={{ fontFamily: 'Poppins', lineHeight: '1.52' }}
                    >
                        ELEMENTS
                    </span>
                </div>


                {/* Static content — never scrolls */}
                <div className="absolute inset-0 z-10 pointer-events-none">
                    <div className="relative w-full max-w-[1400px] h-full mx-auto">
                        <h2
                            className="absolute text-[24px] font-[900] text-white leading-[1.52] tracking-tight"
                            style={{
                                // Moves from 179px to 149px on desktop to pull it higher up
                                top: isLg ? 'calc(139px + env(safe-area-inset-top, 0px))' : 'calc(179px + env(safe-area-inset-top, 0px))',
                                left: isLg ? '80px' : '37px',
                                fontFamily: 'Poppins'
                            }}
                        >
                            skin.
                        </h2>
                        <h3
                            className="absolute text-[20px] font-semibold italic text-white leading-[1.2] tracking-tight"
                            style={{
                                // Moves from 218px to 188px on desktop
                                top: isLg ? 'calc(178px + env(safe-area-inset-top, 0px))' : 'calc(218px + env(safe-area-inset-top, 0px))',
                                left: isLg ? '80px' : '36px',
                                fontFamily: 'Poppins'
                            }}
                        >
                            your first line of defence.
                        </h3>
                        <p
                            className="absolute text-[13px] font-medium leading-[1.52] text-white/90"
                            style={{
                                // Moves from 268px to 238px on desktop
                                top: isLg ? 'calc(208px + env(safe-area-inset-top, 0px))' : 'calc(248px + env(safe-area-inset-top, 0px))', left: isLg ? '80px' : '35px',
                                width: '263px',
                                fontFamily: 'Poppins'
                            }}
                        >
                            Start where your body meets the world. A personal care system inspired by the 5 fundamental forces of nature.
                        </p>
                    </div>
                </div>

                {/* Sliding strip */}
                <div className="flex-1 relative w-full overflow-hidden pt-5 lg:pt-28">
                    <div
                        ref={scrollRef}
                        className="flex h-full w-full overflow-x-auto snap-x snap-mandatory scrollbar-hide"
                        style={{ touchAction: 'auto', WebkitOverflowScrolling: 'touch' }}
                    >
                        {elements.map((element, i) => (
                            <Slide
                                key={element.id}
                                element={element}
                                index={i}
                                scrollXProgress={scrollXProgress}
                                totalSlides={totalSlides}
                                isLg={isLg}
                                isNight={isNight}
                                onAddToCart={onAddToCart}
                            />
                        ))}
                    </div>

                    {/* Pagination Dots */}
                    {/* Pagination Dots */}
                    <div
                        className="absolute w-full flex justify-center items-center gap-2 pointer-events-none z-20"
                        style={{
                            // Changed desktop calculation from calc(55vh + 80px) to calc(55vh + 130px) to move it lower
                            top: isLg ? 'calc(55vh + 170px)' : 'calc(55vh + 220px)'
                        }}
                    >
                        {elements.map((_, i) => (
                            <div
                                key={i}
                                className={`w-[6px] h-[6px] rounded-full transition-all duration-300 ${index === i ? 'bg-white opacity-100' : 'bg-white opacity-40'
                                    }`}
                            />
                        ))}
                    </div>

                </div>


                <div className="h-8 lg:h-0 shrink-0" />
                <div className="h-8 lg:h-0 shrink-0" />

            </div>

        </section>


    );
};

interface SlideProps {
    element: {
        id: string;
        name: string;
        icon: string;
        description: string;
        buttonText: string;
        buttonWidth: string;
        isProduct?: boolean;
        productName?: string;
        productSubtitle?: string;
        productPrice?: string;
        linkTo?: string;
    };
    index: number;
    scrollXProgress: any;
    totalSlides: number;
    isLg: boolean;
    isNight: boolean;
    onAddToCart?: (id: string) => void;
}

const Slide: React.FC<SlideProps> = ({ element, index, scrollXProgress, totalSlides, isLg, isNight, onAddToCart }) => {
    const center = index / (totalSlides - 1);
    const range = 1 / (totalSlides - 1);

    const rotate = useTransform(scrollXProgress, (v: number) => {
        return ((v - center) / range) * -55;
    });

    const opacity = useTransform(scrollXProgress, (v: number) => {
        const diff = Math.abs(v - center);
        return Math.max(0, Math.min(1, 1 - diff / (range * 0.9)));
    });

    const yText = useTransform(scrollXProgress, (v: number) => {
        const diff = Math.abs(v - center);
        return (diff / range) * 40;
    });

    const isEarthOrWater = element.id === 'earth' || element.id === 'water';

    // Fully Responsive Layout using vh and calc()
    const iconTop = isLg ? '20vh' : 'calc(55vh - 100px)';
    const arcTop = isLg ? '70vh' : 'calc(55vh - 50px)';
    const nameTop = isLg ? '38vh' : 'calc(55vh + 20px)';
    const descTop = isLg ? '46vh' : 'calc(55vh + 60px)';
    const buttonTop = isLg ? '55vh' : 'calc(55vh + 140px)';

    const iconH = isLg ? '95px' : (isEarthOrWater ? '79px' : '101px');
    const iconW = isLg ? '120px' : '101px';

    const needsInvert = isNight && ['water', 'earth', 'fire', 'ether', 'air'].includes(element.id);

    return (
        <div className="w-full h-full flex-shrink-0 snap-start snap-always relative overflow-hidden">
            <div className="relative w-full max-w-[1400px] h-full mx-auto pointer-events-none">

                {/* Icon + Arcs — rotates on the Ferris wheel */}
                <motion.div
                    className="absolute inset-0"
                    style={{
                        opacity,
                        rotate,
                        transformOrigin: '50% 150vh'
                    }}
                >
                    <div className="absolute inset-0 pointer-events-none opacity-80 w-full h-full">
                        {/* Left Arc */}
                        <svg
                            className="absolute overflow-visible"
                            preserveAspectRatio={isLg ? "none" : undefined}
                            style={{
                                top: isLg ? 'calc(20vh + 45px)' : arcTop,
                                right: isLg ? 'calc(50% + 80px)' : 'auto', // Increased from 60px to 80px for a clean gap
                                left: isLg ? 'auto' : '0',
                                width: isLg ? '60vw' : '28%',
                                height: isLg ? '35vh' : '80px'
                            }}
                            viewBox="0 0 150 80"
                        >
                            <path
                                d={isLg ? "M150,0 C90,10 40,40 0,80" : "M150,0 C100,5 40,15 0,40"}
                                fill="none"
                                stroke="white"
                                strokeWidth="2"
                                strokeOpacity="1"
                                vectorEffect={isLg ? "non-scaling-stroke" : undefined}
                            />
                        </svg>

                        {/* Right Arc */}
                        <svg
                            className="absolute overflow-visible"
                            preserveAspectRatio={isLg ? "none" : undefined}
                            style={{
                                top: isLg ? 'calc(20vh + 45px)' : arcTop,
                                left: isLg ? 'calc(50% + 80px)' : 'auto',  // Increased from 60px to 80px for an identical gap
                                right: isLg ? 'auto' : '0',
                                width: isLg ? '60vw' : '28%',
                                height: isLg ? '35vh' : '80px'
                            }}
                            viewBox="0 0 150 80"
                        >
                            <path
                                d={isLg ? "M0,0 C60,10 110,40 150,80" : "M0,0 C50,5 110,15 150,40"}
                                fill="none"
                                stroke="white"
                                strokeWidth="2"
                                strokeOpacity="1"
                                vectorEffect={isLg ? "non-scaling-stroke" : undefined}
                            />
                        </svg>
                    </div>

                    <div
                        className="absolute left-1/2 -translate-x-1/2"
                        style={{ top: iconTop, width: iconW, height: iconH }}
                    >
                        <img
                            src={element.icon}
                            alt={element.name}
                            className={`w-full h-full object-contain ${needsInvert ? '' : 'brightness-0 invert'}`}
                            draggable={false}
                        />
                    </div>
                </motion.div>

                {/* Text + Button — drifts vertically, no rotation */}
                <motion.div style={{ opacity, y: yText }} className="absolute inset-0 pointer-events-none">
                    <h4
                        className="absolute left-1/2 -translate-x-1/2 text-[20px] font-semibold text-white lowercase tracking-[0.2em] whitespace-nowrap"
                        style={{ top: nameTop, fontFamily: 'Poppins', lineHeight: '1.52' }}
                    >
                        {element.name}
                    </h4>
                    {element.isProduct ? (
                        <Link
                            to={element.linkTo || '#'}
                            className="absolute left-1/2 -translate-x-1/2 flex items-center justify-between w-[327px] lg:w-[360px] h-[72px] px-6 rounded-[20px] border border-white/60 bg-white/10 backdrop-blur-sm transition-all active:scale-95 pointer-events-auto hover:border-white/80 hover:bg-white/15"
                            style={{ top: descTop }}
                        >
                            <div className="flex flex-col text-left">
                                <span className="text-[20px] font-extrabold text-white lowercase tracking-tight leading-tight" style={{ fontFamily: 'Poppins' }}>
                                    {element.productName}
                                </span>
                                <span className="text-[13px] font-medium text-white/80 lowercase tracking-tight leading-tight mt-0.5" style={{ fontFamily: 'Poppins' }}>
                                    {element.productSubtitle}
                                </span>
                            </div>
                            <button
                                className="flex items-center justify-center px-[18px] py-[6px] rounded-full bg-[#FAF0E6] shadow-sm hover:scale-105 active:scale-95 transition-transform"
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    if (onAddToCart) onAddToCart(element.id);
                                }}
                            >
                                <span className="text-[14px] font-bold text-black" style={{ fontFamily: 'Poppins' }}>
                                    {element.productPrice}
                                </span>
                            </button>
                        </Link>
                    ) : (
                        <div
                            className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center w-[180px] h-[52px] rounded-[18px] border border-white/60 bg-white/10 backdrop-blur-sm pointer-events-none"
                            style={{ top: descTop }}
                        >
                            <span className="text-[14px] font-bold text-white lowercase tracking-wide" style={{ fontFamily: 'Poppins' }}>
                                coming soon
                            </span>
                        </div>
                    )}
                </motion.div>

            </div>
        </div>
    );
};