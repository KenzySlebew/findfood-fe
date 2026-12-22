import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ConciergeBell, ShoppingBasket, UtensilsCrossed } from 'lucide-react';
import { HOW_IT_WORKS_STEPS, type HowItWorksStep } from '../../data/editorialLandingData';
import { computeScrollStep } from '../../utils/editorialLogic';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const STEP_ANCHOR_PROGRESS = [0.08, 0.5, 0.92] as const;

const StepIcon: React.FC<{ name: HowItWorksStep['iconName'] }> = ({ name }) => {
  if (name === 'basket') return <ShoppingBasket className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />;
  if (name === 'utensils') return <UtensilsCrossed className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />;
  return <ConciergeBell className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />;
};

export const HowItWorksStepper: React.FC = () => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion() ?? false;

  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [activeStep, setActiveStep] = useState<number>(reduced ? 2 : 0);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reduced) {
      setActiveStep(2);
    }
  }, [reduced]);

  // Continuous scroll-scrubbed progress across the sticky 250vh track (desktop md+)
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    mass: 0.35,
  });

  // Continuous horizontal plate glide (16.67% -> 50% -> 83.33%) + subtle tactile roll + synced rail scaleX
  const plateLeft = useTransform(smoothProgress, [0.05, 0.5, 0.92], ['16.67%', '50%', '83.33%']);
  const plateRotate = useTransform(smoothProgress, [0.05, 0.92], [0, 28]);
  const railScaleX = useTransform(smoothProgress, [0.05, 0.92], [0.167, 1]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (!isDesktop || reduced) return;
    const nextStep = computeScrollStep(latest);
    setActiveStep((prev) => (prev === nextStep ? prev : nextStep));
  });

  // Clicking a step smoothly scrolls the sticky track to that step on desktop, or swaps directly on mobile/reduced
  const handleSelectStep = (idx: number) => {
    setActiveStep(idx);
    if (!isDesktop || reduced || !trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const trackTop = window.scrollY + rect.top;
    const scrollableDistance = Math.max(0, trackRef.current.offsetHeight - window.innerHeight);
    const targetY = trackTop + scrollableDistance * STEP_ANCHOR_PROGRESS[idx];
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const current = HOW_IT_WORKS_STEPS[activeStep];
  const useScrollScrub = isDesktop && !reduced;

  return (
    <div
      ref={trackRef}
      id="cara-kerja"
      data-reanimate="moves"
      className={useScrollScrub ? 'relative w-full h-[250vh]' : 'relative w-full'}
    >
      <section
        aria-label="Cara kerja Saji.AI dalam tiga langkah"
        className={`w-full bg-[#C9B48B] text-[#152D18] rounded-[32px] overflow-hidden px-6 sm:px-10 lg:px-14 py-12 lg:py-14 flex flex-col justify-between ${
          useScrollScrub
            ? 'sticky top-[14px] h-[min(calc(100svh-28px),820px)] min-h-[600px]'
            : 'min-h-[600px]'
        }`}
      >
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-3 text-[12px] tracking-[0.04em] uppercase mb-3">
            <span className="ed-font-mono font-bold text-[#152D18]">02</span>
            <span className="w-px h-3 bg-[#152D18]/25" />
            <span className="text-[#152D18]/75 font-medium">Cara Kerja</span>
          </div>

          <h2 className="ed-font-display font-bold text-[34px] sm:text-[46px] lg:text-[52px] leading-[1.08] tracking-[-0.03em] text-[#152D18]">
            Tiga langkah. <span className="italic font-semibold">Tanpa ribet.</span>
          </h2>
        </div>

        {/* Horizontal Scroll-Scrubbed Plate Glide Stage */}
        <div
          data-reanimate="moves-stage"
          className="relative w-full max-w-[1360px] mx-auto my-4 lg:my-6 h-[220px] sm:h-[260px] lg:h-[min(36vh,300px)] flex items-center"
        >
          <motion.div
            data-reanimate="moves-plate"
            style={
              useScrollScrub
                ? { left: plateLeft, rotate: plateRotate }
                : { left: '50%' }
            }
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-[196px] sm:w-[235px] lg:w-[min(34vh,280px)] aspect-square flex items-center justify-center will-change-transform"
          >
            <AnimatePresence initial={false}>
              <motion.img
                key={current.stepNumber}
                src={current.plateImage}
                alt={current.title}
                width={800}
                height={800}
                loading="lazy"
                initial={reduced ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduced ? undefined : { opacity: 0, scale: 0.96 }}
                transition={{ duration: reduced ? 0 : 0.28, ease: EASE }}
                className="absolute inset-0 w-full h-full object-contain ed-plate-shadow"
              />
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Scroll-Synced Progress Rail + 3 Interactive Step Columns */}
        <div className="w-full max-w-[1360px] mx-auto">
          <div className="relative w-full h-[2px] bg-[#152D18]/20 rounded-full overflow-hidden mb-6 lg:mb-7">
            <motion.div
              data-reanimate="moves-rail"
              className="h-full w-full bg-[#152D18] origin-left"
              style={useScrollScrub ? { scaleX: railScaleX } : undefined}
              animate={
                useScrollScrub
                  ? undefined
                  : { scaleX: activeStep === 0 ? 0.33 : activeStep === 1 ? 0.67 : 1 }
              }
              transition={{ duration: reduced ? 0 : 0.4, ease: EASE }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
            {HOW_IT_WORKS_STEPS.map((step, idx) => {
              const isActive = idx === activeStep;
              return (
                <button
                  key={step.stepNumber}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleSelectStep(idx)}
                  className="text-center flex flex-col items-center gap-1.5 px-4 py-2.5 rounded-[20px] transition-opacity duration-300"
                  style={{ opacity: isActive ? 1 : 0.52 }}
                >
                  <div className="mb-0.5 text-[#152D18]">
                    <StepIcon name={step.iconName} />
                  </div>
                  <span className="ed-font-mono text-[11px] font-bold tracking-widest">
                    {step.stepNumber}
                  </span>
                  <h3 className="ed-font-display font-bold text-[20px] lg:text-[22px] leading-[1.2] tracking-[-0.02em]">
                    {step.title}
                  </h3>
                  <p className="text-[13px] lg:text-[13.5px] leading-[1.5] text-[#152D18]/90 max-w-[290px]">
                    {step.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
