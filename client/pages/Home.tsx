import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Manifesto } from '../components/Manifesto';
import { Toast } from '../components/Toast';
import { FloatingBar } from '../components/FloatingBar';
import { FiveElementsIntro } from '../components/FiveElementsIntro';
import { EarthCarousel } from '../components/EarthCarousel';
import { WaterCarousel } from '../components/WaterCarousel';
import { CircleIntro } from '../components/CircleIntro';
import { BigPictureCarousel } from '../components/BigPictureCarousel';
import { ElementIndicator } from '../components/ElementIndicator';
import { CartItem, Product } from '../types';
import { HomeElement, SECTION_CONFIG, SNAP_ELEMENT_MAP } from '../constants';
import { useScrollSnap } from '../hooks/useScrollSnap';

interface HomeProps {
    isNight: boolean;
    toggleTheme: () => void;
    cartItems: CartItem[];
    addToCart: (product: any) => void;
    removeFromCart: (id: string) => void;
    updateCartQuantity: (id: string, quantity: number) => void;
    isCartOpen: boolean;
    setIsCartOpen: (open: boolean) => void;
    isMenuOpen: boolean;
    setIsMenuOpen: (open: boolean) => void;
    earthProduct: Product | null;
    waterProduct: Product | null;
    allProducts: Product[];
    showToast: boolean;
    setShowToast: (show: boolean) => void;
    initialSection?: HomeElement;
    initialMenuOpen?: boolean;
    initialCartOpen?: boolean;
}

const MANIFESTO_RETURN_INDEX = 0;
const LAST_PATH_STORAGE_KEY = 'wayda:last-path';
const LAST_PATH_MAX_AGE_MS = 15000;

