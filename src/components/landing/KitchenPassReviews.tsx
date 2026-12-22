import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Star } from 'lucide-react';
import { KITCHEN_PASS_REVIEWS } from '../../data/editorialLandingData';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const KitchenPassReviews: React.FC = () => {
  const reduced = useReducedMotion() ?? false;

  return (
    <section
      id="ulasan"
      data-reanimate="reviews"
      className="w-full bg-[#F5F0E3] text-[#152D18] rounded-[32px] px-6 sm:px-10 lg:px-12 py-12 lg:py-16"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <h2 className="ed-font-display font-bold text-[34px] sm:text-[46px] leading-[1.08] tracking-[-0.03em] text-[#152D18]">
          Langsung dari <span className="italic text-[#E64A21]">meja saji.</span>
        </h2>
        <p className="text-[13.5px] text-[#526050] font-medium">
          Contoh pratinjau format ulasan pesanan terverifikasi.
        </p>
      </div>

      {/* Horizontal Dark Kitchen Pass Rail */}
      <div className="relative pt-2">
        <div
          aria-hidden="true"
          className="w-full h-[3px] bg-[#152D18] rounded-full mb-0"
        />

        {/* 4 Receipt Tickets pinned under the rail */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-4">
          {KITCHEN_PASS_REVIEWS.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={reduced ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={reduced ? undefined : { rotate: item.tiltDeg, y: -4 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{
                duration: reduced ? 0 : 0.45,
                delay: reduced ? 0 : idx * 0.06,
                ease: EASE,
              }}
              className="relative bg-[#FBF8F1] text-[#152D18] p-5 pb-6 ed-ticket-shadow ed-receipt-edge border border-[#152D18]/10 flex flex-col justify-between min-h-[290px] lg:min-h-[322px]"
            >
              {/* Small Top Clip Marker */}
              <span
                aria-hidden="true"
                className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-3 rounded-t-sm bg-[#152D18]"
              />

              <div>
                {/* Receipt Header Metadata (Space Mono) */}
                <div className="ed-font-mono text-[11px] tracking-[0.03em] text-[#526050] flex items-center justify-between border-b border-dashed border-[#152D18]/20 pb-2.5 mb-3">
                  <span className="font-bold text-[#152D18]">{item.orderCode}</span>
                  <span>{item.dayTime}</span>
                </div>

                <p className="text-[12px] font-semibold text-[#526050] mb-2">
                  {item.dishSummary}
                </p>

                {/* 5 Stars + numeric rating label (non-color-only, R-39) */}
                <div className="flex items-center gap-1.5 mb-3" aria-label={`Rating ${item.rating} dari 5`}>
                  <span className="inline-flex items-center gap-0.5 text-[#E64A21]">
                    {Array.from({ length: item.rating }).map((_, s) => (
                      <Star key={s} className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    ))}
                  </span>
                  <span className="ed-font-mono ed-tabular text-[11px] font-bold text-[#152D18]">
                    {item.rating.toFixed(1)}
                  </span>
                </div>

                {/* Editorial Italic Quote */}
                <blockquote className="ed-font-display italic text-[16px] leading-[1.45] text-[#152D18]">
                  “{item.quote}”
                </blockquote>
              </div>

              {/* Receipt Footer */}
              <div className="mt-5 pt-3 border-t border-dashed border-[#152D18]/20 flex flex-col gap-0.5">
                <span className="text-[13px] font-bold text-[#152D18]">{item.author}</span>
                <span className="text-[11px] text-[#526050]">{item.role}</span>
                <span className="ed-font-mono text-[10.5px] text-[#526050] mt-1">
                  {item.footerMeta}
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};
