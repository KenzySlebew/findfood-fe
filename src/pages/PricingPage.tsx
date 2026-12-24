import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Lock,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import type { CartItem, PaymentMethod, SelectedQuote, User } from '../types';
import { EditorialNavbar } from '../components/landing/EditorialNavbar';
import { EditorialFooter } from '../components/landing/EditorialFooter';
import { ProformaModal } from '../components/pricing/ProformaModal';
import { formatRupiah } from '../utils/editorialLogic';
import {
  computeCheckoutTotals,
  resolvePricingCheckoutMode,
} from '../utils/plannerPricingLogic';

interface PricingPageProps {
  user?: User | null;
  onOpenAuth?: (tab?: 'login' | 'register') => void;
  onLogout?: () => void;
  onOpenCart?: () => void;
  onSelectPlan: (
    plan: string,
    price: number,
    source?: 'planner' | 'subscription',
    detail?: string
  ) => void;
  cartSubtotal?: number;
  cartItemCount?: number;
  cartItems?: CartItem[];
  selectedQuote?: SelectedQuote | null;
  onClearQuote?: () => void;
}

const PROTECTION_STEPS = [
  {
    step: 1,
    title: 'Pesanan Dibuat & Dana Ditahan',
    description:
      'Ringkasan menu dan biaya dikunci sementara sampai seluruh jadwal pengantaran terkonfirmasi.',
  },
  {
    step: 2,
    title: 'Mitra Dapur Menyiapkan Bahan',
    description:
      'Dapur menerima spesifikasi porsi, catatan diet, dan mulai memasak sesuai jam target acara.',
  },
  {
    step: 3,
    title: 'Pengantaran Menuju Lokasi',
    description:
      'Hidangan dikemas rapi dan diantar sesuai alamat serta jam penerimaan yang tertulis di pesanan.',
  },
  {
    step: 4,
    title: 'PIC Memeriksa Kondisi & Porsi',
    description:
      'Penanggung jawab acara memverifikasi kelengkapan porsi dan kondisi hidangan menggunakan kode serah terima.',
  },
  {
    step: 5,
    title: 'Pesanan Selesai & Dana Diteruskan',
    description:
      'Setelah konfirmasi penerimaan berhasil, status pesanan selesai dan pembayaran diteruskan ke mitra.',
  },
] as const;

const PAYMENT_OPTIONS: ReadonlyArray<{
  id: PaymentMethod;
  name: string;
  detail: string;
  reference: string;
}> = [
  {
    id: 'qris',
    name: 'QRIS',
    detail: 'Pindai lewat aplikasi bank atau e-wallet',
    reference: 'QR-SAJI-SIM-2026',
  },
  {
    id: 'virtual_account',
    name: 'Virtual Account',
    detail: 'Nomor akun pembayaran per transaksi',
    reference: '8808 2026 0928 0012',
  },
  {
    id: 'transfer_bank',
    name: 'Transfer Bank',
    detail: 'Transfer manual dengan verifikasi kode unik',
    reference: 'BCA 8210 9928 1729',
  },
  {
    id: 'e_wallet',
    name: 'E-Wallet',
    detail: 'Pembayaran cepat via dompet digital',
    reference: 'EW-SAJI-2026-0928',
  },
];

const MVP_STANDARDS = [
  {
    title: 'Rincian biaya transparan sebelum bayar',
    desc: 'Subtotal menu, biaya pengantaran, dan biaya proteksi ditampilkan utuh sejak awal tanpa biaya tersembunyi.',
  },
  {
    title: 'Kurasi mitra dapur dan catatan diet',
    desc: 'Setiap pesanan membawa catatan alergi, preferensi menu, dan waktu tiba H-30 menit langsung ke dapur mitra.',
  },
  {
    title: 'Konfirmasi penerimaan sebelum selesai',
    desc: 'Pesanan ditandai selesai setelah penanggung jawab acara memverifikasi jumlah porsi dan kondisi hidangan.',
  },
];

const SAMPLE_ORDER_SUBTOTAL = 4500000;

