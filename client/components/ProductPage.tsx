
import React, { useRef, useState, useEffect, useLayoutEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';
import { ShoppingBag, ChevronRight, ChevronLeft, Plus, Minus, X } from 'lucide-react';
import { ELEMENT_ICONS, LOGO_URL } from '../constants';
import { buildApiUrl } from '../utils/api';

import { Product } from '../types';

interface ProductPageProps {
    productType: 'mesa' | 'crest';
    onClose: () => void;
    onAddToCart: () => void;
    isNight: boolean;
    productData?: Product | null;
}

export const ProductPage: React.FC<ProductPageProps> = ({ productType, onClose, onAddToCart, isNight, productData }) => {
    const location = useLocation();
    const containerRef = useRef<HTMLDivElement>(null);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [metafields, setMetafields] = useState<Record<string, string> | null>(null);
    const [activeFaqIndex, setActiveFaqIndex] = useState<number | null>(null);

    const isMesa = productType === 'mesa';

    useLayoutEffect(() => {
        const resetScroll = () => {
            containerRef.current?.scrollTo({ top: 0, left: 0, behavior: 'auto' });
        };

        resetScroll();
        const frameId = requestAnimationFrame(resetScroll);
        const timeoutId = window.setTimeout(resetScroll, 120);

        return () => {
            cancelAnimationFrame(frameId);
            window.clearTimeout(timeoutId);
        };
    }, [productType, location.key, location.pathname]);

    // Fetch Metafields
    useEffect(() => {
        if (!productData?.id) return;
        const controller = new AbortController();
        let mounted = true;

        const fetchMetafields = async () => {
            try {
                const response = await fetch(buildApiUrl(`/api/products/metafield/${productData.id}`), {
                    signal: controller.signal,
                });
                if (!response.ok) {
                    throw new Error(`Failed to fetch metafields: ${response.status}`);
                }
                const data = await response.json();

                if (mounted && data.metafields && Array.isArray(data.metafields)) {
                    const fields: Record<string, string> = {};
                    data.metafields.forEach((field: any) => {
                        fields[field.key] = field.value;
                    });
                    setMetafields(fields);
                }
            } catch (error) {
                const isAbort = error instanceof DOMException && error.name === 'AbortError';
                if (!isAbort) {
                    console.error("Failed to fetch metafields:", error);
                }
            }
        };

        fetchMetafields();
        return () => {
            mounted = false;
            controller.abort();
        };
    }, [productData?.id]);

    // Brand Data
    const color = isMesa ? '#F89D53' : '#5D9BCE'; // Mesa / Crest
    const bgColor = isMesa ? 'bg-brand-mesa' : 'bg-brand-crest';
    const icon = isMesa ? ELEMENT_ICONS.EARTH : ELEMENT_ICONS.WATER;
    const elementName = isMesa ? 'Earth' : 'Water';

    const heroSlideImages = isMesa
        ? [
            '/photos/mesa%20background.png',
            '/photos/mesa/mesa-cover-2.png',
            '/photos/mesa/mesa-cover-3.png',
            '/photos/mesa/mesa-cover-4.png',
            '/photos/mesa/mesa-cover-5.png',
        ]
        : [
            '/photos/crest%20background.png',
            '/photos/crest/crest-cover-2.png',
            '/photos/crest/crest-cover-3.png',
            '/photos/crest/crest-cover-4.png',
        ];

    const nextImage = () => setCurrentImageIndex((prev) => (prev + 1) % heroSlideImages.length);
    const prevImage = () => setCurrentImageIndex((prev) => (prev - 1 + heroSlideImages.length) % heroSlideImages.length);

    useEffect(() => {
        setCurrentImageIndex(0);
    }, [productType]);

    const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
        const threshold = 50;
        if (info.offset.x < -threshold) {
            nextImage();
        } else if (info.offset.x > threshold) {
            prevImage();
        }
    };

    const lastWheelTime = useRef(0);
    const handleWheel = (e: React.WheelEvent) => {
        const now = Date.now();
        if (now - lastWheelTime.current < 500) return; // Debounce

        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) return;

        if (Math.abs(e.deltaX) > 30) {
            if (e.deltaX > 0) {
                nextImage();
            } else {
                prevImage();
            }
            lastWheelTime.current = now;
        }
    };

    const dynamicPrice = productData?.variants?.[0]?.price ? `\u20B9${Number(productData.variants[0].price)}` : (isMesa ? '\u20B9799' : '\u20B91299');
    const dynamicDescription = productData?.body_html || "";

    const parseRitual = (metaValue: string) => {
        if (!metaValue) return null;
        const parts = metaValue.split('\n');
        return {
            time: parts[0] || '',
            desc: parts.slice(1).join(' ') || ''
        };
    };

    const ritual1 = metafields ? parseRitual(metafields['metafield5']) : null;
    const ritual2 = metafields ? parseRitual(metafields['metafield6']) : null;

    const hasDynamicIngredients = metafields && (metafields['heading1'] || metafields['heading2']);

    const dynamicIngredients = hasDynamicIngredients ? [
        { name: metafields!['heading1'] || '', role: metafields!['metafield1'] || '' },
        { name: metafields!['heading2'] || '', role: metafields!['metafield2'] || metafields!['metafiled2'] || '' },
        { name: metafields!['heading3'] || '', role: metafields!['metafield3'] || '' },
        { name: metafields!['heading4'] || '', role: metafields!['metafield4'] || '' },
    ].filter(i => i.name) : [];

    const dynamicRitual = (ritual1 && ritual2 && metafields) ? [
        { title: metafields['heading5'] || 'Step 1', time: ritual1.time, desc: ritual1.desc },
        { title: metafields['heading6'] || 'Step 2', time: ritual2.time, desc: ritual2.desc }
    ] : [];

    const faqData = isMesa
        ? [
            { q: 'Can I use Mesa every day', a: 'Yes, Mesa is formulated for daily use to deeply cleanse and balance your skin without causing irritation.' },
            { q: 'Is it suitable for sensitive skin?', a: 'Absolutely. It contains soothing natural ingredients designed to respect and calm sensitive skin barriers.' },
            { q: 'What does mud-to-milk actually mean?', a: 'It applies as a smooth, purifying mud mask but emulsifies into a silky, conditioning milk upon rinsing with water.' },
            { q: 'Will it dry out my skin?', a: 'No, unlike traditional clay masks, it includes hydrating elements that trap moisture while clearing impurities.' },
            { q: 'Can I use it only as a mask?', a: 'You can use it as a quick daily cleanser or leave it on for 5-10 minutes as a deeply purifying mask treatment.' }
        ]
        : [
            { q: 'Does Crest replace sunscreen?', a: 'Crest provides defensive environmental support, but should be paired with your dedicated daily SPF for full UV shielding.' },
            { q: 'Can I use it under makeup?', a: 'Yes, its lightweight texture absorbs quickly and acts as a smooth, non-greasy primer baseline.' },
            { q: 'Is safe for sensitive skin?', a: 'Yes, it is dermatologically tested, fragrance-free, and specifically tailored for reactive skin complexions.' },
            { q: 'How often should I reapply?', a: 'We recommend applying in your morning routine, and reapplying every 4-6 hours if subjected to heavy environmental stressors.' },
            { q: 'Can I use it with other products?', a: 'Definitely. Crest layers elegantly over serums and under heavier moisturizers or cosmetics.' }
        ];

    const product = isMesa ? {
        name: productData?.title || 'mesa',
        subtitle: 'cleansing mud',
        shortDesc: 'Ground your skin. Cleanse. Calm. Restore.',
        price: dynamicPrice,
        description: dynamicDescription || "A volcanic clay cleanser that pulls the city out of your pores. It doesn't just clean; it resets your electromagnetic charge, calming inflammation instantly.",
        story: "We evolved in mud. But modern life is sterile concrete. Mesa brings the earth back to your routine using Kaolin Clay and Zinc Oxide to detoxify without stripping.",
        stressors: [
            { title: 'PM2.5 Particles', desc: 'Fine enough to penetrate your barrier directly. Clogs pores, triggers inflammation.' },
            { title: 'Oxidised Sebum', desc: 'Your natural oils breaking down in polluted air. Turns from protection into breakouts.' },
            { title: 'City Grime & Bacteria', desc: 'Accumulates through the day, sits in your pores. Compounds with everything else.' },
            { title: 'Daily Buildup', desc: "Sunscreen, makeup, dead cells, residue. Water alone won't clear it." }
        ],
        resetLine: "Your skin is still doing its job. It just wasn't built for this much. Mesa is.",
        meetBlock: {
            intro: 'This mud is crafted to be deliberately unstable.',
            body: "An aloe base brought together with mineral-rich clays... Leave it on and it sets, drawing out what doesn't belong while restoring what does. Add water and it breaks down into a milky foam that cleanses without taking anything with it that should stay.",
            close: 'Earth grounds, draws, and restores. So does Mesa.'
        },
        meetSlides: [
            {
                title: 'Cleanse',
                subtitle: "Remove what doesn't belong.",
                desc: "Lifts daily buildup, pollutants, and oxidized oils from the surface and pores. Leaves nothing behind that shouldn't be there and nothing missing that should.",
                image: '/photos/mesa/mesa%20carousel1.png'
            },
            {
                title: 'Calm',
                subtitle: 'Quiet what the city inflames.',
                desc: 'Chamomile and turmeric work on the low grade inflammation that builds up from daily urban exposure. Less redness, less reactivity, skin that can breathe again.',
                image: '/photos/mesa/mesa%20carousel2.png'
            },
            {
                title: 'Restore',
                subtitle: 'Back to baseline.',
                desc: "Biome-supporting actives and barrier-nurturing ingredients return your skin to where it should be not transformed, just reset. So it can keep doing what it's supposed to do.",
                image: '/photos/mesa/mesa%20carousel3.png'
            }
        ],
        ingredients: hasDynamicIngredients ? dynamicIngredients : [
            { name: 'Kaolin Clay', role: 'Magnetic absorption' },
            { name: 'Zinc Oxide', role: 'Calms inflammation' },
            { name: 'Magnesium', role: 'Cell repair' },
            { name: 'Ayurvedic Base', role: 'Balancing' }
        ],
        ritual: dynamicRitual.length > 0 ? dynamicRitual : [
            { title: 'Wash', time: '2 Mins', desc: 'Daily detox. Massage into damp skin.' },
            { title: 'Mask', time: '10 Mins', desc: 'Deep reset. Leave on until dry.' }
        ],
        faqs: faqData
    } : {
        name: productData?.title || 'crest',
        subtitle: 'skin sorbet',
        shortDesc: 'Flow through chaos. Hydrate. Protect. Balance.',
        price: dynamicPrice,
        description: dynamicDescription || "A biomimetic gel moisturizer that mimics your biology to hydrate without weight. Green tea antioxidants provide an invisible shield against urban pollution.",
        stressors: [
            { title: 'UV', icon: '', desc: 'Sudden and intense bursts after hours indoors. Your melanin response doesn\'t have time to prepare.' },
            { title: 'Blue Light', icon: '', desc: 'Every screen & artificial light, all day, at close range. Generates free radicals. Compounds with everything else.' },
            { title: 'Pollution', desc: 'Fine particles settling on skin continuously. Breaks down collagen, disrupts the barrier.' },
            { title: 'Free Radicals', desc: 'Byproduct of UV, blue light, and pollution combined. Faster than your antioxidants can neutralize.' },
            { title: 'Dehydration', desc: 'Air conditioning, dry urban air, constant moisture loss. Compounds before your barrier can recover.' }
        ],
        resetLine: "The modern city added threats skin was never designed for. Crest is.",
        meetBlock: {
            intro: 'This sorbet holds more than it lets on.',
            body: 'Built on a cooling aloe base, it suspends encapsulated UV filters, ceramides, liposomal hydration, and antioxidants in a weightless, icy matrix. The moment it meets your skin, it melts... releasing everything directly into the skin. What\'s left is every active, delivered exactly where it\'s needed.',
            close: 'Water adapts to what it meets... formless, persistent, gentle. So is Crest.'
        },
        meetSlides: [
            {
                title: 'Protect',
                subtitle: "Full-spectrum. Zero compromise.",
                desc: 'Triple UV filters plus antioxidant actives defend against UV, blue light, and pollution-generated free radicals. Invisible on skin.',
                image: '/photos/crest/crest_carousel1.png'
            },
            {
                title: 'Balance',
                subtitle: 'Support, not replacement.',
                desc: 'Niacinamide, Ceramide III, and microbiome actives reinforce what your skin already does without overriding it.',
                image: '/photos/crest/crest_carousel2.png'
            },
            {
                title: 'Hydrate',
                subtitle: 'Moisture that actually stays.',
                desc: 'Liposomal technology carries hydration past the surface and deposits it where skin can use it. 24 hour hold, not surface level dampness.',
                image: '/photos/crest/crest_carousel3.png'
            }
        ],
        ingredients: hasDynamicIngredients ? dynamicIngredients : [
            { name: 'Hyaluronic Acid', role: 'Deep hydration' },
            { name: 'Green Tea', role: 'Antioxidant shield' },
            { name: 'Aloe Vera', role: 'Instant cooling' },
            { name: 'Ceramides', role: 'Barrier builder' }
        ],
        ritual: dynamicRitual.length > 0 ? dynamicRitual : [
            { title: 'Hydrate', time: 'Daily', desc: 'Apply morning & night after cleansing.' },
            { title: 'Protect', time: 'Layer', desc: 'Wear under SPF for city armor.' }
        ],
        faqs: faqData
    };

    const glassPanelClass = isNight
        ? 'bg-black/40 backdrop-blur-3xl border-white/10 text-white shadow-[0_20px_60px_-10px_rgba(0,0,0,0.8)]'
        : 'bg-white/40 backdrop-blur-3xl border-white/40 text-brand-night shadow-[0_20px_60px_-10px_rgba(31,38,135,0.15)]';

    const detailsBg = isNight ? 'bg-brand-night text-white' : 'bg-white text-brand-night';
    const heroVolume = isMesa ? '100mL' : '50mL';
    const heroProductType = isMesa ? 'CLEANSER + MASK' : 'SKIN SORBET';


    const toggleFaq = (index: number) => {
        setActiveFaqIndex(activeFaqIndex === index ? null : index);
    };
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className={`h-screen h-[var(--app-vh,100vh)] w-full relative flex flex-col overflow-hidden ${isNight ? 'text-brand-lime' : 'text-black'}`}
            style={{ backgroundColor: isNight ? '#0a0a0a' : '#ffffff' }}
        >
            {/* HEADER - Logo Home Button */}
            <div
                className="fixed top-0 left-0 right-0 z-50 flex justify-center items-center px-6 pb-6 pointer-events-none"
                style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 32px)' }}
            >
                <button
                    onClick={onClose}
                    className="pointer-events-auto transition-transform hover:scale-105 active:scale-95"
                >
                    <img
                        src={LOGO_URL}
                        alt="way'da"
                        className={`h-8 w-auto object-contain select-none ${isNight ? 'filter-brand-lime' : 'brightness-0'}`}
                        referrerPolicy="no-referrer"
                    />
                </button>
            </div>

            {/* MAIN SCROLL CONTAINER */}
            <div
                className="flex-1 w-full relative overflow-y-auto overflow-x-hidden scroll-smooth"
                ref={containerRef}
                style={{ WebkitOverflowScrolling: 'touch' }}
            >

                {/* HERO SECTION (Sticky) */}
                <div
                    className={`sticky top-0 w-full ${bgColor} flex flex-col text-white overflow-hidden z-10 md:flex-row md:bg-white md:text-black`}
                    style={{
                        height: 'var(--app-vh, 100vh)',
                        minHeight: '-webkit-fill-available'
                    }}
                >
                    <div
                        className={`relative hidden h-full w-[38%] shrink-0 overflow-hidden md:block xl:w-[34%] 2xl:w-[32%] ${isMesa ? 'bg-brand-mesa' : 'bg-brand-crest'}`}
                        onWheel={handleWheel}
                    >
                        <AnimatePresence mode="wait">
                            <motion.img
                                key={`${productType}-${currentImageIndex}`}
                                src={heroSlideImages[currentImageIndex]}
                                alt=""
                                initial={{ opacity: 0, scale: 1.02 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.98 }}
                                transition={{ duration: 0.35 }}
                                drag="x"
                                dragConstraints={{ left: 0, right: 0 }}
                                dragElastic={0.18}
                                onDragEnd={handleDragEnd}
                                className="h-full w-full cursor-grab object-cover object-center active:cursor-grabbing"
                            />
                        </AnimatePresence>

                        <button
                            onClick={prevImage}
                            aria-label="Previous hero slide"
                            className="absolute left-5 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-md transition-colors hover:bg-black/50"
                        >
                            <ChevronLeft size={22} />
                        </button>
                        <button
                            onClick={nextImage}
                            aria-label="Next hero slide"
                            className="absolute right-5 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-md transition-colors hover:bg-black/50"
                        >
                            <ChevronRight size={22} />
                        </button>

                        <div className="absolute bottom-8 left-0 right-0 z-30 flex justify-center gap-2">
                            {heroSlideImages.map((_, i) => (
                                <button
                                    key={i}
                                    aria-label={`Go to hero slide ${i + 1}`}
                                    onClick={() => setCurrentImageIndex(i)}
                                    className={`h-2 rounded-full bg-white transition-all ${currentImageIndex === i ? 'w-8 opacity-100' : 'w-2 opacity-45'}`}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Top Right: Element Icon */}
                    <Link
                        to={isMesa ? '/mesa' : '/crest'}
                        className="hidden md:flex absolute right-[26px] top-[58px] z-20 flex-col items-end text-white hover:scale-105 transition-transform cursor-pointer md:left-[calc(38%_-_128px)] md:right-auto md:top-[64px] xl:left-[calc(34%_-_128px)] 2xl:left-[calc(32%_-_128px)]"
                    >
                        <div className="relative h-[51px] w-[65px]">
                            <img
                                src={icon}
                                alt={elementName}
                                className={`w-full h-full object-contain select-none ${isNight ? (isMesa ? 'filter-brand-mesa' : 'filter-brand-crest') : 'brightness-0 invert'}`}
                                referrerPolicy="no-referrer"
                            />
                        </div>
                        <span className="mt-3 w-[87px] text-right text-2xl font-black lowercase leading-[1.24]">
                            element<br />of {elementName.toLowerCase()}
                        </span>
                    </Link>

                    <div className="relative z-20 hidden h-full min-w-0 flex-1 overflow-hidden bg-white px-10 pt-14 text-black md:block lg:px-14 xl:px-16">
                        <div className="relative max-w-[min(720px,100%)]">
                            <h1 className="text-[clamp(34px,3.1vw,44px)] font-black leading-[1.05] tracking-tight">{product.name}</h1>
                            <p className="-mt-1 text-[clamp(26px,2.25vw,32px)] font-black leading-[1.08]">{product.subtitle}</p>

                            <div className="mt-6">
                                <p className="text-[clamp(21px,1.8vw,24px)] font-medium uppercase leading-[1.52]">{heroProductType}</p>
                                <p className="-mt-1 text-sm font-medium leading-[1.52]">{heroVolume}</p>
                            </div>

                            <p className="absolute right-0 top-[6px] hidden w-[180px] text-right text-xs font-bold uppercase leading-[1.52] xl:block">
                                {product.shortDesc}
                            </p>

                            <button
                                onClick={() => {
                                    onAddToCart();
                                    onClose();
                                }}
                                className="mt-10 flex h-12 w-[207px] items-center justify-center gap-2 rounded-full bg-[#0A8BFF] text-base font-medium text-white"
                            >
                                <ShoppingBag size={18} />
                                <span>Add to Cart</span>
                            </button>

                            <div className="mt-12 max-w-[min(680px,100%)]">
                                <div
                                    className="text-[clamp(22px,2vw,28px)] font-extrabold leading-[1.18] [&>p]:mb-3 last:[&>p]:mb-0"
                                    dangerouslySetInnerHTML={{ __html: product.description }}
                                />
                            </div>

                            <p className="mt-12 max-w-[min(680px,100%)] text-right text-[clamp(30px,2.8vw,40px)] font-black leading-[1.2]">
                                urban reset
                            </p>

                            <div className="mt-6 max-w-[min(520px,100%)]">
                                <p className="text-[clamp(18px,1.5vw,22px)] font-bold leading-[1.35]">
                                    City dust and oil ruin your skin and harsh soaps strip its natural protection.
                                </p>
                                <p className="mt-3 text-base font-medium leading-[1.52]" style={{ color }}>
                                    You need a reset, not just a wash.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Mobile Hero Carousel */}
                    <div className="absolute inset-0 md:hidden w-full h-full overflow-hidden">
                        <div
                            ref={(el) => {
                                if (el) {
                                    el.onscroll = () => {
                                        const newIndex = Math.round(el.scrollLeft / el.clientWidth);
                                        if (newIndex !== currentImageIndex) setCurrentImageIndex(newIndex);
                                    }
                                }
                            }}
                            className="flex h-full w-full overflow-x-auto snap-x snap-mandatory scrollbar-hide"
                            style={{ WebkitOverflowScrolling: 'touch' }}
                        >
                            {/* SLIDE 0: Original Hero Image */}
                            <div className="w-full h-full flex-shrink-0 snap-start snap-always relative overflow-hidden">
                                <div
                                    className="absolute inset-0 w-full h-full"
                                    style={{
                                        backgroundImage: isMesa
                                            ? 'url("/photos/mesa%20background.png")'
                                            : (productType === 'crest' ? 'url("/photos/crest%20background.png")' : 'none'),
                                        backgroundSize: 'cover',
                                        backgroundPosition: 'center'
                                    }}
                                />
                                <Link
                                    to={isMesa ? '/mesa' : '/crest'}
                                    className="absolute right-[26px] top-[58px] z-20 flex flex-col items-end text-white hover:scale-105 transition-transform cursor-pointer"
                                >
                                    <div className="relative h-[51px] w-[65px]">
                                        <img
                                            src={icon}
                                            alt={elementName}
                                            className={`w-full h-full object-contain select-none ${isNight ? (isMesa ? 'filter-brand-mesa' : 'filter-brand-crest') : 'brightness-0 invert'}`}
                                            referrerPolicy="no-referrer"
                                        />
                                    </div>
                                    <span className="mt-3 w-[87px] text-right text-2xl font-black lowercase leading-[1.24]">
                                        element<br />of {elementName.toLowerCase()}
                                    </span>
                                </Link>

                                <div className="absolute bottom-[180px] left-[25px] right-[29px] z-20 flex flex-col gap-4 pointer-events-none">
                                    <div className="flex items-end justify-between w-full">
                                        {/* Left: Text info */}
                                        <div className="flex flex-col text-left">
                                            <div className="text-white" style={{ fontFamily: 'Poppins', fontWeight: 900, fontSize: '24px', lineHeight: '1.2' }}>
                                                {product.name}
                                            </div>
                                            <div className="text-white mt-0.5" style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: '20px', lineHeight: '1.2' }}>
                                                {product.subtitle}
                                            </div>
                                            <div className="mt-2.5">
                                                <div className="text-white/90" style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: '13px', letterSpacing: '0.05em' }}>
                                                    {heroProductType}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Right: View & Cart buttons on top, price below */}
                                        <div className="flex flex-col items-end gap-2 flex-shrink-0">
                                            <button
                                                className={`pointer-events-auto w-12 h-12 rounded-full backdrop-blur-xl border border-white/20 shadow-lg active:scale-95 transition-all ${isNight ? 'bg-black/40 hover:bg-black/50' : 'bg-white/40 hover:bg-white/50'}`}
                                                onClick={() => {}}
                                                aria-label={`View ${product.name} details`}
                                            />
                                            <button
                                                className="pointer-events-auto w-12 h-12 rounded-full bg-brand-lime flex items-center justify-center shadow-lg shadow-black/30 active:scale-95 transition-transform"
                                                onClick={() => { onAddToCart(); }}
                                                aria-label={`Add ${product.name} to cart`}
                                            >
                                                <img src="/photos/util/cart.png" alt="cart" className="w-6 h-6 object-contain" />
                                            </button>
                                            <div className="text-white font-bold text-right" style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: '12px' }}>
                                                {heroVolume} | {product.price}
                                            </div>
                                        </div>
                                    </div>
                                    {/* Short Description */}
                                    <div className="w-[330px]">
                                        <p className="text-sm font-bold uppercase leading-[1.52] text-white text-left">{product.shortDesc}</p>
                                    </div>
                                </div>
                            </div>

                            {isMesa ? (
                                <>
                                    {/* MESA SLIDE 1 */}
                                    <div className="w-full h-full flex-shrink-0 snap-start snap-always relative overflow-hidden bg-white">
                                        <div className="absolute bottom-0 left-0" style={{ width: '393px', height: '600px' }}>
                                            <img src="/photos/mesa/mesa-cover-2.png" alt="Mesa background 2" className="w-full h-full" style={{ objectFit: 'contain', objectPosition: 'bottom', transform: 'scaleX(-1)' }} />
                                        </div>
                                        <div className="absolute" style={{ top: '70px', right: '24px', width: '335px' }}>
                                            <div className="text-black text-right" style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: '28px', lineHeight: '152%' }}>Use it as a Face Mask or as a Face Wash</div>
                                        </div>
                                        <div className="absolute" style={{ top: '160px', right: '24px', width: '335px' }}>
                                            <div className="text-black text-right" style={{ fontFamily: 'Poppins', color: '#666666', fontWeight: 500, fontSize: '18px', lineHeight: '152%' }}>It cleans out what doesn’t belong in your skin and restores what does.</div>
                                        </div>
                                        <div className="relative z-10 w-full h-full flex flex-col p-6 pointer-events-none">
                                            <div className="flex-1"></div>
                                            <div className="flex justify-between items-end mb-36">
                                                <div className="flex items-end justify-between w-full" style={{ marginBottom: '23px' }}>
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
                                                            onClick={() => {}}
                                                            aria-label="View mesa details"
                                                        />
                                                        <button
                                                            className="pointer-events-auto w-12 h-12 rounded-full bg-brand-lime flex items-center justify-center shadow-lg shadow-black/30 active:scale-95 transition-transform"
                                                            onClick={() => { onAddToCart(); }}
                                                            aria-label="Add mesa to cart"
                                                        >
                                                            <img src="/photos/util/cart.png" alt="cart" className="w-6 h-6 object-contain" />
                                                        </button>
                                                        <div className="text-white font-bold text-right" style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: '12px' }}>
                                                            {heroVolume} | {product.price}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    {/* MESA SLIDE 2 */}
                                    <div className="w-full h-full flex-shrink-0 snap-start snap-always relative overflow-hidden bg-white">
                                        <div className="absolute inset-0 w-full h-full">
                                            <img src="/photos/mesa/mesa-cover-3.png" alt="Mesa background 3" className="w-full h-full object-cover" />
                                        </div>
                                        <div className="absolute" style={{ top: '58px', right: '24px', width: '335px' }}>
                                            <div className="text-black text-right" style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: '28px', lineHeight: '152%' }}>Built with <span style={{ backgroundColor: '#F89D53', color: 'white' }}>aloe base</span> and <span style={{ backgroundColor: '#F89D53', color: 'white' }}>rich mineral clays</span>.</div>
                                        </div>
                                        <div className="absolute" style={{ top: '155px', right: '24px', width: '335px' }}>
                                            <div className="text-right" style={{ fontFamily: 'Poppins', color: '#666666', fontWeight: 500, fontSize: '18px', lineHeight: '152%' }}>removing what doesn’t belong, calming and soothing and restoring your skin to natural baseline.</div>
                                        </div>
                                        <div className="relative z-10 w-full h-full flex flex-col p-6 pointer-events-none">
                                            <div className="flex-1"></div>
                                            <div className="flex justify-between items-end mb-36">
                                                <div className="flex items-end justify-between w-full" style={{ marginBottom: '23px' }}>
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
                                                            onClick={() => {}}
                                                            aria-label="View mesa details"
                                                        />
                                                        <button
                                                            className="pointer-events-auto w-12 h-12 rounded-full bg-brand-lime flex items-center justify-center shadow-lg shadow-black/30 active:scale-95 transition-transform"
                                                            onClick={() => { onAddToCart(); }}
                                                            aria-label="Add mesa to cart"
                                                        >
                                                            <img src="/photos/util/cart.png" alt="cart" className="w-6 h-6 object-contain" />
                                                        </button>
                                                        <div className="text-white font-bold text-right" style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: '12px' }}>
                                                            {heroVolume} | {product.price}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    {/* MESA SLIDE 3 */}
                                    <div className="w-full h-full flex-shrink-0 snap-start snap-always relative overflow-hidden">
                                        <div className="absolute inset-0 w-full h-full">
                                            <img src="/photos/mesa/mesa-cover-4.png" alt="Mesa background 4" className="w-full h-full object-cover" />
                                        </div>
                                        <div className="relative z-10 w-full h-full flex flex-col p-6 pointer-events-none">
                                            <div className="flex-1"></div>
                                            <div className="flex justify-between items-end mb-36">
                                                <div className="flex items-end justify-between w-full" style={{ marginBottom: '23px' }}>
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
                                                            onClick={() => {}}
                                                            aria-label="View mesa details"
                                                        />
                                                        <button
                                                            className="pointer-events-auto w-12 h-12 rounded-full bg-brand-lime flex items-center justify-center shadow-lg shadow-black/30 active:scale-95 transition-transform"
                                                            onClick={() => { onAddToCart(); }}
                                                            aria-label="Add mesa to cart"
                                                        >
                                                            <img src="/photos/util/cart.png" alt="cart" className="w-6 h-6 object-contain" />
                                                        </button>
                                                        <div className="text-white font-bold text-right" style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: '12px' }}>
                                                            {heroVolume} | {product.price}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    {/* MESA SLIDE 4 */}
                                    <div className="w-full h-full flex-shrink-0 snap-start snap-always relative overflow-hidden bg-white">
                                        <div className="absolute bottom-0 left-0 w-full h-3/5">
                                            <img src="/photos/mesa/mesa-cover-5.png" alt="Mesa background 5" className="w-full h-full object-cover object-bottom" />
                                        </div>
                                        <div className="relative z-10 w-full h-full flex flex-col p-6">
                                            <div className="text-right text-black font-extrabold text-[20px] mb-6" style={{ fontFamily: 'Poppins', fontWeight: 800, marginTop: '30px' }}>How to use it?</div>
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
                                            <div className="flex justify-between items-end mb-36 pointer-events-none">
                                                <div className="flex items-end justify-between w-full" style={{ marginBottom: '23px' }}>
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
                                                            onClick={() => {}}
                                                            aria-label="View mesa details"
                                                        />
                                                        <button
                                                            className="pointer-events-auto w-12 h-12 rounded-full bg-brand-lime flex items-center justify-center shadow-lg shadow-black/30 active:scale-95 transition-transform"
                                                            onClick={() => { onAddToCart(); }}
                                                            aria-label="Add mesa to cart"
                                                        >
                                                            <img src="/photos/util/cart.png" alt="cart" className="w-6 h-6 object-contain" />
                                                        </button>
                                                        <div className="text-white font-bold text-right" style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: '12px' }}>
                                                            {heroVolume} | {product.price}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <>
                                    {/* CREST SLIDE 1 */}
                                    <div className="w-full h-full flex-shrink-0 snap-start snap-always relative overflow-hidden" style={{ backgroundColor: '#80A5D2' }}>
                                        <div className="absolute bottom-0 left-0 w-full h-[70%]">
                                            <img src="/photos/crest/crest-cover-2.png" alt="Crest background 2" className="w-full h-full object-cover" />
                                        </div>
                                        <div className="absolute" style={{ top: '70px', right: '24px', width: '335px' }}>
                                            <div className="text-black text-right" style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: '28px', lineHeight: '152%' }}>2 in 1 sunscreen</div>
                                        </div>
                                        <div className="absolute" style={{ top: '150px', right: '24px', width: '335px' }}>
                                            <div className="text-black text-right" style={{ fontFamily: 'Poppins', fontWeight: 500, fontSize: '18px', lineHeight: '152%' }}>It cleans out what doesn’t belong in your skin and restores what does.</div>
                                        </div>
                                        <div className="relative z-10 w-full h-full flex flex-col p-6 pointer-events-none">
                                            <div className="flex-1"></div>
                                            <div className="flex justify-between items-end mb-36">
                                                <div className="flex items-end justify-between w-full" style={{ marginBottom: '23px' }}>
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
                                                            onClick={() => {}}
                                                            aria-label="View crest details"
                                                        />
                                                        <button
                                                            className="pointer-events-auto w-12 h-12 rounded-full bg-brand-lime flex items-center justify-center shadow-lg shadow-black/30 active:scale-95 transition-transform"
                                                            onClick={() => { onAddToCart(); }}
                                                            aria-label="Add crest to cart"
                                                        >
                                                            <img src="/photos/util/cart.png" alt="cart" className="w-6 h-6 object-contain" />
                                                        </button>
                                                        <div className="text-white font-bold text-right" style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: '12px' }}>
                                                            {heroVolume} | {product.price}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    {/* CREST SLIDE 2 */}
                                    <div className="w-full h-full flex-shrink-0 snap-start snap-always relative overflow-hidden" style={{ backgroundColor: '#EAE6E3' }}>
                                        <div className="absolute bottom-0 left-0 w-full h-[70%]">
                                            <img src="/photos/crest/crest-cover-3.png" alt="Crest background 3" className="w-full h-full object-cover" />
                                        </div>
                                        <div className="absolute" style={{ top: '70px', right: '24px', width: '335px' }}>
                                            <div className="text-black text-right" style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: '28px', lineHeight: '152%' }}>2 in 1 sunscreen</div>
                                        </div>
                                        <div className="absolute" style={{ top: '170px', right: '24px', width: '335px' }}>
                                            <div className="text-black text-right" style={{ fontFamily: 'Poppins', fontWeight: 500, fontSize: '18px', lineHeight: '152%' }}>It cleans out what doesn’t belong in your skin and restores what does.</div>
                                        </div>
                                        <div className="relative z-10 w-full h-full flex flex-col p-6 pointer-events-none">
                                            <div className="flex-1"></div>
                                            <div className="flex justify-between items-end mb-36">
                                                <div className="flex items-end justify-between w-full" style={{ marginBottom: '23px' }}>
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
                                                            onClick={() => {}}
                                                            aria-label="View crest details"
                                                        />
                                                        <button
                                                            className="pointer-events-auto w-12 h-12 rounded-full bg-brand-lime flex items-center justify-center shadow-lg shadow-black/30 active:scale-95 transition-transform"
                                                            onClick={() => { onAddToCart(); }}
                                                            aria-label="Add crest to cart"
                                                        >
                                                            <img src="/photos/util/cart.png" alt="cart" className="w-6 h-6 object-contain" />
                                                        </button>
                                                        <div className="text-white font-bold text-right" style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: '12px' }}>
                                                            {heroVolume} | {product.price}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    {/* CREST SLIDE 3 */}
                                    <div className="w-full h-full flex-shrink-0 snap-start snap-always relative overflow-hidden">
                                        <div className="absolute inset-0 w-full h-full">
                                            <img src="/photos/crest/crest-cover-4.png" alt="Crest background 4" className="w-full h-full object-cover" />
                                        </div>
                                        <div className="absolute" style={{ top: '70px', right: '24px', width: '335px' }}>
                                            <div className="text-white text-right" style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: '28px', lineHeight: '152%' }}>2 in 1 sunscreen</div>
                                        </div>
                                        <div className="absolute" style={{ top: '170px', right: '24px', width: '335px' }}>
                                            <div className="text-white text-right" style={{ fontFamily: 'Poppins', fontWeight: 500, fontSize: '18px', lineHeight: '152%' }}>It cleans out what doesn’t belong in your skin and restores what does.</div>
                                        </div>
                                        <div className="relative z-10 w-full h-full flex flex-col p-6 pointer-events-none">
                                            <div className="flex-1"></div>
                                            <div className="flex justify-between items-end mb-36">
                                                <div className="flex items-end justify-between w-full" style={{ marginBottom: '23px' }}>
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
                                                            onClick={() => {}}
                                                            aria-label="View crest details"
                                                        />
                                                        <button
                                                            className="pointer-events-auto w-12 h-12 rounded-full bg-brand-lime flex items-center justify-center shadow-lg shadow-black/30 active:scale-95 transition-transform"
                                                            onClick={() => { onAddToCart(); }}
                                                            aria-label="Add crest to cart"
                                                        >
                                                            <img src="/photos/util/cart.png" alt="cart" className="w-6 h-6 object-contain" />
                                                        </button>
                                                        <div className="text-white font-bold text-right" style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: '12px' }}>
                                                            {heroVolume} | {product.price}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Pagination Dots */}
                        <div className="absolute w-full flex justify-center items-center gap-2 pointer-events-none z-20" style={{ bottom: '100px' }}>
                            {heroSlideImages.map((_, i) => (
                                <div
                                    key={i}
                                    className={`w-[6px] h-[6px] rounded-full transition-all duration-300 ${currentImageIndex === i ? 'bg-white opacity-100' : 'bg-white opacity-40'}`}
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* DETAILS CARD (Scrolls Over) */}

                {/* DETAILS CARD (Scrolls Over) */}
                <div
                    className={`relative z-20 -mt-[160px] w-full rounded-t-[10vw] pt-12 pb-32 shadow-[0_-20px_40px_rgba(0,0,0,0.1)] md:mt-0 md:flex md:flex-col md:rounded-t-none md:bg-transparent md:pt-0 md:pb-0 md:shadow-none ${detailsBg} isolate`}
                    style={{
                        WebkitTransform: 'translate3d(0,0,0)',
                        willChange: 'transform',
                        backgroundColor: !isNight ? '#ffffff' : '#020408'
                    }}
                >

                    {/* ROW: Left Collage + Main Content */}
                    <div className="w-full md:flex md:flex-row">

                        {/* DESKTOP LEFT COLLAGE */}
                        <div className="hidden md:block w-[38%] shrink-0 relative bg-white xl:w-[34%] 2xl:w-[32%]">
                            <div className="sticky top-0 h-[100vh] w-full p-4 flex flex-col gap-4">
                                <img src="/photos/mesa/meet%20mesa%201.png" className="w-full h-[60%] object-cover rounded-2xl" />
                                <div className="flex gap-4 h-[45%]">
                                    <img src="/photos/mesa/meet%20mesa%202.png" className="w-1/2 h-full object-cover rounded-2xl" />
                                    <div className="w-1/2 flex flex-col gap-4">
                                        <img src="/photos/mesa/meet%20mesa%203.png" className="w-full h-1/2 object-cover rounded-2xl" />
                                        <img src="/photos/mesa/meet%20mesa%204.png" className="w-full h-1/2 object-cover rounded-2xl" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* MAIN CONTENT COLUMN */}
                        <div className={`w-full max-w-4xl flex flex-col gap-24 md:mx-0 md:max-w-none md:flex-1 md:gap-0 ${detailsBg}`}>
                            {/* Drag Handle Visual */}
                            <div className="w-full flex items-center justify-center md:hidden px-6 mt-3 gap-3 relative">
                                <div className="w-12 h-1.5 bg-current opacity-10 rounded-full" />
                                <Link
                                    to={isMesa ? '/mesa' : '/crest'}
                                    className="absolute right-5 top-1/2 -translate-y-1/2 flex items-center justify-center w-9 h-9 rounded-xl border border-current opacity-20 hover:opacity-40 transition-opacity"
                                >
                                    <X size={32} strokeWidth={2} className={isNight ? 'text-white' : 'text-black'} />
                                </Link>
                            </div>

                            <div className="grid md:hidden gap-12 items-start px-6">
                                <div>
                                    <div
                                        className="text-2xl md:text-3xl font-bold leading-tight mb-6 [&>p]:mb-4 last:[&>p]:mb-0"
                                        dangerouslySetInnerHTML={{ __html: product.description }}
                                    />
                                    <p className="text-right text-2xl font-black leading-none" style={{ color }}>
                                        {isMesa ? "urban reset" : "urban siege"}
                                    </p>
                                    {!isMesa && (
                                        <div className="mx-auto mt-[25px] w-[349px] text-[17px] font-medium leading-[1.2]">
                                            <p className="font-black italic">Your skin's defence system is extraordinary.</p>
                                            <p className="mt-[7px] font-medium">It maintains barrier, regulates moisture, neutralizes threats, and repairs itself. and for most of human history, that was enough.</p>
                                            <p className="mt-[7px] font-black italic">Then cities happened.</p>
                                        </div>
                                    )}
                                </div>
                                <div className="min-w-0 pt-8 border-t border-current/10 md:border-t-0 md:pt-0">
                                    <p className="text-lg leading-relaxed opacity-80">{product.story}</p>
                                    <div className="mt-10 w-full max-w-full overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                                        <div className="flex w-max gap-7">
                                            {product.stressors.map((item, i) => (
                                                <div
                                                    key={i}
                                                    className="flex h-[132px] w-[283px] shrink-0 flex-col items-center justify-center rounded-2xl px-[18px] py-5 text-center text-white"
                                                    style={{ backgroundColor: color }}
                                                >
                                                    <div className="flex items-center justify-center gap-2">
                                                        {item.icon && <span className="text-2xl">{item.icon}</span>}
                                                        <h4 className="text-xl font-black leading-tight">{item.title}</h4>
                                                    </div>
                                                    <p className="mt-3 max-w-[248px] text-xs font-medium leading-[1.52] opacity-95">{item.desc}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <p className="mt-6 max-w-[343px] text-base font-semibold leading-[1.52]">{product.resetLine}</p>
                                </div>
                            </div>

                            {/* MEET MESA/CREST */}
                            <div
                                className="mt-10 flex min-h-[900px] flex-col px-[25px] pb-16 pt-[15px] text-white md:mt-0 md:min-h-screen md:justify-center md:px-10 md:py-10 lg:px-14 xl:px-16"
                                style={{ backgroundColor: color }}
                            >
                                <div className="md:flex md:flex-row md:justify-between md:items-start md:mb-8">
                                    <div className="mt-[38px] max-w-[342px] text-base leading-[1.52] md:mt-0 md:w-2/3 md:max-w-[520px] md:text-base lg:text-lg">
                                        <p className="font-black italic">{product.meetBlock.intro}</p>
                                        <p className="mt-[7px] font-medium">{product.meetBlock.body}</p>
                                        <p className="mt-[7px] font-black italic">{product.meetBlock.close}</p>
                                    </div>

                                    <div className="text-right md:w-1/3 md:flex md:flex-col md:items-end">
                                        <div className="flex items-center justify-end gap-2">
                                            <h3 className="text-2xl font-black leading-[1.52]">meet {product.name}</h3>
                                        </div>
                                        <p className="-mt-2 text-base font-semibold leading-[1.52] text-black">element of {elementName.toLowerCase()}</p>
                                        <div className="mt-[26px] flex justify-center md:justify-end">
                                            <img
                                                src={icon}
                                                alt=""
                                                className="max-h-[180px] w-auto md:hidden object-contain brightness-0 invert mx-auto"
                                                referrerPolicy="no-referrer"
                                            />
                                            <img
                                                src={icon}
                                                alt=""
                                                className="hidden md:block w-[170px] h-auto object-contain brightness-0 invert mt-6"
                                                referrerPolicy="no-referrer"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="-mx-[25px] mt-8 overflow-x-auto px-[34px] pb-4 [scrollbar-width:none] md:mx-0 md:mt-0 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden">
                                    <div className="flex w-max gap-6 md:grid md:w-full md:grid-cols-3 md:gap-5 xl:gap-6">
                                        {product.meetSlides.map((slide, i) => (
                                            <div
                                                key={i}
                                                className="h-[409px] w-[325px] shrink-0 overflow-hidden rounded-3xl bg-white text-center shadow-[0_4px_12px_rgba(0,0,0,0.08)] md:h-[300px] md:w-full md:min-w-0 xl:h-[320px]"
                                            >
                                                <div className="flex h-[208px] flex-col items-center px-7 pt-7 md:h-[165px] md:px-5 md:pt-5">
                                                    <h4 className="text-xl font-semibold leading-[1.52] text-black">{slide.title}</h4>
                                                    <p className="text-xs font-bold leading-[1.52] text-[#8b9917]">{slide.subtitle}</p>
                                                    <p className="mt-10 max-w-[269px] text-xs font-medium leading-[1.52] text-[#8b9917] md:mt-5">{slide.desc}</p>
                                                </div>
                                                <img src={slide.image} alt="" className="h-[201px] w-full object-cover md:h-[155px]" />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>{/* END ROW */}

                    {/* BLUEPRINT - FULL WIDTH */}
                    <div className="w-full h-[596px] md:h-[100vh] overflow-hidden bg-[#1C5EAC] text-white flex flex-col md:justify-center relative">
                        <div className="relative h-[470px] md:h-[80%] md:w-full md:flex md:items-center md:justify-center">
                            <img
                                src="/photos/mesa/mesa%20blueprint.png"
                                alt=""
                                className="absolute md:static left-[44%] top-[24px] z-0 h-[430px] w-[286px] md:h-[80%] md:w-auto -translate-x-1/2 md:translate-x-0 -rotate-[45deg] md:rotate-[15deg] object-contain" />
                            <h3 className="absolute left-[246px] md:left-auto md:right-16 top-[15px] md:top-16 z-20 w-[119px] md:w-auto text-right text-2xl md:text-5xl font-black leading-[1.52] md:border-2 md:border-white md:px-4 md:py-2">blueprint</h3>
                            <div className="absolute left-[23px] md:left-24 top-[59px] md:top-[30%] z-20 w-[109px] md:w-[200px] leading-[1.52]">
                                <p className="text-base md:text-2xl font-bold">{isMesa ? 'mud base' : 'water base'}</p>
                                <p className="text-base md:text-lg font-medium opacity-80">made of a<br />soothing base</p>
                            </div>
                            <div className="absolute left-[279px] md:left-auto md:right-24 top-[305px] md:top-[60%] z-20 w-[109px] md:w-[200px] leading-[1.52]">
                                <p className="text-base md:text-2xl font-bold">actives</p>
                                <p className="text-base md:text-lg font-medium opacity-80">made of a<br />soothing base</p>
                            </div>
                        </div>
                        <button className="relative md:absolute md:bottom-16 z-30 mx-auto md:left-1/2 md:-translate-x-1/2 flex h-14 w-[248px] items-center justify-center gap-4 rounded-full bg-[#F2F1FF] text-3xl font-black text-black">
                            <span>Blueprint</span>
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#8EA9FF]">
                                <Plus size={18} strokeWidth={3} />
                            </span>
                        </button>
                        <p className="ml-[23px] mt-[29px] w-[342px] text-base font-bold leading-[1.52] text-white/55 md:hidden">all ingredients</p>
                    </div>

                    {/* HOW TO - FULL WIDTH */}
                    <div className="w-full bg-white text-black md:flex md:flex-row">
                        {/* LEFT IMAGE - desktop only */}
                        <div
                            className="hidden md:block w-[40%] shrink-0"
                            style={{
                                backgroundImage: 'url("/photos/mesa/mesa%20mask.png")',
                                backgroundSize: 'cover',
                                backgroundPosition: 'top center',
                                minHeight: '800px',
                            }}
                        />
                        {/* RIGHT CONTENT */}
                        <div className="pb-10 pt-4 px-6 md:pt-[64px] md:px-[64px]">

                            <h3 className="mr-[29px] text-right text-2xl font-black leading-[1.52]">how to</h3>
                            {isMesa ? (
                                <>
                                    <div className="ml-[27px] mt-0 w-[324px]">
                                        <h4 className="text-lg font-bold leading-[1.52]">use as a cleanser</h4>
                                        <p className="text-xs font-medium leading-[1.52]">Apply a small amount to damp skin. Massage in circular motions the mud breaks down into milky foam as you work it in. Rinse thoroughly.</p>
                                    </div>
                                    <div className="ml-[27px] mt-[15px] w-[324px]">
                                        <h4 className="text-lg font-bold leading-[1.52]">use as a mask</h4>
                                        <p className="text-xs font-medium leading-[1.52]">Apply a thin layer to clean, dry skin. Leave for 10 minutes. Rinse with water, massaging gently. 2-3 times a week.</p>
                                    </div>
                                    <img src="/photos/mesa/mesa%20mask.png" alt="" className="mt-[27px] ml-[35px] h-[188px] w-[335px] max-w-none object-cover object-[50%_74%] opacity-100 md:hidden" />
                                    <h3 className="mr-[29px] mt-2 text-right text-2xl font-black leading-[1.52]">way to</h3>
                                    <div className="ml-[27px] mt-2 w-[324px]">
                                        <h4 className="text-lg font-bold leading-[1.52]">own.</h4>
                                        <p className="text-xs font-medium leading-[1.52]">We own this formula every ingredient, every claim. Nothing outsourced to trend. In the same spirit, Mesa asks you to own what you put on your skin. Read the label. Know what you're using. Make the choice consciously.</p>
                                    </div>
                                    <div className="ml-[27px] mt-5 w-[324px]">
                                        <h4 className="text-lg font-bold leading-[1.52]">evolve.</h4>
                                        <p className="text-xs font-medium leading-[1.52]">Mesa isn't Ayurveda. It isn't purely clinical either. It's both turmeric and chamomile alongside modern actives like Alpha-Glucan Oligosaccharide, because the best answer to a modern problem uses all available knowledge. When better ingredients emerge, Mesa evolves with them.</p>
                                    </div>
                                    <div className="ml-[27px] mt-5 w-[324px]">
                                        <h4 className="text-lg font-bold leading-[1.52]">undo.</h4>
                                        <p className="text-xs font-medium leading-[1.52]">A lot of cleansers strip the skin in the name of cleaning it. Mesa is designed to undo that cycle remove what doesn't belong without taking what does. If we find a better way, we'll undo our own formula without hesitation.</p>
                                        <p className="mt-3 text-xs font-medium leading-[1.52]">Most cleansers are just surfactants in a carrier. Mesa is built differently.</p>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="ml-[27px] mt-0 w-[324px]">
                                        <h4 className="text-lg font-bold leading-[1.52]">use in Morning</h4>
                                        <p className="text-xs font-medium leading-[1.52]">Apply to clean skin after Mesa or your cleanser. Massage until it disappears no residue, no finish. That's it. Reapply every 2-3 hours if you're in direct sun.</p>
                                    </div>
                                    <div className="ml-[27px] mt-[15px] w-[324px]">
                                        <h4 className="text-lg font-bold leading-[1.52]">use in Evening</h4>
                                        <p className="text-xs font-medium leading-[1.52]">Apply after your evening cleanse. The ceramides and liposomal actives work with your skin's overnight repair not against it.</p>
                                    </div>
                                    <img src="/photos/mesa/mesa%20mask.png" alt="" className="mt-[27px] ml-[35px] h-[182px] w-[325px] max-w-none object-cover object-[50%_74%] opacity-100 md:hidden" />
                                    <h3 className="mr-[29px] mt-2 text-right text-2xl font-black leading-[1.52]">way to</h3>
                                    <div className="ml-[27px] mt-2 w-[324px]">
                                        <h4 className="text-lg font-bold leading-[1.52]">own.</h4>
                                        <p className="text-xs font-medium leading-[1.52]">Every ingredient in Crest was chosen deliberately. We own that — which means we're accountable for it. Bring the same ownership to how you use it. Understand what your skin is up against. Use Crest because you understand why, not out of habit.</p>
                                    </div>
                                    <div className="ml-[27px] mt-5 w-[324px]">
                                        <h4 className="text-lg font-bold leading-[1.52]">evolve.</h4>
                                        <p className="text-xs font-medium leading-[1.52]">The UV filters in Crest are next-generation because older ones had limitations we weren't willing to accept. The liposomal system exists because surface application wasn't enough. Every decision reflects where the science is now. When it moves forward, so does Crest.</p>
                                    </div>
                                    <div className="ml-[27px] mt-5 w-[324px]">
                                        <h4 className="text-lg font-bold leading-[1.52]">undo.</h4>
                                        <p className="text-xs font-medium leading-[1.52]">Crest is not designed to create dependency. It doesn't suppress your skin's natural functions — it fills the gaps that urban life creates. If you stopped using it, your skin wouldn't be worse than before you started. That's intentional. We're not interested in creating a need. We're interested in closing a gap.</p>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                    {/* FAQ - FULL WIDTH (Fully Functional Component Integration) */}
                    <div className="w-full min-h-[384px] md:min-h-[100vh] bg-[#F3F3F3] pt-[32px] pb-24 md:pt-[64px] md:px-[64px] text-black flex flex-col md:justify-center">
                        <h3 className="w-[70%] mx-auto text-right text-2xl font-black leading-[1.52] mb-8">faq's</h3>
                        <div className="ml-[17px] md:ml-auto md:mr-auto mt-[17px] md:mt-0 flex w-[349px] md:w-[70%] flex-col gap-[14px]">
                            {product.faqs.map((item, i) => {
                                const isOpen = activeFaqIndex === i;
                                return (
                                    <div key={item.q} className="flex flex-col w-[349px] md:w-full overflow-hidden rounded-2xl bg-[#DDDDDD]">
                                        <button
                                            onClick={() => toggleFaq(i)}
                                            className="flex min-h-11 w-full items-center justify-between py-2 pl-[10px] md:px-6 pr-[10px] text-left text-sm md:text-base font-bold transition-colors duration-200 hover:bg-[#D4D4D4]"
                                        >
                                            <span className="pr-4">{item.q}</span>
                                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#BFBFBF] text-black">
                                                {isOpen ? <Minus size={14} strokeWidth={3} /> : <Plus size={14} strokeWidth={3} />}
                                            </span>
                                        </button>

                                        <AnimatePresence initial={false}>
                                            {isOpen && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: "auto", opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.3, ease: [0.25, 1, 0.5, 1] }}
                                                >
                                                    <div className="pl-[10px] pr-[24px] md:px-6 pb-4 pt-1 text-xs md:text-sm font-medium text-black/75 leading-relaxed bg-[#DDDDDD]">
                                                        {item.a}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                </div>{/* END DETAILS CARD */}
            </div>
            {/* FLOATING FOOTER */}
            <div data-debug-id="product-footer" className="absolute bottom-[env(safe-area-inset-bottom,20px)] left-0 right-0 mb-6 flex justify-center z-40 pointer-events-none md:hidden">
                <motion.div
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.5, duration: 0.5 }}
                    className={`pointer-events-auto max-w-md w-[90%] md:w-auto min-w-[320px] flex items-center justify-between gap-8 px-6 py-3 rounded-full border ${glassPanelClass}`}
                >
                    <div className="flex flex-col">
                        <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">{product.name}</span>
                        <span className="text-2xl font-bold">{product.price}</span>
                    </div>
                    <button
                        onClick={() => {
                            onAddToCart();
                            onClose();
                        }}
                        className="flex items-center gap-2 px-6 py-3 rounded-full text-white font-bold text-sm md:text-base transition-transform hover:scale-105 shadow-lg"
                        style={{ backgroundColor: color }}
                    >
                        <ShoppingBag size={18} />
                        <span>Add to Cart</span>
                    </button>
                </motion.div>
            </div>
        </motion.div >
    );
};
