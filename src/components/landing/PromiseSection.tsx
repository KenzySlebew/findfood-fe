import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { DAILY_HERO_MENUS, PROMISE_KPIS, type PromiseKpi } from '../../data/editorialLandingData';

const AnimatedKpiNumber: React.FC<{ kpi: PromiseKpi; start: boolean; reduced: boolean }> = ({
  kpi,
  start,
  reduced,
}) => {
  const [value, setValue] = useState<number>(reduced ? kpi.target : 0);

  useEffect(() => {
    if (reduced) {
      setValue(kpi.target);
      return;
    }
    if (!start) return;

    const duration = 1100;
    const delay = 150;
    let rafId = 0;
    let startTime = 0;

    const timerId = window.setTimeout(() => {
      const tick = (now: number) => {
        if (!startTime) startTime = now;
        const t = Math.min(1, (now - startTime) / duration);
        // easeOutCubic
        const eased = 1 - Math.pow(1 - t, 3);
        setValue(kpi.target * eased);
        if (t < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          setValue(kpi.target);
        }
      };
      rafId = window.requestAnimationFrame(tick);
    }, delay);

    return () => {
      window.clearTimeout(timerId);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [kpi.target, start, reduced]);

  const formatted =
    kpi.decimals > 0 ? value.toFixed(kpi.decimals) : Math.round(value).toString();

  return (
    <div className="ed-font-display ed-tabular font-bold text-[44px] sm:text-[54px] leading-none tracking-[-0.03em] text-[#F2992E]">
      {formatted}
      {kpi.suffix}
    </div>
  );
};

export const PromiseSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.28 });
  const prefersReducedMotion = useReducedMotion() ?? false;

  return (
    <section
      ref={sectionRef}
      data-reanimate="promise"
      className="relative w-full min-h-[460px] lg:min-h-[531px] bg-[#152D18] rounded-[32px] overflow-hidden px-6 sm:px-12 lg:px-16 py-14 lg:py-20 flex flex-col justify-between"
    >
      {/* Peeking Top-Right Plate (248x248) */}
      <motion.img
        data-reanimate="promise-plate"
        src={DAILY_HERO_MENUS[2].plateImage}
        alt="Sajian katering sehat Saji.AI"
        width={800}
        height={800}
        loading="lazy"
        initial={prefersReducedMotion ? false : { opacity: 0.4, x: 40, rotate: -10 }}
        whileInView={{ opacity: 1, x: 0, rotate: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="hidden md:block pointer-events-none absolute -top-12 -right-8 w-[210px] lg:w-[248px] aspect-square object-contain ed-plate-shadow"
      />

      {/* Eyebrow & Editorial Copy */}
      <div className="relative z-10 max-w-3xl">
        <div className="flex items-center gap-3 text-[12px] tracking-[0.04em] uppercase mb-5">
          <span className="ed-font-mono font-bold text-[#F2992E]">01</span>
          <span className="w-px h-3 bg-[#F5F0E3]/25" />
          <span className="text-[#B4C2AF] font-medium">Janji Kami</span>
        </div>

        <h2 className="ed-font-display font-bold text-[32px] sm:text-[44px] lg:text-[54px] leading-[1.09] tracking-[-0.03em] text-[#F5F0E3]">
          Acara besar? Biar kami urus konsumsinya. Kami susun menu, kumpulkan penawaran, hingga antar,{' '}
          <span className="italic font-semibold text-[#F2992E]">Anda tinggal nikmati.</span>
        </h2>
      </div>

      {/* 3 Animated KPI Columns */}
      <div className="relative z-10 mt-12 lg:mt-16 pt-8 border-t border-[#F5F0E3]/14 grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-[1080px]">
        {PROMISE_KPIS.map((kpi) => (
          <div key={kpi.id} className="flex flex-col gap-2">
            <AnimatedKpiNumber kpi={kpi} start={inView} reduced={prefersReducedMotion} />
            <p className="text-[13px] text-[#B4C2AF] leading-[1.45]">{kpi.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
};