export const PricingPage: React.FC<PricingPageProps> = ({
  user = null,
  onOpenAuth = () => {},
  onLogout = () => {},
  onOpenCart = () => {},
  onSelectPlan,
  cartSubtotal = 0,
  cartItemCount = 0,
  cartItems = [],
  selectedQuote = null,
  onClearQuote = () => {},
}) => {
  const [billingPeriod, setBillingPeriod] = useState<'weekly' | 'monthly'>('monthly');
  const [sampleLoaded, setSampleLoaded] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>('qris');
  const [copiedRef, setCopiedRef] = useState(false);

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [escrowSimulated, setEscrowSimulated] = useState(false);
  const [otpCode, setOtpCode] = useState('8921');
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpVerified, setOtpVerified] = useState(false);
  const [showProformaModal, setShowProformaModal] = useState(false);

  const subscriptionPrice = billingPeriod === 'monthly' ? 900000 : 250000;
  const subscriptionUnit = billingPeriod === 'monthly' ? '/ pax / bulan' : '/ pax / minggu';

  const sourceMode = resolvePricingCheckoutMode({
    cartItemCount,
    cartSubtotal,
    selectedQuote,
    sampleLoaded,
  });

  const activeSubtotal =
    sourceMode === 'cart'
      ? cartSubtotal
      : sourceMode === 'quote' && selectedQuote
      ? selectedQuote.total
      : sourceMode === 'sample'
      ? SAMPLE_ORDER_SUBTOTAL
      : 0;

  const totals = computeCheckoutTotals(activeSubtotal);
  const activePaymentOption =
    PAYMENT_OPTIONS.find((p) => p.id === selectedPayment) || PAYMENT_OPTIONS[0];

  const handleSelectSubscription = () => {
    const label =
      billingPeriod === 'monthly' ? 'Langganan Bulanan Kantor' : 'Langganan Mingguan Kantor';
    const detail =
      billingPeriod === 'monthly'
        ? 'Rotasi menu Senin sampai Jumat selama 1 bulan kerja'
        : 'Rotasi menu Senin sampai Jumat selama 1 minggu kerja';
    onSelectPlan(label, subscriptionPrice, 'subscription', detail);
    setEscrowSimulated(false);
    document.getElementById('checkout-panel')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCopyRef = () => {
    navigator.clipboard?.writeText(activePaymentOption.reference);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  const handleSimulateLock = () => {
    setEscrowSimulated(true);
    setCurrentStep((prev) => (prev < 2 ? 2 : prev));
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.trim().length < 4) {
      setOtpError('Masukkan minimal 4 digit kode serah terima (contoh: 8921).');
      return;
    }
    setOtpError(null);
    setOtpVerified(true);
    setCurrentStep(5);
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto px-[10px] sm:px-[14px] py-[14px] flex flex-col gap-[14px]">
      {/* BLOCK 1: WARM CREAM HEADER + 2 HONEST PRD SERVICE PATHS */}
      <section className="w-full rounded-[24px] sm:rounded-[28px] bg-[#F5F0E3] text-[#152D18] overflow-hidden">
        <EditorialNavbar
          variant="page"
          user={user}
          cartCount={cartItemCount}
          textColor="#152D18"
          onOpenAuth={onOpenAuth}
          onOpenCart={onOpenCart}
          onLogout={onLogout}
        />

        <div className="px-5 sm:px-8 lg:px-10 pb-8 lg:pb-10 pt-2 space-y-8">
          <div className="max-w-2xl">
            <h1 className="ed-font-display font-black text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[0.98] tracking-[-0.03em]">
              Paket &amp; Checkout.
            </h1>
            <p className="mt-2.5 text-sm text-[#465445] leading-relaxed">
              Pilih skema pemesanan yang sesuai kebutuhan acara atau konsumsi rutin kantor, lalu selesaikan checkout dengan alur proteksi pesanan.
            </p>
          </div>

          {/* 2-Path Asymmetric Comparison (No 3-tier template slop) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* PATH 1: PEMESANAN ACARA & TENDER RFQ */}
            <article className="rounded-[24px] bg-[#FBF8F1] border border-[#152D18]/14 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <span className="text-[13px] font-bold text-[#465445] block">
                  Jalur 1 · Acara &amp; Pengadaan Sekali Jalan
                </span>
                <div>
                  <h2 className="ed-font-display font-black text-2xl sm:text-3xl text-[#152D18]">
                    Pemesanan Acara &amp; Tender RFQ
                  </h2>
                  <p className="mt-2 text-sm text-[#465445] leading-relaxed">
                    Untuk rapat direksi, seminar, workshop, atau syukuran 15 hingga 1.000+ porsi tanpa komitmen langganan.
                  </p>
                </div>

                <div className="py-4 border-y border-[#152D18]/12 ed-tabular">
                  <span className="ed-font-display font-black text-3xl text-[#152D18]">
                    Mulai Rp 25.000
                  </span>
                  <span className="text-[13px] font-semibold text-[#465445] ml-1.5">/ porsi</span>
                </div>

                <ul className="space-y-2.5 text-sm text-[#152D18]">
                  {[
                    'Pesan langsung dari katalog atau susun spesifikasi lewat AI Smart Planner',
                    'Bandingkan penawaran dari beberapa dapur mitra sesuai pagu anggaran',
                    'Rincian ongkir dan biaya proteksi terlihat utuh sebelum pembayaran',
                    'Cocok untuk kebutuhan bento rapat, snack box, hingga prasmanan',
                  ].map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#2D7A47] shrink-0 mt-1" aria-hidden="true" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <Link
                  to="/ai-planner"
                  className="flex-1 min-h-[46px] px-5 rounded-full bg-[#152D18] hover:bg-[#1E3C22] text-[#FAF6EC] text-sm font-bold transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span>Susun di AI Planner</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/katalog"
                  className="min-h-[46px] px-5 rounded-full bg-[#F5F0E3] hover:bg-[#C8E29D]/60 text-[#152D18] text-sm font-bold border border-[#152D18]/15 transition-colors inline-flex items-center justify-center ed-focus-dark"
                >
                  Lihat Katalog
                </Link>
              </div>
            </article>

            {/* PATH 2: LANGGANAN RUTIN KANTOR */}
            <article className="rounded-[24px] bg-[#152D18] text-[#F5F0E3] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[13px] font-bold text-[#C8E29D]">
                    Jalur 2 · Konsumsi Rutin Tim
                  </span>
                  <div
                    className="inline-flex bg-[#1E3C22] p-1 rounded-full border border-[#F5F0E3]/16"
                    role="group"
                    aria-label="Pilih periode langganan"
                  >
                    <button
                      type="button"
                      aria-pressed={billingPeriod === 'weekly'}
                      onClick={() => setBillingPeriod('weekly')}
                      className={`min-h-[34px] px-3.5 rounded-full text-xs font-bold transition-colors ${
                        billingPeriod === 'weekly'
                          ? 'bg-[#C8E29D] text-[#152D18]'
                          : 'text-[#F5F0E3] hover:text-[#C8E29D]'
                      }`}
                    >
                      Mingguan
                    </button>
                    <button
                      type="button"
                      aria-pressed={billingPeriod === 'monthly'}
                      onClick={() => setBillingPeriod('monthly')}
                      className={`min-h-[34px] px-3.5 rounded-full text-xs font-bold transition-colors ${
                        billingPeriod === 'monthly'
                          ? 'bg-[#C8E29D] text-[#152D18]'
                          : 'text-[#F5F0E3] hover:text-[#C8E29D]'
                      }`}
                    >
                      Bulanan
                    </button>
                  </div>
                </div>

                <div>
                  <h2 className="ed-font-display font-black text-2xl sm:text-3xl text-[#F5F0E3]">
                    Langganan Rutin Kantor
                  </h2>
                  <p className="mt-2 text-sm text-[#C2D0BD] leading-relaxed">
                    Jadwal makan siang tim berganti Senin sampai Jumat dengan satu ringkasan tagihan terpusat.
                  </p>
                </div>

                <div className="py-4 border-y border-[#F5F0E3]/16 ed-tabular">
                  <span className="ed-font-display font-black text-3xl text-[#C8E29D]">
                    {formatRupiah(subscriptionPrice)}
                  </span>
                  <span className="text-[13px] font-semibold text-[#C2D0BD] ml-1.5">
                    {subscriptionUnit}
                  </span>
                </div>

                <ul className="space-y-2.5 text-sm text-[#F5F0E3]/95">
                  {[
                    'Rotasi menu harian Senin sampai Jumat tanpa perlu pesan ulang',
                    'Preferensi diet dan alergi anggota tim tersimpan rapi',
                    'Jadwal pengantaran tetap sebelum jam istirahat makan siang',
                    'Rekap konsumsi dan estimasi proforma siap cetak untuk tim finance',
                  ].map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#C8E29D] shrink-0 mt-1" aria-hidden="true" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={handleSelectSubscription}
                className="w-full min-h-[46px] px-6 rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] text-sm font-bold transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>
                  Pilih Langganan {billingPeriod === 'monthly' ? 'Bulanan' : 'Mingguan'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </article>
          </div>
        </div>
      </section>

      {/* BLOCK 2: WARM SAND CHECKOUT SUMMARY + 5-STEP PROTECTION SIMULATION */}
      <section
        id="checkout-panel"
        className="w-full rounded-[24px] sm:rounded-[28px] bg-[#C9B48B] text-[#152D18] p-5 sm:p-8 lg:p-10 space-y-6"
      >
        <div className="max-w-2xl">
          <h2 className="ed-font-display font-black text-2xl sm:text-4xl leading-tight text-[#152D18]">
            Checkout &amp; Alur Proteksi Pesanan.
          </h2>
          <p className="mt-2 text-sm text-[#243925] leading-relaxed">
            Periksa rincian keranjang atau paket terpilih Anda, pilih metode pembayaran, dan coba simulasi verifikasi penerimaan pesanan.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: ACTIVE ORDER SUMMARY + PAYMENT OPTIONS */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-[#FBF8F1] rounded-[22px] p-6 sm:p-7 border border-[#152D18]/14 space-y-5">
              {/* PRIORITY 1: REAL CART */}
              {sourceMode === 'cart' && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#152D18]/12">
                    <div>
                      <h3 className="ed-font-display font-bold text-xl text-[#152D18]">
                        Ringkasan Keranjang Aktif ({cartItemCount} Porsi)
                      </h3>
                      <p className="text-[13px] text-[#465445] mt-0.5">
                        Seluruh item dan biaya disinkronkan langsung dengan Keranjang Pesanan.
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#C8E29D] text-[#152D18] text-xs font-bold">
                      Keranjang Aktif
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {cartItems.map((item) => (
                      <div
                        key={item.dish.id}
                        className="p-3 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/10 flex items-center justify-between gap-3 text-[13px] ed-tabular"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-[#152D18] truncate">{item.dish.name}</p>
                          <p className="text-[#465445]">
                            {item.quantity} porsi × {formatRupiah(item.dish.price)}
                          </p>
                        </div>
                        <span className="font-bold text-[#152D18] shrink-0">
                          {formatRupiah(item.dish.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {selectedQuote && (
                    <div className="p-3.5 rounded-[14px] bg-[#C9B48B]/30 border border-[#152D18]/14 flex flex-wrap items-center justify-between gap-2 text-[12px]">
                      <span className="text-[#152D18]">
                        Keranjang aktif diprioritaskan. Paket tersimpan lainnya:{' '}
                        <strong>{selectedQuote.title}</strong>.
                      </span>
                      <button
                        type="button"
                        onClick={onClearQuote}
                        className="font-bold underline text-[#152D18] ed-focus-dark"
                      >
                        Hapus paket
                      </button>
                    </div>
                  )}
                </>
              )}

              {/* PRIORITY 2: SELECTED QUOTE FROM AI PLANNER OR SUBSCRIPTION */}
              {sourceMode === 'quote' && selectedQuote && (
                <div className="pb-4 border-b border-[#152D18]/12 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="inline-block px-3 py-1 rounded-full bg-[#C8E29D] text-[#152D18] text-xs font-bold mb-2">
                      Paket Terpilih ({selectedQuote.source === 'planner' ? 'Dari AI Planner' : 'Langganan'})
                    </span>
                    <h3 className="ed-font-display font-bold text-xl text-[#152D18]">
                      {selectedQuote.title}
                    </h3>
                    {selectedQuote.detail && (
                      <p className="text-[13px] text-[#465445] mt-1">{selectedQuote.detail}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClearQuote();
                      setEscrowSimulated(false);
                    }}
                    className="min-h-[40px] px-3.5 rounded-full bg-[#F5F0E3] text-[#152D18] text-xs font-bold border border-[#152D18]/15 inline-flex items-center gap-1.5 ed-focus-dark"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Hapus Pilihan</span>
                  </button>
                </div>
              )}

              {/* PRIORITY 3: EXPLICIT OPT-IN SAMPLE */}
              {sourceMode === 'sample' && (
                <div className="pb-4 border-b border-[#152D18]/12 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="inline-block px-3 py-1 rounded-full bg-[#C9B48B]/60 text-[#152D18] text-xs font-bold mb-2">
                      Contoh Pesanan (Simulasi)
                    </span>
                    <h3 className="ed-font-display font-bold text-xl text-[#152D18]">
                      100 Pax Bento Nusantara Rapat
                    </h3>
                    <p className="text-[13px] text-[#465445] mt-1">
                      Contoh simulasi untuk menguji rincian biaya, proforma cetak, dan alur OTP.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSampleLoaded(false);
                      setEscrowSimulated(false);
                    }}
                    className="min-h-[40px] px-3.5 rounded-full bg-[#F5F0E3] text-[#152D18] text-xs font-bold border border-[#152D18]/15 ed-focus-dark"
                  >
                    Reset Contoh
                  </button>
                </div>
              )}

              {/* PRIORITY 4: HONEST EMPTY STATE */}
              {sourceMode === 'empty' && (
                <div className="py-6 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-[#F5F0E3] text-[#152D18] flex items-center justify-center mx-auto border border-[#152D18]/12">
                    <ShoppingBag className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="ed-font-display font-bold text-xl text-[#152D18]">
                      Keranjang Anda masih kosong
                    </h3>
                    <p className="text-sm text-[#465445] max-w-md mx-auto">
                      Pilih menu dari katalog untuk mulai checkout nyata, atau muat contoh pesanan untuk mencoba simulasi alur proteksi.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                    <Link
                      to="/katalog"
                      className="min-h-[44px] px-5 rounded-full bg-[#152D18] hover:bg-[#1E3C22] text-[#FAF6EC] text-sm font-bold inline-flex items-center gap-2 transition-colors"
                    >
                      <span>Pilih Menu di Katalog</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setSampleLoaded(true)}
                      className="min-h-[44px] px-5 rounded-full bg-[#F5F0E3] hover:bg-[#C8E29D]/50 text-[#152D18] text-sm font-bold border border-[#152D18]/15 transition-colors ed-focus-dark"
                    >
                      Muat Contoh Pesanan (Simulasi)
                    </button>
                  </div>
                </div>
              )}

              {/* UNIFIED COST BREAKDOWN (Shown whenever cart, quote, or sample is active) */}
              {sourceMode !== 'empty' && (
                <div className="space-y-2.5 text-sm ed-tabular">
                  <div className="flex justify-between text-[#465445]">
                    <span>Subtotal Pesanan</span>
                    <span className="font-semibold text-[#152D18]">{formatRupiah(totals.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#465445]">
                    <span>Pengantaran</span>
                    <span className="font-semibold text-[#152D18]">{formatRupiah(totals.deliveryFee)}</span>
                  </div>
                  <div className="flex justify-between text-[#465445]">
                    <span>Biaya Proteksi Pesanan</span>
                    <span className="font-semibold text-[#152D18]">{formatRupiah(totals.escrowFee)}</span>
                  </div>
                  <div className="pt-3 mt-2 border-t border-[#152D18]/14 flex justify-between items-baseline">
                    <span className="font-bold text-base text-[#152D18]">Total Tagihan</span>
                    <span className="ed-font-display font-black text-2xl sm:text-3xl text-[#152D18]">
                      {formatRupiah(totals.grandTotal)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* PAYMENT METHOD CARD */}
            <div className="bg-[#FBF8F1] rounded-[22px] p-6 sm:p-7 border border-[#152D18]/14 space-y-5">
              <div>
                <h3 className="ed-font-display font-bold text-xl text-[#152D18]">
                  Metode Pembayaran
                </h3>
                <p className="text-[13px] text-[#465445] mt-1">
                  Pilihan saluran pembayaran yang tersedia pada alur checkout Saji.AI.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Pilih metode pembayaran">
                {PAYMENT_OPTIONS.map((pm) => {
                  const checked = selectedPayment === pm.id;
                  return (
                    <label
                      key={pm.id}
                      className={`p-4 rounded-[16px] border flex items-start gap-3 transition-colors ${
                        checked
                          ? 'bg-[#C8E29D]/45 border-[#152D18]'
                          : 'bg-[#F5F0E3] border-[#152D18]/14 hover:bg-[#C8E29D]/20'
                      }`}
                    >
                      <input
                        type="radio"
                        name="pricing_payment_method"
                        value={pm.id}
                        checked={checked}
                        onChange={() => setSelectedPayment(pm.id)}
                        className="mt-1 w-4 h-4 accent-[#152D18] ed-focus-dark"
                      />
                      <span className="min-w-0">
                        <span className="block text-sm font-bold text-[#152D18]">{pm.name}</span>
                        <span className="block text-[12px] text-[#465445] mt-0.5">{pm.detail}</span>
                      </span>
                    </label>
                  );
                })}
              </div>

              {/* Reference Copy Box */}
              <div className="p-4 rounded-[16px] bg-[#F5F0E3] border border-[#152D18]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="block text-[12px] font-bold text-[#465445]">
                    Referensi Simulasi ({activePaymentOption.name})
                  </span>
                  <span className="text-base font-bold text-[#152D18] ed-tabular">
                    {activePaymentOption.reference}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyRef}
                  className="min-h-[40px] px-4 rounded-full bg-[#FBF8F1] hover:bg-[#C8E29D]/50 text-[#152D18] text-xs font-bold border border-[#152D18]/15 inline-flex items-center justify-center gap-1.5 transition-colors ed-focus-dark"
                >
                  {copiedRef ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Salin Kode</span>
                    </>
                  )}
                </button>
              </div>

              {escrowSimulated && (
                <div className="p-4 rounded-[16px] bg-[#C8E29D]/55 border border-[#152D18]/16 text-[13px] text-[#152D18] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="font-bold">Simulasi Offline: Dana Ditandai Terkunci (Langkah 2 Aktif)</p>
                    <p className="text-[#1F3B22]">
                      Coba masukkan kode OTP di panel kanan untuk menyelesaikan simulasi serah terima.
                    </p>
                  </div>
                  {!user && (
                    <button
                      type="button"
                      onClick={() => onOpenAuth('login')}
                      className="min-h-[40px] px-4 rounded-full bg-[#152D18] text-[#FAF6EC] text-xs font-bold shrink-0"
                    >
                      Masuk untuk Simpan
                    </button>
                  )}
                </div>
              )}

              {/* Primary & Proforma Actions */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {sourceMode === 'cart' ? (
                  <button
                    type="button"
                    onClick={onOpenCart}
                    className="flex-1 min-h-[48px] px-6 rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] text-sm font-bold transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <Lock className="w-4 h-4" aria-hidden="true" />
                    <span>Lanjutkan Checkout via Keranjang</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={sourceMode === 'empty'}
                    onClick={handleSimulateLock}
                    className="flex-1 min-h-[48px] px-6 rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] text-sm font-bold transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-45"
                  >
                    <Lock className="w-4 h-4" aria-hidden="true" />
                    <span>Kunci Dana (Simulasi Escrow)</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={sourceMode === 'empty'}
                  onClick={() => setShowProformaModal(true)}
                  className="min-h-[48px] px-5 rounded-full bg-[#F5F0E3] hover:bg-[#C8E29D]/50 text-[#152D18] text-sm font-bold border border-[#152D18]/15 transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-45 ed-focus-dark"
                >
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  <span>Proforma Siap Cetak</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: 5-STEP PROTECTION TIMELINE + OTP + HONEST STANDARDS */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#FBF8F1] rounded-[22px] p-6 sm:p-7 border border-[#152D18]/14 space-y-5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#152D18]/12">
                <h3 className="ed-font-display font-bold text-xl text-[#152D18]">
                  Alur Proteksi Pesanan (Simulasi)
                </h3>
                <span className="text-[12px] font-bold px-2.5 py-1 rounded-full bg-[#F5F0E3] text-[#152D18] ed-tabular">
                  Langkah {currentStep}/5
                </span>
              </div>

              <div className="space-y-2.5">
                {PROTECTION_STEPS.map((s) => {
                  const isActive = currentStep === s.step;
                  const isPassed = currentStep > s.step;
                  return (
                    <button
                      key={s.step}
                      type="button"
                      aria-current={isActive ? 'step' : undefined}
                      onClick={() => setCurrentStep(s.step)}
                      className={`w-full text-left p-3.5 rounded-[16px] border transition-colors flex items-start gap-3 ed-focus-dark ${
                        isActive
                          ? 'bg-[#152D18] text-[#F5F0E3] border-[#152D18]'
                          : isPassed
                          ? 'bg-[#C8E29D]/40 text-[#152D18] border-[#152D18]/15'
                          : 'bg-[#F5F0E3] text-[#152D18] border-[#152D18]/12 hover:bg-[#C8E29D]/25'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ed-tabular ${
                          isActive
                            ? 'bg-[#C8E29D] text-[#152D18]'
                            : isPassed
                            ? 'bg-[#152D18] text-[#FAF6EC]'
                            : 'bg-[#FBF8F1] text-[#152D18]'
                        }`}
                      >
                        {isPassed ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : s.step}
                      </span>
                      <span>
                        <span className="block text-[13px] font-bold">{s.title}</span>
                        <span
                          className={`block text-[12px] mt-0.5 leading-relaxed ${
                            isActive ? 'text-[#C2D0BD]' : 'text-[#465445]'
                          }`}
                        >
                          {s.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Interactive OTP Simulation */}
              <div className="p-4 rounded-[18px] bg-[#F5F0E3] border border-[#152D18]/14 space-y-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#2D7A47]" aria-hidden="true" />
                  <span className="text-[13px] font-bold text-[#152D18]">
                    Simulasi Validasi Kode Serah Terima (OTP)
                  </span>
                </div>
                <p className="text-[12px] text-[#465445] leading-relaxed">
                  Masukkan 4 digit kode contoh (misal 8921) untuk menguji tahap konfirmasi penerimaan di lokasi acara.
                </p>

                {otpVerified ? (
                  <div className="p-3 rounded-[14px] bg-[#C8E29D] text-[#152D18] text-[13px] font-bold flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Simulasi OTP berhasil. Langkah 5 aktif.</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpVerified(false);
                        setCurrentStep(1);
                      }}
                      className="text-xs underline shrink-0 ed-focus-dark"
                    >
                      Ulangi
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <label htmlFor="pricing-otp-input" className="sr-only">
                        Kode OTP serah terima
                      </label>
                      <input
                        id="pricing-otp-input"
                        type="text"
                        value={otpCode}
                        aria-invalid={Boolean(otpError)}
                        aria-describedby={otpError ? 'pricing-otp-error' : undefined}
                        onChange={(e) => {
                          setOtpCode(e.target.value);
                          if (otpError) setOtpError(null);
                        }}
                        placeholder="Contoh: 8921"
                        className="w-28 bg-[#FBF8F1] px-3 py-2.5 rounded-[12px] text-sm font-bold text-center text-[#152D18] border border-[#152D18]/18 ed-tabular ed-focus-dark"
                      />
                      <button
                        type="submit"
                        className="flex-1 min-h-[44px] px-4 rounded-full bg-[#152D18] hover:bg-[#1E3C22] text-[#FAF6EC] text-xs font-bold transition-colors"
                      >
                        Simulasikan Validasi OTP
                      </button>
                    </div>
                    {otpError && (
                      <p id="pricing-otp-error" role="alert" className="text-[12px] font-medium text-[#C8331B]">
                        {otpError}
                      </p>
                    )}
                  </form>
                )}
              </div>
            </div>

            {/* Honest MVP Service Standards */}
            <div className="bg-[#152D18] text-[#F5F0E3] rounded-[22px] p-6 space-y-4">
              <h3 className="ed-font-display font-bold text-xl text-[#C8E29D]">
                Standar Layanan Saji.AI
              </h3>
              <div className="space-y-3">
                {MVP_STANDARDS.map((item) => (
                  <div
                    key={item.title}
                    className="p-3.5 rounded-[16px] bg-[#1E3C22] border border-[#F5F0E3]/12 space-y-1"
                  >
                    <p className="text-[13px] font-bold text-[#F5F0E3]">{item.title}</p>
                    <p className="text-[12px] text-[#C2D0BD] leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <EditorialFooter />

      <ProformaModal
        isOpen={showProformaModal}
        onClose={() => setShowProformaModal(false)}
        sourceMode={sourceMode}
        cartItems={cartItems}
        selectedQuote={selectedQuote}
        totals={totals}
        paymentMethodLabel={activePaymentOption.name}
      />
    </div>
  );
};

export default PricingPage;
