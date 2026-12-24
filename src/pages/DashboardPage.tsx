import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  RefreshCw,
  ShieldCheck,
  Store,
  UserCheck,
} from 'lucide-react';
import type {
  CateringPlan,
  Ingredient,
  MenuKategori,
  Order,
  OrderStatus,
  TenderBid,
  TenderRequest,
  User,
} from '../types';
import { api } from '../services/api';
import { EditorialNavbar } from '../components/landing/EditorialNavbar';
import { EditorialFooter } from '../components/landing/EditorialFooter';
import { ClientDashboardView } from '../components/dashboard/ClientDashboardView';
import { VendorDashboardView } from '../components/dashboard/VendorDashboardView';
import {
  ClientInvoiceModal,
  TenderBidsModal,
  VendorAiHelperModal,
  VendorBankModal,
  VendorBidModal,
  VendorIngredientModal,
  VendorMenuModal,
  type InvoiceSummaryData,
  type VendorAiResult,
  type VendorBankDetails,
  type VendorMenuFormState,
} from '../components/dashboard/DashboardModals';
import { formatRupiah } from '../utils/editorialLogic';
import { buildDispatchResi } from '../utils/operationalLogic';

interface DashboardPageProps {
  user: User | null;
  cartCount?: number;
  onOpenAuth: (initialTab?: 'login' | 'register') => void;
  onOpenCart?: () => void;
  onLogout?: () => void;
  onLoginDemo?: (role: 'CLIENT' | 'VENDOR' | 'SUPER_ADMIN') => void;
}

const DEMO_CLIENT_ORDERS: Order[] = [
  {
    id: 'ord-client-demo-1',
    clientId: 'demo-client',
    vendorId: 'v-demo-1',
    jenisPesanan: 'REGULAR',
    totalHarga: 4500000,
    statusPesanan: 'DELIVERY',
    statusPembayaran: 'PAID',
    alamatKirim: 'Menara Sahid Sudirman Lt. 24, Jakarta Pusat',
    catatan: '100 Box Nasi Liwet Solo Komplit (Contoh)',
    vendor: { id: 'v-demo-1', namaToko: 'Kurnia Boga Mandiri (Contoh)' },
    createdAt: '2026-10-26T09:00:00Z',
  },
  {
    id: 'ord-client-demo-2',
    clientId: 'demo-client',
    vendorId: 'v-demo-2',
    jenisPesanan: 'REGULAR',
    totalHarga: 1900000,
    statusPesanan: 'PENDING',
    statusPembayaran: 'UNPAID',
    alamatKirim: 'Jl. HR Rasuna Said, Kuningan',
    catatan: '50 Box Bento Ayam Teriyaki (Contoh)',
    vendor: { id: 'v-demo-2', namaToko: 'Dapur Nusantara Selera (Contoh)' },
    createdAt: '2026-10-26T14:00:00Z',
  },
];

const DEMO_CLIENT_TENDERS: TenderRequest[] = [
  {
    id: 'tnd-client-demo-1',
    clientId: 'demo-client',
    ringkasanRFQ: 'Makan Siang Workshop Produk 150 Pax (Contoh)',
    kategoriAcara: 'Corporate Gathering',
    preferensiDiet: 'Halal, Non-MSG',
    totalTargetBudget: 6750000,
    budgetMaksimalPerPorsi: 45000,
    jumlahPorsi: 150,
    status: 'OPEN',
    _count: { bids: 2 },
  },
];

const DEMO_VENDOR_ORDERS: Order[] = [
  {
    id: 'ord-vendor-demo-1',
    clientId: 'c-demo-1',
    vendorId: 'demo-vendor',
    jenisPesanan: 'REGULAR',
    totalHarga: 4500000,
    statusPesanan: 'PENDING',
    statusPembayaran: 'PAID',
    alamatKirim: 'Menara Sahid Sudirman Lt. 24, Jakarta Pusat',
    catatan: '100 Box Nasi Liwet Solo Komplit (Contoh)',
    client: { id: 'c-demo-1', name: 'Tim Acara Divisi Produk (Contoh)' },
    createdAt: '2026-10-26T09:30:00Z',
  },
  {
    id: 'ord-vendor-demo-2',
    clientId: 'c-demo-2',
    vendorId: 'demo-vendor',
    jenisPesanan: 'TENDER',
    totalHarga: 6600000,
    statusPesanan: 'PROCESSING',
    statusPembayaran: 'PAID',
    alamatKirim: 'SCBD Lot 10, Jakarta Selatan',
    catatan: '120 Porsi Prasmanan Rapat Kerja (Contoh)',
    client: { id: 'c-demo-2', name: 'Panitia Workshop Kuartal (Contoh)' },
    createdAt: '2026-10-25T13:00:00Z',
  },
];

const DEMO_VENDOR_MENUS: CateringPlan[] = [
  {
    id: 'menu-demo-1',
    vendorId: 'demo-vendor',
    nama: 'Nasi Liwet Ayam Suwir Komplit (Contoh)',
    deskripsi: 'Nasi liwet gurih, ayam suwir kemangi, sambal bajak, dan lalapan segar.',
    perkiraanModal: 26000,
    harga: 42000,
    kategori: 'nasi_kotak',
    tags: ['halal', 'nusantara'],
    tersedia: true,
  },
  {
    id: 'menu-demo-2',
    vendorId: 'demo-vendor',
    nama: 'Bento Beef Teriyaki & Salad (Contoh)',
    deskripsi: 'Daging sapi iris saus teriyaki, nasi pulen, salad wijen, dan buah potong.',
    perkiraanModal: 30000,
    harga: 48000,
    kategori: 'nasi_kotak',
    tags: ['halal', 'bento'],
    tersedia: true,
  },
  {
    id: 'menu-demo-3',
    vendorId: 'demo-vendor',
    nama: 'Prasmanan Nusantara 5 Lauk (Contoh)',
    deskripsi: 'Paket prasmanan lengkap peralatan pemanas untuk minimal 80 porsi.',
    perkiraanModal: 42000,
    harga: 65000,
    kategori: 'prasmanan',
    tags: ['prasmanan', 'halal'],
    tersedia: false,
  },
];

