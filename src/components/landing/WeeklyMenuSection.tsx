import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Clock, Plus, Users } from 'lucide-react';
import { api } from '../../services/api';
import {
  CURATED_WEEKLY_MENUS,
  MENU_CATEGORY_PILLS,
  type EditorialCategoryFilter,
  type EditorialMenuCard,
} from '../../data/editorialLandingData';
import {
  filterEditorialMenus,
  formatRupiah,
  mergeApprovedMenus,
} from '../../utils/editorialLogic';
import type { MenuItem } from '../../types';

interface WeeklyMenuSectionProps {
  onAddToCart: (dish: MenuItem) => void;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const DishPlateImage: React.FC<{ card: EditorialMenuCard }> = ({ card }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [card.plateImage]);

  const useLive = card.isLivePhoto && !failed;
  const src = useLive ? card.plateImage : card.fallbackPlateImage;

  return (
    <img
      src={src}
      alt={card.name}
      width={800}
      height={800}
      loading="lazy"
      onError={() => {
        if (!failed) setFailed(true);
      }}
      className={
        useLive
          ? 'w-[186px] sm:w-[204px] aspect-square rounded-full object-cover ring-4 ring-[#FBF8F1] ed-plate-ring-shadow transition-transform duration-200 group-hover:scale-[1.04]'
          : 'w-[186px] sm:w-[204px] aspect-square object-contain ed-plate-shadow transition-transform duration-200 group-hover:scale-[1.04]'
      }
    />
  );
};

export const WeeklyMenuSection: React.FC<WeeklyMenuSectionProps> = ({ onAddToCart }) => {
  const reduced = useReducedMotion() ?? false;
  const [menus, setMenus] = useState<EditorialMenuCard[]>(CURATED_WEEKLY_MENUS);
  const [activeCategory, setActiveCategory] = useState<EditorialCategoryFilter>('semua');
  const [fetchState, setFetchState] = useState<'loading' | 'live' | 'fallback'>('loading');

  useEffect(() => {
    let active = true;
    api
      .getMenus({ limit: 50 })
      .then((res) => {
        if (!active) return;
        const merged = mergeApprovedMenus(res.data?.menus, CURATED_WEEKLY_MENUS, 6);
        setMenus(merged);
        setFetchState(res.data?.menus?.length ? 'live' : 'fallback');
      })
      .catch(() => {
        if (!active) return;
        setFetchState('fallback');
      });
    return () => {
      active = false;
    };
  }, []);

  const visibleMenus = filterEditorialMenus(menus, activeCategory);

  return (
    <section
      id="menu"
      data-reanimate="menu"
      className="w-full bg-[#F5F0E3] text-[#152D18] rounded-[32px] px-6 sm:px-10 lg:px-12 py-12 lg:py-16"
    >
      {/* Header Row: Title + Category Filter Pills */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div className="max-w-md">
          <h2 className="ed-font-display font-bold text-[36px] sm:text-[46px] leading-[1.08] tracking-[-0.03em] text-[#152D18]">
            Menu pilihan <span className="italic text-[#E64A21]">minggu ini.</span>
          </h2>
          <p className="mt-3 text-[15px] text-[#526050] leading-[1.55]">
            Enam paket katering favorit dari vendor terverifikasi, siap dipesan langsung untuk acara kantor maupun keluarga.
          </p>
          {fetchState === 'loading' && (
            <p className="mt-2 text-[12px] text-[#526050]" role="status">
              Memuat katalog terbaru dari server...
            </p>
          )}
          {fetchState === 'fallback' && (
            <p className="mt-2 text-[12px] text-[#526050]">
              Menampilkan menu kurasi Saji.AI (server katalog belum aktif).
            </p>
          )}
        </div>

        {/* Filter Pills */}
        <div
          role="tablist"
          aria-label="Filter kategori menu"
          className="flex flex-wrap items-center gap-2"
        >
          {MENU_CATEGORY_PILLS.map((pill) => {
            const isActive = pill.id === activeCategory;
            return (
                <button
                key={pill.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(pill.id)}
                className={`min-h-[44px] px-4 py-2 rounded-full text-[13px] font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-[#152D18] text-[#F5F0E3]'
                    : 'bg-[#FBF8F1] text-[#152D18] border border-[#152D18]/18 hover:border-[#152D18]/45'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3x2 Color-Blocked Dish Grid */}
      <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {visibleMenus.map((card, index) => (
            <motion.article
              key={card.id}
              layout={!reduced}
              initial={reduced ? false : { opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, scale: 0.95 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{
                duration: reduced ? 0 : 0.5,
                delay: reduced ? 0 : index * 0.07,
                ease: EASE,
              }}
              className="group bg-[#FBF8F1] rounded-[24px] p-2.5 border border-[#152D18]/10 flex flex-col justify-between transition-shadow duration-200 hover:shadow-lg"
            >
              {/* Color-Blocked Plate Frame (r_inner = 24 - 8 = 16px) */}
              <div
                className="w-full h-[224px] sm:h-[232px] rounded-[16px] flex items-center justify-center overflow-hidden"
                style={{ backgroundColor: card.backdropHex }}
              >
                <DishPlateImage card={card} />
              </div>

              {/* Card Body */}
              <div className="p-3.5 pt-4 flex flex-col gap-3 flex-1 justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[12px] text-[#526050] font-medium mb-1">
                    <span>{card.categoryLabel}</span>
                    <span className="truncate max-w-[160px] text-[#152D18]/75">{card.vendorName}</span>
                  </div>
                  <h3 className="ed-font-display font-bold text-[20px] leading-[1.28] tracking-[-0.015em] text-[#152D18]">
                    {card.name}
                  </h3>
                </div>

                <div className="pt-2 border-t border-[#152D18]/10 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onAddToCart(card.cartItem)}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full bg-[#152D18] text-[#F5F0E3] text-[12px] font-bold transition-colors duration-200 hover:bg-[#E64A21]"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Tambah
                  </button>

                  <div className="flex items-center gap-3 text-[12px] text-[#526050]">
                    <span className="ed-tabular font-bold text-[#152D18] text-[13px]">
                      {formatRupiah(card.harga)}
                    </span>
                    <span className="hidden sm:inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" aria-hidden="true" />
                      {card.minPortion}+
                    </span>
                    <span className="hidden xl:inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {card.prepTime}
                    </span>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>

      {visibleMenus.length === 0 && (
        <div className="py-12 text-center text-[#526050] text-sm">
          Belum ada menu untuk kategori ini.{' '}
          <button
            type="button"
            onClick={() => setActiveCategory('semua')}
            className="underline font-semibold text-[#152D18] cursor-pointer"
          >
            Tampilkan semua menu
          </button>
        </div>
      )}
    </section>
  );
};
