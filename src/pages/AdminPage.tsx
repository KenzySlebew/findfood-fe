import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ClipboardList,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import type {
  AdminDashboardMetrics,
  Order,
  OrderStatus,
  TenderRequest,
  User,
  VendorListItem,
  VerificationStatus,
} from '../types';
import { api } from '../services/api';
import { EditorialNavbar } from '../components/landing/EditorialNavbar';
import { EditorialFooter } from '../components/landing/EditorialFooter';
import { formatRupiah } from '../utils/editorialLogic';
import {
  computeAdminReconciledMetrics,
  getOrderStatusMeta,
} from '../utils/operationalLogic';

interface AdminPageProps {
  user: User | null;
  cartCount?: number;
  onLoginDemo?: (role: 'CLIENT' | 'VENDOR' | 'SUPER_ADMIN') => void;
  onOpenAuth: (initialTab?: 'login' | 'register') => void;
  onOpenCart?: () => void;
  onLogout?: () => void;
}

const INITIAL_DEMO_VENDORS: VendorListItem[] = [
  {
    id: 'v-demo-1',
    namaToko: 'Kurnia Boga Mandiri (Contoh)',
    alamat: 'Jl. Kemang Raya No. 42, Jakarta Selatan',
    nomorTelepon: '0812-8899-7721',
    ratingRataRata: 4.9,
    statusVerifikasi: 'APPROVED',
    _count: { cateringPlans: 12, orders: 24 },
  },
  {
    id: 'v-demo-2',
    namaToko: 'Dapur Nusantara Selera (Contoh)',
    alamat: 'Jl. Senopati No. 88, Jakarta Selatan',
    nomorTelepon: '0811-9238-1102',
    ratingRataRata: 4.8,
    statusVerifikasi: 'PENDING',
    _count: { cateringPlans: 8, orders: 11 },
  },
  {
    id: 'v-demo-3',
    namaToko: 'Gourmet Bento Organik (Contoh)',
    alamat: 'Kuningan City Lt. LG, Jakarta Selatan',
    nomorTelepon: '0857-1922-8833',
    ratingRataRata: 4.7,
    statusVerifikasi: 'PENDING',
    _count: { cateringPlans: 6, orders: 7 },
  },
  {
    id: 'v-demo-4',
    namaToko: 'Prasmanan Harmoni Bekasi (Contoh)',
    alamat: 'Kawasan Industri Cikarang Pusat, Bekasi',
    nomorTelepon: '0813-8821-9900',
    ratingRataRata: 4.5,
    statusVerifikasi: 'REJECTED',
    _count: { cateringPlans: 3, orders: 2 },
  },
];

const INITIAL_DEMO_ORDERS: Order[] = [
  {
    id: 'ord-demo-89b',
    clientId: 'c1',
    vendorId: 'v-demo-1',
    jenisPesanan: 'REGULAR',
    totalHarga: 4500000,
    statusPesanan: 'PROCESSING',
    statusPembayaran: 'PAID',
    metodePembayaran: 'qris',
    alamatKirim: 'Menara Sahid Sudirman Lt. 24, Jakarta Pusat',
    catatan: '100 Box Nasi Liwet Solo Komplit',
    client: { id: 'c1', name: 'Tim Acara Divisi Produk (Contoh)' },
    vendor: { id: 'v-demo-1', namaToko: 'Kurnia Boga Mandiri (Contoh)' },
    createdAt: '2026-10-26T09:30:00Z',
  },
  {
    id: 'ord-demo-41a',
    clientId: 'c2',
    vendorId: 'v-demo-2',
    jenisPesanan: 'TENDER',
    totalHarga: 8750000,
    statusPesanan: 'DELIVERY',
    statusPembayaran: 'PAID',
    metodePembayaran: 'virtual_account',
    alamatKirim: 'SCBD Lot 10, Jakarta Selatan',
    catatan: '250 Porsi Prasmanan Rapat Kerja',
    client: { id: 'c2', name: 'Panitia Workshop Kuartal (Contoh)' },
    vendor: { id: 'v-demo-2', namaToko: 'Dapur Nusantara Selera (Contoh)' },
    createdAt: '2026-10-25T14:15:00Z',
  },
  {
    id: 'ord-demo-12c',
    clientId: 'c3',
    vendorId: 'v-demo-1',
    jenisPesanan: 'REGULAR',
    totalHarga: 2250000,
    statusPesanan: 'COMPLETED',
    statusPembayaran: 'PAID',
    metodePembayaran: 'transfer_bank',
    alamatKirim: 'Jl. HR Rasuna Said, Kuningan',
    catatan: '50 Box Bento Sehat',
    client: { id: 'c3', name: 'Koordinator Pelatihan HR (Contoh)' },
    vendor: { id: 'v-demo-1', namaToko: 'Kurnia Boga Mandiri (Contoh)' },
    createdAt: '2026-10-24T11:00:00Z',
  },
  {
    id: 'ord-demo-07f',
    clientId: 'c4',
    vendorId: 'v-demo-3',
    jenisPesanan: 'REGULAR',
    totalHarga: 1600000,
    statusPesanan: 'PENDING',
    statusPembayaran: 'UNPAID',
    metodePembayaran: 'qris',
    alamatKirim: 'Jl. TB Simatupang Kav 22, Jakarta Selatan',
    catatan: '40 Paket Snack Box Seminar',
    client: { id: 'c4', name: 'Sekretariat Seminar (Contoh)' },
    vendor: { id: 'v-demo-3', namaToko: 'Gourmet Bento Organik (Contoh)' },
    createdAt: '2026-10-26T15:00:00Z',
  },
];