const DEMO_VENDOR_INGREDIENTS: Ingredient[] = [
  { id: 'ing-1', vendorId: 'demo-vendor', nama: 'Beras Pandan Wangi', stok: 80, satuan: 'kg', harga: 16000 },
  { id: 'ing-2', vendorId: 'demo-vendor', nama: 'Daging Sapi Has Dalam', stok: 8, satuan: 'kg', harga: 145000 },
  { id: 'ing-3', vendorId: 'demo-vendor', nama: 'Ayam Fillet Paha', stok: 35, satuan: 'kg', harga: 52000 },
  { id: 'ing-4', vendorId: 'demo-vendor', nama: 'Kotak Kemasan Kraft', stok: 220, satuan: 'box', harga: 2500 },
];

const DEMO_OPEN_TENDERS: TenderRequest[] = [
  {
    id: 'tnd-open-demo-1',
    clientId: 'c-ext-1',
    ringkasanRFQ: 'Makan Siang Seminar Teknologi 200 Pax (Contoh)',
    kategoriAcara: 'Seminar',
    preferensiDiet: 'Halal, Non-MSG',
    totalTargetBudget: 8600000,
    budgetMaksimalPerPorsi: 43000,
    jumlahPorsi: 200,
    status: 'OPEN',
  },
  {
    id: 'tnd-open-demo-2',
    clientId: 'c-ext-2',
    ringkasanRFQ: 'Snack Box & Makan Siang Rapat Direksi 60 Pax (Contoh)',
    kategoriAcara: 'Corporate Meeting',
    preferensiDiet: 'Halal, Rendah Minyak',
    totalTargetBudget: 3600000,
    budgetMaksimalPerPorsi: 60000,
    jumlahPorsi: 60,
    status: 'OPEN',
  },
];

const EMPTY_MENU_FORM: VendorMenuFormState = {
  nama: '',
  kategori: 'nasi_kotak',
  harga: 45000,
  perkiraanModal: 28000,
  deskripsi: '',
  tersedia: true,
};

