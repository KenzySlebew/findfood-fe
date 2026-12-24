import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChefHat,
  Clock,
  Edit3,
  ExternalLink,
  KeyRound,
  MapPin,
  MessageSquare,
  Package,
  Phone,
  Search,
  Star,
  Truck,
  X,
} from 'lucide-react';
import type { Order, OrderStatus, User } from '../types';
import { api } from '../services/api';
import { EditorialNavbar } from '../components/landing/EditorialNavbar';
import { EditorialFooter } from '../components/landing/EditorialFooter';
import { formatRupiah } from '../utils/editorialLogic';
import {
  buildWaLink,
  cleanWaNumber,
  formatWaDisplay,
  getOrderStatusMeta,
} from '../utils/operationalLogic';

interface OrderTrackingPageProps {
  user?: User | null;
  cartCount?: number;
  onOpenAuth?: (tab?: 'login' | 'register') => void;
  onOpenCart?: () => void;
  onLogout?: () => void;
}

const PRESET_ADDRESSES = [
  {
    label: 'Menara Sahid Sudirman Lt. 24 (Jakarta Pusat)',
    value: 'Menara Sahid Sudirman Lt. 24, Jl. Jend. Sudirman No. 86, Jakarta Pusat',
    drop: 'Lobi Utama Resepsionis (Drop Kurir)',
  },
  {
    label: 'Cyber 2 Tower Lt. 12, Kuningan (Jakarta Selatan)',
    value: 'Cyber 2 Tower Lt. 12, Jl. H. R. Rasuna Said Blok X-5 No. 13, Jakarta Selatan',
    drop: 'Loading Dock Barat / Lift Servis B2',
  },
  {
    label: 'Pacific Century Place SCBD Lt. 35 (Jakarta Selatan)',
    value: 'Pacific Century Place SCBD Lt. 35, Jl. Jend. Sudirman Kav 52-53, Jakarta Selatan',
    drop: 'Lobby Concierge SCBD Tower',
  },
];

const HANDOVER_CHECKS = [
  {
    id: 'qty',
    title: 'Jumlah porsi sesuai daftar pesanan',
    detail: 'Hitung jumlah boks atau wadah utama bersama kurir sebelum serah terima.',
  },
  {
    id: 'packaging',
    title: 'Kemasan rapi dan segel pengantaran utuh',
    detail: 'Pastikan kotak tidak bocor dan kemasan tertutup rapat saat tiba.',
  },
  {
    id: 'dietary',
    title: 'Label catatan diet & perlengkapan makan lengkap',
    detail: 'Periksa label menu khusus (tanpa kacang, vegetarian, atau pedas terpisah).',
  },
  {
    id: 'otp',
    title: 'Kode serah terima cocok dengan PIC',
    detail: 'Konfirmasi kode 4 digit sebelum menandai pesanan selesai.',
  },
];

const TIMELINE_STEPS: Array<{
  key: OrderStatus;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    key: 'PENDING',
    label: 'Menunggu Konfirmasi',
    desc: 'Pesanan masuk dan menunggu jadwal dapur.',
    icon: Clock,
  },
  {
    key: 'PROCESSING',
    label: 'Sedang Dimasak',
    desc: 'Mitra dapur menyiapkan bahan dan mengemas porsi.',
    icon: ChefHat,
  },
  {
    key: 'DELIVERY',
    label: 'Dalam Pengiriman',
    desc: 'Pesanan sedang menuju titik drop-off penerima.',
    icon: Truck,
  },
  {
    key: 'COMPLETED',
    label: 'Pesanan Selesai',
    desc: 'Serah terima terverifikasi oleh PIC penerima.',
    icon: CheckCircle2,
  },
];

