import React, { useEffect } from 'react';
import {
  Clock,
  MapPin,
  Minus,
  Package,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  X,
} from 'lucide-react';
import type { VendorDetail } from '../../types';
import type { ExtendedMenuItem } from '../../utils/catalogLogic';
import { getCategoryPlateBg } from '../../utils/catalogLogic';
import { formatRupiah } from '../../utils/editorialLogic';

interface DishQuickViewModalProps {
  dish: ExtendedMenuItem | null;
  qty: number;
  onChangeQty: (next: number) => void;
  onClose: () => void;
  onAddMultiple: (dish: ExtendedMenuItem, qty: number) => void;
}

export const DishQuickViewModal: React.FC<DishQuickViewModalProps> = ({
  dish,
  qty,
  onChangeQty,
  onClose,
  onAddMultiple,
}) => {
  useEffect(() => {
    if (!dish) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dish, onClose]);

  if (!dish) return null;

  return (
    <div
      className="saji-editorial-overlay fixed inset-0 z-50 bg-[#152D18]/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-dish-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#FBF8F1] text-[#152D18] rounded-[28px] max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto border border-[#152D18]/16">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail menu"
          className="absolute top-4 right-4 w-11 h-11 rounded-full bg-[#F5F0E3] text-[#152D18] flex items-center justify-center hover:bg-[#C8E29D]/50 transition-colors ed-focus-dark"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start">
          {/* Plated Photo inside Category Color Bay */}
          <div
            className="w-44 h-44 sm:w-48 sm:h-48 rounded-[24px] flex items-center justify-center shrink-0 p-4"
            style={{ backgroundColor: getCategoryPlateBg(dish.category) }}
          >
            <img
              src={dish.image}
              alt={dish.name}
              width={160}
              height={160}
              className="w-40 h-40 rounded-full object-cover ed-plate-shadow"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/images/katalog-nasikotak.jpg';
              }}
            />
          </div>

          <div className="flex-1 space-y-3 text-left pr-0 sm:pr-6">
            <div className="flex flex-wrap items-center gap-2 text-[13px] font-semibold text-[#465445]">
              <span>{dish.vendor}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[#152D18] ed-tabular">
                <Star className="w-3.5 h-3.5 fill-[#F2992E] text-[#152D18]" aria-hidden="true" />
                {dish.rating.toFixed(1)}
              </span>
            </div>

            <h2
              id="quick-view-dish-title"
              className="ed-font-display font-black text-2xl text-[#152D18] leading-tight"
            >
              {dish.name}
            </h2>

            <p className="text-sm text-[#465445] leading-relaxed">{dish.description}</p>

            {/* Macro Readouts (Plain typography, zero emoji) */}
            <div className="grid grid-cols-3 gap-2 text-center ed-tabular">
              <div className="bg-[#F5F0E3] rounded-[14px] py-2 px-3 border border-[#152D18]/10">
                <span className="block text-[12px] text-[#465445]">Energi</span>
                <span className="text-sm font-bold text-[#152D18]">{dish.calories} kkal</span>
              </div>
              <div className="bg-[#F5F0E3] rounded-[14px] py-2 px-3 border border-[#152D18]/10">
                <span className="block text-[12px] text-[#465445]">Protein</span>
                <span className="text-sm font-bold text-[#152D18]">{dish.protein ?? 32}g</span>
              </div>
              <div className="bg-[#F5F0E3] rounded-[14px] py-2 px-3 border border-[#152D18]/10">
                <span className="block text-[12px] text-[#465445]">Karbo</span>
                <span className="text-sm font-bold text-[#152D18]">{dish.carbs ?? 60}g</span>
              </div>
            </div>

            {/* Logistics & Standard Info */}
            <div className="space-y-2 text-[13px] text-[#152D18] bg-[#F5F0E3] p-4 rounded-[16px] border border-[#152D18]/10">
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#2D7A47] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{dish.halalLabel}</span>
              </div>
              {dish.packaging && (
                <div className="flex items-start gap-2">
                  <Package className="w-4 h-4 text-[#152D18] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Kemasan: {dish.packaging}</span>
                </div>
              )}
              {dish.leadTime && (
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-[#152D18] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Persiapan: {dish.leadTime}
                    {dish.minPax ? ` (Minimal ${dish.minPax} porsi)` : ''}
                  </span>
                </div>
              )}
            </div>

            {/* Price & Add Action */}
            <div className="pt-4 border-t border-[#152D18]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="ed-tabular">
                <span className="block text-[12px] text-[#465445]">Harga per porsi</span>
                <span className="ed-font-display font-black text-2xl text-[#152D18]">
                  {formatRupiah(dish.price)}
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="flex items-center bg-[#F5F0E3] rounded-full p-1 border border-[#152D18]/15">
                  <button
                    type="button"
                    onClick={() => onChangeQty(Math.max(1, qty - 1))}
                    aria-label="Kurangi jumlah porsi"
                    className="w-10 h-10 rounded-full bg-[#FBF8F1] flex items-center justify-center text-[#152D18] ed-focus-dark"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="px-3.5 text-sm font-bold ed-tabular">{qty}</span>
                  <button
                    type="button"
                    onClick={() => onChangeQty(qty + 1)}
                    aria-label="Tambah jumlah porsi"
                    className="w-10 h-10 rounded-full bg-[#FBF8F1] flex items-center justify-center text-[#152D18] ed-focus-dark"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onAddMultiple(dish, qty);
                    onClose();
                  }}
                  className="min-h-[46px] px-5 rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] font-bold text-sm transition-colors inline-flex items-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  <span>Tambah ({qty})</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface VendorProfileModalProps {
  vendor: VendorDetail | null;
  onClose: () => void;
}

