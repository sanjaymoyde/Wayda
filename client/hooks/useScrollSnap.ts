import { useState, useEffect, useRef, useCallback } from 'react';
import { HomeElement } from '../constants';
import { getAppViewportHeight } from '../utils/viewport';

interface UseScrollSnapProps {
    isMenuOpen: boolean;
    isCartOpen: boolean;
    isArticleOpen: boolean;
}

export const useScrollSnap = ({ isMenuOpen, isCartOpen, isArticleOpen }: UseScrollSnapProps) => {
    const [activeElement, setActiveElement] = useState<HomeElement | null>('origin');
    const [snappedElement, setSnappedElement] = useState<HomeElement | null>('origin');
    const [originStep, setOriginStep] = useState<number>(0);

    const viewportHeightRef = useRef(1);
    const isAutoScrolling = useRef(false);

    const getVh = useCallback(() => {
        if (typeof window === 'undefined') return 1;
        return Math.max(viewportHeightRef.current, 1);
    }, []);

    const handleNavigate = useCallback((index: number) => {
        if (typeof window === 'undefined') return;
        if (isMenuOpen || isCartOpen || isArticleOpen) return;

        const target = index * getVh();
        isAutoScrolling.current = true;

        // ✅ Support both window and .app internal scroller
        const scroller = document.querySelector('.app') || window;
        scroller.scrollTo({ top: target, behavior: 'smooth' });

        // Reset auto-scrolling flag after animation
        setTimeout(() => {
            isAutoScrolling.current = false;
        }, 1000);
    }, [getVh, isArticleOpen, isCartOpen, isMenuOpen]);

    const getElementAtScroll = useCallback((screenIndex: number): HomeElement => {
        if (screenIndex >= 4.5) return 'bigpicture';
        if (screenIndex >= 3.5) return 'circle';
        if (screenIndex >= 2.5) return 'water';
        if (screenIndex >= 1.5) return 'earth';
        if (screenIndex >= 0.5) return 'elements';
        return 'origin';
    }, []);

    const updateViewportHeight = useCallback(() => {
        // First try the window innerHeight as the most reliable live value
        let currentHeight = window.innerHeight;

        // Check if we have a locked pixel value from our utility
        const lockedStr = getComputedStyle(document.documentElement).getPropertyValue('--app-vh').trim();
        if (lockedStr && lockedStr.endsWith('px')) {
            const val = parseFloat(lockedStr);
            if (Number.isFinite(val) && val > 100) {
                currentHeight = val;
            }
        }

        viewportHeightRef.current = currentHeight;
    }, []);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        const onResize = () => updateViewportHeight();
        updateViewportHeight();

        window.addEventListener('resize', onResize);
        window.addEventListener('orientationchange', onResize);

        return () => {
            window.removeEventListener('resize', onResize);
            window.removeEventListener('orientationchange', onResize);
        };
    }, [updateViewportHeight]);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        // ✅ Find the actual scroller (.app div or window)
        const scroller = document.querySelector('.app') || window;
        let snapTimer: ReturnType<typeof setTimeout>;

        const handleScroll = () => {
            const scrollY = scroller instanceof Window ? scroller.scrollY : scroller.scrollTop;

            if (isMenuOpen || isCartOpen || isArticleOpen) return;

            const vh = getVh();
            const screenIndex = scrollY / vh;

            setActiveElement(getElementAtScroll(screenIndex));
            setSnappedElement(getElementAtScroll(screenIndex + 0.1));

            if (isAutoScrolling.current) return;

            clearTimeout(snapTimer);
            snapTimer = setTimeout(() => {
                const currentScrollY = scroller instanceof Window ? scroller.scrollY : scroller.scrollTop;
                const nearest = Math.round(currentScrollY / vh);
                const target = nearest * vh;

                // JS Snap acts only as a safety net for when native snap fails or stutters.
                // We use a larger threshold and a longer delay to ensure we don't fight native physics.
                if (Math.abs(currentScrollY - target) > 10) {
                    isAutoScrolling.current = true;
                    scroller.scrollTo({ top: target, behavior: 'smooth' });
                    setTimeout(() => { isAutoScrolling.current = false; }, 1000);
                }
            }, 600);
        };

        scroller.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();

        return () => {
            scroller.removeEventListener('scroll', handleScroll);
            clearTimeout(snapTimer);
        };
    }, [getElementAtScroll, getVh, isMenuOpen, isCartOpen, isArticleOpen]);

    return {
        activeElement,
        snappedElement,
        originStep,
        handleNavigate,
        viewportHeightRef,
        isAutoScrolling,
        getVh
    };
};
