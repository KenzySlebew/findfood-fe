import React, { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { MARQUEE_ITEMS } from '../../data/editorialLandingData';

export const MarqueeRibbon: React.FC = () => {
  const [paused, setPaused] = useState(false);
  const repeated = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div
      data-reanimate="marquee"
      aria-label="Keunggulan Saji.AI"
      className="relative w-full h-[52px] rounded-full bg-[#1E3C22] border border-[#F5F0E3]/12 overflow-hidden flex items-center"
    >
      <div className="flex-1 overflow-hidden flex items-center">
        <div className="ed-marquee-track items-center" data-paused={paused ? 'true' : 'false'}>
          {[0, 1].map((dupIndex) => (
            <div key={dupIndex} className="flex items-center shrink-0" aria-hidden={dupIndex === 1}>
              {repeated.map((label, idx) => (
                <span key={`${dupIndex}-${idx}`} className="inline-flex items-center">
                  <span className="ed-font-display italic text-[14px] text-[#DCE8C8] tracking-[0.01em] px-5 whitespace-nowrap">
                    {label}
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F2992E] shrink-0" aria-hidden="true" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Pause/Play control for continuous motion > 5s (R-39) */}
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        aria-label={paused ? 'Jalankan pita informasi' : 'Jeda pita informasi'}
        title={paused ? 'Jalankan' : 'Jeda'}
        className="relative z-10 mr-1.5 w-10 h-10 rounded-full bg-[#152D18] text-[#DCE8C8] border border-[#F5F0E3]/15 flex items-center justify-center shrink-0 transition-colors duration-200 hover:bg-[#2D5E2F]"
      >
        {paused ? (
          <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
        ) : (
          <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
        )}
      </button>
    </div>
  );
};
