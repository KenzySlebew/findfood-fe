import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { DAILY_HERO_MENUS } from '../../data/editorialLandingData';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const FinalCtaBanner: React.FC = () => {
  const reduced = useReducedMotion() ?? false;

  return (
    <section
      data-reanimate="cta"
      className="relative w-full min-h-[440px] lg:min-h-[544px] bg-[#E64A21] text-[#FAF6EC] rounded-[32px] overflow-hidden px-6 sm:px-10 py-16 flex items-center justify-center text-center"
    >
      {/* Botanical Leaf Silhouettes */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1412 544"
        className="pointer-events-none absolute inset-0 w-full h-full text-[#152D18]"
        fill="currentColor"
      >
        <path d="M580 544C595 450 660 390 735 375C725 460 665 520 580 544Z" opacity="0.92" />
        <path d="M1260 544C1275 420 1335 350 1412 340V544H1260Z" opacity="0.92" />
      </svg>

      {/* 4 Corner Floating Plates (242x242 desktop) */}
      <motion.img
        src={DAILY_HERO_MENUS[0].plateImage}
        alt=""
        width={800}
        height={800}
        loading="lazy"
        aria-hidden="true"
        initial={reduced ? false : { opacity: 0, x: -30, y: -30 }}
        whileInView={{ opacity: 1, x: 0, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.55, ease: EASE }}
        className="hidden md:block pointer-events-none absolute -top-12 -left-10 w-[180px] lg:w-[242px] aspect-square object-contain ed-plate-shadow"
      />
      <motion.img
        src={DAILY_HERO_MENUS[4].plateImage}
        alt=""
        width={800}
        height={800}
        loading="lazy"
        aria-hidden="true"
        initial={reduced ? false : { opacity: 0, x: 30, y: -30 }}
        whileInView={{ opacity: 1, x: 0, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.55, delay: 0.06, ease: EASE }}
        className="hidden md:block pointer-events-none absolute -top-14 -right-8 w-[180px] lg:w-[242px] aspect-square object-contain ed-plate-shadow"
      />
      <motion.img
        src={DAILY_HERO_MENUS[3].plateImage}
        alt=""
        width={800}
        height={800}
        loading="lazy"
        aria-hidden="true"
        initial={reduced ? false : { opacity: 0, x: -30, y: 30 }}
        whileInView={{ opacity: 1, x: 0, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.55, delay: 0.1, ease: EASE }}
        className="hidden md:block pointer-events-none absolute -bottom-16 -left-8 w-[180px] lg:w-[242px] aspect-square object-contain ed-plate-shadow"
      />
      <motion.img
        src={DAILY_HERO_MENUS[6].plateImage}
        alt=""
        width={800}
        height={800}
        loading="lazy"
        aria-hidden="true"
        initial={reduced ? false : { opacity: 0, x: 30, y: 30 }}
        whileInView={{ opacity: 1, x: 0, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.55, delay: 0.14, ease: EASE }}
        className="hidden md:block pointer-events-none absolute -bottom-14 -right-10 w-[180px] lg:w-[242px] aspect-square object-contain ed-plate-shadow"
      />

      {/* Centered Editorial Copy & CTA */}
      <div className="relative z-10 max-w-[780px] flex flex-col items-center">
        <p className="ed-font-display italic text-[17px] sm:text-[19px] text-[#152D18] font-semibold mb-2">
          Gratis susun draf menu &amp; RFQ lewat AI
        </p>

        <h2 className="ed-font-display font-black text-[48px] sm:text-[68px] lg:text-[84px] leading-[0.98] tracking-[-0.035em] text-[#FAF6EC]">
          Siap <span className="italic text-[#152D18]">sajikan</span> acara?
        </h2>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/ai-planner"
            className="min-h-[44px] inline-flex items-center px-7 py-3 rounded-full bg-[#152D18] text-[#FAF6EC] text-[14px] font-bold transition-transform duration-200 hover:scale-[1.03] ed-floating-shadow"
          >
            Mulai Rancang via AI
          </Link>
          <Link
            to="/katalog"
            className="min-h-[44px] inline-flex items-center px-6 py-3 rounded-full bg-[#FBF8F1] text-[#152D18] text-[14px] font-bold transition-transform duration-200 hover:scale-[1.03]"
          >
            Jelajahi Katalog
          </Link>
        </div>

        <p className="mt-4 px-4 py-1.5 rounded-full bg-[#152D18] text-[12px] text-[#FAF6EC] font-semibold">
          Tanpa biaya pendaftaran · Vendor katering terverifikasi
        </p>
      </div>
    </section>
  );
};
