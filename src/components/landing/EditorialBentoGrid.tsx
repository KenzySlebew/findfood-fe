import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  UtensilsCrossed,
  Sprout,
  Citrus,
  ConciergeBell,
  ShoppingBasket,
  ChefHat,
} from 'lucide-react';
import { DAILY_HERO_MENUS } from '../../data/editorialLandingData';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const EditorialBentoGrid: React.FC = () => {
  const reduced = useReducedMotion() ?? false;

  const tileMotion = (index: number) => ({
    initial: reduced ? false : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.05 },
    transition: {
      duration: reduced ? 0 : 0.48,
      delay: reduced ? 0 : index * 0.05,
      ease: EASE,
    },
  });

  return (
    <section
      data-reanimate="bento"
      aria-label="Eksplorasi rasa Saji.AI"
      className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 auto-rows-[minmax(220px,auto)] lg:auto-rows-[264px] gap-4"
    >
      {/* Tile 1: col-span-2 Vermilion "sajikan." */}
      <motion.div
        {...tileMotion(0)}
        className="sm:col-span-2 rounded-[24px] bg-[#E64A21] p-7 sm:p-9 relative overflow-hidden flex items-end justify-between"
      >
        <span className="ed-font-display italic font-bold text-[52px] sm:text-[68px] leading-[0.95] tracking-[-0.03em] text-[#FAF6EC]">
          sajikan.
        </span>
        {/* Minimalist Fork-Herb Icon top-right */}
        <svg
          aria-hidden="true"
          viewBox="0 0 84 84"
          className="w-14 h-14 sm:w-20 sm:h-20 text-[#152D18] self-start"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M42 70V26" />
          <path d="M42 36C31 35 26 24 29 14C37 16 42 24 42 36Z" fill="currentColor" />
          <path d="M42 46C53 45 58 34 55 24C47 26 42 34 42 46Z" fill="currentColor" />
        </svg>
      </motion.div>

      {/* Tile 2: Amber plate photo */}
      <motion.div
        {...tileMotion(1)}
        className="rounded-[24px] bg-[#F2992E] p-4 flex items-center justify-center overflow-hidden"
      >
        <img
          src={DAILY_HERO_MENUS[3].plateImage}
          alt="Sate Ayam Madura & Lontong"
          width={800}
          height={800}
          loading="lazy"
          className="w-[210px] lg:w-[238px] aspect-square object-contain ed-plate-shadow transition-transform duration-300 hover:scale-105"
        />
      </motion.div>

      {/* Tile 3: row-span-2 Vermilion stacked kinetic typography + botanical leaves */}
      <motion.div
        {...tileMotion(2)}
        className="lg:row-span-2 rounded-[24px] bg-[#E64A21] p-7 relative overflow-hidden flex flex-col justify-between"
      >
        <div className="relative z-10 ed-font-sans font-extrabold uppercase text-[24px] sm:text-[26px] lg:text-[34px] leading-[1.02] tracking-[-0.03em] text-[#FAF6EC]">
          <div>SUAPAN</div>
          <div>PERTAMA,</div>
          <div className="text-[#152D18]">LALU TAMBAH</div>
          <div className="text-[#FAF6EC]">TAMBAH</div>
          <div className="text-[#FAF6EC]">TAMBAH.</div>
        </div>

        {/* Dark Botanical Leaf Silhouettes */}
        <svg
          aria-hidden="true"
          viewBox="0 0 280 220"
          className="pointer-events-none absolute -bottom-4 -right-4 w-56 h-44 text-[#152D18]"
          fill="currentColor"
        >
          <path d="M120 220C125 140 175 80 265 65C255 150 205 205 120 220Z" />
          <path d="M10 220C40 165 95 145 140 165C110 200 65 215 10 220Z" opacity="0.85" />
        </svg>
      </motion.div>

      {/* Tile 4: Warm Sand rotating stamp */}
      <motion.div
        {...tileMotion(3)}
        className="rounded-[24px] bg-[#C9B48B] p-6 flex items-center justify-center relative overflow-hidden"
      >
        <div className="relative w-36 h-36 flex items-center justify-center">
          <svg
            viewBox="0 0 160 160"
            className="w-full h-full text-[#152D18] ed-spin-slow"
            aria-hidden="true"
          >
            <defs>
              <path
                id="sajiStampCircle"
                d="M 80, 80 m -58, 0 a 58,58 0 1,1 116,0 a 58,58 0 1,1 -116,0"
              />
            </defs>
            <circle
              cx="80"
              cy="80"
              r="72"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <text
              fill="currentColor"
              fontSize="11.5"
              fontWeight="700"
              letterSpacing="2.8"
              className="ed-font-mono uppercase"
            >
              <textPath href="#sajiStampCircle">
                SAJI.AI • TERVERIFIKASI • HALAL •
              </textPath>
            </text>
          </svg>
          <span className="ed-font-display italic font-black text-[40px] text-[#152D18] absolute">
            s
          </span>
        </div>
      </motion.div>

      {/* Tile 5: row-span-2 Soft Sage minimalist cooking pot */}
      <motion.div
        {...tileMotion(4)}
        className="lg:row-span-2 rounded-[24px] bg-[#C8E29D] p-6 flex items-center justify-center"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 96 96"
          className="w-24 h-24 text-[#152D18]"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M22 40H74V66C74 72.6 68.6 78 62 78H34C27.4 78 22 72.6 22 66V40Z" />
          <path d="M16 40H80" />
          <path d="M26 32H70" />
          <path d="M40 32V25C40 23.3 41.3 22 43 22H53C54.7 22 56 23.3 56 25V32" />
          <path d="M15 48H22" />
          <path d="M74 48H81" />
        </svg>
      </motion.div>

      {/* Tile 6: Paper white 3x2 culinary icons grid */}
      <motion.div
        {...tileMotion(5)}
        className="rounded-[24px] bg-[#FBF8F1] p-7 grid grid-cols-3 grid-rows-2 place-items-center gap-4 text-[#152D18]"
      >
        <UtensilsCrossed className="w-7 h-7" strokeWidth={1.8} />
        <Sprout className="w-7 h-7" strokeWidth={1.8} />
        <Citrus className="w-7 h-7" strokeWidth={1.8} />
        <ConciergeBell className="w-7 h-7" strokeWidth={1.8} />
        <ShoppingBasket className="w-7 h-7" strokeWidth={1.8} />
        <ChefHat className="w-7 h-7" strokeWidth={1.8} />
      </motion.div>

      {/* Tile 7: Herb Green plate photo */}
      <motion.div
        {...tileMotion(6)}
        className="rounded-[24px] bg-[#68A357] p-4 flex items-center justify-center overflow-hidden"
      >
        <img
          src={DAILY_HERO_MENUS[4].plateImage}
          alt="Nasi Rendang Padang Komplit"
          width={800}
          height={800}
          loading="lazy"
          className="w-[210px] lg:w-[235px] aspect-square object-contain ed-plate-shadow transition-transform duration-300 hover:scale-105"
        />
      </motion.div>

      {/* Tile 8: Dark Elevated oversized Vermilion monogram 's' */}
      <motion.div
        {...tileMotion(7)}
        className="rounded-[24px] bg-[#1E3C22] border border-[#F5F0E3]/10 p-6 flex items-center justify-center"
      >
        <span className="ed-font-display italic font-black text-[128px] leading-none text-[#E64A21] -mt-4">
          s
        </span>
      </motion.div>

      {/* Tile 9: Soft Apricot botanical sprig */}
      <motion.div
        {...tileMotion(8)}
        className="rounded-[24px] bg-[#F5B88E] p-6 flex items-center justify-center"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 84 84"
          className="w-20 h-20 text-[#152D18]"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M24 66C32 52 44 38 60 20" />
          <path d="M40 44C30 43 26 35 28 28C35 29 40 36 40 44Z" />
          <path d="M48 34C57 35 62 42 60 49C53 48 48 41 48 34Z" />
          <path d="M54 27C47 24 45 17 48 12C54 14 57 20 54 27Z" />
        </svg>
      </motion.div>
    </section>
  );
};
