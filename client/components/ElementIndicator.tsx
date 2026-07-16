
import React, { memo, useMemo } from 'react';
import { Mountain, Waves, Fingerprint, Sparkles, Hourglass, Globe, GalleryHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ELEMENT_ICONS } from '../constants';

interface ElementIndicatorProps {
    active: 'origin' | 'elements' | 'earth' | 'water' | 'air' | 'fire' | 'ether' | 'future' | 'circle' | 'bigpicture' | null;
    snapped: 'origin' | 'elements' | 'earth' | 'water' | 'air' | 'fire' | 'ether' | 'future' | 'circle' | 'bigpicture' | null;
    isNight: boolean;
    expanded?: boolean;
    originStep?: number;
    onNavigate: (index: number) => void;
    onViewProduct?: (type: 'mesa' | 'crest') => void;
}

interface ElementItem {
    id: string;
    iconSrc: string | null;
    fallback: React.ElementType;
    label: string;
    clickable: boolean;
    isChild: boolean;
    title?: string;
    description?: string;
    color?: string;
}

interface IndicatorItemProps {
    el: ElementItem;
    active: string | null;
    snapped: string | null;
    expanded: boolean;
    isNight: boolean;
    originStep: number;
    TOTAL_ORIGIN_STEPS: number;
    onNavigate: (index: number) => void;
    onViewProduct?: (type: 'mesa' | 'crest') => void;
}

const IndicatorItem = memo(({
    el,
    active,
    snapped,
    expanded,
    isNight,
    originStep,
    TOTAL_ORIGIN_STEPS,
    onNavigate,
    onViewProduct
}: IndicatorItemProps) => {
    const isActive = active === el.id;
    const isSnapped = snapped === el.id;

    const showFullOpacity = expanded || isActive;

    const opacityClass = !el.clickable && !expanded && !isActive
        ? 'opacity-20'
        : showFullOpacity
            ? 'opacity-100'
            : 'opacity-40 group-hover:opacity-80';

    const baseSize = expanded ? 32 : 20;
    const size = el.isChild ? baseSize * 0.7 : baseSize;


    const handleScrollTo = () => {
        if (!el.clickable) return;

        let screenIndex = 0;
        if (el.id === 'origin') screenIndex = 0;
        else if (el.id === 'elements') screenIndex = 1;
        else if (el.id === 'earth') screenIndex = 2;
        else if (el.id === 'water') screenIndex = 3;
        else if (el.id === 'circle') screenIndex = 4;
        else if (el.id === 'bigpicture') screenIndex = 5;

        onNavigate(screenIndex);
    };

    return (
        <div className="flex flex-col items-end justify-center relative group">
            <div
                className={`flex flex-col items-end transition-all duration-300 ${opacityClass} ${showFullOpacity && expanded ? 'scale-110' : 'scale-100'
                    }`}
            >
                <motion.button
                    onClick={(e) => {
                        e.preventDefault();
                        handleScrollTo();
                    }}
                    disabled={!el.clickable}
                    animate={isSnapped ? {
                        scale: 1,
                        filter: isNight ? 'drop-shadow(0 0 8px rgba(196, 205, 80, 0.6))' : 'drop-shadow(0 0 8px rgba(255, 255, 255, 0.4))'
                    } : { scale: 1, filter: 'none' }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className={`relative flex items-center justify-center transition-all duration-500 outline-none will-change-transform ${el.clickable ? 'cursor-pointer' : 'cursor-default'}`}
                    style={{ width: size, height: size }}
                    aria-label={el.clickable ? `Scroll to ${el.label}` : `${el.label} (Coming Soon)`}
                >
                    {el.iconSrc ? (
                        <>
                            <img
                                src={el.iconSrc}
                                alt={el.label}
                                referrerPolicy="no-referrer"
                                className={`w-full h-full object-contain select-none ${isNight ? 'filter-brand-lime' : ''}`}
                                onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                    e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                }}
                            />
                            <div className="hidden absolute inset-0 flex items-center justify-center">
                                <el.fallback
                                    size={size}
                                    strokeWidth={isActive || expanded ? 2 : 1.5}
                                    className="transition-all duration-500"
                                />
                            </div>
                        </>
                    ) : (
                        <el.fallback
                            size={size}
                            strokeWidth={isActive || expanded ? 2 : 1.5}
                        />
                    )}
                </motion.button>

                <span
                    style={{ top: size / 2 }}
                    className={`absolute right-full mr-4 -translate-y-1/2 text-[10px] font-bold tracking-wider whitespace-nowrap text-right transition-all duration-500 leading-none
                        ${(active === 'origin' && originStep === 0) ? 'opacity-100' : 'opacity-0'}
                        ${(expanded || active === 'origin') ? 'md:opacity-100 md:group-hover:opacity-0' : 'md:opacity-0'}
                    `}
                >
                    {el.label}
                </span>
            </div>
        </div >
    );
});