export const VendorProfileModal: React.FC<VendorProfileModalProps> = ({ vendor, onClose }) => {
  useEffect(() => {
    if (!vendor) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [vendor, onClose]);

  if (!vendor) return null;

  return (
    <div
      className="saji-editorial-overlay fixed inset-0 z-50 bg-[#152D18]/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vendor-profile-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#FBF8F1] text-[#152D18] rounded-[28px] max-w-lg w-full p-6 sm:p-8 shadow-2xl relative border border-[#152D18]/16">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup profil dapur"
          className="absolute top-4 right-4 w-11 h-11 rounded-full bg-[#F5F0E3] text-[#152D18] flex items-center justify-center hover:bg-[#C8E29D]/50 transition-colors ed-focus-dark"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="flex items-start gap-4 pr-10">
          <div className="w-14 h-14 rounded-[18px] bg-[#152D18] text-[#C8E29D] flex items-center justify-center shrink-0">
            <Store className="w-7 h-7" aria-hidden="true" />
          </div>
          <div className="min-w-0 space-y-1">
            <h2 id="vendor-profile-title" className="ed-font-display font-black text-xl text-[#152D18]">
              {vendor.namaToko}
            </h2>
            <p className="text-[13px] text-[#465445] flex items-start gap-1.5">
              <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#152D18]" aria-hidden="true" />
              <span>{vendor.alamat || 'Area Jabodetabek'}</span>
            </p>
            <div className="flex items-center gap-2 text-[13px] pt-1 ed-tabular">
              <span className="inline-flex items-center gap-1 font-bold text-[#152D18]">
                <Star className="w-3.5 h-3.5 fill-[#F2992E] text-[#152D18]" aria-hidden="true" />
                {(vendor.ratingRataRata || 4.8).toFixed(1)}
              </span>
              <span aria-hidden="true" className="text-[#465445]">·</span>
              <span className="text-[#465445]">
                Status: {vendor.statusVerifikasi === 'APPROVED' ? 'Terverifikasi' : vendor.statusVerifikasi}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-[#152D18]/12 space-y-3 text-[13px]">
          <div className="bg-[#F5F0E3] p-3.5 rounded-[16px] flex items-center justify-between gap-2 border border-[#152D18]/10">
            <span className="flex items-center gap-2 text-[#465445]">
              <ShieldCheck className="w-4 h-4 text-[#2D7A47]" aria-hidden="true" />
              <span>Kurasi Standar Dapur</span>
            </span>
            <span className="font-bold text-[#152D18]">
              {vendor.id === 'v_fallback' ? 'Data Kurasi' : 'Mitra Terdaftar'}
            </span>
          </div>

          <div className="bg-[#F5F0E3] p-3.5 rounded-[16px] flex items-center justify-between gap-2 border border-[#152D18]/10">
            <span className="flex items-center gap-2 text-[#465445]">
              <Phone className="w-4 h-4 text-[#152D18]" aria-hidden="true" />
              <span>Kontak Dapur</span>
            </span>
            <span className="font-bold text-[#152D18] ed-tabular">
              {vendor.nomorTelepon || 'Tersedia saat konfirmasi pesanan'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full min-h-[46px] rounded-full bg-[#152D18] hover:bg-[#1E3C22] text-[#FAF6EC] text-sm font-bold transition-colors"
        >
          Tutup Profil Dapur
        </button>
      </div>
    </div>
  );
};
