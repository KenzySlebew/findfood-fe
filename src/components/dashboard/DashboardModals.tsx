import React, { useEffect } from 'react';
import {
  Building2,
  Check,
  Printer,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import type { MenuKategori, TenderBid, TenderRequest } from '../../types';
import { formatRupiah } from '../../utils/editorialLogic';

export interface InvoiceSummaryData {
  orderId: string;
  referenceNo: string;
  clientName: string;
  vendorName: string;
  itemSummary: string;
  subtotal: number;
  ppn: number;
  total: number;
  dateLabel: string;
  isSimulated: boolean;
}

export interface VendorMenuFormState {
  id?: string;
  nama: string;
  kategori: MenuKategori;
  harga: number;
  perkiraanModal: number;
  deskripsi: string;
  tersedia: boolean;
}

export interface VendorAiResult {
  name: string;
  description: string;
  suggestedPrice: number;
  estimatedCost: number;
}

export interface VendorBankDetails {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

const MENU_CATEGORIES: Array<{ value: MenuKategori; label: string }> = [
  { value: 'nasi_kotak', label: 'Nasi Kotak / Bento' },
  { value: 'prasmanan', label: 'Prasmanan' },
  { value: 'diet_sehat', label: 'Diet Sehat' },
  { value: 'snack_box', label: 'Snack Box' },
  { value: 'tumpeng', label: 'Tumpeng' },
  { value: 'minuman', label: 'Minuman' },
  { value: 'lainnya', label: 'Lainnya' },
];

function useEscapeClose(isOpen: boolean, onClose: () => void) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);
}

/* ============================================================
 * 1. CLIENT INVOICE SUMMARY MODAL (PRINTABLE)
 * ============================================================ */