const INITIAL_DEMO_TENDERS: TenderRequest[] = [
  {
    id: 'tnd-demo-1',
    clientId: 'c1',
    ringkasanRFQ: 'Makan Siang Rapat Tahunan 200 Pax (Menu Nusantara Halal)',
    kategoriAcara: 'Corporate Gathering',
    preferensiDiet: 'Halal, Non-MSG',
    totalTargetBudget: 9000000,
    budgetMaksimalPerPorsi: 45000,
    jumlahPorsi: 200,
    status: 'OPEN',
    client: { id: 'c1', name: 'Tim Acara Divisi Produk (Contoh)' },
    _count: { bids: 3 },
  },
  {
    id: 'tnd-demo-2',
    clientId: 'c2',
    ringkasanRFQ: 'Prasmanan Pelatihan Staf 120 Pax (3 Hari)',
    kategoriAcara: 'Workshop',
    preferensiDiet: 'Halal, Opsi Vegetarian',
    totalTargetBudget: 6600000,
    budgetMaksimalPerPorsi: 55000,
    jumlahPorsi: 120,
    status: 'BIDDING_CLOSED',
    client: { id: 'c2', name: 'Panitia Workshop Kuartal (Contoh)' },
    _count: { bids: 5 },
  },
];

export const AdminPage: React.FC<AdminPageProps> = ({
  user,
  cartCount = 0,
  onLoginDemo,
  onOpenAuth,
  onOpenCart,
  onLogout,
}) => {
  const [adminTab, setAdminTab] = useState<'overview' | 'vendors' | 'orders' | 'tenders'>('overview');
  const [isLoading, setIsLoading] = useState(true);

  const [metrics, setMetrics] = useState<AdminDashboardMetrics | null>(null);
  const [liveVendors, setLiveVendors] = useState<VendorListItem[] | null>(null);
  const [liveOrders, setLiveOrders] = useState<Order[] | null>(null);
  const [liveTenders, setLiveTenders] = useState<TenderRequest[] | null>(null);

  const [demoVendors, setDemoVendors] = useState<VendorListItem[]>(INITIAL_DEMO_VENDORS);
  const [demoOrders] = useState<Order[]>(INITIAL_DEMO_ORDERS);
  const [demoTenders] = useState<TenderRequest[]>(INITIAL_DEMO_TENDERS);

  const [vendorFilter, setVendorFilter] = useState<'ALL' | VerificationStatus>('ALL');
  const [orderFilter, setOrderFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [actionAlert, setActionAlert] = useState<string | null>(null);
  const loadSeqRef = useRef(0);
  const alertTimerRef = useRef<number | null>(null);

  const triggerAlert = (msg: string) => {
    setActionAlert(msg);
    if (alertTimerRef.current) window.clearTimeout(alertTimerRef.current);
    alertTimerRef.current = window.setTimeout(() => setActionAlert(null), 4000);
  };

  const loadAdminData = async () => {
    const seq = ++loadSeqRef.current;
    setIsLoading(true);
    try {
      const [dashRes, vendorsRes, ordersRes, tendersRes] = await Promise.all([
        api.getAdminDashboard().catch(() => null),
        api.getVendors({ limit: 50 }).catch(() => null),
        api.getAdminOrders({ limit: 50 }).catch(() => null),
        api.getAdminTenders({ limit: 50 }).catch(() => null),
      ]);

      if (seq !== loadSeqRef.current) return;
      setMetrics(dashRes?.data || null);
      setLiveVendors(Array.isArray(vendorsRes?.data?.vendors) ? vendorsRes.data.vendors : null);
      setLiveOrders(Array.isArray(ordersRes?.data?.orders) ? ordersRes.data.orders : null);
      setLiveTenders(Array.isArray(tendersRes?.data?.tenders) ? tendersRes.data.tenders : null);
    } finally {
      if (seq === loadSeqRef.current) setIsLoading(false);
    }
  };

  useEffect(() => {
    setMetrics(null);
    setLiveVendors(null);
    setLiveOrders(null);
    setLiveTenders(null);
    loadAdminData();
    return () => {
      loadSeqRef.current += 1;
    };
  }, [user?.id, user?.role]);

  const displayVendors = liveVendors ?? demoVendors;
  const displayOrders = liveOrders ?? demoOrders;
  const displayTenders = liveTenders ?? demoTenders;

  const reconciled = computeAdminReconciledMetrics({
    metrics,
    vendors: displayVendors,
    orders: displayOrders,
    tenders: displayTenders,
  });

  const handleVerifyVendor = async (vendorId: string, status: VerificationStatus) => {
    const applyLocalUpdate = () => {
      if (liveVendors) {
        setLiveVendors((prev) =>
          prev ? prev.map((v) => (v.id === vendorId ? { ...v, statusVerifikasi: status } : v)) : prev
        );
      } else {
        setDemoVendors((prev) =>
          prev.map((v) => (v.id === vendorId ? { ...v, statusVerifikasi: status } : v))
        );
      }
    };

    try {
      await api.verifyVendor(vendorId, status);
      applyLocalUpdate();
      triggerAlert(`Status verifikasi mitra diperbarui menjadi ${status}.`);
      loadAdminData();
    } catch {
      applyLocalUpdate();
      triggerAlert(`Status mitra diperbarui pada mode simulasi lokal (${status}).`);
    }
  };

  const filteredVendors =
    vendorFilter === 'ALL'
      ? displayVendors
      : displayVendors.filter((v) => v.statusVerifikasi === vendorFilter);

  const filteredOrders =
    orderFilter === 'ALL'
      ? displayOrders
      : displayOrders.filter((o) => o.statusPesanan === orderFilter);

  const pendingVendorsList = displayVendors.filter((v) => v.statusVerifikasi === 'PENDING');

  return (
    <div className="w-full min-h-screen bg-[#152D18] text-[#F5F0E3] px-[10px] sm:px-[14px] py-[14px] flex flex-col gap-[14px] max-w-[1600px] mx-auto">
      {/* BLOCK 1: SAND HEADER & RECONCILED KPI STRIP */}
      <section className="w-full bg-[#C9B48B] text-[#152D18] rounded-[24px] sm:rounded-[28px] overflow-hidden">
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
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#243925]">
              Konsol Operasional
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold ${
                reconciled.isSimulated
                  ? 'bg-[#152D18]/12 text-[#152D18]'
                  : 'bg-[#152D18] text-[#C8E29D]'
              }`}
            >
              {reconciled.isSimulated ? 'Data Simulasi' : 'Data Server Langsung'}
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="ed-font-display text-[36px] sm:text-[52px] font-black tracking-[-0.03em] leading-[1.02] text-[#152D18]">
                Konsol Admin.
              </h1>
              <p className="mt-3 text-[15px] sm:text-[16px] text-[#243925] leading-[1.55]">
                Kelola verifikasi mitra dapur, pantau pesanan aktif, dan tinjau permintaan tender RFQ dalam satu tampilan operasional.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onLoginDemo && (
                <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-full bg-[#FBF8F1]/80 border border-[#152D18]/15">
                  <button
                    type="button"
                    onClick={() => onLoginDemo('SUPER_ADMIN')}
                    className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-[12px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      user?.role === 'SUPER_ADMIN'
                        ? 'bg-[#152D18] text-[#F5F0E3]'
                        : 'text-[#152D18] hover:bg-[#152D18]/10'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Admin
                  </button>
                  <button
                    type="button"
                    onClick={() => onLoginDemo('VENDOR')}
                    className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-[12px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      user?.role === 'VENDOR'
                        ? 'bg-[#152D18] text-[#F5F0E3]'
                        : 'text-[#152D18] hover:bg-[#152D18]/10'
                    }`}
                  >
                    <Store className="w-3.5 h-3.5" />
                    Mitra
                  </button>
                  <button
                    type="button"
                    onClick={() => onLoginDemo('CLIENT')}
                    className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-[12px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      user?.role === 'CLIENT'
                        ? 'bg-[#152D18] text-[#F5F0E3]'
                        : 'text-[#152D18] hover:bg-[#152D18]/10'
                    }`}
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    Klien
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={loadAdminData}
                disabled={isLoading}
                className="min-h-[44px] px-4 py-2 rounded-full bg-[#152D18] text-[#F5F0E3] text-[13px] font-bold inline-flex items-center gap-2 hover:bg-[#1E3C22] transition-colors disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                {isLoading ? 'Memuat...' : 'Segarkan'}
              </button>
            </div>
          </div>

          {/* 4 RECONCILED KPI CARDS */}
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-[#FBF8F1] rounded-[18px] p-5 border border-[#152D18]/10">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-[#465445]">
                <span>GMV Lunas</span>
                <span>{reconciled.isSimulated ? 'Simulasi' : 'Live'}</span>
              </div>
              <p className="ed-font-display text-[26px] font-black text-[#152D18] ed-tabular mt-2 leading-tight">
                {formatRupiah(reconciled.totalGmvPaid)}
              </p>
              <p className="text-[12px] text-[#465445] mt-1 ed-tabular">
                {reconciled.completedOrders} dari {reconciled.totalOrders} pesanan selesai
              </p>
            </div>

            <div className="bg-[#FBF8F1] rounded-[18px] p-5 border border-[#152D18]/10">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-[#465445]">
                <span>Mitra Dapur</span>
                <Store className="w-4 h-4 text-[#152D18]" />
              </div>
              <p className="ed-font-display text-[26px] font-black text-[#152D18] ed-tabular mt-2 leading-tight">
                {reconciled.totalVendors} Dapur
              </p>
              <p className="text-[12px] text-[#465445] mt-1 ed-tabular">
                {reconciled.approvedVendors} disetujui, {reconciled.pendingVendors} menunggu
              </p>
            </div>

            <div className="bg-[#FBF8F1] rounded-[18px] p-5 border border-[#152D18]/10">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-[#465445]">
                <span>Pesanan Terdaftar</span>
                <ShoppingBag className="w-4 h-4 text-[#152D18]" />
              </div>
              <p className="ed-font-display text-[26px] font-black text-[#152D18] ed-tabular mt-2 leading-tight">
                {reconciled.totalOrders} Pesanan
              </p>
              <p className="text-[12px] text-[#465445] mt-1 ed-tabular">
                {reconciled.pendingOrders} menunggu konfirmasi dapur
              </p>
            </div>

            <div className="bg-[#FBF8F1] rounded-[18px] p-5 border border-[#152D18]/10">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-[#465445]">
                <span>Tender RFQ Terbuka</span>
                <ClipboardList className="w-4 h-4 text-[#152D18]" />
              </div>
              <p className="ed-font-display text-[26px] font-black text-[#152D18] ed-tabular mt-2 leading-tight">
                {reconciled.openTenders} Terbuka
              </p>
              <p className="text-[12px] text-[#465445] mt-1 ed-tabular">
                dari {reconciled.totalTenders} total permintaan RFQ
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* BLOCK 2: CREAM 4-TAB ADMIN WORKSPACE */}
      <section className="w-full bg-[#F5F0E3] text-[#152D18] rounded-[24px] sm:rounded-[28px] p-5 sm:p-8 lg:p-10">
        {/* TABS & ROLE BANNER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#152D18]/10">
          <div role="tablist" aria-label="Navigasi konsol admin" className="flex flex-wrap gap-2">
            {(
              [
                { id: 'overview', label: 'Ringkasan' },
                { id: 'vendors', label: `Kurasi Mitra (${displayVendors.length})` },
                { id: 'orders', label: `Pesanan (${displayOrders.length})` },
                { id: 'tenders', label: `Tender RFQ (${displayTenders.length})` },
              ] as const
            ).map((tab) => {
              const active = adminTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setAdminTab(tab.id)}
                  className={`min-h-[44px] px-4 py-2 rounded-full text-[13px] font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#152D18] text-[#F5F0E3]'
                      : 'bg-[#FBF8F1] text-[#152D18] border border-[#152D18]/15 hover:bg-[#C8E29D]/50'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {user?.role !== 'SUPER_ADMIN' && (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[14px] bg-[#FBF8F1] border border-[#152D18]/15 text-[12px] text-[#465445]">
              <AlertCircle className="w-4 h-4 text-[#C83814] shrink-0" />
              <span>
                Mode pratinjau ({user ? `login sebagai ${user.role}` : 'belum login Admin'}).
              </span>
            </div>
          )}
        </div>

        {actionAlert && (
          <div
            role="status"
            className="mt-5 px-4 py-3 rounded-[14px] bg-[#C8E29D] text-[#152D18] text-[13px] font-bold flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{actionAlert}</span>
          </div>
        )}

        {/* TAB 1: OVERVIEW */}
        {adminTab === 'overview' && (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-[#FBF8F1] rounded-[22px] p-5 sm:p-6 border border-[#152D18]/10">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="ed-font-display text-[22px] font-bold text-[#152D18]">
                    Antrean Verifikasi Mitra
                  </h2>
                  <p className="text-[13px] text-[#465445]">
                    Mitra baru yang menunggu persetujuan sebelum tampil di katalog publik.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAdminTab('vendors')}
                  className="text-[13px] font-bold text-[#152D18] underline underline-offset-4 cursor-pointer"
                >
                  Lihat Semua
                </button>
              </div>

              {pendingVendorsList.length === 0 ? (
                <div className="p-6 rounded-[16px] bg-[#F5F0E3] text-center text-[14px] text-[#465445]">
                  Semua mitra pada daftar saat ini sudah diproses.
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingVendorsList.map((v) => (
                    <div
                      key={v.id}
                      className="p-4 rounded-[16px] bg-[#F5F0E3] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-[15px] font-bold text-[#152D18]">{v.namaToko}</p>
                        <p className="text-[13px] text-[#465445]">{v.alamat || 'Alamat belum diisi'}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleVerifyVendor(v.id, 'APPROVED')}
                          className="min-h-[40px] px-4 py-1.5 rounded-full bg-[#152D18] text-[#F5F0E3] text-[12px] font-bold hover:bg-[#1E3C22] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Setujui
                        </button>
                        <button
                          type="button"
                          onClick={() => handleVerifyVendor(v.id, 'REJECTED')}
                          className="min-h-[40px] px-4 py-1.5 rounded-full border border-[#C83814]/40 text-[#9A270B] text-[12px] font-bold hover:bg-[#C83814]/10 inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          Tolak
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="bg-[#FBF8F1] rounded-[22px] p-5 sm:p-6 border border-[#152D18]/10">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <h2 className="ed-font-display text-[22px] font-bold text-[#152D18]">
                    Pesanan Terbaru
                  </h2>
                  <button
                    type="button"
                    onClick={() => setAdminTab('orders')}
                    className="text-[13px] font-bold text-[#152D18] underline underline-offset-4 cursor-pointer"
                  >
                    Semua Pesanan
                  </button>
                </div>

                <div className="space-y-3">
                  {displayOrders.slice(0, 3).map((ord) => {
                    const meta = getOrderStatusMeta(ord.statusPesanan);
                    return (
                      <div
                        key={ord.id}
                        className="p-3.5 rounded-[16px] bg-[#F5F0E3] flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-[14px] font-bold text-[#152D18] truncate">
                            {ord.client?.name || ord.id}
                          </p>
                          <p className="text-[12px] text-[#465445] ed-tabular">
                            {formatRupiah(ord.totalHarga)} &middot; {meta.shortLabel}
                          </p>
                        </div>
                        <Link
                          to={`/tracking?orderId=${encodeURIComponent(ord.id)}`}
                          className="min-h-[40px] px-3 py-1.5 rounded-full bg-[#FBF8F1] border border-[#152D18]/15 text-[12px] font-bold text-[#152D18] inline-flex items-center gap-1 hover:bg-[#C8E29D] transition-colors shrink-0"
                        >
                          Lacak
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-[#152D18] text-[#F5F0E3] rounded-[22px] p-5 sm:p-6">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#C8E29D]">
                  <Users className="w-4 h-4" />
                  <span>Status Sumber Data</span>
                </div>
                <p className="ed-font-display text-[22px] font-bold mt-2">
                  {reconciled.isSimulated ? 'Mode Simulasi Offline' : 'Tersambung ke API'}
                </p>
                <p className="text-[13px] text-[#C2D0BD] mt-1.5 leading-relaxed">
                  {reconciled.isSimulated
                    ? 'Semua angka di atas dihitung langsung dari daftar contoh yang tampil pada tab Kurasi Mitra, Pesanan, dan Tender RFQ.'
                    : `Terhubung ke basis data aktif dengan ${reconciled.totalUsers ?? 0} akun terdaftar.`}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: VENDORS */}
        {adminTab === 'vendors' && (
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setVendorFilter(status)}
                  className={`min-h-[40px] px-4 py-1.5 rounded-full text-[12px] font-bold transition-colors cursor-pointer ${
                    vendorFilter === status
                      ? 'bg-[#152D18] text-[#F5F0E3]'
                      : 'bg-[#FBF8F1] text-[#152D18] border border-[#152D18]/15 hover:bg-[#C8E29D]/50'
                  }`}
                >
                  {status === 'ALL'
                    ? 'Semua Mitra'
                    : status === 'PENDING'
                      ? 'Menunggu'
                      : status === 'APPROVED'
                        ? 'Disetujui'
                        : 'Ditolak'}
                </button>
              ))}
            </div>

            {filteredVendors.length === 0 ? (
              <div className="bg-[#FBF8F1] rounded-[20px] p-8 text-center text-[14px] text-[#465445] border border-[#152D18]/10">
                Tidak ada mitra dapur pada filter verifikasi ini.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredVendors.map((v) => (
                  <div
                    key={v.id}
                    className="bg-[#FBF8F1] rounded-[20px] p-5 border border-[#152D18]/10 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="ed-font-display text-[20px] font-bold text-[#152D18]">
                          {v.namaToko}
                        </h3>
                        <span
                          className={`px-3 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                            v.statusVerifikasi === 'APPROVED'
                              ? 'bg-[#C8E29D] text-[#152D18]'
                              : v.statusVerifikasi === 'PENDING'
                                ? 'bg-[#C9B48B]/50 text-[#152D18]'
                                : 'bg-[#C83814]/15 text-[#9A270B]'
                          }`}
                        >
                          {v.statusVerifikasi}
                        </span>
                      </div>
                      <p className="text-[13px] text-[#465445] mt-1.5">{v.alamat || '-'}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-4 text-[12px] font-semibold text-[#152D18] ed-tabular">
                        <span className="inline-flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 text-[#C83814]" />
                          {v.ratingRataRata.toFixed(1)}
                        </span>
                        <span>{v._count?.cateringPlans ?? 0} Menu</span>
                        <span>{v._count?.orders ?? 0} Pesanan</span>
                        {v.nomorTelepon && <span className="text-[#465445]">{v.nomorTelepon}</span>}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#152D18]/10">
                      <button
                        type="button"
                        disabled={v.statusVerifikasi === 'APPROVED'}
                        onClick={() => handleVerifyVendor(v.id, 'APPROVED')}
                        className="min-h-[44px] px-4 py-1.5 rounded-full bg-[#152D18] text-[#F5F0E3] text-[12px] font-bold hover:bg-[#1E3C22] disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Setujui
                      </button>
                      <button
                        type="button"
                        disabled={v.statusVerifikasi === 'REJECTED'}
                        onClick={() => handleVerifyVendor(v.id, 'REJECTED')}
                        className="min-h-[44px] px-4 py-1.5 rounded-full border border-[#C83814]/40 text-[#9A270B] text-[12px] font-bold hover:bg-[#C83814]/10 disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        Tolak
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: ORDERS */}
        {adminTab === 'orders' && (
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {(['ALL', 'PENDING', 'PROCESSING', 'DELIVERY', 'COMPLETED', 'CANCELLED'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderFilter(st)}
                    className={`min-h-[40px] px-4 py-1.5 rounded-full text-[12px] font-bold transition-colors cursor-pointer ${
                      orderFilter === st
                        ? 'bg-[#152D18] text-[#F5F0E3]'
                        : 'bg-[#FBF8F1] text-[#152D18] border border-[#152D18]/15 hover:bg-[#C8E29D]/50'
                    }`}
                  >
                    {st === 'ALL' ? 'Semua Status' : getOrderStatusMeta(st).shortLabel}
                  </button>
                )
              )}
            </div>

            {filteredOrders.length === 0 ? (
              <div className="bg-[#FBF8F1] rounded-[20px] p-8 text-center text-[14px] text-[#465445] border border-[#152D18]/10">
                Tidak ada pesanan untuk filter status ini.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map((ord) => {
                  const meta = getOrderStatusMeta(ord.statusPesanan);
                  return (
                    <div
                      key={ord.id}
                      className="bg-[#FBF8F1] rounded-[20px] p-5 border border-[#152D18]/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[12px] font-bold ed-tabular text-[#465445]">
                            {ord.id}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#F5F0E3] text-[#152D18] text-[11px] font-bold">
                            {ord.jenisPesanan}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              ord.statusPembayaran === 'PAID'
                                ? 'bg-[#C8E29D] text-[#152D18]'
                                : 'bg-[#C9B48B]/50 text-[#152D18]'
                            }`}
                          >
                            {ord.statusPembayaran}
                          </span>
                        </div>
                        <p className="text-[15px] font-bold text-[#152D18]">
                          {ord.client?.name || 'Klien'} &rarr; {ord.vendor?.namaToko || 'Mitra Dapur'}
                        </p>
                        {ord.catatan && (
                          <p className="text-[13px] text-[#465445]">{ord.catatan}</p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                        <div className="text-left lg:text-right">
                          <p className="ed-font-display text-[20px] font-black text-[#152D18] ed-tabular">
                            {formatRupiah(ord.totalHarga)}
                          </p>
                          <p className="text-[12px] font-semibold text-[#465445]">{meta.label}</p>
                        </div>
                        <Link
                          to={`/tracking?orderId=${encodeURIComponent(ord.id)}`}
                          className="min-h-[42px] px-4 py-2 rounded-full bg-[#152D18] text-[#F5F0E3] text-[12px] font-bold inline-flex items-center gap-1.5 hover:bg-[#1E3C22] transition-colors"
                        >
                          Lacak
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: TENDERS */}
        {adminTab === 'tenders' && (
          displayTenders.length === 0 ? (
            <div className="mt-6 bg-[#FBF8F1] rounded-[20px] p-8 text-center text-[14px] text-[#465445] border border-[#152D18]/10">
              Belum ada permintaan Tender RFQ terdaftar.
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {displayTenders.map((t) => (
                <div
                  key={t.id}
                  className="bg-[#FBF8F1] rounded-[20px] p-5 border border-[#152D18]/10 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#F5F0E3] text-[#152D18] text-[11px] font-bold">
                        {t.kategoriAcara}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                          t.status === 'OPEN'
                            ? 'bg-[#C8E29D] text-[#152D18]'
                            : 'bg-[#C9B48B]/45 text-[#152D18]'
                        }`}
                      >
                        {t.status}
                      </span>
                    </div>
                    <h3 className="ed-font-display text-[20px] font-bold text-[#152D18] mt-3 leading-snug">
                      {t.ringkasanRFQ}
                    </h3>
                    <p className="text-[13px] text-[#465445] mt-1">
                      Klien: {t.client?.name || 'Klien Terdaftar'} &middot; Diet: {t.preferensiDiet}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#152D18]/10 flex flex-wrap items-center justify-between gap-2 text-[13px] ed-tabular">
                    <span className="font-bold text-[#152D18]">
                      {t.jumlahPorsi} pax &middot; {formatRupiah(t.budgetMaksimalPerPorsi)}/pax
                    </span>
                    <span className="font-bold text-[#465445]">
                      Total {formatRupiah(t.totalTargetBudget)} ({t._count?.bids ?? t.bids?.length ?? 0} penawaran)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </section>

      <EditorialFooter />
    </div>
  );
};
