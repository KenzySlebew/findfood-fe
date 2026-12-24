import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  GitCompare,
  GraduationCap,
  Loader2,
  MessageSquare,
  Minus,
  PartyPopper,
  Plus,
  Users,
} from 'lucide-react';
import type { User, ClientCustomRequestOutput } from '../types';
import { api } from '../services/api';
import { EditorialNavbar } from '../components/landing/EditorialNavbar';
import { EditorialFooter } from '../components/landing/EditorialFooter';
import {
  SIMULATED_VENDOR_OFFERS,
  VendorChatModal,
  VendorCompareModal,
} from '../components/planner/PlannerModals';
import { VendorFoodCostStudio } from '../components/planner/VendorFoodCostStudio';
import { formatRupiah, parsePlannerQueryParams } from '../utils/editorialLogic';
import { clampNumericInput } from '../utils/plannerPricingLogic';

interface AIPlannerPageProps {
  user?: User | null;
  cartCount?: number;
  onOpenAuth?: (tab?: 'login' | 'register') => void;
  onOpenCart?: () => void;
  onLogout?: () => void;
  onSelectPlan?: (
    plan: string,
    price: number,
    source?: 'planner' | 'subscription',
    detail?: string
  ) => void;
}

const EVENT_TYPES = [
  { id: 'meeting', label: 'Rapat Direksi / VIP', Icon: Briefcase },
  { id: 'townhall', label: 'Townhall 200+ Pax', Icon: Users },
  { id: 'seminar', label: 'Workshop & Seminar', Icon: GraduationCap },
  { id: 'gathering', label: 'Gathering Outdoor', Icon: PartyPopper },
] as const;

