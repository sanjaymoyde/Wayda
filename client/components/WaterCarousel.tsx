import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, PanInfo, MotionValue, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, ShoppingBag, Eye } from 'lucide-react';
import { ELEMENT_ICONS } from '../constants';
import { Product } from '../types';

interface WaterCarouselProps {
    isNight: boolean;
    addToCart: () => void;
    onView: () => void;
    product?: Product | null;
    progress?: MotionValue<number>;
    isActive?: boolean;
}

export const WaterCarousel: React.FC<WaterCarouselProps> = ({ isNight, addToCart, onView, product, progress, isActive }) => {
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

    const nextDesktopImage = () => setDesktopImageIndex((prev) => (prev + 1) % 4);
    const prevDesktopImage = () => setDesktopImageIndex((prev) => (prev - 1 + 4) % 4);

    const desktopImages = [
        '/photos/crest/crest-cover-1.png',
        '/photos/crest/crest-cover-2.png',
        '/photos/crest/crest-cover-3.png',
        '/photos/crest/crest-cover-4.png'
    ];

    const bgColor = isNight ? 'bg-black' : 'bg-brand-crest';
    const textColor = isNight ? 'text-brand-crest' : 'text-white';
    const color = '#5D9BCE';

    return (
        <section
            id="element-water"
            className={`relative w-full z-[70] overflow-hidden ${bgColor} transition-colors duration-700 flex flex-col`}
            style={{ height: 'var(--app-vh)' }}
        >
            <div className="w-full relative flex flex-col md:flex-row" style={{ height: 'var(--app-vh)' }}>
                {/* Elements Header - Mobile Only */}
                <div className="absolute w-full text-center z-20 pointer-events-none md:hidden" style={{ top: '82px' }}>
                    <span className={`text-[16px] font-normal tracking-[0.4em] ${textColor} opacity-80`} style={{ fontFamily: 'Poppins', lineHeight: '1.52' }}>
                        {index === 0 ? 'element of water' : ''}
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
                        {[0, 1, 2, 3].map((i) => (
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
                        <h1 className="text-[44px] font-black leading-[1.05] tracking-tight">crest</h1>
                        <p className="-mt-1 text-[32px] font-black leading-[1.08]">skin sorbet</p>

                        <div className="mt-6">
                            <p className="text-2xl font-medium uppercase leading-[1.52]">HYBRID MOISTURIZER</p>
                            <p className="-mt-1 text-sm font-medium leading-[1.52]">50mL</p>
                        </div>

                        <p className="absolute right-0 top-[6px] w-[200px] text-sm font-bold uppercase leading-[1.52] text-right hidden lg:block">
                            Flow through chaos. Hydrate. Protect. Balance.
                        </p>

                        <button
                            onClick={() => {
                                // Add to cart functionality if needed
                            }}
                            className="mt-10 flex h-12 w-[207px] items-center justify-center gap-2 rounded-full bg-[#0A8BFF] text-base font-medium text-white"
                        >
                            <ShoppingBag size={18} />
                            <span>Add to Cart</span>
                        </button>

                        <div className="mt-14 max-w-[757px]">
                            <div
                                className="text-2xl font-extrabold leading-[1.2] [&>p]:mb-3 last:[&>p]:mb-0"
                            >
                                <p>A biomimetic gel moisturizer that mimics your biology to hydrate without weight. Green tea antioxidants provide an invisible shield against urban pollution.</p>
                            </div>
                        </div>

                        <p className="mt-14 text-right text-4xl font-black leading-[1.52]">
                            urban siege
                        </p>

                        <div className="mt-4 max-w-[520px]">
                            <p className="text-xl font-bold leading-[1.35]">
                                Your skin's defence system is extraordinary. It maintains barrier, regulates moisture, neutralizes threats, and repairs itself.
                            </p>
                            <p className="mt-3 text-base font-medium leading-[1.52]" style={{ color }}>
                                Then cities happened.
                            </p>
                        </div>
                    </div>
                </div>

                {/* DESKTOP ELEMENT ICON */}
                <Link
                    to="/crest"
                    className="hidden md:flex absolute right-[26px] top-[58px] z-20 flex-col items-end text-white hover:scale-105 transition-transform cursor-pointer md:left-[calc(34%_-_128px)] md:right-auto md:top-[64px]"
                >
                    <div className="relative h-[51px] w-[65px]">
                        <img
                            src={ELEMENT_ICONS.WATER}
                            alt="Water"
                            className={`w-full h-full object-contain select-none ${isNight ? 'filter-brand-crest' : 'brightness-0 invert'}`}
                            referrerPolicy="no-referrer"
                        />
                    </div>
                    <span className="mt-3 w-[87px] text-right text-2xl font-black lowercase leading-[1.24]">
                        element<br />of water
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
                            {/* ✅ Clickable background */}
                            <Link
                                to="/product/crest"
                                className="absolute inset-0 w-full h-full z-[5] pointer-events-auto"
                            >
                                <img
                                    src="/photos/crest/crest-cover-1.png"
                                    alt="Crest background 1"
                                    className="w-full h-full object-cover"
                                />
                            </Link>
                        </div>

                        {/* SLIDE 1: PRODUCT CREST */}
                        <div className="w-full h-full flex-shrink-0 snap-start snap-always relative overflow-hidden" style={{ backgroundColor: '#80A5D2' }}>
                            {/* ✅ Clickable product image */}
                            <Link
                                to="/product/crest"
                                className="absolute bottom-0 left-0 w-full h-[70%] z-[5] pointer-events-auto"
                            >
                                <img
                                    src="/photos/crest/crest-cover-2.png"
                                    alt="Crest background 2"
                                    className="w-full h-full object-cover"
                                />
                            </Link>
                            <div className="absolute" style={{ top: '70px', right: '24px', width: '335px' }}>
                                <div className="text-black text-right" style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: '28px', lineHeight: '152%' }}>
                                    2 in 1 sunscreen
                                </div>
                            </div>
                            <div className="absolute" style={{ top: '150px', right: '24px', width: '335px' }}>
                                <div className="text-black text-right" style={{ fontFamily: 'Poppins', fontWeight: 500, fontSize: '18px', lineHeight: '152%' }}>
                                    It cleans out what doesn't belong in your skin and restores what does.
                                </div>
                            </div>
                            <div className="absolute top-0 left-0 z-10 w-full h-full supports-[height:100svh]:!h-[100svh] flex flex-col p-6 pointer-events-none">
                                <div className="flex-1"></div>
                            </div>
                        </div>

                        {/* SLIDE 2: MODES */}
                        <div className="w-full h-full flex-shrink-0 snap-start snap-always relative overflow-hidden" style={{ backgroundColor: '#EAE6E3' }}>
                            {/* ✅ Clickable product image */}
                            <Link
                                to="/product/crest"
                                className="absolute bottom-0 left-0 w-full h-[70%] z-[5] pointer-events-auto"
                            >
                                <img
                                    src="/photos/crest/crest-cover-3.png"
                                    alt="Crest background 3"
                                    className="w-full h-full object-cover"
                                />
                            </Link>
                            <div className="absolute" style={{ top: '70px', right: '24px', width: '335px' }}>
                                <div className="text-black text-right" style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: '28px', lineHeight: '152%' }}>
                                    2 in 1 sunscreen
                                </div>
                            </div>
                            <div className="absolute" style={{ top: '170px', right: '24px', width: '335px' }}>
                                <div className="text-black text-right" style={{ fontFamily: 'Poppins', fontWeight: 500, fontSize: '18px', lineHeight: '152%' }}>
                                    It cleans out what doesn't belong in your skin and restores what does.
                                </div>
                            </div>
                            <div className="absolute top-0 left-0 z-10 w-full h-full supports-[height:100svh]:!h-[100svh] flex flex-col p-6 pointer-events-none">
                                <div className="flex-1"></div>
                            </div>
                        </div>

                        {/* SLIDE 3: CREST COVER */}
                        <div className="w-full h-full flex-shrink-0 snap-start snap-always relative overflow-hidden">
                            {/* ✅ Clickable background */}
                            <Link
                                to="/product/crest"
                                className="absolute inset-0 w-full h-full z-[5] pointer-events-auto"
                            >
                                <img
                                    src="/photos/crest/crest-cover-4.png"
                                    alt="Crest background 4"
                                    className="w-full h-full object-cover"
                                />
                            </Link>
                            <div className="absolute" style={{ top: '70px', right: '24px', width: '335px', zIndex: 10 }}>
                                <div className="text-white text-right" style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: '28px', lineHeight: '152%' }}>
                                    2 in 1 sunscreen
                                </div>
                            </div>
                            <div className="absolute" style={{ top: '170px', right: '24px', width: '335px', zIndex: 10 }}>
                                <div className="text-white text-right" style={{ fontFamily: 'Poppins', fontWeight: 500, fontSize: '18px', lineHeight: '152%' }}>
                                    It cleans out what doesn't belong in your skin and restores what does.
                                </div>
                            </div>
                            <div className="absolute top-0 left-0 z-10 w-full h-full supports-[height:100svh]:!h-[100svh] flex flex-col p-6 pointer-events-none">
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
                            {[0, 1, 2, 3].map((i) => (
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
                                    crest
                                </div>
                                <div className="text-white mt-0.5" style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: '20px', lineHeight: '1.2' }}>
                                    skin sorbet
                                </div>
                                <div className="mt-2.5">
                                    <div className="text-white/90" style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '13px', letterSpacing: '0.05em' }}>
                                        HYBRID MOISTURIZER
                                    </div>
                                </div>
                            </div>

                            {/* Right: View & Cart buttons on top, price below */}
                            <div className="flex flex-col items-end gap-2 flex-shrink-0">
                                <button
                                    className={`pointer-events-auto w-12 h-12 rounded-full backdrop-blur-xl border border-white/20 shadow-lg active:scale-95 transition-all ${isNight ? 'bg-black/40 hover:bg-black/50' : 'bg-white/40 hover:bg-white/50'}`}
                                    onClick={() => { onView(); }}
                                    aria-label="View crest details"
                                />
                                <button
                                    className="pointer-events-auto w-12 h-12 rounded-full bg-brand-lime flex items-center justify-center shadow-lg shadow-black/30 active:scale-95 transition-transform"
                                    onClick={() => { addToCart(); }}
                                    aria-label="Add crest to cart"
                                >
                                    <img src="/photos/util/cart.png" alt="cart" className="w-6 h-6 object-contain" />
                                </button>
                                <div className="text-white font-bold text-right" style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: '12px' }}>
                                    100mL | ₹1200.00
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};