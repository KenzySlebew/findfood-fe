import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import type {
  AdminDashboardMetrics,
  Order,
  TenderRequest,
  VendorListItem,
  User,
  VerificationStatus,
} from '../types';
import { api } from '../services/api';

interface AdminPageProps {
  user: User | null;
  onLoginDemo?: (role: 'CLIENT' | 'VENDOR' | 'SUPER_ADMIN') => void;
  onOpenAuth: (initialTab?: 'login' | 'register') => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({ user, onLoginDemo }) => {
  const [adminTab, setAdminTab] = useState<'overview' | 'vendors' | 'orders' | 'tenders'>('overview');
  const [_isLoading, setIsLoading] = useState(true);

  // Live Metrics & Tables
  const [metrics, setMetrics] = useState<AdminDashboardMetrics | null>(null);
  const [vendors, setVendors] = useState<VendorListItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [tenders, setTenders] = useState<TenderRequest[]>([]);
  const [orderFilter, setOrderFilter] = useState<string>('ALL');

  // Action Notification State
  const [actionAlert, setActionAlert] = useState<string | null>(null);

  const triggerAlert = (msg: string) => {
    setActionAlert(msg);
    setTimeout(() => setActionAlert(null), 3500);
  };

  // Load Admin Data from Backend
  const loadAdminData = async () => {
    setIsLoading(true);
    try {
      const [dashRes, vendorsRes, ordersRes, tendersRes] = await Promise.all([
        api.getAdminDashboard().catch(() => null),
        api.getVendors({ limit: 50 }).catch(() => null),
        api.getAdminOrders({ limit: 50 }).catch(() => null),
        api.getAdminTenders({ limit: 50 }).catch(() => null),
      ]);

      if (dashRes?.data) setMetrics(dashRes.data);
      if (vendorsRes?.data?.vendors) setVendors(vendorsRes.data.vendors);
      if (ordersRes?.data?.orders) setOrders(ordersRes.data.orders);
      if (tendersRes?.data?.tenders) setTenders(tendersRes.data.tenders);
    } catch (err) {
      console.warn('Gagal memuat data admin dashboard:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, [user]);

  // Handle Vendor Verification Action
  const handleVerifyVendor = async (vendorId: string, status: VerificationStatus) => {
    try {
      await api.verifyVendor(vendorId, status);
      triggerAlert(`Status mitra toko berhasil diubah menjadi: ${status}`);
      setVendors((prev) =>
        prev.map((v) => (v.id === vendorId ? { ...v, statusVerifikasi: status } : v))
      );
    } catch {
      // Offline fallback
      setVendors((prev) =>
        prev.map((v) => (v.id === vendorId ? { ...v, statusVerifikasi: status } : v))
      );
      triggerAlert(`Status mitra toko diperbarui secara lokal (${status})`);
    }
  };

  // Demo Fallback Data for Vendors if API returned empty
  const displayVendors: VendorListItem[] = vendors.length > 0 ? vendors : [
    {
      id: 'v-demo-1',
      namaToko: 'Kurnia Boga Mandiri (Dapur Pusat)',
      alamat: 'Jl. Kemang Raya No. 42, Mampang Prapatan, Jakarta Selatan',
      nomorTelepon: '0812-8899-7721',
      ratingRataRata: 4.95,
      statusVerifikasi: 'APPROVED',
      _count: { cateringPlans: 12, orders: 340 },
    },
    {
      id: 'v-demo-2',
      namaToko: 'Dapur Nusantara Selera Rasa',
      alamat: 'Jl. Senopati No. 88, Kebayoran Baru, Jakarta Selatan',
      nomorTelepon: '0811-9238-1102',
      ratingRataRata: 4.88,
      statusVerifikasi: 'PENDING',
      _count: { cateringPlans: 8, orders: 120 },
    },
    {
      id: 'v-demo-3',
      namaToko: 'Healthy Gourmet Bento Organik',
      alamat: 'Kuningan City Mall Lt. LG, Jakarta Selatan',
      nomorTelepon: '0857-1922-8833',
      ratingRataRata: 4.91,
      statusVerifikasi: 'PENDING',
      _count: { cateringPlans: 6, orders: 85 },
    },
    {
      id: 'v-demo-4',
      namaToko: 'Prasmanan Harmoni Express Cikarang',
      alamat: 'Kawasan Industri GIIC Cikarang Pusat, Bekasi',
      nomorTelepon: '0813-8821-9900',
      ratingRataRata: 4.75,
      statusVerifikasi: 'REJECTED',
      _count: { cateringPlans: 3, orders: 14 },
    },
  ];

  // Demo Fallback Data for Orders if API returned empty
  const displayOrders: Order[] = orders.length > 0 ? orders : [
    {
      id: 'ord-demo-89b',
      clientId: 'c1',
      vendorId: 'v1',
      jenisPesanan: 'REGULAR',
      totalHarga: 7659000,
      statusPesanan: 'PROCESSING',
      statusPembayaran: 'PAID',
      metodePembayaran: 'qris',
      resiKurir: 'KUR-JKT-8921',
      alamatKirim: 'Menara Sahid Sudirman Lt. 24, Jakarta Pusat',
      catatan: '150 Box Bento VIP Nusantara Harmoni',
      client: { id: 'c1', name: 'Sarah Wijaya (PT Telkom Indonesia)' },
      vendor: { id: 'v1', namaToko: 'Kurnia Boga Mandiri' },
      createdAt: '2026-10-26T09:30:00Z',
    },
    {
      id: 'ord-demo-41a',
      clientId: 'c2',
      vendorId: 'v2',
      jenisPesanan: 'TENDER',
      totalHarga: 12500000,
      statusPesanan: 'DELIVERY',
      statusPembayaran: 'PAID',
      metodePembayaran: 'virtual_account',
      resiKurir: 'KUR-SCBD-102',
      alamatKirim: 'Pacific Century Place SCBD Lt. 18, Jakarta Selatan',
      catatan: '250 Porsi Prasmanan Rapat Kerja Kuartal',
      client: { id: 'c2', name: 'Budi Santoso (Bank Mandiri)' },
      vendor: { id: 'v2', namaToko: 'Dapur Nusantara Selera Rasa' },
      createdAt: '2026-10-25T14:15:00Z',
    },
    {
      id: 'ord-demo-12c',
      clientId: 'c3',
      vendorId: 'v3',
      jenisPesanan: 'REGULAR',
      totalHarga: 3450000,
      statusPesanan: 'COMPLETED',
      statusPembayaran: 'PAID',
      metodePembayaran: 'qris',
      resiKurir: 'KUR-KNG-55',
      alamatKirim: 'Menara BTPN Lt. 12, Mega Kuningan, Jakarta Selatan',
      catatan: '60 Box Healthy Diet Keto Bowl',
      client: { id: 'c3', name: 'Rina Pratiwi (Shopee Indonesia)' },
      vendor: { id: 'v3', namaToko: 'Healthy Gourmet Bento' },
      createdAt: '2026-10-24T11:00:00Z',
    },
  ];

  // Demo Fallback Data for Tenders if API returned empty
  const displayTenders: TenderRequest[] = tenders.length > 0 ? tenders : [
    {
      id: 'tnd-rfq-089x',
      clientId: 'c4',
      ringkasanRFQ: '150 Box Bento Rapat Direksi PT Mega Capital',
      kategoriAcara: 'Corporate Lunch Meeting',
      preferensiDiet: 'Halal & Higienis Premium',
      totalTargetBudget: 6750000,
      budgetMaksimalPerPorsi: 45000,
      jumlahPorsi: 150,
      catatanKhusus: 'Termasuk buah segar potong dan botol air mineral kaca',
      status: 'OPEN',
      deadline: '2026-10-28T18:00:00Z',
      client: { id: 'c4', name: 'Hendra Gunawan (PT Mega Capital)' },
      _count: { bids: 3 },
      createdAt: '2026-10-26T08:00:00Z',
    },
    {
      id: 'tnd-rfq-077y',
      clientId: 'c5',
      ringkasanRFQ: '300 Box Nasi Kotak Seminar Nasional AI Tech Summit',
      kategoriAcara: 'Conference / Seminar',
      preferensiDiet: 'Nusantara Bebas MSG',
      totalTargetBudget: 11400000,
      budgetMaksimalPerPorsi: 38000,
      jumlahPorsi: 300,
      catatanKhusus: 'Drop di Balai Sidang JCC Senayan pukul 11.00 WIB',
      status: 'OPEN',
      deadline: '2026-10-30T12:00:00Z',
      client: { id: 'c5', name: 'Panitia Summit (Tech Indo)' },
      _count: { bids: 5 },
      createdAt: '2026-10-25T16:00:00Z',
    },
  ];

  // Filtered Orders
  const filteredOrders = displayOrders.filter((o) => {
    if (orderFilter === 'ALL') return true;
    return o.statusPesanan === orderFilter;
  });

  return (
    <div className="flex flex-col w-full bg-[#f7f9ff] text-[#171c21] min-h-screen pb-20 animate-in fade-in duration-200">
      
      {/* ───────────────────────────────────────────────────────────
       *  1. Admin Top Banner & Status
       * ─────────────────────────────────────────────────────────── */}
      <section className="w-full bg-[#171c21] text-white py-10 px-6 lg:px-12 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#82c46c] text-[#125104] flex items-center justify-center font-bold text-xl shadow-lg border border-[#82c46c]/40">
              <span className="material-symbols-outlined text-[32px]">admin_panel_settings</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Super Admin Console
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-[#82c46c] text-[#125104] text-[10px] font-extrabold uppercase">
                  Platform HQ
                </span>
              </div>
              <p className="text-xs sm:text-sm text-gray-400 mt-1">
                Pusat verifikasi dapur mitra, pemantauan transaksi SajiEscrow™, dan kontrol lelang RFQ korporat.
              </p>
            </div>
          </div>

          {/* Quick Demo Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-gray-400 font-semibold mr-1">Demo Role:</span>
            <button
              type="button"
              onClick={() => onLoginDemo ? onLoginDemo('SUPER_ADMIN') : null}
              className="px-3.5 py-1.5 rounded-xl bg-white/15 text-white hover:bg-white/25 text-xs font-bold transition-all border border-white/20"
            >
              👑 Super Admin
            </button>
            <button
              type="button"
              onClick={() => onLoginDemo ? onLoginDemo('VENDOR') : null}
              className="px-3.5 py-1.5 rounded-xl bg-white/10 text-gray-300 hover:bg-white/20 text-xs font-bold transition-all"
            >
              🏪 Vendor
            </button>
            <button
              type="button"
              onClick={() => onLoginDemo ? onLoginDemo('CLIENT') : null}
              className="px-3.5 py-1.5 rounded-xl bg-white/10 text-gray-300 hover:bg-white/20 text-xs font-bold transition-all"
            >
              🏢 Client PIC
            </button>
          </div>

        </div>
      </section>

      {/* Floating Action Alert Toast */}
      {actionAlert && (
        <div className="fixed top-24 right-6 z-50 bg-[#2e6b1f] text-white px-5 py-3 rounded-2xl shadow-2xl text-xs sm:text-sm font-bold flex items-center gap-2 animate-in slide-in-from-top duration-200">
          <span className="material-symbols-outlined text-[18px]">verified</span>
          <span>{actionAlert}</span>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────
       *  2. Metrics Bar (Platform Vital Signs)
       * ─────────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 w-full pt-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {
              label: 'Total Nilai Transaksi (GMV)',
              val: metrics?.overview?.totalGmvLunas
                ? `Rp ${metrics.overview.totalGmvLunas.toLocaleString('id-ID')}`
                : 'Rp 148.500.000',
              sub: 'Tervalidasi Escrow',
              icon: 'payments',
              color: 'text-[#2e6b1f]',
            },
            {
              label: 'Pesanan Selesai Lunas',
              val: metrics?.overview?.totalPesananSelesaiLunas || '342 Acara',
              sub: 'SLA Ketepatan 99.8%',
              icon: 'verified',
              color: 'text-[#2e6b1f]',
            },
            {
              label: 'Mitra Dapur Terdaftar',
              val: metrics?.overview?.totalVendors || displayVendors.length,
              sub: `${displayVendors.filter((v) => v.statusVerifikasi === 'PENDING').length} Menunggu Kurasi`,
              icon: 'storefront',
              color: 'text-amber-600',
            },
            {
              label: 'Tender RFQ Terbuka',
              val: metrics?.overview?.totalTenders || displayTenders.length,
              sub: 'Peluang Bidding Aktif',
              icon: 'podcasts',
              color: 'text-[#2e6b1f]',
            },
          ].map((m) => (
            <div key={m.label} className="bg-white rounded-2xl p-5 shadow-xs border border-[#dee3ea] flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#f0f4fb] flex items-center justify-center shrink-0">
                <span className={`material-symbols-outlined text-[24px] ${m.color}`}>{m.icon}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-[#5b5f63] uppercase tracking-wider block">
                  {m.label}
                </span>
                <span className="text-base sm:text-lg font-extrabold text-[#171c21]">{m.val}</span>
                <span className="text-[10px] text-[#2e6b1f] font-semibold block">{m.sub}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ───────────────────────────────────────────────────────────
       *  3. Admin Navigation Tabs
       * ─────────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 w-full pt-8">
        <div className="flex items-center gap-3 border-b border-[#dee3ea] pb-2 overflow-x-auto">
          {[
            { id: 'overview', label: 'Ringkasan & Breakdown Platform', icon: 'dashboard' },
            { id: 'vendors', label: 'Kurasi & Verifikasi Mitra Toko', icon: 'verified_user' },
            { id: 'orders', label: 'Seluruh Pesanan & Escrow', icon: 'local_shipping' },
            { id: 'tenders', label: 'Monitoring Tender RFQ', icon: 'gavel' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setAdminTab(tab.id as any)}
              className={`pb-3 px-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all shrink-0 ${
                adminTab === tab.id
                  ? 'border-[#2e6b1f] text-[#2e6b1f]'
                  : 'border-transparent text-[#5b5f63] hover:text-[#171c21]'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ───────────────────────────────────────────────────────────
       *  4. TAB CONTENT
       * ─────────────────────────────────────────────────────────── */}
      <main className="max-w-7xl mx-auto px-6 lg:px-12 w-full pt-6">

        {/* TAB 1: OVERVIEW & BREAKDOWN */}
        {adminTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Users by Role */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#dee3ea] space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#eaeef5]">
                  <h3 className="text-sm font-bold text-[#171c21]">Komposisi Pengguna</h3>
                  <span className="material-symbols-outlined text-[#2e6b1f] text-[20px]">group</span>
                </div>
                <div className="space-y-3 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-[#5b5f63]">Client Korporat &amp; PIC</span>
                    <span className="font-bold text-[#171c21]">{metrics?.breakdowns?.usersByRole?.CLIENT || 240} Akun</span>
                  </div>
                  <div className="w-full bg-[#f0f4fb] rounded-full h-2 overflow-hidden">
                    <div className="bg-[#82c46c] h-2 rounded-full" style={{ width: '75%' }}></div>
                  </div>

                  <div className="flex justify-between items-center pt-2">
                    <span className="text-[#5b5f63]">Mitra Toko Dapur</span>
                    <span className="font-bold text-[#171c21]">{metrics?.breakdowns?.usersByRole?.VENDOR || 48} Dapur</span>
                  </div>
                  <div className="w-full bg-[#f0f4fb] rounded-full h-2 overflow-hidden">
                    <div className="bg-[#2e6b1f] h-2 rounded-full" style={{ width: '22%' }}></div>
                  </div>

                  <div className="flex justify-between items-center pt-2">
                    <span className="text-[#5b5f63]">Super Admin Platform</span>
                    <span className="font-bold text-[#171c21]">{metrics?.breakdowns?.usersByRole?.SUPER_ADMIN || 3} Admin</span>
                  </div>
                </div>
              </div>

              {/* Status Pesanan Platform */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#dee3ea] space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#eaeef5]">
                  <h3 className="text-sm font-bold text-[#171c21]">Status Siklus Pesanan</h3>
                  <span className="material-symbols-outlined text-[#2e6b1f] text-[20px]">reorder</span>
                </div>
                <div className="space-y-2.5 text-xs">
                  {[
                    { label: 'Pesanan Selesai (Completed)', count: metrics?.breakdowns?.ordersByStatus?.COMPLETED || 342, color: 'bg-[#82c46c]' },
                    { label: 'Sedang Diantar (Delivery)', count: metrics?.breakdowns?.ordersByStatus?.DELIVERY || 8, color: 'bg-blue-500' },
                    { label: 'Dapur Masak (Processing)', count: metrics?.breakdowns?.ordersByStatus?.PROCESSING || 14, color: 'bg-amber-500' },
                    { label: 'Menunggu Konfirmasi (Pending)', count: metrics?.breakdowns?.ordersByStatus?.PENDING || 3, color: 'bg-purple-500' },
                  ].map((item) => (
                    <div key={item.label} className="flex justify-between items-center p-2 rounded-xl bg-[#f0f4fb]">
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${item.color}`}></span>
                        <span className="text-[#171c21] font-semibold">{item.label}</span>
                      </div>
                      <span className="font-mono font-bold text-[#171c21]">{item.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* SajiEscrow™ Security Pillar */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#dee3ea] space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#eaeef5]">
                  <h3 className="text-sm font-bold text-[#171c21]">Keamanan SajiEscrow™</h3>
                  <span className="material-symbols-outlined text-[#2e6b1f] text-[20px]">shield_with_heart</span>
                </div>
                <p className="text-xs text-[#5b5f63] leading-relaxed">
                  Semua pembayaran klien diamankan 100% di rekening penampung pihak ketiga hingga OTP penyerahan makanan divalidasi oleh penerima acara di lokasi.
                </p>
                <div className="p-3 bg-[#82c46c]/15 rounded-2xl border border-[#82c46c]/40 text-xs">
                  <span className="font-bold text-[#125104] block mb-1">Garansi SLA Pengiriman:</span>
                  <span className="text-[#5b5f63]">Van berpendingin H-3 jam &bull; Suhu &gt;64°C saat tiba &bull; Bebas repot faktur pajak e-Faktur</span>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 2: VENDOR CURATION & VERIFICATION */}
        {adminTab === 'vendors' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-[#dee3ea] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-[#171c21]">Kurasi Kelayakan Dapur Mitra (Hygiene &amp; Halal)</h3>
                <p className="text-xs text-[#5b5f63]">Tinjau profil dapur, sertifikasi halal MUI, dan verifikasi untuk menampilkan menu di katalog publik.</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#f0f4fb] border border-[#dee3ea] text-xs font-bold text-[#5b5f63]">
                Total: {displayVendors.length} Mitra Dapur
              </span>
            </div>

            <div className="overflow-x-auto border border-[#dee3ea] rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f0f4fb] text-[#5b5f63] border-b border-[#dee3ea]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Nama Toko &amp; Lokasi</th>
                    <th className="py-3 px-4 font-semibold">Kontak PIC</th>
                    <th className="py-3 px-4 font-semibold">Katalog &amp; Order</th>
                    <th className="py-3 px-4 font-semibold">Rating Dapur</th>
                    <th className="py-3 px-4 font-semibold">Status Kurasi</th>
                    <th className="py-3 px-4 text-right font-semibold">Aksi Keputusan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eaeef5]">
                  {displayVendors.map((vendor) => (
                    <tr key={vendor.id} className="hover:bg-[#f7f9ff] transition-colors">
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-[#171c21] block">{vendor.namaToko}</span>
                        <span className="text-[11px] text-[#5b5f63] line-clamp-1">{vendor.alamat || 'Jakarta Selatan'}</span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[#171c21]">
                        {vendor.nomorTelepon || '0812-8899-7721'}
                      </td>
                      <td className="py-3.5 px-4 text-[#5b5f63]">
                        {vendor._count?.cateringPlans || 5} Menu &bull; {vendor._count?.orders || 120} PO
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-amber-600">★ {vendor.ratingRataRata || 4.9}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          vendor.statusVerifikasi === 'APPROVED'
                            ? 'bg-[#82c46c]/20 text-[#125104]'
                            : vendor.statusVerifikasi === 'REJECTED'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {vendor.statusVerifikasi}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {vendor.statusVerifikasi !== 'APPROVED' && (
                            <button
                              type="button"
                              onClick={() => handleVerifyVendor(vendor.id, 'APPROVED')}
                              className="px-3 py-1 rounded-full bg-[#2e6b1f] text-white text-[11px] font-bold hover:bg-[#125104] transition-all shadow-xs"
                            >
                              Approve
                            </button>
                          )}
                          {vendor.statusVerifikasi !== 'REJECTED' && (
                            <button
                              type="button"
                              onClick={() => handleVerifyVendor(vendor.id, 'REJECTED')}
                              className="px-3 py-1 rounded-full bg-white hover:bg-red-50 border border-red-200 text-red-600 text-[11px] font-bold transition-colors"
                            >
                              Tolak
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: PLATFORM ORDERS & ESCROW */}
        {adminTab === 'orders' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-[#dee3ea] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-[#171c21]">Seluruh Transaksi &amp; Escrow Platform</h3>
                <p className="text-xs text-[#5b5f63]">Inspeksi nomor resi kurir, dana tertahan di rekening escrow, dan histori pengiriman.</p>
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {['ALL', 'PENDING', 'PROCESSING', 'DELIVERY', 'COMPLETED'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderFilter(st)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                      orderFilter === st
                        ? 'bg-[#2e6b1f] text-white shadow-xs'
                        : 'bg-[#f0f4fb] text-[#5b5f63] hover:text-[#171c21]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto border border-[#dee3ea] rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f0f4fb] text-[#5b5f63] border-b border-[#dee3ea]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">ID Pesanan &amp; Tipe</th>
                    <th className="py-3 px-4 font-semibold">Klien Korporat</th>
                    <th className="py-3 px-4 font-semibold">Mitra Dapur Pelaksana</th>
                    <th className="py-3 px-4 font-semibold">Nilai Tagihan</th>
                    <th className="py-3 px-4 font-semibold">Status Pesanan</th>
                    <th className="py-3 px-4 font-semibold">Escrow</th>
                    <th className="py-3 px-4 text-right font-semibold">Tracking</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eaeef5]">
                  {filteredOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-[#f7f9ff] transition-colors">
                      <td className="py-3.5 px-4 font-mono">
                        <span className="font-bold text-[#171c21] block">#{ord.id.slice(0, 10).toUpperCase()}</span>
                        <span className="text-[10px] text-[#5b5f63] uppercase">{ord.jenisPesanan}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-[#171c21] block">{ord.client?.name || 'Sarah Wijaya'}</span>
                        <span className="text-[11px] text-[#5b5f63] line-clamp-1">{ord.alamatKirim || 'Jakarta Pusat'}</span>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#171c21]">
                        {ord.vendor?.namaToko || 'Kurnia Boga Mandiri'}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-[#2e6b1f]">
                        Rp {ord.totalHarga.toLocaleString('id-ID')}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          ord.statusPesanan === 'COMPLETED'
                            ? 'bg-[#82c46c]/20 text-[#125104]'
                            : ord.statusPesanan === 'DELIVERY'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {ord.statusPesanan}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                          {ord.statusPembayaran}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          to={`/tracking?orderId=${ord.id}`}
                          className="px-3 py-1 rounded-full bg-white hover:bg-[#dee3ea] border border-[#dee3ea] text-[11px] font-bold text-[#2e6b1f] inline-flex items-center gap-1 shadow-2xs"
                        >
                          <span className="material-symbols-outlined text-[14px]">gps_fixed</span>
                          <span>Lihat</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: RFQ TENDERS MONITORING */}
        {adminTab === 'tenders' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-[#dee3ea] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-[#171c21]">Monitoring Tender Kilat &amp; Bidding Terbuka</h3>
                <p className="text-xs text-[#5b5f63]">Pantau permintaan penawaran harga custom dari korporat dan jumlah proposal masuk dari mitra dapur.</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#f0f4fb] border border-[#dee3ea] text-xs font-bold text-[#5b5f63]">
                Total: {displayTenders.length} Tender
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {displayTenders.map((tender) => (
                <div key={tender.id} className="p-6 rounded-2xl bg-[#f0f4fb] border border-[#dee3ea] flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-xs font-bold text-[#5b5f63]">
                        #{tender.id.slice(0, 10).toUpperCase()}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#82c46c]/20 text-[#125104] text-[10px] font-bold">
                        {tender.status} &bull; {tender._count?.bids || 2} Penawaran Masuk
                      </span>
                    </div>
                    <h4 className="text-base font-bold text-[#171c21]">{tender.ringkasanRFQ}</h4>
                    <p className="text-xs text-[#5b5f63] mt-1">
                      Klien: <strong>{tender.client?.name || 'Client PIC'}</strong> &bull; Acara: {tender.kategoriAcara}
                    </p>
                    <div className="flex items-center justify-between text-xs mt-3 pt-3 border-t border-[#dee3ea]">
                      <span className="text-[#5b5f63]">Porsi: <strong>{tender.jumlahPorsi} Pax</strong></span>
                      <span className="font-extrabold text-[#2e6b1f]">
                        Pagu: Rp {(tender.budgetMaksimalPerPorsi || (tender.totalTargetBudget / tender.jumlahPorsi)).toLocaleString('id-ID')} / pax
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-between items-center text-[11px] text-[#5b5f63]">
                    <span>Batas Tender: {tender.deadline ? new Date(tender.deadline).toLocaleDateString('id-ID') : 'H-1 Acara'}</span>
                    <span className="text-[#2e6b1f] font-semibold">Tervalidasi AI Gemini Smart RFQ</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>

    </div>
  );
};

export default AdminPage;