export const AIPlannerPage: React.FC<AIPlannerPageProps> = ({
  user = null,
  cartCount = 0,
  onOpenAuth = () => {},
  onOpenCart = () => {},
  onLogout = () => {},
  onSelectPlan,
}) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const prefill = parsePlannerQueryParams(searchParams.toString());
  const hasPrefill = Boolean(prefill.pax || prefill.budgetPerPax);

  const [eventType, setEventType] = useState<string>('meeting');
  const [pax, setPax] = useState<number>(prefill.pax ?? 120);
  const [paxDraft, setPaxDraft] = useState<string>(String(prefill.pax ?? 120));
  const [budgetPerPax, setBudgetPerPax] = useState<number>(prefill.budgetPerPax ?? 45000);
  const [halalCertified, setHalalCertified] = useState(true);
  const [noSeafood, setNoSeafood] = useState(false);
  const [vegetarianOption, setVegetarianOption] = useState(true);
  const [includeFruitsAndDrinks, setIncludeFruitsAndDrinks] = useState(true);

  const [clientAiResult, setClientAiResult] = useState<ClientCustomRequestOutput | null>(null);
  const [isAiLive, setIsAiLive] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const [tenderSaveMode, setTenderSaveMode] = useState<'idle' | 'live' | 'simulated'>('idle');
  const [createdTenderId, setCreatedTenderId] = useState<string | null>(null);

  const [activeChatVendor, setActiveChatVendor] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<
    Array<{ sender: 'user' | 'vendor'; text: string; time: string }>
  >([
    {
      sender: 'vendor',
      text: 'Halo! Silakan sampaikan catatan alergi, waktu pengantaran, atau penyesuaian menu untuk acara Anda.',
      time: '11:02',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [showCompareModal, setShowCompareModal] = useState(false);

  if (user?.role === 'VENDOR') {
    return (
      <VendorFoodCostStudio
        user={user}
        cartCount={cartCount}
        onOpenAuth={onOpenAuth}
        onOpenCart={onOpenCart}
        onLogout={onLogout}
      />
    );
  }

  const totalBudget = pax * budgetPerPax;
  const activeEventLabel =
    EVENT_TYPES.find((ev) => ev.id === eventType)?.label || 'Rapat Direksi / VIP';

  const handleGenerateAI = async () => {
    setIsGenerating(true);
    setTenderSaveMode('idle');

    const prefDiet =
      [
        halalCertified ? 'Halal' : '',
        noSeafood ? 'Tanpa Seafood' : '',
        vegetarianOption ? 'Opsi Vegetarian' : '',
        includeFruitsAndDrinks ? 'Buah Potong & Minuman' : '',
      ]
        .filter(Boolean)
        .join(', ') || 'Standar Seimbang';

    try {
      const res = await api.aiClientCustomRequest({
        totalBudget,
        jumlahPorsi: pax,
        kategoriAcara: activeEventLabel,
        preferensiDiet: prefDiet,
        catatanKhusus: `Acara ${activeEventLabel} untuk ${pax} porsi, target ${formatRupiah(budgetPerPax)}/pax`,
      });

      if (res.data) {
        setClientAiResult(res.data);
        setIsAiLive(true);
        setIsGenerating(false);
        return;
      }
    } catch {
      // Offline preview fallback
    }

    setClientAiResult({
      ringkasanRFQ: `Paket ${activeEventLabel} (${pax} Pax)`,
      budgetMaksimalPerPorsi: budgetPerPax,
      totalTargetBudget: totalBudget,
      rekomendasiMenu: {
        karbohidrat: 'Nasi Pandan Daun Jeruk (180g)',
        laukUtama: noSeafood ? 'Ayam Panggang Madu Ketumbar (120g)' : 'Ayam Panggang Madu / Beef Bulgogi (120g)',
        laukPendamping: vegetarianOption
          ? 'Tumis Buncis Jagung Manis & Tahu Sutra (80g)'
          : 'Tumis Buncis Jagung Manis Daging Cincang (80g)',
        pelengkap: 'Bakwan Jagung Renyah & Sambal Bajak',
        pencuciMulut: includeFruitsAndDrinks ? 'Potongan Semangka & Melon Segar' : 'Opsional buah musiman',
        minuman: includeFruitsAndDrinks ? 'Air Mineral 330ml & Teh Dingin' : 'Air Mineral 330ml',
      },
      catatanVendor: [
        'Kemasan food-grade tertutup rapi dengan label menu',
        'Tiba di lokasi H-30 menit sebelum jam makan',
        halalCertified ? 'Bahan baku memenuhi standar Halal' : 'Sesuai preferensi diet tertulis',
      ],
      kriteriaKelayakan: 'Mitra katering terverifikasi sesuai kapasitas porsi acara.',
    });
    setIsAiLive(false);
    setIsGenerating(false);
  };

  const handleBroadcastRfq = async () => {
    const prefDiet =
      [
        halalCertified ? 'Halal' : '',
        noSeafood ? 'Tanpa Seafood' : '',
        vegetarianOption ? 'Opsi Vegetarian' : '',
      ]
        .filter(Boolean)
        .join(', ') || 'Standar';

    if (user) {
      try {
        const res = await api.createTender({
          ringkasanRFQ: clientAiResult?.ringkasanRFQ || `Pengadaan ${activeEventLabel} (${pax} Pax)`,
          kategoriAcara: activeEventLabel,
          preferensiDiet: prefDiet,
          totalTargetBudget: totalBudget,
          jumlahPorsi: pax,
          catatanKhusus:
            clientAiResult?.kriteriaKelayakan ||
            'Pengantaran tiba H-30 menit sebelum acara dimulai.',
        });
        if (res.data?.id) {
          setCreatedTenderId(res.data.id);
          setTenderSaveMode('live');
          return;
        }
      } catch {
        // Fallback to honest offline simulation
      }
    }

    setCreatedTenderId(`SIM-RFQ-${Date.now().toString().slice(-6)}`);
    setTenderSaveMode('simulated');
  };

  const handleSelectVendor = (vendorName: string, pricePerPax: number) => {
    onSelectPlan?.(
      `Penawaran ${vendorName} (${pax} Pax)`,
      pricePerPax * pax,
      'planner',
      `${pax} porsi @ ${formatRupiah(pricePerPax)} (${activeEventLabel})`
    );
    navigate('/pricing');
  };

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    setChatMessages((prev) => [...prev, { sender: 'user', text: chatInput.trim(), time: '11:05' }]);
    setChatInput('');
    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'vendor',
          text: 'Catatan Anda kami terima dalam simulasi chat. Penyesuaian kemasan dan waktu tiba siap diakomodasi.',
          time: '11:06',
        },
      ]);
    }, 800);
  };

  const menuSlots = clientAiResult?.rekomendasiMenu
    ? [
        { label: 'Karbohidrat', value: clientAiResult.rekomendasiMenu.karbohidrat },
        { label: 'Lauk Utama', value: clientAiResult.rekomendasiMenu.laukUtama },
        { label: 'Lauk Pendamping', value: clientAiResult.rekomendasiMenu.laukPendamping },
        { label: 'Pelengkap', value: clientAiResult.rekomendasiMenu.pelengkap },
        { label: 'Pencuci Mulut', value: clientAiResult.rekomendasiMenu.pencuciMulut },
        { label: 'Minuman', value: clientAiResult.rekomendasiMenu.minuman },
      ]
    : [
        { label: 'Karbohidrat', value: 'Nasi Aromatik Pandan Daun Jeruk (180g)' },
        { label: 'Lauk Utama', value: 'Ayam Panggang Madu Ketumbar (120g)' },
        { label: 'Lauk Pendamping', value: 'Tumis Buncis Jagung Manis (80g)' },
        { label: 'Pelengkap', value: 'Bakwan Jagung & Sambal Bajak' },
        { label: 'Pencuci Mulut', value: 'Potongan Semangka & Melon Segar' },
        { label: 'Minuman', value: 'Air Mineral 330ml & Teh Dingin' },
      ];

  return (
    <div className="w-full max-w-[1600px] mx-auto px-[10px] sm:px-[14px] py-[14px] flex flex-col gap-[14px]">
      {/* BLOCK 1: WARM SAND HEADER + EMBEDDED NAVBAR */}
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

        <div className="px-5 sm:px-8 lg:px-10 pb-8 pt-2 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="ed-font-display font-black text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[0.98] tracking-[-0.03em]">
              AI Smart Planner.
            </h1>
            <p className="mt-2.5 text-sm text-[#243925] leading-relaxed">
              Tentukan jenis acara, jumlah porsi, dan pagu anggaran untuk menyusun rancangan menu lengkap siap tender.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
            <span className="px-4 py-2 rounded-full bg-[#152D18] text-[#F5F0E3] text-[13px] font-bold">
              Mode Client PIC
            </span>
            {hasPrefill && (
              <span className="px-3.5 py-2 rounded-full bg-[#FBF8F1] text-[#152D18] text-[13px] font-semibold ed-tabular">
                Terisi dari simulator: {pax} pax
              </span>
            )}
          </div>
        </div>
      </section>

      {/* BLOCK 2: WARM CREAM 2-COLUMN WORKBENCH */}
      <section className="w-full rounded-[24px] sm:rounded-[28px] bg-[#F5F0E3] text-[#152D18] p-5 sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* LEFT PANE: PARAMETER CONSOLE */}
          <div className="lg:col-span-5 bg-[#FBF8F1] rounded-[22px] p-6 border border-[#152D18]/14 space-y-6 lg:sticky lg:top-6">
            <div className="pb-3 border-b border-[#152D18]/12">
              <h2 className="ed-font-display font-bold text-2xl text-[#152D18]">Parameter Acara</h2>
              <p className="text-[13px] text-[#465445] mt-0.5">
                Sesuaikan kriteria porsi, anggaran, dan preferensi diet tim Anda.
              </p>
            </div>

            {/* Event Types */}
            <div className="space-y-2.5">
              <span className="text-[13px] font-bold block">Jenis Acara</span>
              <div className="grid grid-cols-2 gap-2">
                {EVENT_TYPES.map(({ id, label, Icon }) => {
                  const active = eventType === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setEventType(id)}
                      className={`min-h-[44px] px-3.5 py-2 rounded-[14px] text-left text-[13px] font-semibold flex items-center gap-2 transition-colors border ed-focus-dark ${
                        active
                          ? 'bg-[#152D18] text-[#FAF6EC] border-[#152D18]'
                          : 'bg-[#F5F0E3] text-[#152D18] border-[#152D18]/12 hover:bg-[#C8E29D]/40'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Pax Counter */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[13px]">
                <label htmlFor="planner-pax-input" className="font-bold">
                  Jumlah Porsi (Pax)
                </label>
                <span className="font-bold text-[#152D18] bg-[#C8E29D] px-2.5 py-0.5 rounded-full ed-tabular">
                  {pax} porsi
                </span>
              </div>
              <div className="flex items-center bg-[#F5F0E3] rounded-[16px] p-1.5 gap-2 border border-[#152D18]/15">
                <button
                  type="button"
                  onClick={() => {
                    const next = Math.max(20, pax - 10);
                    setPax(next);
                    setPaxDraft(String(next));
                  }}
                  aria-label="Kurangi 10 porsi"
                  className="w-11 h-11 rounded-[12px] bg-[#FBF8F1] flex items-center justify-center text-[#152D18] hover:bg-[#C8E29D]/50 transition-colors ed-focus-dark"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <input
                  id="planner-pax-input"
                  type="number"
                  min={20}
                  max={1500}
                  step={10}
                  value={paxDraft}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setPaxDraft(raw);
                    const parsed = Number(raw);
                    if (raw.trim() !== '' && Number.isFinite(parsed) && parsed > 0) {
                      setPax(Math.min(1500, Math.round(parsed)));
                    }
                  }}
                  onBlur={() => {
                    const clamped = clampNumericInput(paxDraft, 20, 1500, pax);
                    setPax(clamped);
                    setPaxDraft(String(clamped));
                  }}
                  className="w-full bg-transparent text-center text-base font-bold text-[#152D18] outline-none ed-tabular ed-focus-dark"
                />
                <button
                  type="button"
                  onClick={() => {
                    const next = Math.min(1500, pax + 10);
                    setPax(next);
                    setPaxDraft(String(next));
                  }}
                  aria-label="Tambah 10 porsi"
                  className="w-11 h-11 rounded-[12px] bg-[#FBF8F1] flex items-center justify-center text-[#152D18] hover:bg-[#C8E29D]/50 transition-colors ed-focus-dark"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Budget Per Pax Slider */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[13px]">
                <label htmlFor="planner-budget-slider" className="font-bold">
                  Pagu Maksimal per Porsi
                </label>
                <span className="font-bold text-[#152D18] ed-tabular">
                  {formatRupiah(budgetPerPax)}
                </span>
              </div>
              <input
                id="planner-budget-slider"
                type="range"
                min={25000}
                max={120000}
                step={2500}
                value={budgetPerPax}
                onChange={(e) => setBudgetPerPax(Number(e.target.value))}
                className="w-full accent-[#152D18] h-2 bg-[#F5F0E3] rounded-full ed-focus-dark"
              />
              <div className="flex justify-between text-[12px] text-[#465445] ed-tabular">
                <span>Rp 25.000</span>
                <span>Rp 75.000</span>
                <span>Rp 120.000</span>
              </div>
            </div>

            {/* Focal Readout Card */}
            <div className="p-4 rounded-[18px] bg-[#152D18] text-[#F5F0E3] flex items-center justify-between gap-3">
              <div>
                <span className="block text-[12px] text-[#C2D0BD]">Estimasi Total Pagu Acara</span>
                <span className="ed-font-display font-black text-2xl text-[#C8E29D] ed-tabular">
                  {formatRupiah(totalBudget)}
                </span>
              </div>
              <span className="text-[13px] font-semibold text-[#F5F0E3] ed-tabular">{pax} pax</span>
            </div>

            {/* Diet Checkboxes */}
            <div className="space-y-2">
              <span className="text-[13px] font-bold block">Preferensi &amp; Ketentuan Diet</span>
              <div className="space-y-2 text-[13px]">
                <label className="flex items-center justify-between p-3 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/10">
                  <span>Standar Halal</span>
                  <input
                    type="checkbox"
                    checked={halalCertified}
                    onChange={(e) => setHalalCertified(e.target.checked)}
                    className="w-4 h-4 accent-[#152D18] ed-focus-dark"
                  />
                </label>
                <label className="flex items-center justify-between p-3 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/10">
                  <span>Tanpa Seafood / Bebas Alergen Udang</span>
                  <input
                    type="checkbox"
                    checked={noSeafood}
                    onChange={(e) => setNoSeafood(e.target.checked)}
                    className="w-4 h-4 accent-[#152D18] ed-focus-dark"
                  />
                </label>
                <label className="flex items-center justify-between p-3 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/10">
                  <span>Sediakan Opsi Vegetarian (10%)</span>
                  <input
                    type="checkbox"
                    checked={vegetarianOption}
                    onChange={(e) => setVegetarianOption(e.target.checked)}
                    className="w-4 h-4 accent-[#152D18] ed-focus-dark"
                  />
                </label>
                <label className="flex items-center justify-between p-3 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/10">
                  <span>Termasuk Buah Potong &amp; Minuman</span>
                  <input
                    type="checkbox"
                    checked={includeFruitsAndDrinks}
                    onChange={(e) => setIncludeFruitsAndDrinks(e.target.checked)}
                    className="w-4 h-4 accent-[#152D18] ed-focus-dark"
                  />
                </label>
              </div>
            </div>

            {/* Single Primary CTA */}
            <button
              type="button"
              onClick={handleGenerateAI}
              disabled={isGenerating}
              className="w-full min-h-[48px] px-6 rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] text-sm font-bold transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isGenerating && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>{isGenerating ? 'Menyusun Rekomendasi...' : 'Susun Rekomendasi Menu'}</span>
            </button>
          </div>

          {/* RIGHT PANE: AI MENU PROPOSAL */}
          <div className="lg:col-span-7 bg-[#FBF8F1] rounded-[22px] p-6 sm:p-7 border border-[#152D18]/14 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#152D18]/12">
              <div>
                <h2 className="ed-font-display font-bold text-2xl text-[#152D18]">
                  {clientAiResult?.ringkasanRFQ || `Rancangan Menu ${activeEventLabel}`}
                </h2>
                <p className="text-[13px] text-[#465445] mt-1 ed-tabular">
                  {pax} porsi · Maks {formatRupiah(budgetPerPax)} / porsi · Total {formatRupiah(totalBudget)}
                </p>
              </div>
              <span className="px-3.5 py-1.5 rounded-full bg-[#DCE8C8] text-[#152D18] text-[12px] font-bold">
                {clientAiResult ? (isAiLive ? 'Hasil AI Live' : 'Pratinjau Offline') : 'Rancangan Awal'}
              </span>
            </div>

            {/* Dish Preview + Rationale */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center bg-[#F5F0E3] rounded-[18px] p-4 border border-[#152D18]/10">
              <div className="md:col-span-5 rounded-[14px] overflow-hidden bg-[#FBF8F1]">
                <img
                  src="/images/planner-img-1.jpg"
                  alt="Contoh penyajian paket bento acara"
                  width={360}
                  height={220}
                  className="w-full h-44 object-cover"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = '/images/katalog-nasikotak.jpg';
                  }}
                />
              </div>
              <div className="md:col-span-7 space-y-2.5">
                <h3 className="ed-font-display font-bold text-lg text-[#152D18]">
                  Catatan Operasional Mitra
                </h3>
                <ul className="space-y-1.5 text-[13px] text-[#465445]">
                  {(
                    clientAiResult?.catatanVendor || [
                      'Komposisi protein, sayur, dan karbohidrat seimbang untuk acara kantor.',
                      'Kemasan food-grade tertutup rapi, tiba H-30 menit sebelum sesi makan.',
                      'Dapat diteruskan sebagai spesifikasi tender ke beberapa dapur mitra.',
                    ]
                  ).map((note) => (
                    <li key={note} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#2D7A47] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 6-Slot Menu Composition */}
            <div className="space-y-3">
              <h3 className="ed-font-display font-bold text-lg text-[#152D18]">
                Susunan 6 Bagian Menu
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {menuSlots.map((slot) => (
                  <div
                    key={slot.label}
                    className="p-3.5 rounded-[16px] bg-[#F5F0E3] border border-[#152D18]/10"
                  >
                    <span className="block text-[12px] font-bold text-[#465445]">{slot.label}</span>
                    <span className="block text-sm font-semibold text-[#152D18] mt-0.5">
                      {slot.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Broadcast RFQ Footer */}
            <div className="pt-4 border-t border-[#152D18]/12 space-y-3">
              {tenderSaveMode === 'live' && (
                <div className="p-4 rounded-[18px] bg-[#C8E29D]/55 border border-[#152D18]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-[#1F3B22] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="text-[13px]">
                      <p className="font-bold text-[#152D18]">
                        Tender Tersimpan (ID: {createdTenderId})
                      </p>
                      <p className="text-[#1F3B22]">
                        Spesifikasi acara telah dikirim ke sistem tender Saji.AI.
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/dashboard"
                    className="min-h-[42px] px-4 rounded-full bg-[#152D18] text-[#FAF6EC] text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0"
                  >
                    <span>Buka Dashboard</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              )}

              {tenderSaveMode === 'simulated' && (
                <div className="p-4 rounded-[18px] bg-[#C9B48B]/40 border border-[#152D18]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-[13px] space-y-0.5">
                    <p className="font-bold text-[#152D18]">
                      Simulasi Offline (Belum Tersimpan ke Server)
                    </p>
                    <p className="text-[#243925] ed-tabular">
                      Referensi pratinjau: {createdTenderId}. Masuk akun saat backend aktif untuk menyimpan tender nyata.
                    </p>
                  </div>
                  {!user && (
                    <button
                      type="button"
                      onClick={() => onOpenAuth('login')}
                      className="min-h-[42px] px-4 rounded-full bg-[#152D18] text-[#FAF6EC] text-xs font-bold shrink-0"
                    >
                      Masuk untuk Simpan
                    </button>
                  )}
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-[13px] text-[#465445]">
                  Teruskan spesifikasi ini agar mitra katering mengajukan penawaran harga.
                </p>
                <button
                  type="button"
                  onClick={handleBroadcastRfq}
                  className="min-h-[46px] px-6 rounded-full bg-[#152D18] hover:bg-[#1E3C22] text-[#FAF6EC] text-sm font-bold transition-colors shrink-0"
                >
                  Siarkan Tender RFQ
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BLOCK 3: DEEP FOREST PRATINJAU PENAWARAN MITRA (SIMULASI) */}
      <section className="w-full rounded-[24px] sm:rounded-[28px] bg-[#152D18] text-[#F5F0E3] border border-[#F5F0E3]/16 p-5 sm:p-8 lg:p-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="ed-font-display font-black text-2xl sm:text-3xl text-[#F5F0E3]">
              Pratinjau Penawaran Mitra (Simulasi).
            </h2>
            <p className="mt-2 text-sm text-[#C2D0BD] ed-tabular">
              Contoh tampilan perbandingan penawaran dapur ketika tender dibuka untuk {pax} porsi.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCompareModal(true)}
            className="self-start md:self-auto min-h-[44px] px-5 rounded-full bg-[#1E3C22] hover:bg-[#2D5E2F] text-[#F5F0E3] text-[13px] font-bold border border-[#F5F0E3]/16 inline-flex items-center gap-2 transition-colors"
          >
            <GitCompare className="w-4 h-4 text-[#C8E29D]" aria-hidden="true" />
            <span>Bandingkan Menu</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {SIMULATED_VENDOR_OFFERS.map((offer) => (
            <article
              key={offer.id}
              className="rounded-[22px] bg-[#1E3C22] border border-[#F5F0E3]/14 p-6 flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-[14px] bg-[#C8E29D] text-[#152D18] flex items-center justify-center font-bold text-sm shrink-0">
                      {offer.initials}
                    </div>
                    <div>
                      <h3 className="ed-font-display font-bold text-lg text-[#F5F0E3] leading-snug">
                        {offer.name}
                      </h3>
                      <span className="text-[12px] text-[#C2D0BD]">{offer.tag}</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-[16px] bg-[#152D18] border border-[#F5F0E3]/12 ed-tabular">
                  <span className="block text-[12px] text-[#C2D0BD]">Simulasi harga per porsi</span>
                  <span className="block ed-font-display font-black text-2xl text-[#C8E29D] mt-0.5">
                    {formatRupiah(offer.pricePerPax)}
                  </span>
                  <span className="block text-[13px] text-[#F5F0E3]/90 mt-1">
                    Total {pax} pax: <strong>{formatRupiah(offer.pricePerPax * pax)}</strong>
                  </span>
                </div>

                <ul className="space-y-2 text-[13px] text-[#C2D0BD]">
                  {offer.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#C8E29D] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2 pt-3 border-t border-[#F5F0E3]/12">
                <button
                  type="button"
                  onClick={() => handleSelectVendor(offer.name, offer.pricePerPax)}
                  className="w-full min-h-[44px] rounded-full bg-[#C8E29D] hover:bg-[#DCE8C8] text-[#152D18] text-[13px] font-bold transition-colors"
                >
                  Pilih &amp; Lanjut Checkout
                </button>
                <button
                  type="button"
                  onClick={() => setActiveChatVendor(offer.name)}
                  className="w-full min-h-[40px] rounded-full text-[#C2D0BD] hover:text-[#F5F0E3] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Chat Simulasi</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <EditorialFooter />

      <VendorChatModal
        vendorName={activeChatVendor}
        messages={chatMessages}
        inputValue={chatInput}
        onChangeInput={setChatInput}
        onSend={handleSendChat}
        onClose={() => setActiveChatVendor(null)}
      />
      <VendorCompareModal
        isOpen={showCompareModal}
        pax={pax}
        onClose={() => setShowCompareModal(false)}
      />
    </div>
  );
};

export default AIPlannerPage;