export const ClientInvoiceModal: React.FC<{
  invoice: InvoiceSummaryData | null;
  onClose: () => void;
}> = ({ invoice, onClose }) => {
  useEscapeClose(Boolean(invoice), onClose);
  if (!invoice) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="client-invoice-title"
      className="saji-editorial-overlay fixed inset-0 z-50 bg-[#152D18]/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ed-proforma-sheet w-full max-w-xl bg-[#FBF8F1] text-[#152D18] rounded-[24px] p-6 sm:p-8 shadow-2xl border border-[#152D18]/15 my-auto">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#152D18]/15">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#465445]">
              Ringkasan Tagihan Pesanan {invoice.isSimulated ? '(Simulasi)' : ''}
            </p>
            <h3
              id="client-invoice-title"
              className="ed-font-display text-[26px] font-black text-[#152D18] mt-0.5"
            >
              Saji.AI.
            </h3>
            <p className="text-[12px] text-[#465445] ed-tabular mt-0.5">
              Ref: {invoice.referenceNo} &middot; {invoice.dateLabel}
            </p>
          </div>
          <button
            type="button"
            aria-label="Tutup ringkasan tagihan"
            onClick={onClose}
            className="ed-no-print print:hidden w-11 h-11 rounded-full bg-[#F5F0E3] text-[#152D18] flex items-center justify-center hover:bg-[#C8E29D] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
          <div className="p-4 rounded-[16px] bg-[#F5F0E3]">
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#465445]">
              Pemesan
            </p>
            <p className="font-bold text-[#152D18] mt-1">{invoice.clientName}</p>
            <p className="text-[#465445] ed-tabular mt-0.5">Order: {invoice.orderId}</p>
          </div>
          <div className="p-4 rounded-[16px] bg-[#F5F0E3]">
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#465445]">
              Mitra Penyedia
            </p>
            <p className="font-bold text-[#152D18] mt-1">{invoice.vendorName}</p>
            <p className="text-[#465445] mt-0.5">Layanan Katering Saji.AI</p>
          </div>
        </div>

        <div className="mt-5 p-4 rounded-[16px] border border-[#152D18]/12 bg-[#FBF8F1] space-y-2.5 text-[14px]">
          <p className="font-bold text-[#152D18]">{invoice.itemSummary}</p>
          <div className="flex justify-between text-[#465445] ed-tabular pt-2 border-t border-[#152D18]/10">
            <span>Subtotal Pesanan</span>
            <span>{formatRupiah(invoice.subtotal)}</span>
          </div>
          <div className="flex justify-between text-[#465445] ed-tabular">
            <span>Estimasi PPN (11%)</span>
            <span>{formatRupiah(invoice.ppn)}</span>
          </div>
          <div className="flex justify-between font-black text-[#152D18] text-[16px] ed-tabular pt-2 border-t border-[#152D18]/15">
            <span>Total Tagihan</span>
            <span>{formatRupiah(invoice.total)}</span>
          </div>
        </div>

        <p className="mt-4 text-[12px] text-[#465445] leading-relaxed">
          Dokumen ini adalah ringkasan tagihan internal dari Saji.AI untuk kebutuhan pencatatan biaya acara.
        </p>

        <div className="ed-no-print print:hidden mt-6 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-full border border-[#152D18]/20 text-[13px] font-bold text-[#152D18] hover:bg-[#F5F0E3] cursor-pointer"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[44px] px-5 py-2 rounded-full bg-[#152D18] text-[#F5F0E3] text-[13px] font-bold hover:bg-[#1E3C22] inline-flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Cetak / Simpan PDF
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================
 * 2. CLIENT TENDER BIDS COMPARISON MODAL
 * ============================================================ */
export const TenderBidsModal: React.FC<{
  data: { tender: TenderRequest; bids: TenderBid[] } | null;
  onClose: () => void;
  onAcceptBid: (tenderId: string, bidId: string) => void;
}> = ({ data, onClose, onAcceptBid }) => {
  useEscapeClose(Boolean(data), onClose);
  if (!data) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tender-bids-title"
      className="fixed inset-0 z-50 bg-[#152D18]/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl bg-[#FBF8F1] text-[#152D18] rounded-[24px] p-6 sm:p-7 shadow-2xl border border-[#152D18]/15 my-auto">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#152D18]/10">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#465445]">
              Penawaran Masuk ({data.bids.length})
            </p>
            <h3 id="tender-bids-title" className="ed-font-display text-[22px] font-bold text-[#152D18] mt-0.5">
              {data.tender.ringkasanRFQ}
            </h3>
            <p className="text-[13px] text-[#465445] ed-tabular mt-1">
              {data.tender.jumlahPorsi} pax &middot; Target maks {formatRupiah(data.tender.budgetMaksimalPerPorsi)}/pax
            </p>
          </div>
          <button
            type="button"
            aria-label="Tutup daftar penawaran"
            onClick={onClose}
            className="w-11 h-11 rounded-full bg-[#F5F0E3] text-[#152D18] flex items-center justify-center hover:bg-[#C8E29D] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-3 max-h-[60vh] overflow-y-auto pr-1">
          {data.bids.length === 0 ? (
            <div className="p-6 rounded-[16px] bg-[#F5F0E3] text-center text-[14px] text-[#465445]">
              Belum ada penawaran mitra untuk tender ini.
            </div>
          ) : (
            data.bids.map((bid) => (
              <div
                key={bid.id}
                className="p-4 rounded-[18px] bg-[#F5F0E3] border border-[#152D18]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[15px] font-bold text-[#152D18]">
                      {bid.vendor?.namaToko || 'Mitra Katering'}
                    </p>
                    {bid.vendor?.ratingRataRata ? (
                      <span className="inline-flex items-center gap-1 text-[12px] font-bold text-[#152D18] ed-tabular">
                        <Star className="w-3.5 h-3.5 text-[#C83814]" />
                        {bid.vendor.ratingRataRata.toFixed(1)}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-[13px] text-[#465445]">{bid.proposalMenu}</p>
                  {bid.catatanVendor && (
                    <p className="text-[12px] text-[#465445]">Catatan: {bid.catatanVendor}</p>
                  )}
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                  <p className="ed-font-display text-[20px] font-black text-[#152D18] ed-tabular">
                    {formatRupiah(bid.hargaPenawaran)}
                    <span className="text-[12px] font-sans font-semibold text-[#465445]">/pax</span>
                  </p>
                  {bid.status === 'ACCEPTED' ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#C8E29D] text-[#152D18] text-[12px] font-bold">
                      <Check className="w-3.5 h-3.5" />
                      Terpilih
                    </span>
                  ) : data.tender.status !== 'OPEN' ? (
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#C9B48B]/45 text-[#152D18] text-[12px] font-bold">
                      Tender Ditutup
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onAcceptBid(data.tender.id, bid.id)}
                      className="min-h-[44px] px-4 py-1.5 rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] text-[12px] font-bold cursor-pointer"
                    >
                      Pilih Pemenang
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================
 * 3. VENDOR CREATE / EDIT MENU MODAL
 * ============================================================ */
export const VendorMenuModal: React.FC<{
  isOpen: boolean;
  form: VendorMenuFormState;
  onChange: (next: VendorMenuFormState) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}> = ({ isOpen, form, onChange, onSubmit, onClose }) => {
  useEscapeClose(isOpen, onClose);
  if (!isOpen) return null;

  const isEditing = Boolean(form.id);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="vendor-menu-modal-title"
      className="fixed inset-0 z-50 bg-[#152D18]/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-[#FBF8F1] text-[#152D18] rounded-[24px] p-6 sm:p-7 shadow-2xl border border-[#152D18]/15 my-auto">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#152D18]/10">
          <h3 id="vendor-menu-modal-title" className="ed-font-display text-[24px] font-bold text-[#152D18]">
            {isEditing ? 'Edit Menu Katalog' : 'Tambah Menu Baru'}
          </h3>
          <button
            type="button"
            aria-label="Tutup modal menu"
            onClick={onClose}
            className="w-11 h-11 rounded-full bg-[#F5F0E3] text-[#152D18] flex items-center justify-center hover:bg-[#C8E29D] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="vm-nama" className="block text-[12px] font-bold uppercase tracking-[0.08em] text-[#465445] mb-1.5">
              Nama Menu
            </label>
            <input
              id="vm-nama"
              type="text"
              required
              minLength={3}
              value={form.nama}
              onChange={(e) => onChange({ ...form, nama: e.target.value })}
              placeholder="Contoh: Nasi Liwet Ayam Suwir Komplit"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/15 text-[14px] text-[#152D18]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="vm-kategori" className="block text-[12px] font-bold uppercase tracking-[0.08em] text-[#465445] mb-1.5">
                Kategori
              </label>
              <select
                id="vm-kategori"
                value={form.kategori}
                onChange={(e) => onChange({ ...form, kategori: e.target.value as MenuKategori })}
                className="w-full min-h-[44px] px-3 py-2 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/15 text-[14px] text-[#152D18]"
              >
                {MENU_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="vm-harga" className="block text-[12px] font-bold uppercase tracking-[0.08em] text-[#465445] mb-1.5">
                Harga Jual (Rp)
              </label>
              <input
                id="vm-harga"
                type="number"
                min={5000}
                step={500}
                required
                value={form.harga}
                onChange={(e) => onChange({ ...form, harga: Number(e.target.value) || 0 })}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/15 text-[14px] text-[#152D18] ed-tabular"
              />
            </div>

            <div>
              <label htmlFor="vm-modal" className="block text-[12px] font-bold uppercase tracking-[0.08em] text-[#465445] mb-1.5">
                HPP Modal (Rp)
              </label>
              <input
                id="vm-modal"
                type="number"
                min={1000}
                step={500}
                value={form.perkiraanModal}
                onChange={(e) => onChange({ ...form, perkiraanModal: Number(e.target.value) || 0 })}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/15 text-[14px] text-[#152D18] ed-tabular"
              />
            </div>
          </div>

          <div>
            <label htmlFor="vm-deskripsi" className="block text-[12px] font-bold uppercase tracking-[0.08em] text-[#465445] mb-1.5">
              Deskripsi Singkat
            </label>
            <textarea
              id="vm-deskripsi"
              rows={3}
              value={form.deskripsi}
              onChange={(e) => onChange({ ...form, deskripsi: e.target.value })}
              placeholder="Komposisi lauk, pilihan sambal, atau jenis kemasan..."
              className="w-full px-3.5 py-2.5 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/15 text-[14px] text-[#152D18]"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-full border border-[#152D18]/20 text-[13px] font-bold text-[#152D18] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] text-[13px] font-bold cursor-pointer"
            >
              {isEditing ? 'Simpan Perubahan' : 'Tambahkan Menu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ============================================================
 * 4. VENDOR AI MENU HELPER MODAL
 * ============================================================ */
export const VendorAiHelperModal: React.FC<{
  isOpen: boolean;
  input: string;
  isGenerating: boolean;
  result: VendorAiResult | null;
  onChangeInput: (v: string) => void;
  onGenerate: () => void;
  onSaveResult: () => void;
  onClose: () => void;
}> = ({
  isOpen,
  input,
  isGenerating,
  result,
  onChangeInput,
  onGenerate,
  onSaveResult,
  onClose,
}) => {
  useEscapeClose(isOpen, onClose);
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="vendor-ai-modal-title"
      className="fixed inset-0 z-50 bg-[#152D18]/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-[#FBF8F1] text-[#152D18] rounded-[24px] p-6 sm:p-7 shadow-2xl border border-[#152D18]/15 my-auto">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#152D18]/10">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#465445] inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#C83814]" />
              Asisten Katalog AI
            </p>
            <h3 id="vendor-ai-modal-title" className="ed-font-display text-[24px] font-bold text-[#152D18] mt-0.5">
              Susun Deskripsi &amp; Harga Menu
            </h3>
          </div>
          <button
            type="button"
            aria-label="Tutup asisten katalog"
            onClick={onClose}
            className="w-11 h-11 rounded-full bg-[#F5F0E3] text-[#152D18] flex items-center justify-center hover:bg-[#C8E29D] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label htmlFor="ai-menu-prompt" className="block text-[12px] font-bold uppercase tracking-[0.08em] text-[#465445] mb-1.5">
              Nama Hidangan Utama
            </label>
            <div className="flex gap-2">
              <input
                id="ai-menu-prompt"
                type="text"
                value={input}
                onChange={(e) => onChangeInput(e.target.value)}
                placeholder="Contoh: Ayam Bakar Taliwang + Plecing"
                className="flex-1 min-h-[44px] px-3.5 py-2 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/15 text-[14px] text-[#152D18]"
              />
              <button
                type="button"
                disabled={isGenerating || !input.trim()}
                onClick={onGenerate}
                className="min-h-[44px] px-4 py-2 rounded-full bg-[#152D18] text-[#F5F0E3] text-[13px] font-bold disabled:opacity-50 cursor-pointer"
              >
                {isGenerating ? 'Menyusun...' : 'Buat Saran'}
              </button>
            </div>
          </div>

          {result && (
            <div className="p-4 rounded-[18px] bg-[#F5F0E3] border border-[#152D18]/10 space-y-3">
              <p className="ed-font-display text-[19px] font-bold text-[#152D18]">{result.name}</p>
              <p className="text-[13px] text-[#465445] leading-relaxed">{result.description}</p>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#152D18]/10 text-[13px] ed-tabular">
                <div>
                  <span className="text-[#465445] block text-[11px] font-bold uppercase">Estimasi Modal</span>
                  <span className="font-bold text-[#152D18]">{formatRupiah(result.estimatedCost)}</span>
                </div>
                <div>
                  <span className="text-[#465445] block text-[11px] font-bold uppercase">Saran Harga Jual</span>
                  <span className="font-black text-[#152D18]">{formatRupiah(result.suggestedPrice)}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={onSaveResult}
                className="w-full min-h-[44px] px-4 py-2 rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] text-[13px] font-bold cursor-pointer"
              >
                Simpan ke Katalog Menu
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================
 * 5. VENDOR ADD INGREDIENT MODAL
 * ============================================================ */
export const VendorIngredientModal: React.FC<{
  isOpen: boolean;
  form: { namaBahan: string; stok: number; satuan: string; harga: number };
  onChange: (next: { namaBahan: string; stok: number; satuan: string; harga: number }) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}> = ({ isOpen, form, onChange, onSubmit, onClose }) => {
  useEscapeClose(isOpen, onClose);
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="vendor-ing-modal-title"
      className="fixed inset-0 z-50 bg-[#152D18]/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-[#FBF8F1] text-[#152D18] rounded-[24px] p-6 sm:p-7 shadow-2xl border border-[#152D18]/15">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#152D18]/10">
          <h3 id="vendor-ing-modal-title" className="ed-font-display text-[22px] font-bold text-[#152D18]">
            Tambah Bahan Baku
          </h3>
          <button
            type="button"
            aria-label="Tutup modal bahan baku"
            onClick={onClose}
            className="w-11 h-11 rounded-full bg-[#F5F0E3] text-[#152D18] flex items-center justify-center hover:bg-[#C8E29D] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="vi-nama" className="block text-[12px] font-bold uppercase tracking-[0.08em] text-[#465445] mb-1.5">
              Nama Bahan
            </label>
            <input
              id="vi-nama"
              type="text"
              required
              minLength={2}
              value={form.namaBahan}
              onChange={(e) => onChange({ ...form, namaBahan: e.target.value })}
              placeholder="Contoh: Daging Sapi Has Dalam"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/15 text-[14px] text-[#152D18]"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="vi-stok" className="block text-[12px] font-bold uppercase tracking-[0.08em] text-[#465445] mb-1.5">
                Stok
              </label>
              <input
                id="vi-stok"
                type="number"
                min={0}
                required
                value={form.stok}
                onChange={(e) => onChange({ ...form, stok: Number(e.target.value) || 0 })}
                className="w-full min-h-[44px] px-3 py-2 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/15 text-[14px] text-[#152D18] ed-tabular"
              />
            </div>
            <div>
              <label htmlFor="vi-satuan" className="block text-[12px] font-bold uppercase tracking-[0.08em] text-[#465445] mb-1.5">
                Satuan
              </label>
              <input
                id="vi-satuan"
                type="text"
                required
                value={form.satuan}
                onChange={(e) => onChange({ ...form, satuan: e.target.value })}
                placeholder="kg / box"
                className="w-full min-h-[44px] px-3 py-2 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/15 text-[14px] text-[#152D18]"
              />
            </div>
            <div>
              <label htmlFor="vi-harga" className="block text-[12px] font-bold uppercase tracking-[0.08em] text-[#465445] mb-1.5">
                Harga/Unit
              </label>
              <input
                id="vi-harga"
                type="number"
                min={0}
                step={1000}
                value={form.harga}
                onChange={(e) => onChange({ ...form, harga: Number(e.target.value) || 0 })}
                className="w-full min-h-[44px] px-3 py-2 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/15 text-[14px] text-[#152D18] ed-tabular"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-full border border-[#152D18]/20 text-[13px] font-bold text-[#152D18] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] text-[13px] font-bold cursor-pointer"
            >
              Simpan Bahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ============================================================
 * 6. VENDOR SUBMIT BID MODAL
 * ============================================================ */
export const VendorBidModal: React.FC<{
  tender: TenderRequest | null;
  price: number;
  proposal: string;
  note: string;
  submitting: boolean;
  onChangePrice: (n: number) => void;
  onChangeProposal: (s: string) => void;
  onChangeNote: (s: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}> = ({
  tender,
  price,
  proposal,
  note,
  submitting,
  onChangePrice,
  onChangeProposal,
  onChangeNote,
  onSubmit,
  onClose,
}) => {
  useEscapeClose(Boolean(tender), onClose);
  if (!tender) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="vendor-bid-modal-title"
      className="fixed inset-0 z-50 bg-[#152D18]/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-[#FBF8F1] text-[#152D18] rounded-[24px] p-6 sm:p-7 shadow-2xl border border-[#152D18]/15">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#152D18]/10">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#465445]">
              Ajukan Penawaran RFQ
            </p>
            <h3 id="vendor-bid-modal-title" className="ed-font-display text-[21px] font-bold text-[#152D18] mt-0.5">
              {tender.ringkasanRFQ}
            </h3>
            <p className="text-[12px] text-[#465445] ed-tabular mt-1">
              {tender.jumlahPorsi} pax &middot; Target {formatRupiah(tender.budgetMaksimalPerPorsi)}/pax
            </p>
          </div>
          <button
            type="button"
            aria-label="Tutup modal penawaran"
            onClick={onClose}
            className="w-11 h-11 rounded-full bg-[#F5F0E3] text-[#152D18] flex items-center justify-center hover:bg-[#C8E29D] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="vb-price" className="block text-[12px] font-bold uppercase tracking-[0.08em] text-[#465445] mb-1.5">
              Harga Penawaran per Porsi (Rp)
            </label>
            <input
              id="vb-price"
              type="number"
              min={5000}
              step={500}
              required
              value={price}
              onChange={(e) => onChangePrice(Number(e.target.value) || 0)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/15 text-[14px] text-[#152D18] ed-tabular"
            />
          </div>

          <div>
            <label htmlFor="vb-proposal" className="block text-[12px] font-bold uppercase tracking-[0.08em] text-[#465445] mb-1.5">
              Ringkasan Proposal Menu
            </label>
            <textarea
              id="vb-proposal"
              rows={3}
              required
              minLength={20}
              value={proposal}
              onChange={(e) => onChangeProposal(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/15 text-[14px] text-[#152D18]"
            />
          </div>

          <div>
            <label htmlFor="vb-note" className="block text-[12px] font-bold uppercase tracking-[0.08em] text-[#465445] mb-1.5">
              Catatan Tambahan (Opsional)
            </label>
            <input
              id="vb-note"
              type="text"
              value={note}
              onChange={(e) => onChangeNote(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/15 text-[14px] text-[#152D18]"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-full border border-[#152D18]/20 text-[13px] font-bold text-[#152D18] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] px-5 py-2 rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] text-[13px] font-bold disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Mengirim...' : 'Kirim Penawaran'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ============================================================
 * 7. VENDOR BANK ACCOUNT MODAL
 * ============================================================ */
export const VendorBankModal: React.FC<{
  isOpen: boolean;
  details: VendorBankDetails;
  onChange: (next: VendorBankDetails) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}> = ({ isOpen, details, onChange, onSubmit, onClose }) => {
  useEscapeClose(isOpen, onClose);
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="vendor-bank-modal-title"
      className="fixed inset-0 z-50 bg-[#152D18]/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-[#FBF8F1] text-[#152D18] rounded-[24px] p-6 sm:p-7 shadow-2xl border border-[#152D18]/15">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#152D18]/10">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#152D18]" />
            <h3 id="vendor-bank-modal-title" className="ed-font-display text-[22px] font-bold text-[#152D18]">
              Rekening Pencairan
            </h3>
          </div>
          <button
            type="button"
            aria-label="Tutup modal rekening"
            onClick={onClose}
            className="w-11 h-11 rounded-full bg-[#F5F0E3] text-[#152D18] flex items-center justify-center hover:bg-[#C8E29D] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="vbank-name" className="block text-[12px] font-bold uppercase tracking-[0.08em] text-[#465445] mb-1.5">
              Nama Bank
            </label>
            <input
              id="vbank-name"
              type="text"
              required
              value={details.bankName}
              onChange={(e) => onChange({ ...details, bankName: e.target.value })}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/15 text-[14px] text-[#152D18]"
            />
          </div>
          <div>
            <label htmlFor="vbank-number" className="block text-[12px] font-bold uppercase tracking-[0.08em] text-[#465445] mb-1.5">
              Nomor Rekening
            </label>
            <input
              id="vbank-number"
              type="text"
              required
              value={details.accountNumber}
              onChange={(e) => onChange({ ...details, accountNumber: e.target.value })}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/15 text-[14px] text-[#152D18] ed-tabular"
            />
          </div>
          <div>
            <label htmlFor="vbank-holder" className="block text-[12px] font-bold uppercase tracking-[0.08em] text-[#465445] mb-1.5">
              Atas Nama
            </label>
            <input
              id="vbank-holder"
              type="text"
              required
              value={details.accountHolder}
              onChange={(e) => onChange({ ...details, accountHolder: e.target.value })}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/15 text-[14px] text-[#152D18]"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-full border border-[#152D18]/20 text-[13px] font-bold text-[#152D18] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-full bg-[#152D18] text-[#F5F0E3] text-[13px] font-bold hover:bg-[#1E3C22] cursor-pointer"
            >
              Simpan Rekening
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
