import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calculator,
  CheckCircle2,
  Gavel,
  Loader2,
  MessageSquare,
  Send,
  Utensils,
} from 'lucide-react';
import type { User, VendorCatalogHelperOutput } from '../../types';
import { api } from '../../services/api';
import { EditorialNavbar } from '../landing/EditorialNavbar';
import { EditorialFooter } from '../landing/EditorialFooter';
import { formatRupiah } from '../../utils/editorialLogic';
import { clampNumericInput, computeVendorBatchMetrics } from '../../utils/plannerPricingLogic';

interface VendorFoodCostStudioProps {
  user: User;
  cartCount: number;
  onOpenAuth: (tab?: 'login' | 'register') => void;
  onOpenCart: () => void;
  onLogout: () => void;
}

const RAW_COST_PER_PAX = 28200;

export const VendorFoodCostStudio: React.FC<VendorFoodCostStudioProps> = ({
  user,
  cartCount,
  onOpenAuth,
  onOpenCart,
  onLogout,
}) => {
  const [studioTab, setStudioTab] = useState<'food_cost' | 'rfq_review' | 'pic_chat'>('food_cost');
  const [batchPax, setBatchPax] = useState<number>(150);
  const [batchPaxDraft, setBatchPaxDraft] = useState<string>('150');
  const [sellingPrice, setSellingPrice] = useState<number>(45000);
  const [sellingPriceDraft, setSellingPriceDraft] = useState<string>('45000');
  const [customBidPrice, setCustomBidPrice] = useState<number>(42000);
  const [bidMenuTitle, setBidMenuTitle] = useState('Beef Bulgogi Eco-Bento + Buah Potong');
  const [bidSubmitted, setBidSubmitted] = useState(false);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [aiSourceLive, setAiSourceLive] = useState(false);
  const [vendorAiResult, setVendorAiResult] = useState<VendorCatalogHelperOutput | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'live' | 'simulated'>('idle');

  const [picChat, setPicChat] = useState<
    Array<{ sender: 'vendor' | 'client'; text: string; time: string }>
  >([
    {
      sender: 'client',
      text: 'Halo tim dapur, mohon pastikan pesanan tiba 30 menit sebelum jam makan siang dimulai.',
      time: '10:15',
    },
    {
      sender: 'vendor',
      text: 'Baik, kami jadwalkan keberangkatan lebih awal dengan kotak insulasi hangat.',
      time: '10:18',
    },
  ]);
  const [chatInput, setChatInput] = useState('');

  const metrics = computeVendorBatchMetrics(batchPax, sellingPrice, RAW_COST_PER_PAX);

  const handleRunAiAnalysis = async () => {
    setAiLoading(true);
    setAiAdvice(null);
    setSaveStatus('idle');
    try {
      const res = await api.aiVendorCatalogHelper({
        namaMenu: bidMenuTitle,
        kategori: 'nasi_kotak',
        perkiraanModalPerPorsi: RAW_COST_PER_PAX,
        targetMarginPersen: 35,
        bahanUtama: ['Sirloin Beef Slice', 'Beras Pulen', 'Saus Bulgogi', 'Minyak Wijen'],
      });
      if (res.data) {
        setVendorAiResult(res.data);
        setAiSourceLive(true);
        setAiAdvice(
          `${res.data.deskripsiMenarik} Rekomendasi jual: ${formatRupiah(
            res.data.rekomendasiHarga.hargaRekomendasiJual
          )} (${res.data.rekomendasiHarga.justifikasi}). Saran penyajian: ${res.data.saranPenyajian}`
        );
        setAiLoading(false);
        return;
      }
    } catch {
      // Offline preview fallback
    }
    setAiSourceLive(false);
    setAiAdvice(
      `Pratinjau Offline: Food cost ${metrics.foodCostPercent}% menyisakan margin kotor ${metrics.marginPercent}%. Mengelola pembelian daging dalam skala ${metrics.pax} porsi membantu menjaga margin di atas 35% tanpa mengurangi takaran lauk utama.`
    );
    setAiLoading(false);
  };

  const handleSaveMenuToCatalog = async () => {
    try {
      const res = await api.createMenu({
        nama: bidMenuTitle,
        kategori: 'nasi_kotak',
        harga: vendorAiResult?.rekomendasiHarga.hargaRekomendasiJual || sellingPrice,
        perkiraanModal: RAW_COST_PER_PAX,
        deskripsi:
          vendorAiResult?.deskripsiMenarik ||
          'Paket bento dengan bahan segar pilihan dan saus dapur rumahan.',
        tags: vendorAiResult?.tags || ['halal', 'bento'],
        tersedia: true,
      });
      setSaveStatus(res?.success ? 'live' : 'simulated');
    } catch {
      setSaveStatus('simulated');
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setPicChat((prev) => [...prev, { sender: 'vendor', text: chatInput.trim(), time: '10:22' }]);
    setChatInput('');
    setTimeout(() => {
      setPicChat((prev) => [
        ...prev,
        {
          sender: 'client',
          text: 'Terima kasih konfirmasinya. Tim penerima di lobi siap membantu serah terima.',
          time: '10:23',
        },
      ]);
    }, 800);
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto px-[10px] sm:px-[14px] py-[14px] flex flex-col gap-[14px]">
      {/* BLOCK 1: WARM SAND VENDOR HEADER + COMPUTED BATCH METRICS */}
      <section className="w-full rounded-[24px] sm:rounded-[28px] bg-[#C9B48B] text-[#152D18] overflow-hidden">
        <EditorialNavbar
          variant="page"
          user={user}
          cartCount={cartCount}
          textColor="#152D18"
          onOpenAuth={onOpenAuth}
          onOpenCart={onOpenCart}
          onLogout={onLogout}
        />

        <div className="px-5 sm:px-8 lg:px-10 pb-8 pt-2 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h1 className="ed-font-display font-black text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[0.98] tracking-[-0.03em]">
              Studio Dapur &amp; HPP.
            </h1>
            <p className="mt-2.5 text-sm text-[#243925] leading-relaxed">
              Halo, <strong className="text-[#152D18]">{user.namaToko || user.name}</strong>. Hitung komposisi HPP per batch, evaluasi margin laba, dan siapkan penawaran tender B2B.
            </p>
            <div className="mt-4">
              <Link
                to="/dashboard"
                className="inline-flex items-center min-h-[42px] px-5 rounded-full bg-[#152D18] text-[#FAF6EC] text-[13px] font-bold hover:bg-[#1E3C22] transition-colors"
              >
                Buka Portal Dashboard
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 ed-tabular">
            <div className="bg-[#FBF8F1] rounded-[18px] p-4 border border-[#152D18]/12 min-w-0">
              <span className="block text-[12px] font-semibold text-[#465445]">HPP / Porsi</span>
              <span className="block ed-font-display font-bold text-base sm:text-lg text-[#152D18] mt-1">
                {formatRupiah(metrics.rawCostPerPax)}
              </span>
            </div>
            <div className="bg-[#FBF8F1] rounded-[18px] p-4 border border-[#152D18]/12 min-w-0">
              <span className="block text-[12px] font-semibold text-[#465445]">Gross Margin</span>
              <span className="block ed-font-display font-bold text-base sm:text-lg text-[#1F3B22] mt-1">
                {metrics.marginPercent}%
              </span>
            </div>
            <div className="col-span-2 sm:col-span-1 bg-[#152D18] text-[#F5F0E3] rounded-[18px] p-4 min-w-0">
              <span className="block text-[12px] font-semibold text-[#C2D0BD]">Proyeksi Laba</span>
              <span className="block ed-font-display font-bold text-base sm:text-lg text-[#C8E29D] mt-1">
                {formatRupiah(metrics.totalProfit)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* BLOCK 2: WARM CREAM VENDOR WORKBENCH */}
      <section className="w-full rounded-[24px] sm:rounded-[28px] bg-[#F5F0E3] text-[#152D18] p-5 sm:p-8 lg:p-10 space-y-6">
        <div
          className="flex flex-wrap gap-2 pb-4 border-b border-[#152D18]/12"
          role="tablist"
          aria-label="Menu studio dapur"
        >
          {(
            [
              { id: 'food_cost', label: 'Kalkulator HPP & Resep', Icon: Calculator },
              { id: 'rfq_review', label: 'Simulasi Tender Masuk', Icon: Gavel },
              { id: 'pic_chat', label: 'Simulasi Chat PIC', Icon: MessageSquare },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = studioTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStudioTab(id)}
                className={`min-h-[44px] px-4 rounded-full text-[13px] font-bold inline-flex items-center gap-2 transition-colors ed-focus-dark ${
                  active
                    ? 'bg-[#152D18] text-[#FAF6EC]'
                    : 'bg-[#FBF8F1] text-[#152D18] border border-[#152D18]/14 hover:bg-[#C8E29D]/50'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: HPP & RECIPE OPTIMIZER */}
        {studioTab === 'food_cost' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-[#FBF8F1] p-6 rounded-[22px] border border-[#152D18]/14 space-y-5">
                <h2 className="ed-font-display font-bold text-xl text-[#152D18]">
                  Parameter Batch Produksi
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label htmlFor="vendor-batch-pax" className="block text-[13px] font-bold">
                      Target Jumlah Porsi (Pax)
                    </label>
                    <input
                      id="vendor-batch-pax"
                      type="number"
                      min={10}
                      max={2000}
                      step={10}
                      value={batchPaxDraft}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setBatchPaxDraft(raw);
                        const parsed = Number(raw);
                        if (raw.trim() !== '' && Number.isFinite(parsed) && parsed > 0) {
                          setBatchPax(Math.min(2000, Math.round(parsed)));
                        }
                      }}
                      onBlur={() => {
                        const clamped = clampNumericInput(batchPaxDraft, 10, 2000, batchPax);
                        setBatchPax(clamped);
                        setBatchPaxDraft(String(clamped));
                      }}
                      className="w-full bg-[#F5F0E3] px-3.5 py-2.5 rounded-[14px] text-sm font-bold border border-[#152D18]/16 ed-tabular ed-focus-dark"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {[50, 100, 150, 250, 500].map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => {
                            setBatchPax(q);
                            setBatchPaxDraft(String(q));
                          }}
                          className={`min-h-[34px] px-3 rounded-full text-[12px] font-bold ed-tabular ed-focus-dark ${
                            batchPax === q
                              ? 'bg-[#152D18] text-[#FAF6EC]'
                              : 'bg-[#F5F0E3] text-[#152D18] hover:bg-[#C8E29D]/60'
                          }`}
                        >
                          {q} pax
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="vendor-sell-price" className="block text-[13px] font-bold">
                      Target Harga Jual per Porsi (Rp)
                    </label>
                    <input
                      id="vendor-sell-price"
                      type="number"
                      min={20000}
                      max={250000}
                      step={1000}
                      value={sellingPriceDraft}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setSellingPriceDraft(raw);
                        const parsed = Number(raw);
                        if (raw.trim() !== '' && Number.isFinite(parsed) && parsed > 0) {
                          setSellingPrice(Math.min(250000, Math.round(parsed)));
                        }
                      }}
                      onBlur={() => {
                        const clamped = clampNumericInput(sellingPriceDraft, 20000, 250000, sellingPrice);
                        setSellingPrice(clamped);
                        setSellingPriceDraft(String(clamped));
                      }}
                      className="w-full bg-[#F5F0E3] px-3.5 py-2.5 rounded-[14px] text-sm font-bold border border-[#152D18]/16 ed-tabular ed-focus-dark"
                    />
                    <p className="text-[12px] text-[#465445] ed-tabular">
                      Referensi modal dasar contoh: {formatRupiah(RAW_COST_PER_PAX)} / porsi.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-[#FBF8F1] p-6 rounded-[22px] border border-[#152D18]/14 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="ed-font-display font-bold text-xl">
                    Rincian HPP Batch ({metrics.pax} Pax)
                  </h3>
                  <span className="text-[13px] font-bold text-[#152D18] bg-[#C8E29D] px-3 py-1 rounded-full ed-tabular">
                    Total HPP: {formatRupiah(metrics.totalHpp)}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px]">
                    <thead>
                      <tr className="border-b border-[#152D18]/15 text-[#465445]">
                        <th className="py-2.5 pr-4 font-bold">Komponen</th>
                        <th className="py-2.5 px-3 font-bold">Takaran</th>
                        <th className="py-2.5 px-3 font-bold">Per Porsi</th>
                        <th className="py-2.5 pl-3 text-right font-bold">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#152D18]/10 ed-tabular">
                      {[
                        { item: 'Daging Sapi Sirloin', qty: `${(metrics.pax * 0.15).toFixed(1)} kg`, perPax: 18000 },
                        { item: 'Beras Pandan Wangi', qty: `${(metrics.pax * 0.2).toFixed(1)} kg`, perPax: 3000 },
                        { item: 'Sayur Buncis & Baby Corn', qty: `${(metrics.pax * 0.1).toFixed(1)} kg`, perPax: 1500 },
                        { item: 'Bumbu & Saus Dapur', qty: 'Racikan Batch', perPax: 1200 },
                        { item: 'Kemasan Eco-Kraft Sekat 5', qty: `${metrics.pax} pcs`, perPax: 2000 },
                        { item: 'Alokasi Gas & Operasional', qty: 'Dapur Utama', perPax: 2500 },
                      ].map((row) => (
                        <tr key={row.item}>
                          <td className="py-3 pr-4 font-semibold text-[#152D18]">{row.item}</td>
                          <td className="py-3 px-3 text-[#465445]">{row.qty}</td>
                          <td className="py-3 px-3">{formatRupiah(row.perPax)}</td>
                          <td className="py-3 pl-3 text-right font-bold">
                            {formatRupiah(row.perPax * metrics.pax)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-6">
              <div className="bg-[#152D18] text-[#F5F0E3] p-6 rounded-[24px] space-y-4 ed-tabular">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-bold text-[#C8E29D]">Simulasi Laba Kotor</span>
                  <span className="px-2.5 py-1 rounded-full bg-[#C8E29D] text-[#152D18] text-xs font-bold">
                    Margin {metrics.marginPercent}%
                  </span>
                </div>
                <div className="space-y-2.5 text-[13px]">
                  <div className="flex justify-between pb-2 border-b border-[#F5F0E3]/15">
                    <span className="text-[#C2D0BD]">Pendapatan ({metrics.pax} pax)</span>
                    <span className="font-bold">{formatRupiah(metrics.totalRevenue)}</span>
                  </div>
                  <div className="flex justify-between pb-2 border-b border-[#F5F0E3]/15">
                    <span className="text-[#C2D0BD]">Total Modal HPP</span>
                    <span className="font-bold text-[#F5B88E]">- {formatRupiah(metrics.totalHpp)}</span>
                  </div>
                  <div className="flex justify-between items-baseline pt-1">
                    <span className="font-bold text-[#C8E29D]">Proyeksi Laba</span>
                    <span className="ed-font-display font-black text-2xl text-[#C8E29D]">
                      {formatRupiah(metrics.totalProfit)}
                    </span>
                  </div>
                </div>
                <p className="text-[12px] text-[#C2D0BD]">
                  Laba per porsi: {formatRupiah(metrics.grossProfitPerPax)} (Food cost {metrics.foodCostPercent}%).
                </p>
              </div>

              <div className="bg-[#FBF8F1] p-6 rounded-[22px] border border-[#152D18]/14 space-y-4">
                <div className="flex items-center gap-2">
                  <Utensils className="w-5 h-5 text-[#152D18]" aria-hidden="true" />
                  <h3 className="ed-font-display font-bold text-lg">Asisten Resep &amp; Harga</h3>
                </div>
                <p className="text-[13px] text-[#465445] leading-relaxed">
                  Minta saran deskripsi menu dan harga jual yang sesuai target margin 35%.
                </p>
                <button
                  type="button"
                  onClick={handleRunAiAnalysis}
                  disabled={aiLoading}
                  className="w-full min-h-[46px] rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] text-sm font-bold transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {aiLoading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  <span>{aiLoading ? 'Menganalisis...' : 'Analisis Efisiensi Resep'}</span>
                </button>

                {aiAdvice && (
                  <div className="p-4 rounded-[16px] bg-[#F5F0E3] border border-[#152D18]/15 space-y-3 text-[13px]">
                    <span className="inline-block font-bold text-[#1F3B22]">
                      {aiSourceLive ? 'Hasil AI Live' : 'Pratinjau Offline'}
                    </span>
                    <p className="text-[#152D18] leading-relaxed">{aiAdvice}</p>
                    <button
                      type="button"
                      onClick={handleSaveMenuToCatalog}
                      className="w-full min-h-[44px] rounded-full bg-[#152D18] hover:bg-[#1E3C22] text-[#FAF6EC] text-[13px] font-bold transition-colors"
                    >
                      Simpan Formula ke Katalog
                    </button>
                    {saveStatus === 'live' && (
                      <p className="text-[12px] font-bold text-[#2D7A47] flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>Tersimpan ke Katalog Toko.</span>
                      </p>
                    )}
                    {saveStatus === 'simulated' && (
                      <p className="text-[12px] font-bold text-[#152D18] bg-[#C9B48B]/40 p-2.5 rounded-[12px]">
                        Simulasi Offline (Belum Tersimpan ke Server). Jalankan backend dan masuk akun mitra untuk menyimpan permanen.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SIMULASI TENDER MASUK */}
        {studioTab === 'rfq_review' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 bg-[#FBF8F1] p-6 rounded-[22px] border border-[#152D18]/14 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#152D18]/12">
                <div>
                  <h2 className="ed-font-display font-bold text-xl">Contoh Tender Masuk</h2>
                  <p className="text-[12px] text-[#465445]">Simulasi Tender · Referensi SIM-RFQ-089</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#C8E29D] text-[#152D18] text-xs font-bold">
                  Simulasi
                </span>
              </div>
              <dl className="space-y-2.5 text-[13px] ed-tabular">
                <div className="flex justify-between py-1.5 border-b border-[#152D18]/10">
                  <dt className="text-[#465445]">Skala Porsi</dt>
                  <dd className="font-bold">150 Pax (Bento Rapat)</dd>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#152D18]/10">
                  <dt className="text-[#465445]">Batas Pagu</dt>
                  <dd className="font-bold">Maks Rp 45.000 / pax (Rp 6.750.000)</dd>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#152D18]/10">
                  <dt className="text-[#465445]">Target Tiba</dt>
                  <dd className="font-bold">11:00 WIB (H-30 menit)</dd>
                </div>
                <div className="flex justify-between py-1.5">
                  <dt className="text-[#465445]">Area Pengantaran</dt>
                  <dd className="font-bold">Jakarta Pusat</dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-6 bg-[#FBF8F1] p-6 rounded-[22px] border border-[#152D18]/14 space-y-4">
              <h2 className="ed-font-display font-bold text-xl">Form Penawaran Mitra (Simulasi)</h2>
              {bidSubmitted ? (
                <div className="p-5 rounded-[18px] bg-[#C8E29D]/50 border border-[#152D18]/15 space-y-3 text-[13px]">
                  <p className="font-bold text-[#152D18]">
                    Penawaran Simulasi Tercatat (Belum Tersimpan ke Server)
                  </p>
                  <p className="text-[#1F3B22] ed-tabular">
                    Paket <strong>{bidMenuTitle}</strong> senilai {formatRupiah(customBidPrice * 150)} (150 pax @ {formatRupiah(customBidPrice)}).
                  </p>
                  <button
                    type="button"
                    onClick={() => setBidSubmitted(false)}
                    className="min-h-[40px] px-4 rounded-full bg-[#152D18] text-[#FAF6EC] text-xs font-bold"
                  >
                    Ubah Penawaran
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setBidSubmitted(true);
                  }}
                  className="space-y-4 text-[13px]"
                >
                  <div className="space-y-1.5">
                    <label htmlFor="bid-menu-title" className="block font-bold">
                      Nama Paket Menu
                    </label>
                    <input
                      id="bid-menu-title"
                      type="text"
                      required
                      value={bidMenuTitle}
                      onChange={(e) => setBidMenuTitle(e.target.value)}
                      className="w-full bg-[#F5F0E3] px-3.5 py-2.5 rounded-[14px] border border-[#152D18]/16 ed-focus-dark"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="bid-unit-price" className="block font-bold">
                      Harga Penawaran per Porsi (Rp)
                    </label>
                    <input
                      id="bid-unit-price"
                      type="number"
                      required
                      min={15000}
                      value={customBidPrice}
                      onChange={(e) => setCustomBidPrice(Number(e.target.value) || 0)}
                      className="w-full bg-[#F5F0E3] px-3.5 py-2.5 rounded-[14px] font-bold border border-[#152D18]/16 ed-tabular ed-focus-dark"
                    />
                    <p className="text-[12px] text-[#465445] ed-tabular">
                      Total 150 pax: {formatRupiah(customBidPrice * 150)}
                    </p>
                  </div>
                  <button
                    type="submit"
                    className="w-full min-h-[46px] rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] text-sm font-bold transition-colors"
                  >
                    Kirim Simulasi Penawaran
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: SIMULASI CHAT PIC */}
        {studioTab === 'pic_chat' && (
          <div className="max-w-3xl mx-auto bg-[#FBF8F1] rounded-[24px] border border-[#152D18]/15 overflow-hidden">
            <div className="p-4 bg-[#152D18] text-[#F5F0E3] flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold">Koordinasi PIC Acara</h2>
                <p className="text-[12px] text-[#C2D0BD]">Simulasi Chat Lokal</p>
              </div>
              <span className="text-[12px] text-[#C8E29D] font-bold">SIM-RFQ-089</span>
            </div>
            <div className="p-5 h-72 overflow-y-auto space-y-3 bg-[#F5F0E3]">
              {picChat.map((msg, i) => (
                <div key={i} className={`flex flex-col ${msg.sender === 'vendor' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[78%] p-3 rounded-[16px] text-[13px] ${
                      msg.sender === 'vendor'
                        ? 'bg-[#152D18] text-[#F5F0E3]'
                        : 'bg-[#FBF8F1] text-[#152D18] border border-[#152D18]/12'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[12px] text-[#465445] mt-1 ed-tabular">{msg.time}</span>
                </div>
              ))}
            </div>
            <form onSubmit={handleSendChat} className="p-3 bg-[#FBF8F1] border-t border-[#152D18]/12 flex gap-2">
              <label htmlFor="vendor-chat-input" className="sr-only">
                Ketik pesan koordinasi
              </label>
              <input
                id="vendor-chat-input"
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ketik pesan koordinasi pengiriman..."
                className="flex-1 bg-[#F5F0E3] px-4 py-2.5 rounded-full text-[13px] border border-[#152D18]/15 ed-focus-dark"
              />
              <button
                type="submit"
                aria-label="Kirim pesan"
                className="min-h-[44px] px-5 rounded-full bg-[#152D18] text-[#FAF6EC] text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kirim</span>
              </button>
            </form>
          </div>
        )}
      </section>

      <EditorialFooter />
    </div>
  );
};