export const ElementIndicator: React.FC<ElementIndicatorProps> = ({ active, snapped, isNight, expanded = false, originStep = 0, onNavigate, onViewProduct }) => {
    const elements: ElementItem[] = useMemo(() => [
        { id: 'origin', iconSrc: ELEMENT_ICONS.ORIGIN, fallback: Fingerprint, clickable: true, isChild: false, title: 'THE WAY', description: 'Origin Story', color: 'text-brand-lime' },
        { id: 'elements', iconSrc: null, fallback: Sparkles, clickable: true, isChild: false, title: 'THE ELEMENTS', description: 'Nature\'s Code', color: 'text-purple-500' },
        { id: 'earth', iconSrc: ELEMENT_ICONS.EARTH, fallback: Mountain, clickable: true, isChild: true, title: 'MESA', description: 'Cleansing Mud', color: 'text-brand-mesa' },
        { id: 'water', iconSrc: ELEMENT_ICONS.WATER, fallback: Waves, clickable: true, isChild: true, title: 'CREST', description: 'Skin Sorbet', color: 'text-brand-crest' },
        { id: 'circle', iconSrc: ELEMENT_ICONS.CIRCLE, fallback: Globe, clickable: true, isChild: false, title: 'CIRCLE', description: 'Community', color: 'text-[#9FC1C0]' },
        { id: 'bigpicture', iconSrc: null, fallback: GalleryHorizontal, clickable: true, isChild: false, title: 'BIG PICTURE', description: 'The Vision', color: isNight ? 'text-white' : 'text-black' },
    ], [isNight]);

    const TOTAL_ORIGIN_STEPS = 1;
    const showChildren = snapped === 'elements' || snapped === 'earth' || snapped === 'water' || snapped === 'air' || snapped === 'fire' || snapped === 'ether';

    return (
        <div data-debug-id="element-indicator" className={`fixed right-[30px] md:right-8 top-0 h-[var(--app-vh)] z-[140] flex flex-col items-end justify-start pt-[154px] gap-6 pointer-events-none ${isNight ? 'text-brand-lime' : 'text-white'}`}>
            <div className={`flex flex-col items-end pointer-events-auto transition-all duration-500 ${expanded ? 'bg-black/20 backdrop-blur-xl p-4 rounded-2xl' : ''}`}>
                {elements.map((el, index) => {
                    const isChildVisible = !el.isChild || showChildren;
                    const isLast = index === elements.length - 1;

                    return (
                        <motion.div
                            key={el.id}
                            initial={false}
                            animate={{
                                height: isChildVisible ? 'auto' : 0,
                                opacity: isChildVisible ? 1 : 0,
                                marginBottom: isChildVisible && !isLast ? 15 : 0,
                                scale: isChildVisible ? 1 : 0.8
                            }}
                            transition={{
                                type: "spring",
                                stiffness: 400,
                                damping: 30,
                                mass: 0.8,
                                opacity: { duration: 0.2 }
                            }}
                            className="flex flex-col items-end origin-right will-change-[height,opacity,transform]"
                        >
                            <IndicatorItem
                                el={el}
                                active={active}
                                snapped={snapped}
                                expanded={expanded}
                                isNight={isNight}
                                originStep={originStep}
                                TOTAL_ORIGIN_STEPS={TOTAL_ORIGIN_STEPS}
                                onNavigate={onNavigate}
                                onViewProduct={onViewProduct}
                            />
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
};
