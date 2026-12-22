import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play, Plus } from 'lucide-react';
import { EditorialNavbar } from './EditorialNavbar';
import { DAILY_HERO_MENUS } from '../../data/editorialLandingData';
import {
  formatRupiah,
  getInitialDayIndex,
  isReanimateMode,
  shouldAutoCycle,
  wrapDayIndex,
} from '../../utils/editorialLogic';
import type { MenuItem, User } from '../../types';

interface EditorialHeroProps {
  user: User | null;
  cartCount: number;
  onOpenAuth: (tab?: 'login' | 'register') => void;
  onOpenCart: () => void;
  onLogout: () => void;
  onAddToCart: (dish: MenuItem) => void;
}

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const EditorialHero: React.FC<EditorialHeroProps> = ({
  user,
  cartCount,
  onOpenAuth,
  onOpenCart,
  onLogout,
  onAddToCart,
}) => {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const reanimateActive = isReanimateMode(location.search);

  const [activeIndex, setActiveIndex] = useState<number>(() =>
    getInitialDayIndex(new Date(), location.search)
  );
  const [direction, setDirection] = useState<number>(1);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isHovering, setIsHovering] = useState<boolean>(false);

  // Sync if query string switches into ?reanimate=1
  useEffect(() => {
    if (reanimateActive) {
      setActiveIndex(0);
      setDirection(1);
      setIsPaused(false);
    }
  }, [reanimateActive]);

  // Auto-cycle: deterministic in ?reanimate=1, gentle 4200ms otherwise, pauses on user click/pause toggle or reduced motion
  useEffect(() => {
    if (
      !shouldAutoCycle({
        reduced: Boolean(prefersReducedMotion),
        reanimateActive,
        isPaused,
        isHovering,
      })
    ) {
      return;
    }

    const total = DAILY_HERO_MENUS.length;

    if (reanimateActive) {
      let cancelled = false;
      let startTimeout: number | undefined;
      let intervalId: number | undefined;

      const clearTimers = () => {
        if (startTimeout !== undefined) window.clearTimeout(startTimeout);
        if (intervalId !== undefined) window.clearInterval(intervalId);
      };

      const startSequence = () => {
        if (cancelled) return;
        clearTimers();
        setActiveIndex(0);
        setDirection(1);
        startTimeout = window.setTimeout(() => {
          if (cancelled) return;
          setDirection(1);
          setActiveIndex((prev) => wrapDayIndex(prev + 1, total));
          intervalId = window.setInterval(() => {
            setDirection(1);
            setActiveIndex((prev) => wrapDayIndex(prev + 1, total));
          }, 1420);
        }, 400);
      };

      const onExternalStart = () => startSequence();
      window.addEventListener('saji:reanimate-start', onExternalStart);

      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(startSequence);
      } else {
        startSequence();
      }

      return () => {
        cancelled = true;
        clearTimers();
        window.removeEventListener('saji:reanimate-start', onExternalStart);
      };
    }

    const id = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => wrapDayIndex(prev + 1, total));
    }, 4200);

    return () => window.clearInterval(id);
  }, [reanimateActive, isPaused, isHovering, prefersReducedMotion]);

  const total = DAILY_HERO_MENUS.length;
  const activeMenu = DAILY_HERO_MENUS[activeIndex];
  const prevMenu = DAILY_HERO_MENUS[wrapDayIndex(activeIndex - 1, total)];
  const nextMenu = DAILY_HERO_MENUS[wrapDayIndex(activeIndex + 1, total)];

  const goPrev = () => {
    setIsPaused(true);
    setDirection(-1);
    setActiveIndex((prev) => wrapDayIndex(prev - 1, total));
  };

  const goNext = () => {
    setIsPaused(true);
    setDirection(1);
    setActiveIndex((prev) => wrapDayIndex(prev + 1, total));
  };

  const selectDay = (targetIndex: number) => {
    setIsPaused(true);
    setDirection(targetIndex >= activeIndex ? 1 : -1);
    setActiveIndex(wrapDayIndex(targetIndex, total));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  const isLightText = activeMenu.textHex.toUpperCase() === '#FAF6EC';
  const motionDuration = prefersReducedMotion ? 0 : 0.4;

  return (
    <section
      data-reanimate="hero"
      aria-label="Menu utama harian Saji.AI Senin sampai Minggu"
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      className="relative w-full min-h-[600px] lg:h-[min(calc(100svh-28px),820px)] rounded-[32px] overflow-hidden flex flex-col justify-between select-none"
      style={{
        backgroundColor: activeMenu.bgHex,
        transition: prefersReducedMotion
          ? 'none'
          : 'background-color 400ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {/* Subtle Organic Botanical Leaf Shapes behind headline */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1412 768"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.11]"
        fill="none"
      >
        <path
          d="M250 780C170 670 190 540 280 510C370 480 410 610 350 780H250Z"
          fill={isLightText ? '#FAF6EC' : '#152D18'}
        />
        <path
          d="M970 590C910 510 940 390 1030 370C1110 352 1150 470 1090 590H970Z"
          fill={isLightText ? '#FAF6EC' : '#152D18'}
        />
        <ellipse
          cx="1210"
          cy="190"
          rx="110"
          ry="165"
          transform="rotate(-24 1210 190)"
          fill={isLightText ? '#FAF6EC' : '#152D18'}
        />
      </svg>

      {/* Integrated Top Bar */}
      <EditorialNavbar
        user={user}
        cartCount={cartCount}
        textColor={activeMenu.textHex}
        onOpenAuth={onOpenAuth}
        onOpenCart={onOpenCart}
        onLogout={onLogout}
      />

      {/* Giant Dynamic Day Headline (Senin. - Minggu.) + Orbital 3-Plate Stage */}
      <div
        data-reanimate="hero-stage"
        className="relative flex-1 min-h-0 w-full flex flex-col items-center justify-center px-4"
      >
        {/* Dynamic Giant Day Name above/behind center plate */}
        <div
          className="relative z-10 w-full flex items-center justify-center h-[clamp(4.4rem,13.5vw,12rem)] pointer-events-none"
          aria-live="polite"
        >
          <AnimatePresence mode="popLayout" initial={false} custom={direction}>
            <motion.h1
              key={`day-title-${activeMenu.id}`}
              data-reanimate="hero-wordmark"
              custom={direction}
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, y: direction > 0 ? 22 : -22, scale: 0.96 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? undefined
                  : { opacity: 0, y: direction > 0 ? -22 : 22, scale: 0.96 }
              }
              transition={{ duration: motionDuration, ease: EDITORIAL_EASE }}
              className="ed-font-display text-center font-black leading-[0.88] tracking-[-0.04em]"
              style={{
                fontSize: 'clamp(4.2rem, 14.2vw, 12.6rem)',
                color: activeMenu.textHex,
              }}
            >
              {activeMenu.dayLabel}.
            </motion.h1>
          </AnimatePresence>
        </div>

        {/* 3-Plate Orbital Carousel — viewport-aware height so bottom bar never clips on laptops */}
        <div className="relative z-20 w-full flex items-center justify-center -mt-6 sm:-mt-10 lg:-mt-14 h-[230px] sm:h-[310px] lg:h-[min(45vh,410px)]">
          {/* Left Peeking Plate */}
          <button
            type="button"
            onClick={goPrev}
            aria-label={`Lihat menu ${prevMenu.dayLabel}: ${prevMenu.name}`}
            className="hidden sm:block absolute -left-[15%] md:-left-[11%] lg:-left-[7.5%] top-1/2 -translate-y-1/2 w-[230px] md:w-[290px] lg:w-[min(36vh,350px)] aspect-square group"
          >
            <AnimatePresence mode="popLayout" initial={false} custom={direction}>
              <motion.img
                key={`left-${prevMenu.id}`}
                data-reanimate="hero-plate-left"
                src={prevMenu.plateImage}
                alt={`Menu ${prevMenu.dayLabel}: ${prevMenu.name}`}
                width={800}
                height={800}
                custom={direction}
                initial={{ opacity: 0.3, x: direction > 0 ? 110 : -110, scale: 0.85, rotate: direction > 0 ? 12 : -12 }}
                animate={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, x: direction > 0 ? -120 : 120, scale: 0.78 }}
                transition={{ duration: motionDuration, ease: EDITORIAL_EASE }}
                className="w-full h-full object-contain ed-plate-shadow transition-transform duration-200 group-hover:scale-[1.03]"
              />
            </AnimatePresence>
          </button>

          {/* Previous Arrow Button (44px tap target, R-03) */}
          <button
            type="button"
            onClick={goPrev}
            aria-label="Menu hari sebelumnya"
            className="absolute left-3 sm:left-[18%] lg:left-[25%] top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full flex items-center justify-center transition-transform duration-200 hover:scale-110"
            style={{
              backgroundColor: isLightText ? '#152D18' : 'rgba(21, 45, 24, 0.14)',
              color: isLightText ? '#FAF6EC' : '#152D18',
            }}
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>

          {/* Center Hero Plate (LCP hero image with fetchPriority="high", R-40) */}
          <div className="relative z-20 w-[230px] sm:w-[310px] lg:w-[min(44vh,420px)] aspect-square flex items-center justify-center">
            <AnimatePresence mode="popLayout" initial={false} custom={direction}>
              <motion.img
                key={`center-${activeMenu.id}`}
                data-reanimate="hero-plate-center"
                src={activeMenu.plateImage}
                alt={`Menu ${activeMenu.dayLabel}: ${activeMenu.name}`}
                width={800}
                height={800}
                fetchPriority="high"
                custom={direction}
                initial={{
                  opacity: 0.35,
                  x: direction > 0 ? 220 : -220,
                  scale: 0.79,
                  rotate: direction > 0 ? 14 : -14,
                }}
                animate={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
                exit={{
                  opacity: 0.25,
                  x: direction > 0 ? -220 : 220,
                  scale: 0.79,
                  rotate: direction > 0 ? -14 : 14,
                }}
                transition={{ duration: motionDuration, ease: EDITORIAL_EASE }}
                className="w-full h-full object-contain ed-plate-shadow"
              />
            </AnimatePresence>
          </div>

          {/* Next Arrow Button (44px tap target, R-03) */}
          <button
            type="button"
            onClick={goNext}
            aria-label="Menu hari berikutnya"
            className="absolute right-3 sm:right-[18%] lg:right-[25%] top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full flex items-center justify-center transition-transform duration-200 hover:scale-110"
            style={{
              backgroundColor: isLightText ? '#152D18' : 'rgba(21, 45, 24, 0.14)',
              color: isLightText ? '#FAF6EC' : '#152D18',
            }}
          >
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>

          {/* Right Peeking Plate */}
          <button
            type="button"
            onClick={goNext}
            aria-label={`Lihat menu ${nextMenu.dayLabel}: ${nextMenu.name}`}
            className="hidden sm:block absolute -right-[15%] md:-right-[11%] lg:-right-[7.5%] top-1/2 -translate-y-1/2 w-[230px] md:w-[290px] lg:w-[min(36vh,350px)] aspect-square group"
          >
            <AnimatePresence mode="popLayout" initial={false} custom={direction}>
              <motion.img
                key={`right-${nextMenu.id}`}
                data-reanimate="hero-plate-right"
                src={nextMenu.plateImage}
                alt={`Menu ${nextMenu.dayLabel}: ${nextMenu.name}`}
                width={800}
                height={800}
                custom={direction}
                initial={{ opacity: 0.3, x: direction > 0 ? 110 : -110, scale: 0.85, rotate: direction > 0 ? 12 : -12 }}
                animate={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, x: direction > 0 ? -120 : 120, scale: 0.78 }}
                transition={{ duration: motionDuration, ease: EDITORIAL_EASE }}
                className="w-full h-full object-contain ed-plate-shadow transition-transform duration-200 group-hover:scale-[1.03]"
              />
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* Option B Ultra-Clean Editorial Bottom Dock: 7 minimal dots + Pause toggle + Solid Dish Card */}
      <div className="relative z-30 w-full px-4 sm:px-8 lg:px-10 pb-4 pt-1 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
        {/* Left: 7 Interactive Day Dots + Explicit Pause Control (R-39) */}
        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Indikator 7 hari Senin sampai Minggu"
            className={`inline-flex items-center px-2 py-1 rounded-full ${
              isLightText ? 'bg-[#152D18]' : 'bg-[#FBF8F1]'
            }`}
          >
            {DAILY_HERO_MENUS.map((day) => {
              const isActive = day.dayIndex === activeIndex;
              return (
                <button
                  key={day.id}
                  type="button"
                  aria-label={`Pilih menu ${day.dayLabel}: ${day.name}`}
                  aria-pressed={isActive}
                  title={day.dayLabel}
                  onClick={() => selectDay(day.dayIndex)}
                  className="h-9 px-1.5 flex items-center justify-center"
                >
                  <span
                    className={`block h-2.5 rounded-full transition-all duration-300 ${
                      isActive ? 'w-6' : 'w-2.5 opacity-40 hover:opacity-75'
                    }`}
                    style={{
                      backgroundColor: isLightText ? '#FAF6EC' : '#152D18',
                    }}
                  />
                </button>
              );
            })}
          </div>

          {!prefersReducedMotion && (
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-pressed={isPaused}
              aria-label={isPaused ? 'Lanjutkan rotasi otomatis menu' : 'Jeda rotasi otomatis menu'}
              title={isPaused ? 'Lanjutkan rotasi' : 'Jeda rotasi'}
              className="w-11 h-11 rounded-full bg-[#FBF8F1] text-[#152D18] flex items-center justify-center transition-transform duration-200 hover:scale-105"
            >
              {isPaused ? (
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              ) : (
                <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        {/* Right: Solid Warm Paper Dish Info + Quick Order CTA (13.94:1 AAA contrast, no blur R-10) */}
        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-3.5 gap-y-2 px-4 py-2 rounded-full bg-[#FBF8F1] text-[#152D18] ed-ticket-shadow">
          <span className="font-bold text-[13px] sm:text-[14px] text-[#152D18]">
            {activeMenu.name}
          </span>
          <span className="ed-tabular text-[13px] font-semibold text-[#526050]">
            {formatRupiah(activeMenu.price)}
          </span>
          <button
            type="button"
            onClick={() => onAddToCart(activeMenu.cartItem)}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-full bg-[#152D18] text-[#FAF6EC] text-[12px] font-bold transition-colors duration-200 hover:bg-[#E64A21]"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Pesan Menu Ini
          </button>
        </div>
      </div>
    </section>
  );
};
