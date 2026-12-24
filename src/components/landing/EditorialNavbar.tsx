import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Menu, X, LogOut, LayoutDashboard, ShieldCheck } from 'lucide-react';
import type { User } from '../../types';

export interface EditorialNavbarProps {
  user: User | null;
  cartCount: number;
  textColor?: string;
  variant?: 'landing' | 'page';
  onOpenAuth: (tab?: 'login' | 'register') => void;
  onOpenCart: () => void;
  onLogout: () => void;
}

export const EditorialNavbar: React.FC<EditorialNavbarProps> = ({
  user,
  cartCount,
  textColor = '#152D18',
  variant = 'landing',
  onOpenAuth,
  onOpenCart,
  onLogout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const isLightText = textColor.toUpperCase() === '#FAF6EC';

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

  const getPageLinkClass = (targetPath: string) => {
    const active = pathname === targetPath;
    return `px-2 py-2 text-[13px] tracking-[-0.01em] border-b-2 transition-opacity duration-200 ${
      active
        ? 'font-bold border-current opacity-100'
        : 'font-semibold border-transparent opacity-80 hover:opacity-100'
    }`;
  };

  return (
    <header
      className="relative z-40 w-full h-[68px] sm:h-[74px] px-5 sm:px-8 lg:px-10 flex items-center justify-between shrink-0"
      style={{ color: textColor, transition: 'color 400ms cubic-bezier(0.22, 1, 0.36, 1)' }}
    >
      {/* Brand Wordmark */}
      <Link
        to="/"
        className={`ed-font-display font-black text-[20px] sm:text-[22px] tracking-[-0.03em] leading-none transition-colors duration-300 ${
          isLightText ? 'px-3.5 py-2 rounded-full bg-[#152D18] text-[#FAF6EC]' : 'py-2'
        }`}
      >
        Saji.AI.
      </Link>

      {/* Center Desktop Navigation */}
      <nav
        aria-label="Navigasi utama"
        className={`hidden md:flex items-center gap-3 lg:gap-5 transition-colors duration-300 ${
          isLightText ? 'px-5 py-1 rounded-full bg-[#152D18] text-[#FAF6EC]' : ''
        }`}
      >
        {variant === 'landing' ? (
          <>
            <a href="#menu" className={navLinkClass}>
              Menu
            </a>
            <a href="#cara-kerja" className={navLinkClass}>
              Cara Kerja
            </a>
            <Link to="/katalog" className={navLinkClass}>
              Katalog
            </Link>
            <Link to="/ai-planner" className={navLinkClass}>
              AI Planner
            </Link>
            <Link to="/pricing" className={navLinkClass}>
              Paket &amp; Harga
            </Link>
          </>
        ) : (
          <>
            <Link
              to="/"
              aria-current={pathname === '/' ? 'page' : undefined}
              className={getPageLinkClass('/')}
            >
              Beranda
            </Link>
            <Link
              to="/katalog"
              aria-current={pathname === '/katalog' ? 'page' : undefined}
              className={getPageLinkClass('/katalog')}
            >
              Katalog
            </Link>
            <Link
              to="/ai-planner"
              aria-current={pathname === '/ai-planner' ? 'page' : undefined}
              className={getPageLinkClass('/ai-planner')}
            >
              AI Planner
            </Link>
            <Link
              to="/pricing"
              aria-current={pathname === '/pricing' ? 'page' : undefined}
              className={getPageLinkClass('/pricing')}
            >
              Paket &amp; Harga
            </Link>
            <Link
              to="/tracking"
              aria-current={pathname === '/tracking' ? 'page' : undefined}
              className={getPageLinkClass('/tracking')}
            >
              Lacak
            </Link>
          </>
        )}

        {user ? (
          <div className="flex items-center gap-2 pl-2 border-l border-current/25">
            <Link
              to={user.role === 'SUPER_ADMIN' ? '/admin' : '/dashboard'}
              aria-current={
                pathname === (user.role === 'SUPER_ADMIN' ? '/admin' : '/dashboard')
                  ? 'page'
                  : undefined
              }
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

      {/* Right Actions: 44px Floating Cart Button + Mobile Toggle */}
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
          {variant === 'landing' ? (
            <>
              <a href="#menu" onClick={() => setMobileOpen(false)} className="text-sm font-medium min-h-[44px] flex items-center">
                Menu Mingguan
              </a>
              <a href="#cara-kerja" onClick={() => setMobileOpen(false)} className="text-sm font-medium min-h-[44px] flex items-center">
                Cara Kerja
              </a>
              <Link to="/katalog" onClick={() => setMobileOpen(false)} className="text-sm font-medium min-h-[44px] flex items-center">
                Katalog Lengkap
              </Link>
              <Link to="/ai-planner" onClick={() => setMobileOpen(false)} className="text-sm font-medium min-h-[44px] flex items-center">
                AI Smart Planner
              </Link>
              <Link to="/pricing" onClick={() => setMobileOpen(false)} className="text-sm font-medium min-h-[44px] flex items-center">
                Paket &amp; Harga
              </Link>
            </>
          ) : (
            <>
              {(
                [
                  { to: '/', label: 'Beranda' },
                  { to: '/katalog', label: 'Katalog Hidangan' },
                  { to: '/ai-planner', label: 'AI Smart Planner' },
                  { to: '/pricing', label: 'Paket & Harga' },
                  { to: '/tracking', label: 'Lacak Pesanan' },
                ] as const
              ).map((item) => {
                const active = pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`text-sm min-h-[44px] flex items-center justify-between px-3 rounded-[12px] ${
                      active ? 'font-bold bg-[#1E3C22] text-[#C8E29D]' : 'font-medium text-[#F5F0E3]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && <span className="text-[11px] font-bold">Aktif</span>}
                  </Link>
                );
              })}
            </>
          )}

          <div className="pt-3 mt-1 border-t border-[#F5F0E3]/15 flex items-center justify-between gap-3">
            {user ? (
              <>
                <Link
                  to={user.role === 'SUPER_ADMIN' ? '/admin' : '/dashboard'}
                  aria-current={
                    pathname === (user.role === 'SUPER_ADMIN' ? '/admin' : '/dashboard')
                      ? 'page'
                      : undefined
                  }
                  onClick={() => setMobileOpen(false)}
                  className="text-sm font-semibold text-[#C8E29D] min-h-[44px] flex items-center"
                >
                  {user.role === 'SUPER_ADMIN' ? 'Konsol Admin' : `Dashboard (${user.name.split(' ')[0]})`}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    setMobileOpen(false);
                  }}
                  className="text-xs font-semibold text-[#F5B88E] px-3 min-h-[44px]"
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
