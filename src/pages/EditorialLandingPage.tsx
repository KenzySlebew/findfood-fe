import React from 'react';
import '../styles/editorial.css';
import { EditorialHero } from '../components/landing/EditorialHero';
import { MarqueeRibbon } from '../components/landing/MarqueeRibbon';
import { PromiseSection } from '../components/landing/PromiseSection';
import { EditorialBentoGrid } from '../components/landing/EditorialBentoGrid';
import { WeeklyMenuSection } from '../components/landing/WeeklyMenuSection';
import { HowItWorksStepper } from '../components/landing/HowItWorksStepper';
import { EventTableSimulator } from '../components/landing/EventTableSimulator';
import { KitchenPassReviews } from '../components/landing/KitchenPassReviews';
import { FinalCtaBanner } from '../components/landing/FinalCtaBanner';
import { EditorialFooter } from '../components/landing/EditorialFooter';
import type { MenuItem, User } from '../types';

interface EditorialLandingPageProps {
  user: User | null;
  cartCount: number;
  onOpenAuth: (tab?: 'login' | 'register') => void;
  onOpenCart: () => void;
  onLogout: () => void;
  onAddToCart: (dish: MenuItem) => void;
}

export const EditorialLandingPage: React.FC<EditorialLandingPageProps> = ({
  user,
  cartCount,
  onOpenAuth,
  onOpenCart,
  onLogout,
  onAddToCart,
}) => {
  return (
    <div className="saji-editorial min-h-screen w-full">
      <div className="w-full max-w-[1600px] mx-auto px-[10px] sm:px-[14px] py-[14px] flex flex-col gap-[14px]">
        {/* Blok 00 — Hero Carousel 7 Hari (Senin–Minggu) */}
        <EditorialHero
          user={user}
          cartCount={cartCount}
          onOpenAuth={onOpenAuth}
          onOpenCart={onOpenCart}
          onLogout={onLogout}
          onAddToCart={onAddToCart}
        />

        {/* Blok 00b — Marquee Ribbon */}
        <MarqueeRibbon />

        {/* Blok 01 — Janji Kami & 3 KPI Count-Up */}
        <PromiseSection />

        {/* Blok 02 — Editorial Brand Bento Grid (9 Tiles) */}
        <EditorialBentoGrid />

        {/* Blok 03 — Menu Pilihan Minggu Ini (API + Fallback) */}
        <WeeklyMenuSection onAddToCart={onAddToCart} />

        {/* Blok 04 — Cara Kerja (Tiga Langkah Plate Glide) */}
        <HowItWorksStepper />

        {/* Blok 05 — Simulator Porsi & Budget Acara */}
        <EventTableSimulator />

        {/* Blok 06 — Ulasan Struk Dapur (Kitchen Pass) */}
        <KitchenPassReviews />

        {/* Blok 07 — Final CTA Banner */}
        <FinalCtaBanner />

        {/* Blok 08 — Editorial Footer */}
        <EditorialFooter />
      </div>
    </div>
  );
};
