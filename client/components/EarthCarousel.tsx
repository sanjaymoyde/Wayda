import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, PanInfo, AnimatePresence, MotionValue } from 'framer-motion';
import { ChevronRight, ChevronLeft, Mountain, ShoppingBag, Eye, Sparkles, Layers, ArrowRight, ChevronsRight, ChevronsLeft } from 'lucide-react';
import { ELEMENT_ICONS } from '../constants';
import { Product } from '../types';

interface EarthCarouselProps {
    isNight: boolean;
    addToCart: () => void;
    onView: () => void;
    product?: Product | null;
    progress?: MotionValue<number>;
    isActive?: boolean;
}

export const EarthCarousel: React.FC<EarthCarouselProps> = ({ isNight, addToCart, onView, product, progress, isActive }) => {
    const [index, setIndex] = useState(0);
    const [desktopImageIndex, setDesktopImageIndex] = useState(0);
    const scrollRef = React.useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isActive && scrollRef.current) {
            scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
            setIndex(0);
        }
    }, [isActive]);

    const handleScroll = () => {
        if (!scrollRef.current) return;
        const newIndex = Math.round(scrollRef.current.scrollLeft / scrollRef.current.clientWidth);
        if (newIndex !== index) setIndex(newIndex);
    };

    const nextDesktopImage = () => setDesktopImageIndex((prev) => (prev + 1) % 5);
    const prevDesktopImage = () => setDesktopImageIndex((prev) => (prev - 1 + 5) % 5);

    const desktopImages = [
        '/photos/mesa/mesa-cover-1.png',
        '/photos/mesa/mesa-cover-2.png',
        '/photos/mesa/mesa-cover-3.png',
        '/photos/mesa/mesa-cover-4.png',
        '/photos/mesa/mesa-cover-5.png'
    ];

    const bgColor = isNight ? 'bg-black' : 'bg-brand-mesa';
    const textColor = isNight ? 'text-brand-mesa' : 'text-white';
    const color = '#F89D53';

    return (
        <section
            id="element-earth"
            className={`relative w-full z-[80] overflow-hidden ${bgColor} transition-colors duration-700 flex flex-col`}
            style={{ height: 'var(--app-vh)' }}
        >
            <div className="w-full relative flex flex-col md:flex-row" style={{ height: 'var(--app-vh)' }}>
                {/* Elements Header - Mobile Only */}
                <div className="absolute w-full text-center z-20 pointer-events-none md:hidden" style={{ top: '82px' }}>
                    <span className={`text-[16px] font-normal tracking-[0.4em] ${textColor} opacity-80`} style={{ fontFamily: 'Poppins', lineHeight: '1.52' }}>
                        {index === 0 ? 'element of earth' : ''}
                    </span>
                </div>

                {/* DESKTOP LEFT SLIDER */}
                <div className="hidden md:block absolute inset-0 md:relative md:inset-auto md:h-full md:w-[34%] md:shrink-0 overflow-hidden">
                    <AnimatePresence mode="wait">
                        <motion.img
                            key={desktopImageIndex}
                            src={desktopImages[desktopImageIndex]}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3 }}
                            className="w-full h-full object-cover"
                        />
                    </AnimatePresence>
                    <button
                        onClick={prevDesktopImage}
                        className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/20 backdrop-blur-md p-2 rounded-full hover:bg-black/40 text-white transition-colors z-10"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <button
                        onClick={nextDesktopImage}
                        className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/20 backdrop-blur-md p-2 rounded-full hover:bg-black/40 text-white transition-colors z-10"
                    >
                        <ChevronRight size={20} />
                    </button>
                    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                        {[0, 1, 2, 3, 4].map((i) => (
                            <div
                                key={i}
                                className={`w-2 h-2 rounded-full transition-all duration-300 ${desktopImageIndex === i ? 'bg-white opacity-100' : 'bg-white opacity-40'}`}
                            />
                        ))}
                    </div>
                </div>

                {/* DESKTOP RIGHT CONTENT */}
                <div className="relative z-20 hidden h-full flex-1 bg-white px-[64px] pt-[58px] text-black md:block">
                    <div className="max-w-[760px] relative">
                        <h1 className="text-[44px] font-black leading-[1.05] tracking-tight">mesa</h1>
                        <p className="-mt-1 text-[32px] font-black leading-[1.08]">cleansing mud</p>

                        <div className="mt-6">
                            <p className="text-2xl font-medium uppercase leading-[1.52]">CLEANSER + MASK</p>
                            <p className="-mt-1 text-sm font-medium leading-[1.52]">100mL</p>
                        </div>

                        <p className="absolute right-0 top-[6px] w-[200px] text-sm font-bold uppercase leading-[1.52] text-right hidden lg:block">
                            Ground your skin. Cleanse. Calm. Restore.
                        </p>

                        <button
                            onClick={() => {
                                addToCart();
                                onView();
                            }}
                            className="mt-10 flex h-12 w-[207px] items-center justify-center gap-2 rounded-full bg-[#0A8BFF] text-base font-medium text-white"
                        >
                            <ShoppingBag size={18} />
                            <span>Add to Cart</span>
                        </button>

                        <div className="mt-14 max-w-[757px]">
                            <div className="text-2xl font-extrabold leading-[1.2] [&>p]:mb-3 last:[&>p]:mb-0"
                            >
                                <p>A volcanic clay cleanser that pulls the city out of your pores. It doesn't just clean; it resets your electromagnetic charge, calming inflammation instantly.</p>
                            </div>
                        </div>

                        <p className="mt-14 text-right text-4xl font-black leading-[1.52]">
                            urban reset
                        </p>

                        <div className="mt-4 max-w-[520px]">
                            <p className="text-xl font-bold leading-[1.35]">
                                City dust and oil ruin your skin and harsh soaps strip its natural protection.
                            </p>
                            <p className="mt-3 text-base font-medium leading-[1.52]" style={{ color }}>
                                You need a reset, not just a wash.
                            </p>
                        </div>
                    </div>
                </div>

                {/* DESKTOP ELEMENT ICON */}
                <Link
                    to="/mesa"
                    className="hidden md:flex absolute right-[26px] top-[58px] z-20 flex-col items-end text-white hover:scale-105 transition-transform cursor-pointer md:left-[calc(34%_-_128px)] md:right-auto md:top-[64px]"
                >
                    <div className="relative h-[51px] w-[65px]">
                        <img
                            src={ELEMENT_ICONS.EARTH}
                            alt="Earth"
                            className={`w-full h-full object-contain select-none ${isNight ? 'filter-brand-mesa' : 'brightness-0 invert'}`}
                            referrerPolicy="no-referrer"
                        />
                    </div>
                    <span className="mt-3 w-[87px] text-right text-2xl font-black lowercase leading-[1.24]">
                        element<br />of earth
                    </span>
                </Link>

                {/* MOBILE VIEW */}
                <div className="flex-1 relative w-full overflow-hidden md:hidden">
                    <div
                        ref={scrollRef}
                        onScroll={handleScroll}
                        className="flex h-full w-full overflow-x-auto snap-x snap-mandatory scrollbar-hide"
                        style={{ WebkitOverflowScrolling: 'touch' }}
                    >
                        {/* SLIDE 0: ELEMENTS INTRO */}
                        <div className="w-full h-full flex-shrink-0 snap-start snap-always relative overflow-hidden">
                            {/* Clickable background image */}
                            <Link
                                to="/product/mesa"
                                className="absolute inset-0 w-full h-full z-[5] pointer-events-auto"
                            >
                                <img
                                    src="/photos/mesa/mesa-cover-1.png"
                                    alt="Mesa background 1"
                                    className="w-full h-full object-cover"
                                />
                            </Link>
                            <div className="absolute top-0 left-0 z-10 w-full h-full supports-[height:100svh]:!h-[100svh] flex flex-col p-6 pointer-events-none">
                                <div className="flex-1"></div>
                                <div className="flex justify-between items-end mb-20"></div>
                            </div>
                        </div>

                        {/* SLIDE 1: PRODUCT MESA */}
                        <div className="w-full h-full flex-shrink-0 snap-start snap-always relative overflow-hidden bg-white">
                            {/*  Clickable product image */}
                            <Link
                                to="/product/mesa"
                                className="absolute bottom-0 left-0 z-[5] pointer-events-auto"
                                style={{ width: '393px', height: '600px' }}
                            >
                                <img
                                    src="/photos/mesa/mesa-cover-2.png"
                                    alt="Mesa background 2"
                                    className="w-full h-full"
                                    style={{
                                        objectFit: 'contain',
                                        objectPosition: 'bottom',
                                        transform: 'scaleX(-1)'
                                    }}
                                />
                            </Link>
                            <div className="absolute" style={{ top: '70px', right: '24px', width: '335px' }}>
                                <div className="text-black text-right" style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: '28px', lineHeight: '152%' }}>
                                    Use it as a Face Mask or as a Face Wash
                                </div>
                            </div>
                            <div className="absolute" style={{ top: '160px', right: '24px', width: '335px' }}>
                                <div className="text-black text-right" style={{ fontFamily: 'Poppins', color: '#666666', fontWeight: 500, fontSize: '18px', lineHeight: '152%' }}>
                                    It cleans out what doesn't belong in your skin and restores what does.
                                </div>
                            </div>
                            <div className="absolute top-0 left-0 z-10 w-full h-full supports-[height:100svh]:!h-[100svh] flex flex-col p-6 pointer-events-none">
                                <div className="flex-1"></div>
                                <div className="flex justify-between items-end mb-20"></div>
                            </div>
                        </div>

                        {/* SLIDE 2: MODES */}
                        <div className="w-full h-full flex-shrink-0 snap-start snap-always relative overflow-hidden bg-white">
                            {/*  Clickable background */}
                            <Link
                                to="/product/mesa"
                                className="absolute inset-0 w-full h-full z-[5] pointer-events-auto"
                            >
                                <img
                                    src="/photos/mesa/mesa-cover-3.png"
                                    alt="Mesa background 3"
                                    className="w-full h-full object-cover"
                                />
                            </Link>
                            <div className="absolute" style={{ top: '58px', right: '24px', width: '335px', zIndex: 10 }}>
                                <div className="text-black text-right" style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: '28px', lineHeight: '152%' }}>
                                    Built with <span style={{ backgroundColor: '#F89D53', color: 'white' }}>aloe base</span> and <span style={{ backgroundColor: '#F89D53', color: 'white' }}>rich mineral clays</span>.
                                </div>
                            </div>
                            <div className="absolute" style={{ top: '155px', right: '24px', width: '335px', zIndex: 10 }}>
                                <div className="text-right" style={{ fontFamily: 'Poppins', color: '#666666', fontWeight: 500, fontSize: '18px', lineHeight: '152%' }}>
                                    removing what doesn't belong, calming and soothing and restoring your skin to natural baseline.
                                </div>
                            </div>
                            <div className="absolute top-0 left-0 z-10 w-full h-full supports-[height:100svh]:!h-[100svh] flex flex-col p-6 pointer-events-none">
                                <div className="flex-1"></div>
                                <div className="flex justify-between items-end mb-20"></div>
                            </div>
                        </div>

                        {/* SLIDE 3: ADDITIONAL */}
                        <div className="w-full h-full flex-shrink-0 snap-start snap-always relative overflow-hidden">
                            {/*  Clickable background */}
                            <Link
                                to="/product/mesa"
                                className="absolute inset-0 w-full h-full z-[5] pointer-events-auto"
                            >
                                <img
                                    src="/photos/mesa/mesa-cover-4.png"
                                    alt="Mesa background 4"
                                    className="w-full h-full object-cover"
                                />
                            </Link>
                            <div className="absolute top-0 left-0 z-10 w-full h-full supports-[height:100svh]:!h-[100svh] flex flex-col p-6 pointer-events-none">
                                <div className="flex-1"></div>
                                <div className="flex justify-between items-end mb-20"></div>
                            </div>
                        </div>

                        {/* SLIDE 4: HOW TO USE */}
                        <div className="w-full h-full flex-shrink-0 snap-start snap-always relative overflow-hidden bg-white">
                            {/*  Clickable bottom image */}
                            <Link
                                to="/product/mesa"
                                className="absolute bottom-0 left-0 w-full h-3/5 z-[5] pointer-events-auto"
                            >
                                <img
                                    src="/photos/mesa/mesa-cover-5.png"
                                    alt="Mesa background 5"
                                    className="w-full h-full object-cover object-bottom"
                                />
                            </Link>
                            <div className="absolute top-0 left-0 z-10 w-full h-full supports-[height:100svh]:!h-[100svh] flex flex-col p-6">
                                <div className="text-right text-black font-extrabold text-[20px] mb-6" style={{ fontFamily: 'Poppins', fontWeight: 800, marginTop: '30px' }}>
                                    How to use it?
                                </div>
                                <div className="flex flex-col gap-3 text-black max-w-[335px]">
                                    <div>
                                        <div style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: '18px' }}>use as a cleanser</div>
                                        <div style={{ fontFamily: 'Poppins', fontWeight: 500, fontSize: '12px' }}>Apply a small amount to damp skin. Massage in circular motions the mud breaks down into milky foam as you work it in. Rinse thoroughly.</div>
                                    </div>
                                    <div>
                                        <div style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: '18px' }}>use as a mask</div>
                                        <div style={{ fontFamily: 'Poppins', fontWeight: 500, fontSize: '12px' }}>Apply a thin layer to clean, dry skin. Leave for 10 minutes. Rinse with water, massaging gently. 2-3 times a week.</div>
                                    </div>
                                    <div className="mt-2 opacity-50" style={{ fontFamily: 'Poppins', fontWeight: 500, fontSize: '12px' }}>suitable for age 13+</div>
                                </div>
                                <div className="flex-1"></div>
                            </div>
                        </div>
                    </div>

                    {/* Fixed Product Overlay (Dots + Info) */}
                    <div
                        className="absolute left-0 z-[50] w-full pointer-events-none px-6 flex flex-col gap-4"
                        style={{
                            bottom: 'calc(var(--floating-bar-h, 68px) + 5vh)',
                            transform: 'translate3d(0, 0, 10px)',
                            WebkitTransform: 'translate3d(0, 0, 10px)'
                        }}
                    >
                        {/* Pagination Dots */}
                        <div className="flex justify-center items-center gap-1.5 w-full pointer-events-none">
                            {[0, 1, 2, 3, 4].map((i) => (
                                <div
                                    key={i}
                                    className={`w-[6px] h-[6px] rounded-full transition-all duration-300 ${index === i ? 'bg-white opacity-100' : 'bg-white opacity-40'}`}
                                />
                            ))}
                        </div>

                        {/* Product Info + Cart Button */}
                        <div className="flex items-end justify-between w-full">
                            {/* Left: Text info */}
                            <div className="flex flex-col">
                                <div className="text-white" style={{ fontFamily: 'Poppins', fontWeight: 900, fontSize: '24px', lineHeight: '1.2' }}>
                                    mesa
                                </div>
                                <div className="text-white mt-0.5" style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: '20px', lineHeight: '1.2' }}>
                                    cleansing mud
                                </div>
                                <div className="mt-2.5">
                                    <div className="text-white/90" style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '13px', letterSpacing: '0.05em' }}>
                                        CLEANSER + MASK
                                    </div>
                                </div>
                            </div>

                            {/* Right: View & Cart buttons on top, price below */}
                            <div className="flex flex-col items-end gap-2 flex-shrink-0">
                                <button
                                    className={`pointer-events-auto w-12 h-12 rounded-full backdrop-blur-xl border border-white/20 shadow-lg active:scale-95 transition-all ${isNight ? 'bg-black/40 hover:bg-black/50' : 'bg-white/40 hover:bg-white/50'}`}
                                    onClick={() => { onView(); }}
                                    aria-label="View mesa details"
                                />
                                <button
                                    className="pointer-events-auto w-12 h-12 rounded-full bg-brand-lime flex items-center justify-center shadow-lg shadow-black/30 active:scale-95 transition-transform"
                                    onClick={() => { addToCart(); }}
                                    aria-label="Add mesa to cart"
                                >
                                    <img src="/photos/util/cart.png" alt="cart" className="w-6 h-6 object-contain" />
                                </button>
                                <div className="text-white font-bold text-right" style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: '12px' }}>
                                    100mL | ₹800.00
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};