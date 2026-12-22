import React from 'react';
import { Link } from 'react-router-dom';

export const EditorialFooter: React.FC = () => {
  return (
    <footer className="w-full min-h-[62px] px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-[#B4C2AF]">
      <span className="ed-font-mono">© 2026 Saji.AI</span>

      <nav aria-label="Tautan footer" className="flex flex-wrap items-center justify-center gap-5">
        <Link to="/katalog" className="transition-colors hover:text-[#F5F0E3]">
          Katalog
        </Link>
        <Link to="/ai-planner" className="transition-colors hover:text-[#F5F0E3]">
          AI Planner
        </Link>
        <Link to="/dashboard" className="transition-colors hover:text-[#F5F0E3]">
          Dashboard
        </Link>
        <Link to="/tracking" className="transition-colors hover:text-[#F5F0E3]">
          Lacak Pesanan
        </Link>
        <Link to="/admin" className="transition-colors hover:text-[#F5F0E3]">
          Admin
        </Link>
      </nav>

      <span className="ed-font-display italic text-[#DCE8C8]/85">
        Dibuat untuk acara berkesan
      </span>
    </footer>
  );
};
