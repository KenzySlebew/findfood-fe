import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Menu, X, LogOut, LayoutDashboard, ShieldCheck } from 'lucide-react';
import type { User } from '../../types';

interface EditorialNavbarProps {
  user: User | null;
  cartCount: number;
  textColor: string;
  onOpenAuth: (tab?: 'login' | 'register') => void;
  onOpenCart: () => void;
  onLogout: () => void;
}

export const EditorialNavbar: React.FC<EditorialNavbarProps> = ({
  user,
  cartCount,
  textColor,
  onOpenAuth,
  onOpenCart,
  onLogout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const isLightText = textColor.toUpperCase() === '#FAF6EC';

  // Close mobile menu on Escape (R-26 / R-32)
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const navLinkClass =
    'px-2 py-2 text-[13px] font-semibold tracking-[-0.01em] transition-opacity duration-200 hover:opacity-75';

  return (
    <header
      className="relative z-40 w-full h-[68px] sm:h-[74px] px-6 sm:px-8 lg:px-10 flex items-center justify-between shrink-0"
      style={{ color: textColor, transition: 'color 400ms cubic-bezier(0.22, 1, 0.36, 1)' }}
    >
      {/* Brand Wordmark — solid dark badge on Vermilion Friday for AAA contrast (13.7:1, R-25) */}
      <Link
        to="/"
        className={`ed-font-display font-black text-[20px] sm:text-[22px] tracking-[-0.03em] leading-none transition-colors duration-300 ${
          isLightText ? 'px-3.5 py-2 rounded-full bg-[#152D18] text-[#FAF6EC]' : 'py-2'
        }`}
      >
        Saji.AI.
      </Link>

      {/* Center Desktop Navigation — solid #152D18 pill on Vermilion Friday (13.7:1 AAA, no blur R-10) */}
      <nav
        aria-label="Navigasi utama"
        className={`hidden md:flex items-center gap-3 lg:gap-5 transition-colors duration-300 ${
          isLightText ? 'px-5 py-1 rounded-full bg-[#152D18] text-[#FAF6EC]' : ''
        }`}
      >
        <a href="#menu" className={navLinkClass}>
          Menu
        </a>
        <a href="#cara-kerja" className={navLinkClass}>
          Cara Kerja
        </a>
        <Link to="/ai-planner" className={navLinkClass}>
          AI Planner
        </Link>
        <Link to="/katalog" className={navLinkClass}>
          Katalog
        </Link>
        <a href="#ulasan" className={navLinkClass}>
          Ulasan
        </a>

        {user ? (
          <div className="flex items-center gap-2 pl-2 border-l border-current/25">
            <Link
              to={user.role === 'SUPER_ADMIN' ? '/admin' : '/dashboard'}
              className="inline-flex items-center gap-1.5 px-2 py-2 text-[13px] font-semibold transition-opacity duration-200 hover:opacity-75"
            >
              {user.role === 'SUPER_ADMIN' ? (
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <LayoutDashboard className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span className="max-w-[120px] truncate">{user.name.split(' ')[0]}</span>
            </Link>
            <button
              type="button"
              onClick={onLogout}
              aria-label="Keluar akun"
              className="w-9 h-9 rounded-full flex items-center justify-center transition-opacity duration-200 hover:opacity-70"
              title="Keluar"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onOpenAuth('login')}
            className={navLinkClass}
          >
            Masuk
          </button>
        )}
      </nav>

      {/* Right Actions: 44px Floating Cart Button + Mobile Toggle (R-03) */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenCart}
          aria-label={`Buka keranjang belanja (${cartCount} item)`}
          className="relative w-11 h-11 rounded-full bg-[#FBF8F1] text-[#152D18] ed-floating-shadow flex items-center justify-center transition-transform duration-200 hover:scale-105"
        >
          <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={2.2} aria-hidden="true" />
          {cartCount > 0 && (
            <span className="ed-tabular absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-[#152D18] text-[#FAF6EC] text-[11px] font-bold flex items-center justify-center ring-2 ring-[#FBF8F1]">
              {cartCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          className="md:hidden w-11 h-11 rounded-full flex items-center justify-center bg-[#152D18] text-[#FAF6EC]"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-label="Menu navigasi seluler"
          className="md:hidden absolute top-[72px] left-4 right-4 z-50 rounded-[24px] bg-[#152D18] text-[#F5F0E3] p-5 ed-floating-shadow border border-[#F5F0E3]/15 flex flex-col gap-1"
        >
          <a href="#menu" onClick={() => setMobileOpen(false)} className="text-sm font-medium py-3">
            Menu Mingguan
          </a>
          <a href="#cara-kerja" onClick={() => setMobileOpen(false)} className="text-sm font-medium py-3">
            Cara Kerja
          </a>
          <Link to="/ai-planner" onClick={() => setMobileOpen(false)} className="text-sm font-medium py-3">
            AI Smart Planner
          </Link>
          <Link to="/katalog" onClick={() => setMobileOpen(false)} className="text-sm font-medium py-3">
            Katalog Lengkap
          </Link>
          <a href="#ulasan" onClick={() => setMobileOpen(false)} className="text-sm font-medium py-3">
            Ulasan Pelanggan
          </a>
          <div className="pt-3 mt-1 border-t border-[#F5F0E3]/15 flex items-center justify-between gap-3">
            {user ? (
              <>
                <Link
                  to={user.role === 'SUPER_ADMIN' ? '/admin' : '/dashboard'}
                  onClick={() => setMobileOpen(false)}
                  className="text-sm font-semibold text-[#C8E29D] py-2"
                >
                  Dashboard ({user.name.split(' ')[0]})
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    setMobileOpen(false);
                  }}
                  className="text-xs font-semibold text-[#F5B88E] px-3 py-2"
                >
                  Keluar
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth('login');
                }}
                className="w-full min-h-[44px] rounded-full bg-[#F2992E] text-[#152D18] text-sm font-bold"
              >
                Masuk / Daftar
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
