import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  SIMULATOR_PORTIONS,
  SIMULATOR_TIERS,
  type SimulatorTierId,
} from '../../data/editorialLandingData';
import { computeSimulatorState, formatRupiah } from '../../utils/editorialLogic';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const EventTableSimulator: React.FC = () => {
  const navigate = useNavigate();
  const reduced = useReducedMotion() ?? false;

  const [portionIdx, setPortionIdx] = useState<number>(2); // Default 100 porsi
  const [tierId, setTierId] = useState<SimulatorTierId>('reguler');

  const portions = SIMULATOR_PORTIONS[portionIdx];
  const sim = computeSimulatorState(portions, tierId);

  const stepPortion = (delta: number) => {
    setPortionIdx((prev) =>
      Math.min(SIMULATOR_PORTIONS.length - 1, Math.max(0, prev + delta))
    );
  };

  return (
    <section
      id="simulator"
      data-reanimate="table"
      className="w-full min-h-[640px] lg:min-h-[717px] bg-[#152D18] text-[#F5F0E3] rounded-[32px] px-6 sm:px-10 lg:px-16 py-14 lg:py-16 flex flex-col lg:flex-row items-center justify-between gap-12"
    >
      {/* Left Column: Controls (540px) */}
      <div className="w-full lg:max-w-[540px] flex flex-col gap-7">
        <div>
          <div className="inline-flex items-center gap-3 text-[12px] tracking-[0.04em] uppercase mb-4">
            <span className="ed-font-mono font-bold text-[#F2992E]">03</span>
            <span className="w-px h-3 bg-[#F5F0E3]/25" />
            <span className="text-[#B4C2AF] font-medium">Rancang Acara</span>
          </div>

          <h2 className="ed-font-display font-bold text-[40px] sm:text-[52px] leading-[1.06] tracking-[-0.03em] text-[#F5F0E3]">
            Atur <span className="italic text-[#F2992E]">mejamu.</span>
          </h2>
          <p className="mt-3 text-[15px] text-[#B4C2AF] leading-[1.55] max-w-md">
            Simulasikan jumlah porsi dan kelas paket katering. Sekali klik langsung masuk ke AI Smart Planner dengan budget terkunci otomatis.
          </p>
        </div>

        {/* Portion Selector */}
        <div>
          <label className="block text-[12px] uppercase tracking-wider text-[#B4C2AF] font-semibold mb-3">
            Jumlah Porsi / Tamu
          </label>
          <div className="flex flex-wrap items-center gap-2.5">
            {SIMULATOR_PORTIONS.map((p, idx) => {
              const isActive = idx === portionIdx;
              return (
                <button
                  key={p}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setPortionIdx(idx)}
                  className={`ed-tabular min-w-[56px] h-11 px-4 rounded-full text-[14px] font-bold transition-all duration-200 ${
                    isActive
                      ? 'bg-[#F5F0E3] text-[#152D18]'
                      : 'bg-transparent text-[#F5F0E3] border border-[#F5F0E3]/30 hover:border-[#F5F0E3]/70'
                  }`}
                >
                  {p}
                </button>
              );
            })}
          </div>
        </div>

        {/* Menu Tier Selector */}
        <div>
          <label className="block text-[12px] uppercase tracking-wider text-[#B4C2AF] font-semibold mb-3">
            Kelas Paket Menu
          </label>
          <div className="flex flex-wrap items-center gap-2.5">
            {SIMULATOR_TIERS.map((tier) => {
              const isActive = tier.id === tierId;
              return (
                <button
                  key={tier.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setTierId(tier.id)}
                  className={`min-h-[44px] px-4 py-2.5 rounded-full text-[13px] font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-[#F5F0E3] text-[#152D18]'
                      : 'bg-transparent text-[#F5F0E3] border border-[#F5F0E3]/30 hover:border-[#F5F0E3]/70'
                  }`}
                >
                  {tier.label}{' '}
                  <span className="ed-tabular opacity-75">({tier.shortPrice})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Price Readout + CTA */}
        <div className="pt-2 flex flex-col items-start gap-4">
          <div>
            <div className="flex items-baseline gap-2.5">
              <span className="ed-font-display ed-tabular font-bold text-[44px] sm:text-[52px] leading-none tracking-[-0.03em] text-[#F2992E]">
                {formatRupiah(sim.pricePerPortion)}
              </span>
              <span className="text-[14px] text-[#B4C2AF]">/ porsi</span>
            </div>
            <p className="ed-tabular mt-2 text-[13px] text-[#B4C2AF]">
              {sim.portions} porsi · Estimasi total{' '}
              <strong className="text-[#F5F0E3]">{formatRupiah(sim.totalBudget)}</strong> · Siap tender RFQ
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate(sim.aiPlannerUrl)}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#F2992E] text-[#152D18] text-[14px] font-bold transition-transform duration-200 hover:scale-[1.02] hover:bg-[#f6aa4c] cursor-pointer"
          >
            Susun via AI Planner
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Right Column: Interactive Circular Green Dining Table (500x500) */}
      <div className="w-full lg:w-[540px] flex flex-col items-center gap-5">
        {/* Top Quick Stepper */}
        <div className="inline-flex items-center gap-5 text-[13px] font-semibold text-[#F5F0E3]">
          <button
            type="button"
            onClick={() => stepPortion(-1)}
            disabled={portionIdx === 0}
            aria-label="Kurangi jumlah porsi"
            className="w-11 h-11 rounded-full border border-[#F5F0E3]/30 flex items-center justify-center transition-colors hover:bg-[#F5F0E3]/10 disabled:opacity-35"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <span className="tracking-wide">Porsi Acara</span>
          <button
            type="button"
            onClick={() => stepPortion(1)}
            disabled={portionIdx === SIMULATOR_PORTIONS.length - 1}
            aria-label="Tambah jumlah porsi"
            className="w-11 h-11 rounded-full border border-[#F5F0E3]/30 flex items-center justify-center transition-colors hover:bg-[#F5F0E3]/10 disabled:opacity-35"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Overhead Circular Tabletop */}
        <div
          data-reanimate="table-surface"
          className="relative w-[300px] sm:w-[420px] lg:w-[490px] aspect-square rounded-full bg-[#2D5E2F] border border-[#F5F0E3]/15 flex items-center justify-center shadow-[0_24px_60px_rgba(0,0,0,0.35)]"
        >
          {/* Decorative Inner Ring */}
          <div className="pointer-events-none absolute inset-4 rounded-full border border-dashed border-[#F5F0E3]/15" />

          {/* Center Portion Count */}
          <div className="relative z-10 text-center">
            <div className="ed-font-display italic text-[14px] text-[#DCE8C8]">untuk</div>
            <div className="ed-font-display ed-tabular font-black text-[52px] sm:text-[64px] leading-none text-[#F5F0E3]">
              {sim.portions}
            </div>
            <div className="ed-font-mono text-[11px] uppercase tracking-widest text-[#C8E29D] mt-1">
              porsi
            </div>
          </div>

          {/* Dynamic Radial Plates */}
          <AnimatePresence>
            {sim.plates.map((plate) => (
              <motion.img
                key={plate.id}
                src={plate.image}
                alt={`Piring sajian ${plate.id}`}
                width={800}
                height={800}
                loading="lazy"
                initial={
                  reduced
                    ? false
                    : { opacity: 0, scale: 0.55, left: `${plate.xPct}%`, top: `${plate.yPct}%` }
                }
                animate={{
                  opacity: 1,
                  scale: 1,
                  left: `${plate.xPct}%`,
                  top: `${plate.yPct}%`,
                }}
                exit={reduced ? undefined : { opacity: 0, scale: 0.5 }}
                transition={{ duration: reduced ? 0 : 0.4, ease: EASE }}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-[78px] sm:w-[104px] lg:w-[116px] aspect-square object-contain ed-plate-shadow pointer-events-none"
              />
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