export const DashboardPage: React.FC<DashboardPageProps> = ({
  user,
  cartCount = 0,
  onOpenAuth,
  onOpenCart,
  onLogout,
  onLoginDemo,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Live API states (null = fallback to stateful demo)
  const [liveClientOrders, setLiveClientOrders] = useState<Order[] | null>(null);
  const [liveClientTenders, setLiveClientTenders] = useState<TenderRequest[] | null>(null);
  const [liveVendorOrders, setLiveVendorOrders] = useState<Order[] | null>(null);
  const [liveVendorMenus, setLiveVendorMenus] = useState<CateringPlan[] | null>(null);
  const [liveVendorIngs, setLiveVendorIngs] = useState<Ingredient[] | null>(null);
  const [liveOpenTenders, setLiveOpenTenders] = useState<TenderRequest[] | null>(null);

  // Stateful offline fallbacks so actions work smoothly when API is offline
  const [demoClientOrders, setDemoClientOrders] = useState<Order[]>(DEMO_CLIENT_ORDERS);
  const [demoClientTenders, setDemoClientTenders] = useState<TenderRequest[]>(DEMO_CLIENT_TENDERS);
  const [demoVendorOrders, setDemoVendorOrders] = useState<Order[]>(DEMO_VENDOR_ORDERS);
  const [demoVendorMenus, setDemoVendorMenus] = useState<CateringPlan[]>(DEMO_VENDOR_MENUS);
  const [demoVendorIngs, setDemoVendorIngs] = useState<Ingredient[]>(DEMO_VENDOR_INGREDIENTS);
  const [demoOpenTenders] = useState<TenderRequest[]>(DEMO_OPEN_TENDERS);

  // Client modals
  const [activeInvoice, setActiveInvoice] = useState<InvoiceSummaryData | null>(null);
  const [activeBidsModal, setActiveBidsModal] = useState<{
    tender: TenderRequest;
    bids: TenderBid[];
  } | null>(null);

  // Vendor modals & payout state
  const [menuModalOpen, setMenuModalOpen] = useState(false);
  const [menuForm, setMenuForm] = useState<VendorMenuFormState>(EMPTY_MENU_FORM);

  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiResult, setAiResult] = useState<VendorAiResult | null>(null);

  const [ingModalOpen, setIngModalOpen] = useState(false);
  const [ingForm, setIngForm] = useState({ namaBahan: '', stok: 20, satuan: 'kg', harga: 45000 });

  const [biddingTender, setBiddingTender] = useState<TenderRequest | null>(null);
  const [bidPrice, setBidPrice] = useState(40000);
  const [bidProposal, setBidProposal] = useState(
    'Paket menu lengkap dengan kemasan rapi, sambal terpisah, dan pengantaran tepat waktu.'
  );
  const [bidNote, setBidNote] = useState('Termasuk peralatan makan ramah lingkungan.');
  const [submittingBid, setSubmittingBid] = useState(false);

  const [bankModalOpen, setBankModalOpen] = useState(false);
  const [bankDetails, setBankDetails] = useState<VendorBankDetails>({
    bankName: 'BCA (Bank Central Asia)',
    accountNumber: '892-102-9981',
    accountHolder: 'Kurnia Boga Mandiri (Contoh)',
  });
  const [tempBank, setTempBank] = useState<VendorBankDetails>(bankDetails);
  const [withdrawnAmount, setWithdrawnAmount] = useState(0);
  const loadSeqRef = useRef(0);
  const bannerTimerRef = useRef<number | null>(null);

  const notify = (msg: string) => {
    setStatusBanner(msg);
    if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = window.setTimeout(() => setStatusBanner(null), 4000);
  };

  const isNetworkOfflineError = (err: unknown): boolean => {
    const msg = err instanceof Error ? err.message : '';
    return (
      !msg ||
      msg.includes('Failed to fetch') ||
      msg.includes('NetworkError') ||
      msg.includes('kesalahan jaringan') ||
      msg.includes('Error 502') ||
      msg.includes('Error 503') ||
      msg.includes('Error 504') ||
      msg.includes('Error 404')
    );
  };

  const loadDashboardData = async (currentUser: User | null) => {
    if (!currentUser) return;
    const seq = ++loadSeqRef.current;
    setIsLoading(true);
    try {
      if (currentUser.role === 'VENDOR') {
        const [incomingRes, menusRes, ingsRes, tendersRes] = await Promise.all([
          api.getVendorIncomingOrders().catch(() => null),
          api.getMyMenus().catch(() => null),
          api.getIngredients().catch(() => null),
          api.getOpenTenders().catch(() => null),
        ]);
        if (seq !== loadSeqRef.current) return;
        setLiveVendorOrders(Array.isArray(incomingRes?.data?.orders) ? incomingRes.data.orders : null);
        setLiveVendorMenus(Array.isArray(menusRes?.data?.menus) ? menusRes.data.menus : null);
        setLiveVendorIngs(Array.isArray(ingsRes?.data?.ingredients) ? ingsRes.data.ingredients : null);
        setLiveOpenTenders(Array.isArray(tendersRes?.data?.tenders) ? tendersRes.data.tenders : null);
      } else {
        const [ordersRes, tendersRes] = await Promise.all([
          api.getMyOrders().catch(() => null),
          api.getMyTenders().catch(() => null),
        ]);
        if (seq !== loadSeqRef.current) return;
        setLiveClientOrders(Array.isArray(ordersRes?.data?.orders) ? ordersRes.data.orders : null);
        setLiveClientTenders(Array.isArray(tendersRes?.data?.tenders) ? tendersRes.data.tenders : null);
      }
    } finally {
      if (seq === loadSeqRef.current) setIsLoading(false);
    }
  };

  useEffect(() => {
    // Reset all user-scoped live data, modals, and payout state cleanly on account/role switch
    loadSeqRef.current += 1;
    setLiveClientOrders(null);
    setLiveClientTenders(null);
    setLiveVendorOrders(null);
    setLiveVendorMenus(null);
    setLiveVendorIngs(null);
    setLiveOpenTenders(null);
    setActiveInvoice(null);
    setActiveBidsModal(null);
    setMenuModalOpen(false);
    setAiModalOpen(false);
    setIngModalOpen(false);
    setBiddingTender(null);
    setBankModalOpen(false);
    setWithdrawnAmount(0);
    setBankDetails({
      bankName: 'BCA (Bank Central Asia)',
      accountNumber: '892-102-9981',
      accountHolder: user?.namaToko || user?.name || 'Mitra Dapur (Contoh)',
    });
    setStatusBanner(null);

    if (user) {
      loadDashboardData(user);
    }
    return () => {
      loadSeqRef.current += 1;
    };
  }, [user?.id, user?.role]);

  /* ───────────────────────────────────────────────────────────
   * LOGGED-OUT GATE VIEW
   * ─────────────────────────────────────────────────────────── */
  if (!user) {
    return (
      <div className="w-full min-h-screen bg-[#152D18] text-[#F5F0E3] px-[10px] sm:px-[14px] py-[14px] flex flex-col gap-[14px] max-w-[1600px] mx-auto">
        <section className="w-full bg-[#C9B48B] text-[#152D18] rounded-[24px] sm:rounded-[28px] overflow-hidden">
          <EditorialNavbar
            variant="page"
            user={null}
            cartCount={cartCount}
            onOpenAuth={onOpenAuth}
            onOpenCart={onOpenCart || (() => {})}
            onLogout={onLogout || (() => {})}
          />

          <div className="px-5 sm:px-10 pt-4 pb-8 sm:pb-10 max-w-2xl">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#243925]">
              Portal Operasional
            </span>
            <h1 className="ed-font-display text-[36px] sm:text-[52px] font-black tracking-[-0.03em] leading-[1.02] text-[#152D18] mt-2">
              Dashboard Saji.AI.
            </h1>
            <p className="mt-3 text-[15px] sm:text-[16px] text-[#243925] leading-[1.55]">
              Masuk untuk mengelola pesanan katering, membandingkan penawaran RFQ, atau mengatur etalase menu dapur Anda.
            </p>
          </div>
        </section>

        <section className="w-full bg-[#F5F0E3] text-[#152D18] rounded-[24px] sm:rounded-[28px] p-6 sm:p-10 flex items-center justify-center">
          <div className="w-full max-w-xl bg-[#FBF8F1] rounded-[24px] p-6 sm:p-8 border border-[#152D18]/12">
            <div className="w-12 h-12 rounded-full bg-[#C8E29D] text-[#152D18] flex items-center justify-center mb-4">
              <Lock className="w-5 h-5" />
            </div>
            <h2 className="ed-font-display text-[26px] font-bold text-[#152D18]">
              Masuk ke Ruang Kerja Anda
            </h2>
            <p className="text-[14px] text-[#465445] mt-1.5 leading-relaxed">
              Pilih akun demo instan untuk mencoba alur Klien atau Mitra Dapur, atau masuk menggunakan email terdaftar.
            </p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => (onLoginDemo ? onLoginDemo('CLIENT') : onOpenAuth('login'))}
                className="min-h-[52px] px-4 py-3 rounded-[16px] bg-[#C8E29D] hover:bg-[#b8d883] text-[#152D18] text-[13px] font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <UserCheck className="w-4 h-4" />
                  Demo Client PIC
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => (onLoginDemo ? onLoginDemo('VENDOR') : onOpenAuth('login'))}
                className="min-h-[52px] px-4 py-3 rounded-[16px] bg-[#152D18] hover:bg-[#1E3C22] text-[#F5F0E3] text-[13px] font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Store className="w-4 h-4 text-[#C8E29D]" />
                  Demo Mitra Dapur
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-5 pt-5 border-t border-[#152D18]/10 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="min-h-[44px] px-5 py-2 rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] text-[13px] font-bold cursor-pointer"
              >
                Masuk dengan Email
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="min-h-[44px] px-4 py-2 rounded-full border border-[#152D18]/20 text-[#152D18] text-[13px] font-bold hover:bg-[#F5F0E3] cursor-pointer"
              >
                Daftar Akun Baru
              </button>
            </div>
          </div>
        </section>

        <EditorialFooter />
      </div>
    );
  }

  /* ───────────────────────────────────────────────────────────
   * RESOLVED ROLE & DATA ARRAYS
   * ─────────────────────────────────────────────────────────── */
  const isVendor = user.role === 'VENDOR';
  const clientOrders = liveClientOrders ?? demoClientOrders;
  const clientTenders = liveClientTenders ?? demoClientTenders;
  const vendorOrders = liveVendorOrders ?? demoVendorOrders;
  const vendorMenus = liveVendorMenus ?? demoVendorMenus;
  const vendorIngs = liveVendorIngs ?? demoVendorIngs;
  const openTenders = liveOpenTenders ?? demoOpenTenders;

  const isClientSimulated = !liveClientOrders && !liveClientTenders;
  const isVendorSimulated = !liveVendorOrders && !liveVendorMenus && !liveVendorIngs;
  const isSimulated = isVendor ? isVendorSimulated : isClientSimulated;

  /* ───────────────────────────────────────────────────────────
   * CLIENT HANDLERS
   * ─────────────────────────────────────────────────────────── */
  const handleCancelOrder = async (orderId: string) => {
    const applyLocal = () => {
      if (liveClientOrders) {
        setLiveClientOrders((prev) =>
          prev ? prev.map((o) => (o.id === orderId ? { ...o, statusPesanan: 'CANCELLED' } : o)) : prev
        );
      } else {
        setDemoClientOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, statusPesanan: 'CANCELLED' } : o))
        );
      }
    };

    try {
      await api.cancelOrder(orderId);
      applyLocal();
      notify('Pesanan berhasil dibatalkan.');
    } catch {
      applyLocal();
      notify('Pesanan ditandai dibatalkan pada mode simulasi lokal.');
    }
  };

  const handleOpenBids = async (tender: TenderRequest) => {
    try {
      const res = await api.getTenderBids(tender.id);
      setActiveBidsModal({ tender, bids: res.data?.bids || [] });
    } catch {
      setActiveBidsModal({
        tender,
        bids: [
          {
            id: 'bid-demo-1',
            tenderId: tender.id,
            vendorId: 'v-demo-1',
            hargaPenawaran: Math.max(25000, tender.budgetMaksimalPerPorsi - 3000),
            proposalMenu: 'Paket Bento Nusantara Komplit + Buah Potong + Air Mineral (Contoh)',
            catatanVendor: 'Pengantaran tepat waktu area Jabodetabek.',
            status: 'PENDING',
            vendor: {
              id: 'v-demo-1',
              namaToko: 'Kurnia Boga Mandiri (Contoh)',
              ratingRataRata: 4.9,
              statusVerifikasi: 'APPROVED',
            },
          },
          {
            id: 'bid-demo-2',
            tenderId: tender.id,
            vendorId: 'v-demo-2',
            hargaPenawaran: Math.max(25000, tender.budgetMaksimalPerPorsi - 5000),
            proposalMenu: 'Paket Nasi Kotak Ayam Bakar + Sayur Asem + Kerupuk (Contoh)',
            status: 'PENDING',
            vendor: {
              id: 'v-demo-2',
              namaToko: 'Dapur Nusantara Selera (Contoh)',
              ratingRataRata: 4.8,
              statusVerifikasi: 'APPROVED',
            },
          },
        ],
      });
    }
  };

  const handleAcceptBid = async (tenderId: string, bidId: string) => {
    try {
      await api.acceptBid(tenderId, bidId);
      setActiveBidsModal(null);
      notify('Pemenang tender dipilih dan pesanan baru telah dibuat.');
      loadDashboardData(user);
    } catch (err: unknown) {
      if (liveClientTenders && !isNetworkOfflineError(err)) {
        notify(err instanceof Error ? err.message : 'Gagal memilih pemenang tender.');
        return;
      }
      setActiveBidsModal(null);
      const closeTender = (list: TenderRequest[]) =>
        list.map((t) => (t.id === tenderId ? { ...t, status: 'BIDDING_CLOSED' as const } : t));
      if (liveClientTenders) setLiveClientTenders((prev) => (prev ? closeTender(prev) : prev));
      else setDemoClientTenders(closeTender);
      notify('Pemenang tender dicatat pada mode simulasi lokal.');
    }
  };

  /* ───────────────────────────────────────────────────────────
   * VENDOR HANDLERS
   * ─────────────────────────────────────────────────────────── */
  const handleUpdateOrderStatus = async (orderId: string, nextStatus: OrderStatus) => {
    const resiKurir = nextStatus === 'DELIVERY' ? buildDispatchResi(orderId) : undefined;
    const applyLocal = () => {
      const updateOrder = (list: Order[]) =>
        list.map((o) =>
          o.id === orderId
            ? { ...o, statusPesanan: nextStatus, resiKurir: resiKurir ?? o.resiKurir }
            : o
        );
      if (liveVendorOrders) {
        setLiveVendorOrders((prev) => (prev ? updateOrder(prev) : prev));
      } else {
        setDemoVendorOrders(updateOrder);
      }
    };

    try {
      await api.updateOrderStatus(orderId, {
        statusPesanan: nextStatus,
        ...(resiKurir ? { resiKurir } : {}),
      });
      applyLocal();
      notify(
        resiKurir
          ? `Status pesanan ${orderId} diperbarui ke ${nextStatus} (Resi ${resiKurir}).`
          : `Status pesanan ${orderId} diperbarui ke ${nextStatus}.`
      );
    } catch (err: unknown) {
      if (liveVendorOrders && !isNetworkOfflineError(err)) {
        notify(err instanceof Error ? err.message : 'Gagal memperbarui status pesanan.');
        return;
      }
      applyLocal();
      notify(`Status pesanan ${orderId} diperbarui ke ${nextStatus} (simulasi lokal).`);
    }
  };

  const handleSaveMenuModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!menuForm.nama.trim()) return;

    if (menuForm.id) {
      const targetId = menuForm.id;
      const applyLocal = () => {
        const updater = (list: CateringPlan[]) =>
          list.map((m) =>
            m.id === targetId
              ? {
                  ...m,
                  nama: menuForm.nama.trim(),
                  kategori: menuForm.kategori,
                  harga: menuForm.harga,
                  perkiraanModal: menuForm.perkiraanModal,
                  deskripsi: menuForm.deskripsi.trim(),
                }
              : m
          );
        if (liveVendorMenus) setLiveVendorMenus((prev) => (prev ? updater(prev) : prev));
        else setDemoVendorMenus(updater);
      };

      try {
        await api.updateMenu(targetId, {
          nama: menuForm.nama.trim(),
          kategori: menuForm.kategori,
          harga: menuForm.harga,
          perkiraanModal: menuForm.perkiraanModal,
          deskripsi: menuForm.deskripsi.trim(),
        });
        applyLocal();
        notify('Menu berhasil diperbarui.');
      } catch {
        applyLocal();
        notify('Perubahan menu disimpan pada mode simulasi lokal.');
      }
    } else {
      const createdFallback: CateringPlan = {
        id: `menu-local-${Date.now()}`,
        vendorId: user.vendor?.id || 'demo-vendor',
        nama: menuForm.nama.trim(),
        kategori: menuForm.kategori,
        harga: menuForm.harga,
        perkiraanModal: menuForm.perkiraanModal,
        deskripsi: menuForm.deskripsi.trim(),
        tags: [menuForm.kategori, 'halal'],
        tersedia: true,
      };

      try {
        const res = await api.createMenu({
          nama: menuForm.nama.trim(),
          kategori: menuForm.kategori,
          harga: menuForm.harga,
          perkiraanModal: menuForm.perkiraanModal,
          deskripsi: menuForm.deskripsi.trim(),
          tags: [menuForm.kategori, 'halal'],
          tersedia: true,
        });
        if (res.data) {
          setLiveVendorMenus((prev) => [res.data!, ...(prev || [])]);
        } else {
          loadDashboardData(user);
        }
        notify('Menu baru berhasil ditambahkan ke katalog.');
      } catch (err: unknown) {
        if (liveVendorMenus && !isNetworkOfflineError(err)) {
          notify(err instanceof Error ? err.message : 'Gagal menambahkan menu.');
          return;
        }
        if (liveVendorMenus) setLiveVendorMenus((prev) => [createdFallback, ...(prev || [])]);
        else setDemoVendorMenus((prev) => [createdFallback, ...prev]);
        notify('Menu baru ditambahkan pada mode simulasi lokal.');
      }
    }

    setMenuModalOpen(false);
    setMenuForm(EMPTY_MENU_FORM);
  };

  const handleToggleMenu = async (menuId: string) => {
    const toggle = (list: CateringPlan[]) =>
      list.map((m) => (m.id === menuId ? { ...m, tersedia: !m.tersedia } : m));
    try {
      await api.toggleMenuStatus(menuId);
      if (liveVendorMenus) setLiveVendorMenus((prev) => (prev ? toggle(prev) : prev));
      else setDemoVendorMenus(toggle);
      notify('Status ketersediaan menu diperbarui.');
    } catch {
      if (liveVendorMenus) setLiveVendorMenus((prev) => (prev ? toggle(prev) : prev));
      else setDemoVendorMenus(toggle);
      notify('Status ketersediaan diperbarui secara lokal.');
    }
  };

  const handleDeleteMenu = async (menuId: string) => {
    try {
      await api.deleteMenu(menuId);
      if (liveVendorMenus) setLiveVendorMenus((prev) => (prev ? prev.filter((m) => m.id !== menuId) : prev));
      else setDemoVendorMenus((prev) => prev.filter((m) => m.id !== menuId));
      notify('Menu dihapus dari katalog.');
    } catch {
      if (liveVendorMenus) setLiveVendorMenus((prev) => (prev ? prev.filter((m) => m.id !== menuId) : prev));
      else setDemoVendorMenus((prev) => prev.filter((m) => m.id !== menuId));
      notify('Menu dihapus pada mode simulasi lokal.');
    }
  };

  const handleRunAiHelper = async () => {
    if (!aiInput.trim()) return;
    setAiGenerating(true);
    try {
      const res = await api.aiVendorCatalogHelper({
        namaMenu: aiInput.trim(),
        kategori: 'nasi_kotak',
        perkiraanModalPerPorsi: 26000,
        targetMarginPersen: 35,
        bahanUtama: [aiInput.trim(), 'Beras Pulen', 'Sayuran Segar'],
      });
      if (res.data) {
        setAiResult({
          name: aiInput.trim(),
          description: res.data.deskripsiMenarik,
          suggestedPrice: res.data.rekomendasiHarga.hargaRekomendasiJual,
          estimatedCost: res.data.rekomendasiHarga.hargaDasar,
        });
      }
    } catch {
      setAiResult({
        name: aiInput.trim(),
        description: `Hidangan ${aiInput.trim()} dimasak segar dengan bumbu pilihan, disajikan hangat bersama nasi pulen dan pelengkap rapi untuk acara kantor maupun keluarga.`,
        suggestedPrice: 42000,
        estimatedCost: 26000,
      });
    } finally {
      setAiGenerating(false);
    }
  };

  const handleSaveAiMenu = async () => {
    if (!aiResult) return;
    const fallbackItem: CateringPlan = {
      id: `menu-ai-${Date.now()}`,
      vendorId: user.vendor?.id || 'demo-vendor',
      nama: aiResult.name,
      kategori: 'nasi_kotak',
      harga: aiResult.suggestedPrice,
      perkiraanModal: aiResult.estimatedCost,
      deskripsi: aiResult.description,
      tags: ['nasi_kotak', 'halal'],
      tersedia: true,
    };

    try {
      const res = await api.createMenu({
        nama: aiResult.name,
        kategori: 'nasi_kotak',
        harga: aiResult.suggestedPrice,
        perkiraanModal: aiResult.estimatedCost,
        deskripsi: aiResult.description,
        tags: ['nasi_kotak', 'halal'],
        tersedia: true,
      });
      if (res.data) setLiveVendorMenus((prev) => [res.data!, ...(prev || [])]);
      notify('Saran menu AI berhasil disimpan ke katalog.');
    } catch (err: unknown) {
      if (liveVendorMenus && !isNetworkOfflineError(err)) {
        notify(err instanceof Error ? err.message : 'Gagal menyimpan menu AI.');
        return;
      }
      if (liveVendorMenus) setLiveVendorMenus((prev) => [fallbackItem, ...(prev || [])]);
      else setDemoVendorMenus((prev) => [fallbackItem, ...prev]);
      notify('Saran menu AI disimpan pada mode simulasi lokal.');
    }

    setAiModalOpen(false);
    setAiInput('');
    setAiResult(null);
  };

  const handleAddIngredient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ingForm.namaBahan.trim()) return;

    const fallbackIng: Ingredient = {
      id: `ing-local-${Date.now()}`,
      vendorId: user.vendor?.id || 'demo-vendor',
      nama: ingForm.namaBahan.trim(),
      stok: ingForm.stok,
      satuan: ingForm.satuan.trim() || 'kg',
      harga: ingForm.harga,
    };

    try {
      const res = await api.createIngredient({
        nama: ingForm.namaBahan.trim(),
        stok: ingForm.stok,
        satuan: ingForm.satuan.trim() || 'kg',
        harga: ingForm.harga,
      });
      if (res.data) setLiveVendorIngs((prev) => [res.data!, ...(prev || [])]);
      notify('Bahan baku baru berhasil dicatat.');
    } catch (err: unknown) {
      if (liveVendorIngs && !isNetworkOfflineError(err)) {
        notify(err instanceof Error ? err.message : 'Gagal menambahkan bahan baku.');
        return;
      }
      if (liveVendorIngs) setLiveVendorIngs((prev) => [fallbackIng, ...(prev || [])]);
      else setDemoVendorIngs((prev) => [fallbackIng, ...prev]);
      notify('Bahan baku dicatat pada mode simulasi lokal.');
    }

    setIngModalOpen(false);
    setIngForm({ namaBahan: '', stok: 20, satuan: 'kg', harga: 45000 });
  };

  const handleDeleteIngredient = async (ingId: string) => {
    try {
      await api.deleteIngredient(ingId);
      if (liveVendorIngs) setLiveVendorIngs((prev) => (prev ? prev.filter((i) => i.id !== ingId) : prev));
      else setDemoVendorIngs((prev) => prev.filter((i) => i.id !== ingId));
      notify('Bahan baku dihapus.');
    } catch {
      if (liveVendorIngs) setLiveVendorIngs((prev) => (prev ? prev.filter((i) => i.id !== ingId) : prev));
      else setDemoVendorIngs((prev) => prev.filter((i) => i.id !== ingId));
      notify('Bahan baku dihapus secara lokal.');
    }
  };

  const handleSubmitBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!biddingTender) return;
    setSubmittingBid(true);
    try {
      await api.submitBid(biddingTender.id, {
        hargaPenawaran: bidPrice,
        proposalMenu: bidProposal.trim(),
        catatanVendor: bidNote.trim(),
      });
      notify('Penawaran berhasil dikirim ke klien.');
    } catch (err: unknown) {
      if (liveOpenTenders && !isNetworkOfflineError(err)) {
        notify(err instanceof Error ? err.message : 'Gagal mengirim penawaran.');
        setSubmittingBid(false);
        return;
      }
      notify('Penawaran dicatat pada mode simulasi lokal.');
    } finally {
      setSubmittingBid(false);
      setBiddingTender(null);
    }
  };

  /* ───────────────────────────────────────────────────────────
   * RENDER AUTHENTICATED DASHBOARD
   * ─────────────────────────────────────────────────────────── */
  const clientPaidTotal = clientOrders
    .filter((o) => o.statusPembayaran === 'PAID')
    .reduce((sum, o) => sum + o.totalHarga, 0);

  const vendorPaidTotal = vendorOrders
    .filter((o) => o.statusPembayaran === 'PAID')
    .reduce((sum, o) => sum + o.totalHarga, 0);

  return (
    <div className="w-full min-h-screen bg-[#152D18] text-[#F5F0E3] px-[10px] sm:px-[14px] py-[14px] flex flex-col gap-[14px] max-w-[1600px] mx-auto">
      {/* BLOCK 1: ROLE HEADER & RECONCILED METRICS */}
      <section
        className={`w-full rounded-[24px] sm:rounded-[28px] overflow-hidden text-[#152D18] ${
          isVendor ? 'bg-[#C9B48B]' : 'bg-[#C8E29D]'
        }`}
      >
        <EditorialNavbar
          variant="page"
          user={user}
          cartCount={cartCount}
          onOpenAuth={onOpenAuth}
          onOpenCart={onOpenCart || (() => {})}
          onLogout={onLogout || (() => {})}
        />

        <div className="px-5 sm:px-10 pt-4 pb-8 sm:pb-10">
          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#1F3B22]">
              {isVendor ? 'Portal Mitra Dapur' : 'Portal Client PIC'}
            </span>
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold ${
                isSimulated
                  ? 'bg-[#152D18]/12 text-[#152D18]'
                  : 'bg-[#152D18] text-[#C8E29D]'
              }`}
            >
              {isSimulated ? 'Data Simulasi' : 'Data Server Langsung'}
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div>
              <h1 className="ed-font-display text-[34px] sm:text-[50px] font-black tracking-[-0.03em] leading-[1.03] text-[#152D18]">
                {isVendor ? user.namaToko || user.name : user.name}.
              </h1>
              <p className="mt-2 text-[15px] text-[#1F3B22] max-w-xl">
                {isVendor
                  ? 'Kelola pesanan masuk, katalog menu, stok bahan baku, dan penawaran tender RFQ dari satu tempat.'
                  : 'Pantau status pesanan aktif, bandingkan penawaran tender, dan cetak ringkasan tagihan acara Anda.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {user.role === 'SUPER_ADMIN' && (
                <Link
                  to="/admin"
                  className="min-h-[44px] px-4 py-2 rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] text-[13px] font-bold inline-flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Buka Konsol Admin
                </Link>
              )}

              {onLoginDemo && (
                <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#FBF8F1]/80 border border-[#152D18]/15">
                  <button
                    type="button"
                    onClick={() => onLoginDemo('CLIENT')}
                    className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-[12px] font-bold cursor-pointer ${
                      user.role === 'CLIENT'
                        ? 'bg-[#152D18] text-[#F5F0E3]'
                        : 'text-[#152D18] hover:bg-[#152D18]/10'
                    }`}
                  >
                    Client
                  </button>
                  <button
                    type="button"
                    onClick={() => onLoginDemo('VENDOR')}
                    className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-[12px] font-bold cursor-pointer ${
                      user.role === 'VENDOR'
                        ? 'bg-[#152D18] text-[#F5F0E3]'
                        : 'text-[#152D18] hover:bg-[#152D18]/10'
                    }`}
                  >
                    Mitra
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => loadDashboardData(user)}
                disabled={isLoading}
                className="min-h-[44px] px-4 py-2 rounded-full bg-[#152D18] text-[#F5F0E3] text-[13px] font-bold inline-flex items-center gap-2 hover:bg-[#1E3C22] disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                {isLoading ? 'Memuat...' : 'Segarkan'}
              </button>
            </div>
          </div>

          {/* 3 RECONCILED METRICS */}
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {isVendor ? (
              <>
                <div className="bg-[#FBF8F1] rounded-[18px] p-5 border border-[#152D18]/10">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#465445]">
                    Pesanan Masuk
                  </p>
                  <p className="ed-font-display text-[28px] font-black text-[#152D18] ed-tabular mt-1.5">
                    {vendorOrders.length} Pesanan
                  </p>
                </div>
                <div className="bg-[#FBF8F1] rounded-[18px] p-5 border border-[#152D18]/10">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#465445]">
                    Menu Katalog
                  </p>
                  <p className="ed-font-display text-[28px] font-black text-[#152D18] ed-tabular mt-1.5">
                    {vendorMenus.filter((m) => m.tersedia).length} / {vendorMenus.length} Aktif
                  </p>
                </div>
                <div className="bg-[#FBF8F1] rounded-[18px] p-5 border border-[#152D18]/10">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#465445]">
                    Nilai Pesanan Lunas
                  </p>
                  <p className="ed-font-display text-[28px] font-black text-[#152D18] ed-tabular mt-1.5">
                    {formatRupiah(vendorPaidTotal)}
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="bg-[#FBF8F1] rounded-[18px] p-5 border border-[#152D18]/10">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#465445]">
                    Total Pesanan
                  </p>
                  <p className="ed-font-display text-[28px] font-black text-[#152D18] ed-tabular mt-1.5">
                    {clientOrders.length} Pesanan
                  </p>
                </div>
                <div className="bg-[#FBF8F1] rounded-[18px] p-5 border border-[#152D18]/10">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#465445]">
                    Tender RFQ
                  </p>
                  <p className="ed-font-display text-[28px] font-black text-[#152D18] ed-tabular mt-1.5">
                    {clientTenders.length} Permintaan
                  </p>
                </div>
                <div className="bg-[#FBF8F1] rounded-[18px] p-5 border border-[#152D18]/10">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#465445]">
                    Total Terbayar
                  </p>
                  <p className="ed-font-display text-[28px] font-black text-[#152D18] ed-tabular mt-1.5">
                    {formatRupiah(clientPaidTotal)}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* BLOCK 2: CREAM WORKSPACE */}
      <section className="w-full bg-[#F5F0E3] text-[#152D18] rounded-[24px] sm:rounded-[28px] p-5 sm:p-8 lg:p-10">
        {statusBanner && (
          <div
            role="status"
            className="mb-5 px-4 py-3 rounded-[14px] bg-[#C8E29D] text-[#152D18] text-[13px] font-bold flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusBanner}</span>
          </div>
        )}

        {isVendor ? (
          <VendorDashboardView
            orders={vendorOrders}
            menus={vendorMenus}
            ingredients={vendorIngs}
            openTenders={openTenders}
            bankDetails={bankDetails}
            withdrawnAmount={withdrawnAmount}
            isSimulated={isVendorSimulated}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onOpenAddMenu={() => {
              setMenuForm(EMPTY_MENU_FORM);
              setMenuModalOpen(true);
            }}
            onOpenAiHelper={() => {
              setAiResult(null);
              setAiModalOpen(true);
            }}
            onOpenEditMenu={(menu) => {
              setMenuForm({
                id: menu.id,
                nama: menu.nama,
                kategori: (menu.kategori as MenuKategori) || 'nasi_kotak',
                harga: menu.harga,
                perkiraanModal: menu.perkiraanModal || Math.round(menu.harga * 0.6),
                deskripsi: menu.deskripsi || '',
                tersedia: menu.tersedia,
              });
              setMenuModalOpen(true);
            }}
            onToggleMenu={handleToggleMenu}
            onDeleteMenu={handleDeleteMenu}
            onOpenAddIngredient={() => setIngModalOpen(true)}
            onDeleteIngredient={handleDeleteIngredient}
            onOpenBidTender={(tender) => {
              setBiddingTender(tender);
              setBidPrice(Math.max(20000, tender.budgetMaksimalPerPorsi - 2000));
            }}
            onOpenBankModal={() => {
              setTempBank(bankDetails);
              setBankModalOpen(true);
            }}
            onWithdrawBalance={(amount) => {
              setWithdrawnAmount((prev) => prev + amount);
              notify(
                isVendorSimulated
                  ? `Simulasi pencairan ${formatRupiah(amount)} ke ${bankDetails.bankName} tercatat.`
                  : `Permintaan pencairan ${formatRupiah(amount)} dikirim.`
              );
            }}
          />
        ) : (
          <ClientDashboardView
            user={user}
            orders={clientOrders}
            tenders={clientTenders}
            isSimulated={isClientSimulated}
            onCancelOrder={handleCancelOrder}
            onOpenBids={handleOpenBids}
            onOpenInvoice={setActiveInvoice}
          />
        )}
      </section>

      <EditorialFooter />

      {/* MODALS */}
      <ClientInvoiceModal invoice={activeInvoice} onClose={() => setActiveInvoice(null)} />
      <TenderBidsModal
        data={activeBidsModal}
        onClose={() => setActiveBidsModal(null)}
        onAcceptBid={handleAcceptBid}
      />
      <VendorMenuModal
        isOpen={menuModalOpen}
        form={menuForm}
        onChange={setMenuForm}
        onSubmit={handleSaveMenuModal}
        onClose={() => setMenuModalOpen(false)}
      />
      <VendorAiHelperModal
        isOpen={aiModalOpen}
        input={aiInput}
        isGenerating={aiGenerating}
        result={aiResult}
        onChangeInput={setAiInput}
        onGenerate={handleRunAiHelper}
        onSaveResult={handleSaveAiMenu}
        onClose={() => setAiModalOpen(false)}
      />
      <VendorIngredientModal
        isOpen={ingModalOpen}
        form={ingForm}
        onChange={setIngForm}
        onSubmit={handleAddIngredient}
        onClose={() => setIngModalOpen(false)}
      />
      <VendorBidModal
        tender={biddingTender}
        price={bidPrice}
        proposal={bidProposal}
        note={bidNote}
        submitting={submittingBid}
        onChangePrice={setBidPrice}
        onChangeProposal={setBidProposal}
        onChangeNote={setBidNote}
        onSubmit={handleSubmitBid}
        onClose={() => setBiddingTender(null)}
      />
      <VendorBankModal
        isOpen={bankModalOpen}
        details={tempBank}
        onChange={setTempBank}
        onSubmit={(e) => {
          e.preventDefault();
          setBankDetails(tempBank);
          setBankModalOpen(false);
          notify('Detail rekening pencairan diperbarui.');
        }}
        onClose={() => setBankModalOpen(false)}
      />
    </div>
  );
};
