import React, { useEffect } from 'react';
import { Printer, X } from 'lucide-react';
import type { CartItem, SelectedQuote } from '../../types';
import { formatRupiah } from '../../utils/editorialLogic';
import type { CheckoutSourceMode, CheckoutTotals } from '../../utils/plannerPricingLogic';

interface ProformaModalProps {
  isOpen: boolean;
  onClose: () => void;
  sourceMode: CheckoutSourceMode;
  cartItems: CartItem[];
  selectedQuote: SelectedQuote | null;
  totals: CheckoutTotals;
  paymentMethodLabel: string;
}

export const ProformaModal: React.FC<ProformaModalProps> = ({
  isOpen,
  onClose,
  sourceMode,
  cartItems,
  selectedQuote,
  totals,
  paymentMethodLabel,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const todayLabel = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const summaryLabel =
    sourceMode === 'cart'
      ? `${cartItems.reduce((sum, item) => sum + item.quantity, 0)} porsi dari keranjang pesanan`
      : sourceMode === 'quote' && selectedQuote
      ? selectedQuote.title
      : 'Contoh Pesanan Simulasi (100 Pax Bento Nusantara)';

  return (
    <div
      className="saji-editorial-overlay fixed inset-0 z-50 bg-[#152D18]/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="proforma-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ed-proforma-sheet bg-[#FBF8F1] text-[#152D18] rounded-[28px] max-w-lg w-full p-6 sm:p-8 shadow-2xl relative border border-[#152D18]/16 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup proforma invoice"
          className="ed-no-print absolute top-4 right-4 w-11 h-11 rounded-full bg-[#F5F0E3] text-[#152D18] flex items-center justify-center hover:bg-[#C8E29D]/50 transition-colors ed-focus-dark"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="pb-4 border-b border-[#152D18]/14 pr-10">
          <span className="text-[12px] font-bold text-[#465445] block">
            Ringkasan Proforma Saji.AI ({sourceMode === 'cart' ? 'Pesanan Aktif' : 'Pratinjau'})
          </span>
          <h2
            id="proforma-modal-title"
            className="ed-font-display font-black text-2xl text-[#152D18] mt-1"
          >
            Proforma Invoice #PI-SJ-2026
          </h2>
          <p className="text-[13px] text-[#465445] mt-0.5">Tanggal cetak: {todayLabel}</p>
        </div>

        <div className="my-5 space-y-3 text-[13px] ed-tabular">
          <div className="flex justify-between gap-4 py-1.5 border-b border-[#152D18]/10">
            <span className="text-[#465445]">Rincian Pesanan</span>
            <span className="font-bold text-right">{summaryLabel}</span>
          </div>

          {sourceMode === 'cart' && cartItems.length > 0 && (
            <div className="bg-[#F5F0E3] rounded-[14px] p-3 space-y-1.5 border border-[#152D18]/10">
              {cartItems.map((item) => (
                <div key={item.dish.id} className="flex justify-between gap-2 text-[12px]">
                  <span className="text-[#152D18]">
                    {item.dish.name} × {item.quantity}
                  </span>
                  <span className="font-bold">{formatRupiah(item.dish.price * item.quantity)}</span>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-between gap-4 py-1.5 border-b border-[#152D18]/10">
            <span className="text-[#465445]">Metode Pembayaran</span>
            <span className="font-bold">{paymentMethodLabel}</span>
          </div>
          <div className="flex justify-between gap-4 py-1.5 border-b border-[#152D18]/10">
            <span className="text-[#465445]">Subtotal Menu</span>
            <span className="font-semibold">{formatRupiah(totals.subtotal)}</span>
          </div>
          <div className="flex justify-between gap-4 py-1.5 border-b border-[#152D18]/10">
            <span className="text-[#465445]">Pengantaran</span>
            <span className="font-semibold">{formatRupiah(totals.deliveryFee)}</span>
          </div>
          <div className="flex justify-between gap-4 py-1.5 border-b border-[#152D18]/10">
            <span className="text-[#465445]">Biaya Proteksi Pesanan</span>
            <span className="font-semibold">{formatRupiah(totals.escrowFee)}</span>
          </div>
          <div className="flex justify-between items-baseline gap-4 pt-2">
            <span className="text-sm font-bold text-[#152D18]">Total Estimasi</span>
            <span className="ed-font-display font-black text-2xl text-[#152D18]">
              {formatRupiah(totals.grandTotal)}
            </span>
          </div>
        </div>

        <p className="text-[12px] text-[#465445] leading-relaxed mb-5">
          Dokumen ini merupakan ringkasan estimasi biaya sebelum konfirmasi akhir pesanan di Saji.AI.
        </p>

        <div className="ed-no-print flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 min-h-[46px] px-5 rounded-full bg-[#152D18] hover:bg-[#1E3C22] text-[#FAF6EC] text-sm font-bold transition-colors inline-flex items-center justify-center gap-2"
          >
            <Printer className="w-4 h-4 text-[#C8E29D]" aria-hidden="true" />
            <span>Cetak / Simpan PDF</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] px-5 rounded-full bg-[#F5F0E3] hover:bg-[#C8E29D]/50 text-[#152D18] text-sm font-bold border border-[#152D18]/15 transition-colors ed-focus-dark"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