export const OrderTrackingPage: React.FC<OrderTrackingPageProps> = ({
  user = null,
  cartCount = 0,
  onOpenAuth,
  onOpenCart,
  onLogout,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialOrderId = searchParams.get('orderId') || 'DEMO-SJ-2026-0928';
  const [trackingId, setTrackingId] = useState(initialOrderId);
  const [lookupInput, setLookupInput] = useState(initialOrderId);
  const [realOrder, setRealOrder] = useState<Order | null>(null);
  const [isLoadingOrder, setIsLoadingOrder] = useState(false);
  const [lookupNote, setLookupNote] = useState<string | null>(null);

  const [otpCode] = useState('8921');
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({
    qty: true,
    packaging: true,
    dietary: false,
    otp: false,
  });

  // Review Modal State
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewScore, setReviewScore] = useState(5);
  const [reviewComment, setReviewComment] = useState(
    'Pesanan tiba tepat waktu, kemasan rapi, dan rasa sesuai pesanan.'
  );
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [reviewStatusNote, setReviewStatusNote] = useState<string | null>(null);

  // Destination Address & Recipient WhatsApp State
  const [destinationAddress, setDestinationAddress] = useState(
    PRESET_ADDRESSES[0].value
  );
  const [dropoffPoint, setDropoffPoint] = useState(PRESET_ADDRESSES[0].drop);
  const [recipientName, setRecipientName] = useState(
    user?.name || 'PIC Acara (Contoh)'
  );
  const [recipientWa, setRecipientWa] = useState(
    user?.nomorTelepon || '081234567890'
  );
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [tempAddress, setTempAddress] = useState(destinationAddress);
  const [tempDropoff, setTempDropoff] = useState(dropoffPoint);
  const [tempRecipientName, setTempRecipientName] = useState(recipientName);
  const [tempRecipientWa, setTempRecipientWa] = useState(recipientWa);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [addressSavedMessage, setAddressSavedMessage] = useState<string | null>(null);

  useEffect(() => {
    const paramId = searchParams.get('orderId');
    if (paramId && paramId !== trackingId) {
      setTrackingId(paramId);
      setLookupInput(paramId);
    }
  }, [searchParams, trackingId]);

  useEffect(() => {
    // Reset per-order state cleanly before resolving new trackingId (prevents PII & status leaks)
    const defaultAddress = PRESET_ADDRESSES[0].value;
    const defaultDrop = PRESET_ADDRESSES[0].drop;
    const defaultRecipient = user?.name || 'PIC Acara (Contoh)';
    const defaultWa = user?.nomorTelepon || '081234567890';

    setDestinationAddress(defaultAddress);
    setTempAddress(defaultAddress);
    setDropoffPoint(defaultDrop);
    setTempDropoff(defaultDrop);
    setRecipientName(defaultRecipient);
    setTempRecipientName(defaultRecipient);
    setRecipientWa(defaultWa);
    setTempRecipientWa(defaultWa);
    setIsEditingAddress(false);
    setAddressError(null);
    setAddressSavedMessage(null);
    setIsOtpVerified(false);
    setReviewSubmitted(false);
    setReviewStatusNote(null);
    setCheckedItems({ qty: true, packaging: true, dietary: false, otp: false });

    if (!trackingId || trackingId.startsWith('#') || trackingId.startsWith('DEMO-')) {
      setRealOrder(null);
      setLookupNote(null);
      return;
    }

    let cancelled = false;
    setIsLoadingOrder(true);
    setLookupNote(null);

    const fetchOrder =
      user?.role === 'VENDOR'
        ? api.getVendorOrderDetail(trackingId)
        : api.getOrderDetail(trackingId);

    fetchOrder
      .then((res) => {
        if (cancelled) return;
        if (res.data) {
          setRealOrder(res.data);
          if (res.data.alamatKirim) {
            setDestinationAddress(res.data.alamatKirim);
            setTempAddress(res.data.alamatKirim);
          }
          if (res.data.client?.name) {
            setRecipientName(res.data.client.name);
            setTempRecipientName(res.data.client.name);
          }
          if (res.data.client?.nomorTelepon) {
            setRecipientWa(res.data.client.nomorTelepon);
            setTempRecipientWa(res.data.client.nomorTelepon);
          }
          setIsOtpVerified(res.data.statusPesanan === 'COMPLETED');
          setReviewSubmitted(Boolean(res.data.review));
        } else {
          setRealOrder(null);
          setLookupNote('Pesanan tidak ditemukan di server. Menampilkan simulasi pelacakan.');
        }
      })
      .catch(() => {
        if (cancelled) return;
        setRealOrder(null);
        setLookupNote(
          'Server pelacakan belum terhubung atau pesanan tidak ditemukan. Menampilkan simulasi pelacakan.'
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoadingOrder(false);
      });

    return () => {
      cancelled = true;
    };
  }, [trackingId, user?.id, user?.role]);

  // Escape key closes review modal
  useEffect(() => {
    if (!showReviewModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowReviewModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showReviewModal]);

  const effectiveStatus: OrderStatus =
    realOrder?.statusPesanan ?? (isOtpVerified ? 'COMPLETED' : 'DELIVERY');
  const statusMeta = getOrderStatusMeta(effectiveStatus);
  const isSimulated = !realOrder;

  const waLink = buildWaLink(
    recipientWa,
    `Halo ${recipientName}, ini update pengantaran pesanan ${trackingId} dari Saji.AI.`
  );

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = lookupInput.trim();
    if (!trimmed) return;
    setTrackingId(trimmed);
    setSearchParams({ orderId: trimmed });
  };

  const handleStartEditAddress = () => {
    setTempAddress(destinationAddress);
    setTempDropoff(dropoffPoint);
    setTempRecipientName(recipientName);
    setTempRecipientWa(recipientWa);
    setAddressError(null);
    setIsEditingAddress(true);
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tempAddress.trim() || !tempRecipientName.trim()) {
      setAddressError('Alamat pengantaran dan nama penerima wajib diisi.');
      return;
    }
    const cleanedWa = cleanWaNumber(tempRecipientWa);
    if (cleanedWa.length < 10 || cleanedWa.length > 15) {
      setAddressError('Masukkan nomor WhatsApp yang valid (10 sampai 15 digit).');
      return;
    }

    setDestinationAddress(tempAddress.trim());
    setDropoffPoint(tempDropoff.trim() || 'Lobi Utama');
    setRecipientName(tempRecipientName.trim());
    setRecipientWa(tempRecipientWa.trim());
    setAddressError(null);
    setIsEditingAddress(false);
    setAddressSavedMessage(
      isSimulated
        ? 'Catatan alamat diperbarui pada tampilan simulasi lokal.'
        : 'Catatan penerima diperbarui di tampilan pelacakan.'
    );
  };

  const handleConfirmHandover = () => {
    setIsOtpVerified(true);
    setCheckedItems((prev) => ({ ...prev, otp: true }));
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewSubmitting(true);
    setReviewStatusNote(null);
    try {
      if (realOrder) {
        await api.createReview({
          orderId: realOrder.id,
          vendorId: realOrder.vendorId,
          ratingScore: reviewScore,
          komentarClient: reviewComment.trim(),
        });
        setReviewSubmitted(true);
        setReviewStatusNote('Ulasan tersimpan ke server.');
        setTimeout(() => setShowReviewModal(false), 1200);
      } else {
        setReviewSubmitted(true);
        setReviewStatusNote('Ulasan dicatat pada mode simulasi lokal.');
        setTimeout(() => setShowReviewModal(false), 1200);
      }
    } catch (err: unknown) {
      if (realOrder) {
        setReviewStatusNote(
          err instanceof Error
            ? err.message
            : 'Ulasan hanya dapat dikirim setelah pesanan berstatus selesai.'
        );
      } else {
        setReviewSubmitted(true);
        setReviewStatusNote('Ulasan dicatat pada mode simulasi lokal.');
        setTimeout(() => setShowReviewModal(false), 1400);
      }
    } finally {
      setReviewSubmitting(false);
    }
  };

  const displayVendorName =
    realOrder?.vendor?.namaToko || 'Dapur Nusantara Mitra (Contoh)';
  const displayTotal = realOrder?.totalHarga ?? 4500000;
  const displayItems =
    realOrder?.items && realOrder.items.length > 0
      ? realOrder.items
      : [
          {
            id: 'demo-item-1',
            orderId: trackingId,
            namaMenu: 'Paket Nasi Liwet Solo Komplit (Contoh)',
            hargaSatuan: 45000,
            jumlah: 100,
            subtotal: 4500000,
          },
        ];

  return (
    <div className="w-full min-h-screen bg-[#152D18] text-[#F5F0E3] px-[10px] sm:px-[14px] py-[14px] flex flex-col gap-[14px] max-w-[1600px] mx-auto">
      {/* BLOCK 1: SAGE HEADER & ORDER LOOKUP */}
      <section className="w-full bg-[#C8E29D] text-[#152D18] rounded-[24px] sm:rounded-[28px] overflow-hidden">
        <EditorialNavbar
          variant="page"
          user={user}
          cartCount={cartCount}
          onOpenAuth={onOpenAuth || (() => {})}
          onOpenCart={onOpenCart || (() => {})}
          onLogout={onLogout || (() => {})}
        />

        <div className="px-5 sm:px-10 pt-4 pb-8 sm:pb-10">
          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#1F3B22]">
              Pelacakan Pesanan
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold ${
                isSimulated
                  ? 'bg-[#152D18]/12 text-[#152D18]'
                  : 'bg-[#152D18] text-[#C8E29D]'
              }`}
            >
              {isSimulated ? 'Simulasi Pelacakan' : 'Data Pesanan Langsung'}
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="ed-font-display text-[36px] sm:text-[52px] font-black tracking-[-0.03em] leading-[1.02] text-[#152D18]">
                Pelacakan Pesanan.
              </h1>
              <p className="mt-3 text-[15px] sm:text-[16px] text-[#1F3B22] leading-[1.55] max-w-xl">
                Pantau progres dapur hingga serah terima di lokasi acara, perbarui catatan titik drop-off, dan verifikasi penerimaan dengan kode PIC.
              </p>
            </div>

            <form
              onSubmit={handleLookupSubmit}
              className="w-full lg:w-auto lg:min-w-[400px] flex flex-col sm:flex-row gap-2.5"
            >
              <label htmlFor="tracking-order-input" className="sr-only">
                Nomor Pesanan
              </label>
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#465445] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="tracking-order-input"
                  type="text"
                  value={lookupInput}
                  onChange={(e) => setLookupInput(e.target.value)}
                  placeholder="Masukkan ID pesanan..."
                  className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-[14px] bg-[#FBF8F1] border border-[#152D18]/15 text-[14px] font-semibold text-[#152D18] placeholder:text-[#5B6759] focus:outline-none focus:ring-2 focus:ring-[#152D18]"
                />
              </div>
              <button
                type="submit"
                disabled={isLoadingOrder}
                className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#152D18] text-[#F5F0E3] text-[14px] font-bold hover:bg-[#1E3C22] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {isLoadingOrder ? 'Memuat...' : 'Lacak'}
              </button>
            </form>
          </div>

          {lookupNote && (
            <div
              role="status"
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-[14px] bg-[#FBF8F1]/85 text-[#152D18] text-[13px] font-medium"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-[#C83814]" />
              <span>{lookupNote}</span>
            </div>
          )}
        </div>
      </section>

      {/* BLOCK 2: CREAM TRACKING WORKSPACE */}
      <section className="w-full bg-[#F5F0E3] text-[#152D18] rounded-[24px] sm:rounded-[28px] p-5 sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT 8 COLS: STATUS, ADDRESS, CHECKLIST */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* STATUS & TIMELINE CARD */}
            <div className="bg-[#FBF8F1] rounded-[22px] p-5 sm:p-7 border border-[#152D18]/10">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#152D18]/10">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#465445]">
                    Status Saat Ini
                  </p>
                  <h2 className="ed-font-display text-[26px] sm:text-[32px] font-bold text-[#152D18] leading-tight mt-1">
                    {statusMeta.label}
                  </h2>
                  <p className="text-[13px] text-[#465445] mt-1">
                    ID Pesanan: <span className="font-bold text-[#152D18] ed-tabular">{trackingId}</span>
                  </p>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-bold ${
                    statusMeta.tone === 'error'
                      ? 'bg-[#C83814]/15 text-[#9A270B]'
                      : statusMeta.tone === 'amber'
                        ? 'bg-[#C9B48B]/40 text-[#152D18]'
                        : 'bg-[#C8E29D] text-[#152D18]'
                  }`}
                >
                  {effectiveStatus === 'COMPLETED' ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : effectiveStatus === 'CANCELLED' ? (
                    <AlertCircle className="w-4 h-4" />
                  ) : (
                    <Truck className="w-4 h-4" />
                  )}
                  {statusMeta.shortLabel}
                </span>
              </div>

              {effectiveStatus === 'CANCELLED' ? (
                <div className="mt-5 p-4 rounded-[16px] bg-[#C83814]/10 border border-[#C83814]/25 text-[#9A270B] text-[14px] font-medium">
                  Pesanan ini dibatalkan. Anda dapat membuat pesanan baru melalui Katalog atau AI Planner.
                </div>
              ) : (
                <ol className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {TIMELINE_STEPS.map((step, idx) => {
                    const Icon = step.icon;
                    const isDone = statusMeta.stepIndex > idx || effectiveStatus === 'COMPLETED';
                    const isCurrent = statusMeta.stepIndex === idx && effectiveStatus !== 'COMPLETED';
                    return (
                      <li
                        key={step.key}
                        className={`p-4 rounded-[16px] border transition-colors ${
                          isCurrent
                            ? 'bg-[#C8E29D]/45 border-[#152D18]/30'
                            : isDone
                              ? 'bg-[#F5F0E3] border-[#152D18]/15'
                              : 'bg-[#FBF8F1] border-[#152D18]/10 opacity-75'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2.5">
                          <span
                            className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              isDone || isCurrent
                                ? 'bg-[#152D18] text-[#F5F0E3]'
                                : 'bg-[#152D18]/10 text-[#465445]'
                            }`}
                          >
                            {isDone ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                          </span>
                          <span className="text-[11px] font-bold ed-tabular text-[#465445]">
                            0{idx + 1}
                          </span>
                        </div>
                        <p className="text-[14px] font-bold text-[#152D18]">{step.label}</p>
                        <p className="text-[12px] text-[#465445] mt-1 leading-relaxed">
                          {step.desc}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              )}

              {/* Route Strip */}
              <div className="mt-6 pt-5 border-t border-[#152D18]/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-[16px] bg-[#F5F0E3]">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#465445]">
                    Dapur Pengirim
                  </p>
                  <p className="text-[15px] font-bold text-[#152D18] mt-1">
                    {displayVendorName}
                  </p>
                  <p className="text-[13px] text-[#465445] mt-0.5">
                    {realOrder?.vendor?.alamat || 'Jakarta Pusat (Wilayah Mitra)'}
                  </p>
                </div>

                <div className="p-4 rounded-[16px] bg-[#F5F0E3]">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#465445]">
                    Titik Tujuan
                  </p>
                  <p className="text-[15px] font-bold text-[#152D18] mt-1">
                    {dropoffPoint}
                  </p>
                  <p className="text-[13px] text-[#465445] mt-0.5 line-clamp-2">
                    {destinationAddress}
                  </p>
                </div>
              </div>
            </div>

            {/* ADDRESS & RECIPIENT PIC CARD */}
            <div className="bg-[#FBF8F1] rounded-[22px] p-5 sm:p-7 border border-[#152D18]/10">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-5 h-5 text-[#152D18]" />
                  <h2 className="ed-font-display text-[22px] font-bold text-[#152D18]">
                    Alamat &amp; Kontak Penerima
                  </h2>
                </div>
                {!isEditingAddress && (
                  <button
                    type="button"
                    onClick={handleStartEditAddress}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full border border-[#152D18]/20 text-[13px] font-bold text-[#152D18] hover:bg-[#F5F0E3] transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                    Ubah Catatan Lokasi
                  </button>
                )}
              </div>

              {addressSavedMessage && (
                <div
                  role="status"
                  className="mb-4 px-4 py-2.5 rounded-[14px] bg-[#C8E29D]/50 text-[#152D18] text-[13px] font-semibold flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{addressSavedMessage}</span>
                </div>
              )}

              {!isEditingAddress ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-[16px] bg-[#F5F0E3] space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#465445]">
                      Alamat Pengantaran
                    </p>
                    <p className="text-[14px] font-semibold text-[#152D18] leading-relaxed">
                      {destinationAddress}
                    </p>
                    <p className="text-[13px] text-[#465445]">
                      Drop-off: <span className="font-semibold text-[#152D18]">{dropoffPoint}</span>
                    </p>
                  </div>

                  <div className="p-4 rounded-[16px] bg-[#F5F0E3] flex flex-col justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#465445]">
                        PIC Penerima
                      </p>
                      <p className="text-[15px] font-bold text-[#152D18]">{recipientName}</p>
                      <p className="text-[13px] text-[#465445] ed-tabular inline-flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5" />
                        {formatWaDisplay(recipientWa)}
                      </p>
                    </div>

                    {waLink ? (
                      <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-full bg-[#152D18] text-[#F5F0E3] text-[13px] font-bold hover:bg-[#1E3C22] transition-colors"
                      >
                        <MessageSquare className="w-4 h-4" />
                        Hubungi via WhatsApp
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <span className="text-[12px] text-[#9A270B] font-semibold">
                        Nomor WhatsApp belum valid. Perbarui lewat tombol Ubah Catatan Lokasi.
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSaveAddress} className="space-y-4">
                  <div>
                    <label
                      htmlFor="tracking-preset-select"
                      className="block text-[12px] font-bold uppercase tracking-[0.08em] text-[#465445] mb-1.5"
                    >
                      Pilih Preset Gedung (Opsional)
                    </label>
                    <select
                      id="tracking-preset-select"
                      defaultValue=""
                      onChange={(e) => {
                        const preset = PRESET_ADDRESSES.find((p) => p.value === e.target.value);
                        if (preset) {
                          setTempAddress(preset.value);
                          setTempDropoff(preset.drop);
                        }
                      }}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/15 text-[14px] text-[#152D18] focus:outline-none focus:ring-2 focus:ring-[#152D18]"
                    >
                      <option value="">-- Gunakan alamat kustom di bawah --</option>
                      {PRESET_ADDRESSES.map((p) => (
                        <option key={p.label} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="tracking-address-input"
                      className="block text-[12px] font-bold uppercase tracking-[0.08em] text-[#465445] mb-1.5"
                    >
                      Alamat Lengkap Pengantaran
                    </label>
                    <textarea
                      id="tracking-address-input"
                      rows={2}
                      value={tempAddress}
                      onChange={(e) => setTempAddress(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/15 text-[14px] text-[#152D18] focus:outline-none focus:ring-2 focus:ring-[#152D18]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div>
                      <label
                        htmlFor="tracking-dropoff-input"
                        className="block text-[12px] font-bold uppercase tracking-[0.08em] text-[#465445] mb-1.5"
                      >
                        Titik Drop-Off
                      </label>
                      <input
                        id="tracking-dropoff-input"
                        type="text"
                        value={tempDropoff}
                        onChange={(e) => setTempDropoff(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/15 text-[14px] text-[#152D18] focus:outline-none focus:ring-2 focus:ring-[#152D18]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="tracking-pic-name"
                        className="block text-[12px] font-bold uppercase tracking-[0.08em] text-[#465445] mb-1.5"
                      >
                        Nama Penerima (PIC)
                      </label>
                      <input
                        id="tracking-pic-name"
                        type="text"
                        value={tempRecipientName}
                        onChange={(e) => setTempRecipientName(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/15 text-[14px] text-[#152D18] focus:outline-none focus:ring-2 focus:ring-[#152D18]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="tracking-pic-wa"
                        className="block text-[12px] font-bold uppercase tracking-[0.08em] text-[#465445] mb-1.5"
                      >
                        Nomor WhatsApp PIC
                      </label>
                      <input
                        id="tracking-pic-wa"
                        type="tel"
                        value={tempRecipientWa}
                        onChange={(e) => setTempRecipientWa(e.target.value)}
                        placeholder="0812-xxxx-xxxx"
                        className="w-full min-h-[44px] px-3.5 py-2 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/15 text-[14px] text-[#152D18] ed-tabular focus:outline-none focus:ring-2 focus:ring-[#152D18]"
                      />
                    </div>
                  </div>

                  {addressError && (
                    <p role="alert" className="text-[13px] font-semibold text-[#9A270B]">
                      {addressError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="submit"
                      className="min-h-[44px] px-5 py-2 rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] text-[14px] font-bold transition-colors cursor-pointer"
                    >
                      Simpan Perubahan
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingAddress(false);
                        setAddressError(null);
                      }}
                      className="min-h-[44px] px-5 py-2 rounded-full border border-[#152D18]/20 text-[#152D18] text-[14px] font-bold hover:bg-[#F5F0E3] transition-colors cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* HONEST HANDOVER CHECKLIST CARD */}
            <div className="bg-[#FBF8F1] rounded-[22px] p-5 sm:p-7 border border-[#152D18]/10">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="ed-font-display text-[22px] font-bold text-[#152D18]">
                    Daftar Periksa Serah Terima
                  </h2>
                  <p className="text-[13px] text-[#465445] mt-0.5">
                    Gunakan panduan ini saat kurir tiba agar kondisi dan jumlah porsi terverifikasi.
                  </p>
                </div>
                <span className="text-[12px] font-bold ed-tabular px-3 py-1 rounded-full bg-[#F5F0E3] text-[#152D18]">
                  {Object.values(checkedItems).filter(Boolean).length}/{HANDOVER_CHECKS.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {HANDOVER_CHECKS.map((item) => {
                  const isChecked = Boolean(checkedItems[item.id]);
                  return (
                    <label
                      key={item.id}
                      htmlFor={`check-${item.id}`}
                      className={`flex items-start gap-3 p-3.5 rounded-[16px] border cursor-pointer transition-colors ${
                        isChecked
                          ? 'bg-[#C8E29D]/30 border-[#152D18]/25'
                          : 'bg-[#F5F0E3]/65 border-[#152D18]/10 hover:bg-[#F5F0E3]'
                      }`}
                    >
                      <input
                        id={`check-${item.id}`}
                        type="checkbox"
                        checked={isChecked}
                        onChange={() =>
                          setCheckedItems((prev) => ({
                            ...prev,
                            [item.id]: !prev[item.id],
                          }))
                        }
                        className="mt-1 w-4 h-4 accent-[#152D18] rounded cursor-pointer"
                      />
                      <div>
                        <p className="text-[14px] font-bold text-[#152D18]">{item.title}</p>
                        <p className="text-[12px] text-[#465445] mt-0.5">{item.detail}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT 4 COLS: OTP HANDOVER + ORDER SUMMARY */}
          <div className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-6">
            {/* OTP HANDOVER CARD */}
            <div className="bg-[#152D18] text-[#F5F0E3] rounded-[22px] p-6">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#C8E29D]">
                  <KeyRound className="w-4 h-4" />
                  Kode Serah Terima
                </span>
                {isSimulated && (
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#1E3C22] text-[#C2D0BD]">
                    Simulasi
                  </span>
                )}
              </div>

              <p className="text-[13px] text-[#C2D0BD] leading-relaxed">
                Tunjukkan kode ini kepada kurir setelah seluruh porsi diperiksa dan sesuai pesanan.
              </p>

              <div className="mt-4 py-4 px-5 rounded-[16px] bg-[#1E3C22] border border-[#F5F0E3]/10 text-center">
                <span className="ed-font-display text-[36px] font-black tracking-[0.28em] text-[#F5F0E3] ed-tabular">
                  {otpCode}
                </span>
              </div>

              {!isOtpVerified ? (
                realOrder && realOrder.statusPesanan !== 'COMPLETED' ? (
                  <p className="mt-4 p-3.5 rounded-[14px] bg-[#1E3C22] text-[#C2D0BD] text-[13px] leading-relaxed">
                    {realOrder.statusPesanan === 'CANCELLED'
                      ? 'Pesanan ini dibatalkan sehingga kode serah terima tidak aktif.'
                      : 'Tunjukkan kode ini saat kurir tiba. Ulasan terbuka otomatis setelah status pesanan selesai.'}
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={handleConfirmHandover}
                    disabled={effectiveStatus === 'CANCELLED'}
                    className="mt-4 w-full min-h-[46px] px-5 py-3 rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] text-[14px] font-bold transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    Konfirmasi Pesanan Diterima
                  </button>
                )
              ) : (
                <div className="mt-4 space-y-3">
                  <div className="p-3.5 rounded-[14px] bg-[#C8E29D] text-[#152D18] text-[13px] font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    Serah terima dikonfirmasi oleh PIC.
                  </div>

                  {!reviewSubmitted ? (
                    <button
                      type="button"
                      onClick={() => setShowReviewModal(true)}
                      className="w-full min-h-[46px] px-5 py-2.5 rounded-full bg-[#F5F0E3] text-[#152D18] hover:bg-[#C8E29D] text-[14px] font-bold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Star className="w-4 h-4" />
                      Beri Ulasan Mitra
                    </button>
                  ) : (
                    <p className="text-center text-[13px] font-semibold text-[#C8E29D]">
                      Terima kasih, ulasan Anda sudah tercatat.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* ORDER SNAPSHOT CARD */}
            <div className="bg-[#FBF8F1] rounded-[22px] p-6 border border-[#152D18]/10">
              <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[#152D18]/10">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#152D18]" />
                  <h3 className="ed-font-display text-[19px] font-bold text-[#152D18]">
                    Ringkasan Pesanan
                  </h3>
                </div>
                <span className="text-[11px] font-bold uppercase tracking-[0.08em] px-2.5 py-1 rounded-full bg-[#F5F0E3] text-[#152D18]">
                  {realOrder?.statusPembayaran || 'PAID'}
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {displayItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 text-[13px]"
                  >
                    <div>
                      <p className="font-bold text-[#152D18]">{item.namaMenu}</p>
                      <p className="text-[#465445] ed-tabular">
                        {item.jumlah} porsi x {formatRupiah(item.hargaSatuan)}
                      </p>
                    </div>
                    <span className="font-bold text-[#152D18] ed-tabular shrink-0">
                      {formatRupiah(item.subtotal)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-[#152D18]/10 flex items-center justify-between">
                <span className="text-[13px] font-bold text-[#465445]">Total Pesanan</span>
                <span className="ed-font-display text-[22px] font-black text-[#152D18] ed-tabular">
                  {formatRupiah(displayTotal)}
                </span>
              </div>

              <div className="mt-5 flex flex-col gap-2">
                <Link
                  to="/dashboard"
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-full bg-[#152D18] text-[#F5F0E3] text-[13px] font-bold text-center hover:bg-[#1E3C22] transition-colors inline-flex items-center justify-center"
                >
                  Kembali ke Dashboard
                </Link>
                <Link
                  to="/katalog"
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-full border border-[#152D18]/20 text-[#152D18] text-[13px] font-bold text-center hover:bg-[#F5F0E3] transition-colors inline-flex items-center justify-center"
                >
                  Pesan Menu Lain di Katalog
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <EditorialFooter />

      {/* REVIEW MODAL */}
      {showReviewModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
          className="fixed inset-0 z-50 bg-[#152D18]/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowReviewModal(false);
          }}
        >
          <div className="w-full max-w-md bg-[#FBF8F1] text-[#152D18] rounded-[24px] p-6 sm:p-7 shadow-2xl border border-[#152D18]/15">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#465445]">
                  Ulasan Mitra Katering
                </p>
                <h3
                  id="review-modal-title"
                  className="ed-font-display text-[24px] font-bold text-[#152D18] mt-0.5"
                >
                  {displayVendorName}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Tutup modal ulasan"
                onClick={() => setShowReviewModal(false)}
                className="w-11 h-11 rounded-full bg-[#F5F0E3] text-[#152D18] flex items-center justify-center hover:bg-[#C8E29D] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="mt-5 space-y-4">
              <div>
                <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#465445] mb-2">
                  Penilaian Bintang
                </p>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      aria-label={`Beri ${star} bintang`}
                      onClick={() => setReviewScore(star)}
                      className={`w-11 h-11 rounded-[14px] flex items-center justify-center transition-colors cursor-pointer ${
                        star <= reviewScore
                          ? 'bg-[#152D18] text-[#C8E29D]'
                          : 'bg-[#F5F0E3] text-[#465445]'
                      }`}
                    >
                      <Star
                        className="w-5 h-5"
                        fill={star <= reviewScore ? 'currentColor' : 'none'}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="review-comment"
                  className="block text-[12px] font-bold uppercase tracking-[0.08em] text-[#465445] mb-1.5"
                >
                  Komentar Singkat
                </label>
                <textarea
                  id="review-comment"
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-[14px] bg-[#F5F0E3] border border-[#152D18]/15 text-[14px] text-[#152D18] focus:outline-none focus:ring-2 focus:ring-[#152D18]"
                />
              </div>

              {reviewStatusNote && (
                <p role="status" className="text-[13px] font-semibold text-[#152D18]">
                  {reviewStatusNote}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="min-h-[44px] px-4 py-2 rounded-full border border-[#152D18]/20 text-[14px] font-bold text-[#152D18] hover:bg-[#F5F0E3] transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="min-h-[44px] px-5 py-2 rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] text-[14px] font-bold transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {reviewSubmitting ? 'Mengirim...' : 'Kirim Ulasan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
