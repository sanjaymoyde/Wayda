import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { BLOG_POSTS } from '../constants';
import { fetchDynamicBlogPosts, getCachedDynamicBlogPosts } from '../services/blogs';
import { BlogPost } from '../types';

interface BigPictureCarouselProps {
  isNight: boolean;
  onArticleOpenChange?: (open: boolean) => void;
}

const formatArticleDate = (value?: string): string | null => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const ArticleModal: React.FC<{
  article: BlogPost | null;
  onClose: () => void;
}> = ({ article, onClose }) => (
  <AnimatePresence>
    {article && (
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        className="fixed inset-0 z-[140] bg-white text-black overflow-y-auto"
      >
        <div className="relative min-h-screen">
          <button
            type="button"
            aria-label="Close article"
            onClick={onClose}
            className="fixed top-6 right-6 z-50 p-3 bg-white/10 backdrop-blur-md border border-white/10 text-white mix-blend-difference rounded-full transition-colors hover:bg-white/30"
          >
            <X size={32} />
          </button>

          <div className="h-[40vh] md:h-[50vh] w-full relative">
            <img
              src={article.image}
              alt={article.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-0 left-0 p-8 md:px-16 md:py-5 text-white max-w-4xl">
              <span className="text-xs font-bold uppercase tracking-widest bg-white/20 backdrop-blur-md px-3 py-1 rounded-full mb-4 inline-block">
                {article.template_suffix ? article.template_suffix : (article.category || 'Article')}
              </span>
              <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-2">
                {article.title}
              </h1>
              <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 text-sm md:text-base opacity-90 font-medium">
                {article.author && <p>By {article.author}</p>}
                {formatArticleDate(article.published_at) && (
                  <>
                    <span className="hidden md:inline">{'\u2022'}</span>
                    <p>{formatArticleDate(article.published_at)}</p>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="max-w-3xl mx-auto px-6 py-12 md:py-20">
            <div
              className="max-w-none"
              dangerouslySetInnerHTML={{ __html: article.body_html || '' }}
            />
          </div>
        </div>
      </motion.div>
    )}
  </AnimatePresence>
);

// Skeleton card shown while dynamic posts are fetching
const SkeletonCard: React.FC<{ cardHeight: string; isNight: boolean }> = ({ cardHeight, isNight }) => (
  <div className="w-[85vw] md:w-[38vw] flex-shrink-0 flex items-center justify-center p-2 snap-start snap-always">
    <div
      className={`w-full rounded-[2rem] overflow-hidden ${isNight ? 'bg-white/10' : 'bg-black/10'} animate-pulse`}
      style={{ height: cardHeight }}
    />
  </div>
);

export const BigPictureCarousel: React.FC<BigPictureCarouselProps> = ({ isNight, onArticleOpenChange }) => {
  const cached = getCachedDynamicBlogPosts();
  // Start with cached data if available; otherwise show static fallback immediately
  const [posts, setPosts] = useState<BlogPost[]>(cached ?? BLOG_POSTS);
  // Only show skeletons when there is truly no data at all (no cache, no static fallback)
  const [isLoading, setIsLoading] = useState(false);
  const [index, setIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<BlogPost | null>(null);
  const totalSlides = Math.max(posts.length, 1);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const loadPosts = async () => {
      // Only show skeleton state when we have no data at all to display
      if (!cached && posts.length === 0) {
        setIsLoading(true);
      }
      try {
        const livePosts = await fetchDynamicBlogPosts();
        if (!cancelled && livePosts.length > 0) {
          setPosts(livePosts);
          // ✅ Do NOT reset index here — avoids jarring re-render mid-browse
        }
      } catch (error) {
        console.error('Failed to load dynamic blog posts:', error);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    loadPosts();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Clamp index if posts shrink
  useEffect(() => {
    if (index > totalSlides - 1) {
      setIndex(Math.max(0, totalSlides - 1));
    }
  }, [index, totalSlides]);

  useEffect(() => {
    onArticleOpenChange?.(Boolean(selectedArticle));
  }, [onArticleOpenChange, selectedArticle]);

  useEffect(() => () => {
    onArticleOpenChange?.(false);
  }, [onArticleOpenChange]);

  useEffect(() => {
    if (!selectedArticle) return undefined;
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedArticle(null);
    };
    window.addEventListener('keydown', onEscape);
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      window.removeEventListener('keydown', onEscape);
    };
  }, [selectedArticle]);

  // ✅ useCallback prevents recreation on every render; avoids needless scroll listener churn
  const handleScroll = useCallback(() => {
    if (!scrollRef.current) return;
    const scrollLeft = scrollRef.current.scrollLeft;
    const width = window.innerWidth;
    const cardWidth = isMobile ? width * 0.85 : width * 0.38;
    const newIndex = Math.round(scrollLeft / cardWidth);
    if (newIndex !== index && newIndex >= 0 && newIndex < totalSlides) {
      setIndex(newIndex);
    }
  }, [index, isMobile, totalSlides]);

  const scrollToIndex = (targetIndex: number) => {
    if (!scrollRef.current) return;
    const width = window.innerWidth;
    const cardWidth = isMobile ? width * 0.85 : width * 0.38;
    scrollRef.current.scrollTo({
      left: targetIndex * cardWidth,
      behavior: 'smooth',
    });
  };

  const bgColor = isNight ? 'bg-black' : 'bg-[#dcdcdc]';
  const textColor = isNight ? 'text-white' : 'text-black';
  const cardBg = isNight ? 'bg-white/10 border-white/10' : 'bg-black border-none';
  const mobileBottomStackBottom = 'calc(var(--floating-bar-h, 64px) + env(safe-area-inset-bottom) + 0.75rem)';
  const mobileCarouselHeight = 'calc(var(--app-vh) * 0.65)';
  const mobileCardHeight = 'calc(var(--app-vh) * 0.44)';
  const mobileTextHeight = 'calc(var(--app-vh) * 0.35)';
  // Resolved card height string for skeleton (needs a concrete value)
  const skeletonCardHeight = isMobile ? mobileCardHeight : '38vh';

  return (
    <>
      <section
        id="element-bigpicture"
        className={`relative w-full z-[50] ${bgColor} overflow-hidden shadow-[0_-50px_50px_rgba(0,0,0,0.3)] transition-colors duration-700`}
        style={{ height: 'var(--app-vh)' }}
      >
        <div className="absolute top-0 left-0 w-full h-full flex flex-col-reverse md:flex-col supports-[height:100svh]:!h-[100svh]">
          {/* top mask */}
          <div className="absolute top-0 left-0 w-full h-12 pointer-events-none" style={{ background: bgColor }} />

          {/* CAROUSEL */}
          <div
            className="w-full md:max-w-[calc(100%-6rem)] h-[75vh] relative flex flex-col justify-start md:mt-0 md:pt-14 pl-4"
            style={{
              height: isMobile ? mobileCarouselHeight : undefined,
              paddingBottom: isMobile
                ? 'calc(var(--floating-bar-h, 64px) + env(safe-area-inset-bottom) + 4rem)'
                : undefined,
            }}
          >
            <div
              ref={scrollRef}
              onScroll={handleScroll}
              className="w-full h-full overflow-x-auto flex items-center justify-start snap-x snap-mandatory scrollbar-hide"
              style={{
                touchAction: 'auto',
                WebkitOverflowScrolling: 'touch',
                scrollPaddingLeft: '0px',
              }}
            >
              {isLoading
                ? Array.from({ length: 3 }).map((_, i) => (
                  // eslint-disable-next-line react/no-array-index-key
                  <SkeletonCard key={i} cardHeight={skeletonCardHeight} isNight={isNight} />
                ))
                : posts.map((post, i) => (
                  <div
                    key={post.id}
                    className="w-[85vw] md:w-[38vw] flex-shrink-0 flex items-center justify-center p-2 snap-start snap-always"
                  >
                    <div
                      className={`relative w-full h-[48vh] md:h-[38vh] rounded-[2rem] overflow-hidden border flex flex-col group ${cardBg}`}
                      style={{ height: isMobile ? mobileCardHeight : undefined }}
                    >
                      <div className="w-full h-full relative overflow-hidden shrink-0">
                        <img
                          src={post.image}
                          alt={post.title}
                          loading={i === 0 ? 'eager' : 'lazy'}
                          fetchPriority={i === 0 ? 'high' : 'auto'}
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-500" />
                        <div className="absolute top-6 left-6">
                          {post.template_suffix && (
                            <span className="bg-white/90 text-black px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm">
                              {post.template_suffix}
                            </span>
                          )}
                        </div>
                        <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-black/95 via-black/40 to-transparent text-white">
                          <h3 className="text-xl md:text-2xl font-bold leading-tight mb-1 drop-shadow-md">
                            {post.title}
                          </h3>
                          <button
                            type="button"
                            onClick={() => setSelectedArticle(post)}
                            className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest mt-2 border-b border-white/30 hover:border-white pb-0.5 w-max"
                          >
                            Read Article <ArrowRight size={12} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex w-full justify-center items-center gap-4 z-30">
              <button
                onClick={() => index > 0 && scrollToIndex(index - 1)}
                disabled={index === 0}
                className={`transition-opacity p-2 ${index === 0 ? 'opacity-0 pointer-events-none' : 'opacity-100'} ${textColor}`}
              >
                <ChevronLeft size={24} />
              </button>
              <div className="flex gap-2">
                {Array.from({ length: totalSlides }).map((_, i) => (
                  // eslint-disable-next-line react/no-array-index-key
                  <div
                    key={i}
                    className={`rounded-full transition-all duration-300 ${index === i
                      ? `w-2 h-2 ${isNight ? 'bg-white' : 'bg-black'}`
                      : `w-2 h-2 ${isNight ? 'bg-white/30' : 'bg-black/20'}`
                      }`}
                  />
                ))}
              </div>
              <button
                onClick={() => index < totalSlides - 1 && scrollToIndex(index + 1)}
                disabled={index === totalSlides - 1}
                className={`transition-opacity p-2 ${index === totalSlides - 1 ? 'opacity-0 pointer-events-none' : 'opacity-100'
                  } ${textColor}`}
              >
                <ChevronRight size={24} />
              </button>
            </div>

            {/* Right shadow overlay */}
            <div
              className="hidden md:block absolute right-0 top-14 h-[38vh] w-[2px] bg-black/30 z-40"
              style={{ boxShadow: '-15px 0 30px rgba(0,0,0,0.3)' }}
            />
          </div>

          {/* Mobile Bottom Controls */}
          <div
            className="md:hidden absolute left-0 right-0 z-50 flex flex-col items-center gap-3 px-4"
            style={{ bottom: mobileBottomStackBottom }}
          >
            <div className="pointer-events-auto flex items-center justify-center gap-5">
              <button
                onClick={() => index > 0 && scrollToIndex(index - 1)}
                disabled={index === 0}
                className={`transition-opacity p-2 ${index === 0 ? 'opacity-0 pointer-events-none' : 'opacity-100'} ${textColor}`}
              >
                <ChevronLeft size={22} />
              </button>
              <div className="flex gap-2">
                {Array.from({ length: totalSlides }).map((_, i) => (
                  // eslint-disable-next-line react/no-array-index-key
                  <div
                    key={i}
                    className={`rounded-full transition-all duration-300 ${index === i
                      ? `w-2 h-2 ${isNight ? 'bg-white' : 'bg-black'}`
                      : `w-2 h-2 ${isNight ? 'bg-white/30' : 'bg-black/20'}`
                      }`}
                  />
                ))}
              </div>
              <button
                onClick={() => index < totalSlides - 1 && scrollToIndex(index + 1)}
                disabled={index === totalSlides - 1}
                className={`transition-opacity p-2 ${index === totalSlides - 1 ? 'opacity-0 pointer-events-none' : 'opacity-100'
                  } ${textColor}`}
              >
                <ChevronRight size={22} />
              </button>
            </div>
          </div>

          {/* Text block */}
          <div
            className="shrink-0 w-full h-[41vh] text-left pl-4 pr-16 md:px-16 z-10 flex flex-col items-start justify-start pt-24 md:pt-4 relative"
            style={{
              height: isMobile ? mobileTextHeight : undefined,
              paddingTop: isMobile ? 'calc(var(--app-vh) * 0.14)' : undefined,
              paddingBottom: isMobile
                ? 'calc(var(--floating-bar-h, 64px) + env(safe-area-inset-bottom) + 3.5rem)'
                : undefined,
            }}
          >
            <p className={`text-sm md:text-xl leading-relaxed ${textColor} max-w-2xl mb-2`}>
              Urban wellness is bigger than a product and a brand. So join us, as we take a step back to look at the...
            </p>
            <h2 className={`text-4xl md:text-7xl font-black tracking-tight ${textColor} leading-none`}>
              big picture.
            </h2>
          </div>
        </div>
      </section>

      <ArticleModal article={selectedArticle} onClose={() => setSelectedArticle(null)} />
    </>
  );
};