export const Home: React.FC<HomeProps> = ({
    isNight,
    toggleTheme,
    cartItems,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    isCartOpen,
    setIsCartOpen,
    isMenuOpen,
    setIsMenuOpen,
    earthProduct,
    waterProduct,
    allProducts,
    showToast,
    setShowToast,
    initialSection,
    initialMenuOpen,
    initialCartOpen
}) => {
    const navigate = useNavigate();
    const location = useLocation();

    const [isArticleOpen, setIsArticleOpen] = useState(false);
    const [hideLogo, setHideLogo] = useState(false);

    const {
        activeElement,
        snappedElement,
        originStep,
        handleNavigate,
        getVh
    } = useScrollSnap({ isMenuOpen, isCartOpen, isArticleOpen });


    const [previousPath, setPreviousPath] = useState<string | null>(null);

    // Initial Path Tracking (SSR Safe)
    useEffect(() => {
        if (typeof window === 'undefined') return;
        try {
            const raw = window.sessionStorage.getItem(LAST_PATH_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw) as { path?: unknown; updatedAt?: unknown };
                if (typeof parsed.path === 'string' && typeof parsed.updatedAt === 'number') {
                    if ((Date.now() - parsed.updatedAt) <= LAST_PATH_MAX_AGE_MS) {
                        setPreviousPath(parsed.path);
                    }
                }
            }
        } catch { /* ignore */ }
    }, []);

    // Handle path-based initial deep links
    useEffect(() => {
        if (!initialSection || typeof window === 'undefined') return;

        const cameFromElementsIntro = location.pathname === '/' && previousPath === '/element-intro';

        const timeoutId = window.setTimeout(() => {
            let targetIndex = 0;
            if (cameFromElementsIntro) {
                targetIndex = MANIFESTO_RETURN_INDEX;
            } else {
                const step = (Object.entries(SNAP_ELEMENT_MAP) as any).find(
                    ([_, element]: [any, HomeElement]) => element === initialSection
                );
                targetIndex = step ? parseInt(step[0]) : 0;
            }

            const scroller = document.querySelector('.app');
            if (scroller) {
                scroller.scrollTo({ top: targetIndex * getVh(), behavior: 'auto' });
            } else {
                window.scrollTo({ top: targetIndex * getVh(), behavior: 'auto' });
            }
        }, 300);
        return () => window.clearTimeout(timeoutId);
    }, [getVh, initialSection, location.pathname, previousPath]);

    // Update URL and Theme on Scroll or State Change
    useEffect(() => {
        if (typeof window === 'undefined') return;

        const frameId = requestAnimationFrame(() => {
            const activeColor = isNight
                ? '#020408'
                : (activeElement ? SECTION_CONFIG[activeElement].color : '#c4cd50');

            // 1. Update Styles (using requestAnimationFrame prevents jitter)
            document.documentElement.style.backgroundColor = activeColor;
            document.body.style.backgroundColor = activeColor;

            const metaThemeColor = document.querySelector('meta[name="theme-color"]');
            if (metaThemeColor) metaThemeColor.setAttribute('content', activeColor);

            // 2. Debounce URL Syncing
            // Changing history.replaceState during a scroll is expensive.
            const timeoutId = setTimeout(() => {
                let currentPath = isCartOpen ? '/cart' : isMenuOpen ? '/menu' : SECTION_CONFIG[activeElement]?.path || '/';
                if (window.location.pathname !== currentPath) {
                    window.history.replaceState(null, '', currentPath);
                }
            }, 150); // Small delay so it doesn't fire 100 times during a fast scroll

            return () => clearTimeout(timeoutId);
        });

        return () => cancelAnimationFrame(frameId);
    }, [activeElement, isMenuOpen, isCartOpen, isNight]);

    // Track Navigation Context
    useEffect(() => {
        if (typeof window === 'undefined') return;
        try {
            window.sessionStorage.setItem(
                LAST_PATH_STORAGE_KEY,
                JSON.stringify({ path: location.pathname, updatedAt: Date.now() })
            );
        } catch { /* ignore */ }
    }, [location.pathname]);

    // Handle Initial Menu/Cart
    useEffect(() => {
        if (initialMenuOpen) setIsMenuOpen(true);
        if (initialCartOpen) setIsCartOpen(true);
    }, [initialMenuOpen, initialCartOpen, setIsMenuOpen, setIsCartOpen]);

    const handleViewProduct = (type: 'mesa' | 'crest') => {
        navigate(`/product/${type}`);
    };

    const bgClass = isNight ? 'bg-brand-night' : 'bg-[var(--current-theme)]';

    return (
        <div
            className={`app relative w-full ${bgClass} font-sans font-medium overscroll-y-none transition-colors duration-700 h-[var(--app-vh,100vh)] overflow-y-auto snap-y snap-mandatory`}
            style={{
                scrollBehavior: 'smooth',
                WebkitOverflowScrolling: 'touch',
                height: 'var(--app-vh, 100vh)',
                minHeight: '-webkit-fill-available',
                backgroundColor: isNight ? '#020408' : (activeElement ? SECTION_CONFIG[activeElement].color : '#c4cd50'),
                transition: 'background-color 0.6s cubic-bezier(0.4, 0, 0.2, 1)'
            }}
        >
            <Navbar isNight={isNight} hideLogo={hideLogo} onLogoClick={() => handleNavigate(0)} />
            <ElementIndicator
                isNight={isNight}
                active={activeElement}
                snapped={snappedElement}
                originStep={originStep}
                onNavigate={handleNavigate}
                onViewProduct={handleViewProduct}
            />
            <Toast show={showToast} message="Blue light reduced." onClose={() => setShowToast(false)} />

            <main
                className="w-full relative"
                data-snapped={snappedElement || 'none'}
            >
                {/* Dummy snap point to fix sticky snap bugs on mobile */}
                <div className="snap-start snap-always w-full h-0 pointer-events-none"></div>

                {/* Sticky background layer for Manifesto without snap properties */}
                <div className="sticky top-0 z-0" style={{ height: 'var(--app-vh, 100vh)' }}>
                    <Manifesto isNight={isNight} />
                </div>

                <div className="snap-start snap-always relative z-10 bg-[var(--current-theme)]">
                    <FiveElementsIntro 
                        isNight={isNight} 
                        onAddToCart={(id: string) => {
                            if (id === 'earth' && earthProduct) {
                                addToCart({
                                    id: 'mesa',
                                    variantId: earthProduct.variants?.[0]?.id || 0,
                                    name: earthProduct.title || 'mesa',
                                    price: earthProduct.variants[0]?.price ? Number(earthProduct.variants[0].price) : 800,
                                    color: '#E89C6C'
                                });
                            } else if (id === 'water' && waterProduct) {
                                addToCart({
                                    id: 'crest',
                                    variantId: waterProduct.variants?.[0]?.id || 0,
                                    name: waterProduct.title || 'crest',
                                    price: waterProduct.variants[0]?.price ? Number(waterProduct.variants[0].price) : 1200,
                                    color: '#5D9BCE'
                                });
                            }
                        }}
                    />
                </div>
                <div className="snap-start snap-always relative z-20">
                    <EarthCarousel
                        isNight={isNight}
                        isActive={activeElement === 'earth'}
                        addToCart={() => addToCart({
                            id: 'mesa',
                            variantId: earthProduct?.variants?.[0]?.id || 0,
                            name: earthProduct?.title || 'mesa',
                            price: earthProduct?.variants[0]?.price ? Number(earthProduct.variants[0].price) : 799,
                            color: '#E89C6C'
                        })}
                        onView={() => handleViewProduct('mesa')}
                        product={earthProduct}
                    />
                </div>
                <div className="snap-start snap-always relative z-30">
                    <WaterCarousel
                        isNight={isNight}
                        isActive={activeElement === 'water'}
                        addToCart={() => addToCart({
                            id: 'crest',
                            variantId: waterProduct?.variants?.[0]?.id || 0,
                            name: waterProduct?.title || 'crest',
                            price: waterProduct?.variants[0]?.price ? Number(waterProduct.variants[0].price) : 1299,
                            color: '#5D9BCE'
                        })}
                        onView={() => handleViewProduct('crest')}
                        product={waterProduct}
                    />
                </div>

                <div className="snap-start snap-always relative z-40">
                    <CircleIntro setLogoHidden={setHideLogo} />
                </div>
                <div className="snap-start snap-always relative z-50">
                    <BigPictureCarousel isNight={isNight} onArticleOpenChange={setIsArticleOpen} />
                </div>
            </main>

            <FloatingBar
                isNight={isNight}
                toggleTheme={toggleTheme}
                cartCount={cartItems.reduce((acc, item) => acc + item.quantity, 0)}
                cartItems={cartItems}
                isCartOpen={isCartOpen}
                setIsCartOpen={setIsCartOpen}
                isMenuOpen={isMenuOpen}
                setIsMenuOpen={setIsMenuOpen}
                onRemoveItem={removeFromCart}
                addToCart={addToCart}
                onViewProduct={handleViewProduct}
                earthProduct={earthProduct}
                waterProduct={waterProduct}
                updateCartQuantity={updateCartQuantity}
                isVisible={!isArticleOpen}
            />

        </div>
    );
};
