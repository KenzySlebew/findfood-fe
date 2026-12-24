import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Lock,
  MapPin,
  Minus,
  Plus,
  QrCode,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import type { CartItem, PaymentMethod, User } from '../types';
import { api, getStoredUser } from '../services/api';
import { formatRupiah } from '../utils/editorialLogic';
import {
  computeCheckoutTotals,
  resolveCartStepOnClose,
  resolveOrderPersistenceMode,
  validateCheckoutForm,
  type CartStep,
  type CheckoutFormInput,
  type OrderPersistenceMode,
} from '../utils/plannerPricingLogic';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  user?: User | null;
  onOpenAuth?: (tab?: 'login' | 'register') => void;
  onUpdateQty: (dishId: string, delta: number) => void;
  onRemoveItem: (dishId: string) => void;
  onClearCart: () => void;
}

const STEP_LABELS: ReadonlyArray<{ id: 'cart' | 'checkout' | 'payment' | 'success'; label: string }> = [
  { id: 'cart', label: 'Keranjang' },
  { id: 'checkout', label: 'Pengiriman' },
  { id: 'payment', label: 'Pembayaran' },
  { id: 'success', label: 'Selesai' },
];

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  user,
  onOpenAuth,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) => {
  const navigate = useNavigate();
  const activeUser = user ?? getStoredUser();

  const [step, setStep] = useState<CartStep>('cart');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof CheckoutFormInput, string>>>({});
  const [copiedVa, setCopiedVa] = useState(false);

  const [recipientName, setRecipientName] = useState(activeUser?.name || '');
  const [recipientPhone, setRecipientPhone] = useState(activeUser?.nomorTelepon || '');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('11:30');
  const [orderNotes, setOrderNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('qris');

  const [persistenceMode, setPersistenceMode] = useState<OrderPersistenceMode>('simulated_offline');
  const [activeOrderId, setActiveOrderId] = useState('');
  const [activePaymentData, setActivePaymentData] = useState<{
    qrImageUrl?: string;
    vaNumber?: string;
    totalAmount: number;
    transactionId: string;
  } | null>(null);

  const isSimulatedOrder = persistenceMode === 'simulated_offline';
  const isSavedWithFallbackPayment = persistenceMode === 'saved_payment_fallback';

  // Sync PIC fields cleanly on login, account switch, or logout (prevents stale PII)
  useEffect(() => {
    setRecipientName(activeUser?.name || '');
    setRecipientPhone(activeUser?.nomorTelepon || '');
  }, [activeUser?.id, activeUser?.name, activeUser?.nomorTelepon]);

  // Reset finished drawer back to cart when closed or reopened
  useEffect(() => {
    if (!isOpen && step === 'success') {
      setStep(resolveCartStepOnClose(step));
      setErrorMsg(null);
      setFieldErrors({});
      setActivePaymentData(null);
    }
  }, [isOpen, step]);

  const handleCloseDrawer = () => {
    if (step === 'success') {
      setStep(resolveCartStepOnClose(step));
      setErrorMsg(null);
      setFieldErrors({});
      setActivePaymentData(null);
    }
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleCloseDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, step, onClose]);

  if (!isOpen) return null;

  const totalQuantity = items.reduce((acc, i) => acc + i.quantity, 0);
  const subtotalPrice = items.reduce((sum, item) => sum + item.dish.price * item.quantity, 0);
  const totals = computeCheckoutTotals(subtotalPrice);
  const currentStepIndex = STEP_LABELS.findIndex((s) => s.id === step);

  const handleProceedToCheckout = () => {
    setErrorMsg(null);
    setFieldErrors({});
    setStep('checkout');
  };

  const handleCreateOrderAndPay = async () => {
    setErrorMsg(null);
    const validation = validateCheckoutForm({
      recipientName,
      recipientPhone,
      deliveryAddress,
    });

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setErrorMsg('Lengkapi rincian penerima dan alamat pengiriman terlebih dahulu.');
      return;
    }

    setFieldErrors({});
    setLoading(true);

    const generatedOrderId = `SIM-ORD-${Date.now().toString().slice(-6)}`;
    const generatedTrxId = `SIM-TRX-${Date.now().toString().slice(-8)}`;
    let orderCreatedOnServer = false;
    let paymentSessionLoaded = false;
    let finalOrderId = generatedOrderId;
    let finalTrxId = generatedTrxId;
    let qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=SAJI-SIM-${generatedOrderId}-${totals.grandTotal}`;
    let vaNumber = `8808-${Math.floor(10000000 + Math.random() * 90000000)}`;

    if (activeUser) {
      try {
        const orderPayload = {
          vendorId: 'cmvp_vendor_default',
          items: items.map((i) => ({
            cateringPlanId: i.dish.id,
            jumlah: i.quantity,
          })),
          alamatKirim: `${deliveryAddress.trim()} (PIC: ${recipientName.trim()} - ${recipientPhone.trim()}). Jam: ${deliveryTime}.${orderNotes.trim() ? ` Catatan: ${orderNotes.trim()}` : ''}`,
          catatan: orderNotes.trim() || undefined,
        };

        const res = await api.createOrder(orderPayload);
        if (res?.data?.id) {
          orderCreatedOnServer = true;
          finalOrderId = res.data.id;
          const payRes = await api.createPaymentSession(finalOrderId, paymentMethod).catch(() => null);
          if (payRes?.data) {
            paymentSessionLoaded = true;
            finalTrxId = payRes.data.transactionId || finalTrxId;
            qrImageUrl = payRes.data.detailPembayaran?.qrImageUrl || qrImageUrl;
            vaNumber =
              payRes.data.detailPembayaran?.vaNumber ||
              payRes.data.detailPembayaran?.nomorVA ||
              vaNumber;
          }
        }
      } catch {
        orderCreatedOnServer = false;
      }
    }

    setPersistenceMode(
      resolveOrderPersistenceMode({
        isAuthenticated: Boolean(activeUser),
        orderCreatedOnServer,
        paymentSessionLoaded,
      })
    );
    setActiveOrderId(finalOrderId);
    setActivePaymentData({
      qrImageUrl,
      vaNumber,
      totalAmount: totals.grandTotal,
      transactionId: finalTrxId,
    });
    setStep('payment');
    setLoading(false);
  };

  const handleConfirmPaid = async () => {
    setLoading(true);
    try {
      if (persistenceMode !== 'simulated_offline' && activeOrderId) {
        await api.payOrder(activeOrderId, paymentMethod).catch(() => null);
      }
    } finally {
      setLoading(false);
      setStep('success');
      onClearCart();
    }
  };

  const handleCopyVa = () => {
    if (!activePaymentData?.vaNumber) return;
    navigator.clipboard?.writeText(activePaymentData.vaNumber);
    setCopiedVa(true);
    setTimeout(() => setCopiedVa(false), 2000);
  };

  const handleGoToTracking = () => {
    onClose();
    setStep('cart');
    navigate(`/tracking?orderId=${encodeURIComponent(activeOrderId)}`);
  };

  const handleLoginToSave = () => {
    onClose();
    onOpenAuth?.('login');
  };

  return (
    <div
      className="saji-editorial-overlay fixed inset-0 z-50 bg-[#152D18]/70 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleCloseDrawer();
      }}
    >
      <div className="w-full max-w-lg bg-[#FBF8F1] text-[#152D18] h-full shadow-2xl flex flex-col justify-between overflow-hidden border-l border-[#152D18]/15">
        {/* TOP HEADER (Deep Forest Strip) */}
        <div className="bg-[#152D18] text-[#F5F0E3] px-6 py-5 shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#C8E29D] text-[#152D18] flex items-center justify-center shrink-0">
                {step === 'cart' && <ShoppingBag className="w-5 h-5" aria-hidden="true" />}
                {step === 'checkout' && <Truck className="w-5 h-5" aria-hidden="true" />}
                {step === 'payment' && <QrCode className="w-5 h-5" aria-hidden="true" />}
                {step === 'success' && <CheckCircle2 className="w-5 h-5" aria-hidden="true" />}
              </div>
              <div>
                <h2 id="cart-drawer-title" className="ed-font-display font-bold text-lg leading-tight">
                  {step === 'cart'
                    ? 'Keranjang Pesanan'
                    : step === 'checkout'
                    ? 'Pengiriman & Rincian Acara'
                    : step === 'payment'
                    ? 'Pembayaran Pesanan'
                    : isSimulatedOrder
                    ? 'Simulasi Pesanan Selesai'
                    : 'Pesanan Dikonfirmasi'}
                </h2>
                <p className="text-[13px] text-[#C2D0BD] ed-tabular mt-0.5">
                  {step === 'cart'
                    ? `${totalQuantity} porsi terpilih`
                    : step === 'checkout'
                    ? 'Isi alamat dan penanggung jawab lokasi'
                    : step === 'payment'
                    ? `Ref: ${activeOrderId}`
                    : isSimulatedOrder
                    ? 'Mode pratinjau lokal'
                    : 'Pesanan tercatat dan siap diproses mitra'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCloseDrawer}
              aria-label="Tutup keranjang"
              className="w-11 h-11 rounded-full bg-[#1E3C22] text-[#F5F0E3] flex items-center justify-center hover:bg-[#2D5E2F] transition-colors"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Step Strip */}
          <ol className="mt-4 grid grid-cols-4 gap-1.5" aria-label="Tahapan checkout">
            {STEP_LABELS.map((s, idx) => {
              const active = idx <= currentStepIndex;
              return (
                <li
                  key={s.id}
                  className={`text-center py-1 rounded-full text-[12px] font-semibold ${
                    active ? 'bg-[#C8E29D] text-[#152D18]' : 'bg-[#1E3C22] text-[#C2D0BD]'
                  }`}
                >
                  {s.label}
                </li>
              );
            })}
          </ol>
        </div>

        {/* SCROLLABLE BODY */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 rounded-[14px] bg-[#C8331B]/10 border border-[#C8331B]/30 text-[#991B1B] text-[13px] font-medium flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 1: CART */}
          {step === 'cart' && (
            <>
              {items.length === 0 ? (
                <div className="text-center py-16 space-y-3">
                  <div className="w-14 h-14 rounded-full bg-[#F5F0E3] text-[#465445] flex items-center justify-center mx-auto border border-[#152D18]/12">
                    <ShoppingBag className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <p className="ed-font-display font-bold text-lg text-[#152D18]">
                    Keranjang masih kosong
                  </p>
                  <p className="text-[13px] text-[#465445] max-w-xs mx-auto leading-relaxed">
                    Tambahkan menu dari katalog atau landing page untuk mulai menyusun pesanan acara Anda.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {items.map((item) => (
                    <div
                      key={item.dish.id}
                      className="p-3.5 rounded-[18px] bg-[#F5F0E3] border border-[#152D18]/12 flex items-center gap-3"
                    >
                      <div className="w-14 h-14 rounded-[14px] overflow-hidden bg-[#FBF8F1] shrink-0 border border-[#152D18]/10">
                        <img
                          src={item.dish.image}
                          alt={item.dish.name}
                          width={56}
                          height={56}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = '/images/katalog-nasikotak.jpg';
                          }}
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-bold text-[#152D18] truncate">{item.dish.name}</h3>
                        <p className="text-[13px] font-semibold text-[#1F3B22] ed-tabular">
                          {formatRupiah(item.dish.price)} / porsi
                        </p>
                        <p className="text-[12px] text-[#465445] ed-tabular">
                          Subtotal: {formatRupiah(item.dish.price * item.quantity)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 bg-[#FBF8F1] p-1 rounded-full border border-[#152D18]/14 shrink-0">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.dish.id, -1)}
                          aria-label={`Kurangi jumlah ${item.dish.name}`}
                          className="w-8 h-8 rounded-full hover:bg-[#F5F0E3] flex items-center justify-center text-[#152D18] ed-focus-dark"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="text-[13px] font-bold px-1.5 ed-tabular">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.dish.id, 1)}
                          aria-label={`Tambah jumlah ${item.dish.name}`}
                          className="w-8 h-8 rounded-full hover:bg-[#F5F0E3] flex items-center justify-center text-[#152D18] ed-focus-dark"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.dish.id)}
                        aria-label={`Hapus ${item.dish.name} dari keranjang`}
                        className="w-9 h-9 rounded-full flex items-center justify-center text-[#465445] hover:text-[#C8331B] hover:bg-[#FBF8F1] transition-colors shrink-0 ed-focus-dark"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* STEP 2: CHECKOUT FORM */}
          {step === 'checkout' && (
            <div className="space-y-4">
              {!activeUser && (
                <div className="p-3.5 rounded-[16px] bg-[#C9B48B]/35 border border-[#152D18]/15 text-[13px] text-[#152D18] flex items-center justify-between gap-3">
                  <span>Anda belum masuk. Pesanan akan berjalan dalam mode simulasi lokal.</span>
                  {onOpenAuth && (
                    <button
                      type="button"
                      onClick={handleLoginToSave}
                      className="px-3 py-1.5 rounded-full bg-[#152D18] text-[#FAF6EC] text-xs font-bold shrink-0"
                    >
                      Masuk
                    </button>
                  )}
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="cart-pic-name" className="text-[13px] font-bold text-[#152D18] block">
                  Nama Pemesan / PIC Acara
                </label>
                <input
                  id="cart-pic-name"
                  type="text"
                  value={recipientName}
                  aria-invalid={Boolean(fieldErrors.recipientName)}
                  aria-describedby={fieldErrors.recipientName ? 'cart-pic-name-err' : undefined}
                  onChange={(e) => {
                    setRecipientName(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, recipientName: undefined }));
                  }}
                  placeholder="Nama lengkap penanggung jawab acara"
                  className="w-full bg-[#F5F0E3] px-3.5 py-2.5 rounded-[14px] text-sm text-[#152D18] placeholder:text-[#465445] border border-[#152D18]/16 ed-focus-dark"
                />
                {fieldErrors.recipientName && (
                  <p id="cart-pic-name-err" role="alert" className="text-[12px] text-[#C8331B] font-medium">
                    {fieldErrors.recipientName}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="cart-pic-phone" className="text-[13px] font-bold text-[#152D18] block">
                  Nomor WhatsApp PIC
                </label>
                <input
                  id="cart-pic-phone"
                  type="tel"
                  value={recipientPhone}
                  aria-invalid={Boolean(fieldErrors.recipientPhone)}
                  aria-describedby={fieldErrors.recipientPhone ? 'cart-pic-phone-err' : undefined}
                  onChange={(e) => {
                    setRecipientPhone(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, recipientPhone: undefined }));
                  }}
                  placeholder="Contoh: 0812xxxxxxxx"
                  className="w-full bg-[#F5F0E3] px-3.5 py-2.5 rounded-[14px] text-sm text-[#152D18] placeholder:text-[#465445] border border-[#152D18]/16 ed-focus-dark"
                />
                {fieldErrors.recipientPhone && (
                  <p id="cart-pic-phone-err" role="alert" className="text-[12px] text-[#C8331B] font-medium">
                    {fieldErrors.recipientPhone}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="cart-address" className="text-[13px] font-bold text-[#152D18] block">
                  Alamat Pengiriman Lengkap
                </label>
                <textarea
                  id="cart-address"
                  rows={2}
                  value={deliveryAddress}
                  aria-invalid={Boolean(fieldErrors.deliveryAddress)}
                  aria-describedby={fieldErrors.deliveryAddress ? 'cart-address-err' : undefined}
                  onChange={(e) => {
                    setDeliveryAddress(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, deliveryAddress: undefined }));
                  }}
                  placeholder="Nama gedung, lantai, nomor ruangan, dan patokan lokasi"
                  className="w-full bg-[#F5F0E3] px-3.5 py-2.5 rounded-[14px] text-sm text-[#152D18] placeholder:text-[#465445] border border-[#152D18]/16 ed-focus-dark"
                />
                {fieldErrors.deliveryAddress && (
                  <p id="cart-address-err" role="alert" className="text-[12px] text-[#C8331B] font-medium">
                    {fieldErrors.deliveryAddress}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="cart-time" className="text-[13px] font-bold text-[#152D18] block">
                    Target Jam Tiba
                  </label>
                  <input
                    id="cart-time"
                    type="time"
                    value={deliveryTime}
                    onChange={(e) => setDeliveryTime(e.target.value)}
                    className="w-full bg-[#F5F0E3] px-3.5 py-2.5 rounded-[14px] text-sm text-[#152D18] border border-[#152D18]/16 ed-focus-dark"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="cart-payment-method" className="text-[13px] font-bold text-[#152D18] block">
                    Metode Pembayaran
                  </label>
                  <select
                    id="cart-payment-method"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full bg-[#F5F0E3] px-3.5 py-2.5 rounded-[14px] text-sm text-[#152D18] border border-[#152D18]/16 ed-focus-dark"
                  >
                    <option value="qris">QRIS</option>
                    <option value="virtual_account">Virtual Account</option>
                    <option value="transfer_bank">Transfer Bank</option>
                    <option value="e_wallet">E-Wallet</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="cart-notes" className="text-[13px] font-bold text-[#152D18] block">
                  Catatan Khusus Dapur (Opsional)
                </label>
                <input
                  id="cart-notes"
                  type="text"
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="Contoh: Pisahkan sambal, sertakan sendok"
                  className="w-full bg-[#F5F0E3] px-3.5 py-2.5 rounded-[14px] text-sm text-[#152D18] placeholder:text-[#465445] border border-[#152D18]/16 ed-focus-dark"
                />
              </div>
            </div>
          )}

          {/* STEP 3: PAYMENT */}
          {step === 'payment' && activePaymentData && (
            <div className="space-y-4">
              {isSavedWithFallbackPayment && (
                <div className="p-3.5 rounded-[16px] bg-[#C8E29D]/55 border border-[#152D18]/20 text-[13px] text-[#152D18] space-y-1">
                  <p className="font-bold">Pesanan Tersimpan (ID: {activeOrderId})</p>
                  <p className="text-[#1F3B22]">
                    Sesi gateway pembayaran tidak tersedia saat ini. Jangan buat pesanan ganda; Anda tetap dapat melanjutkan konfirmasi di bawah.
                  </p>
                </div>
              )}

              {isSimulatedOrder && (
                <div className="p-3.5 rounded-[16px] bg-[#C9B48B]/40 border border-[#152D18]/20 text-[13px] text-[#152D18] space-y-2">
                  <p className="font-bold">Simulasi Offline (Belum Tersimpan ke Server)</p>
                  <p className="text-[#243925]">
                    Pembayaran ini adalah pratinjau alur lokal karena akun belum login atau server backend sedang tidak aktif.
                  </p>
                  {!activeUser && onOpenAuth && (
                    <button
                      type="button"
                      onClick={handleLoginToSave}
                      className="px-4 py-2 rounded-full bg-[#152D18] text-[#FAF6EC] text-xs font-bold"
                    >
                      Masuk untuk Simpan
                    </button>
                  )}
                </div>
              )}

              <div className="p-3.5 rounded-[16px] bg-[#F5F0E3] border border-[#152D18]/14 flex items-center justify-between text-[13px]">
                <span className="text-[#465445]">Kode Transaksi</span>
                <span className="font-bold text-[#152D18] ed-tabular">{activePaymentData.transactionId}</span>
              </div>

              {paymentMethod === 'qris' ? (
                <div className="bg-[#F5F0E3] p-5 rounded-[20px] border border-[#152D18]/15 flex flex-col items-center text-center space-y-3">
                  <span className="text-xs font-bold tracking-wide text-[#152D18]">
                    Kode QR Pembayaran ({isSimulatedOrder ? 'Pratinjau' : 'Aktif'})
                  </span>
                  <img
                    src={activePaymentData.qrImageUrl}
                    alt="Kode QR pembayaran pesanan"
                    width={208}
                    height={208}
                    className="w-52 h-52 rounded-[16px] object-contain bg-white p-2 border border-[#152D18]/12"
                  />
                  <p className="text-[13px] text-[#465445] max-w-xs">
                    Pindai dengan aplikasi perbankan atau e-wallet untuk menyelesaikan tagihan.
                  </p>
                </div>
              ) : (
                <div className="bg-[#F5F0E3] p-5 rounded-[20px] border border-[#152D18]/15 space-y-3">
                  <span className="text-[13px] font-bold text-[#465445] block">
                    Nomor Virtual Account / Referensi Transfer
                  </span>
                  <div className="flex items-center justify-between gap-2 bg-[#FBF8F1] p-3.5 rounded-[14px] border border-[#152D18]/15">
                    <span className="text-base font-bold text-[#152D18] ed-tabular">
                      {activePaymentData.vaNumber}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyVa}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#152D18] text-[#FAF6EC] text-xs font-bold"
                    >
                      {copiedVa ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              <div className="p-4 rounded-[18px] bg-[#152D18] text-[#F5F0E3] flex items-center justify-between">
                <span className="text-[13px] text-[#C2D0BD]">Total Tagihan</span>
                <span className="ed-font-display font-bold text-xl text-[#C8E29D] ed-tabular">
                  {formatRupiah(activePaymentData.totalAmount)}
                </span>
              </div>
            </div>
          )}

          {/* STEP 4: SUCCESS */}
          {step === 'success' && (
            <div className="text-center py-10 space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#C8E29D] text-[#152D18] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
              </div>
              <h3 className="ed-font-display font-bold text-2xl text-[#152D18]">
                {isSimulatedOrder ? 'Simulasi Pembayaran Selesai' : 'Pembayaran Terkonfirmasi'}
              </h3>
              {isSimulatedOrder ? (
                <div className="p-4 rounded-[18px] bg-[#C9B48B]/35 border border-[#152D18]/15 text-[13px] text-[#152D18] max-w-sm mx-auto space-y-2">
                  <p className="font-bold">Simulasi Offline (Belum Tersimpan ke Server)</p>
                  <p className="text-[#243925]">
                    Alur checkout berjalan normal di browser. Masuk akun saat backend aktif untuk menyimpan pesanan nyata.
                  </p>
                  {!activeUser && onOpenAuth && (
                    <button
                      type="button"
                      onClick={handleLoginToSave}
                      className="px-4 py-2 rounded-full bg-[#152D18] text-[#FAF6EC] text-xs font-bold"
                    >
                      Masuk untuk Simpan
                    </button>
                  )}
                </div>
              ) : (
                <p className="text-sm text-[#465445] max-w-xs mx-auto leading-relaxed">
                  Pesanan Anda sudah tercatat dan mitra dapur menerima detail menu serta jam pengantaran.
                </p>
              )}
              <div className="p-3 rounded-[14px] bg-[#F5F0E3] max-w-xs mx-auto border border-[#152D18]/14 text-[13px] ed-tabular">
                <span className="text-[#465445]">Referensi Pesanan: </span>
                <strong className="text-[#152D18]">{activeOrderId}</strong>
              </div>
            </div>
          )}
        </div>

        {/* BOTTOM ACTION BAR */}
        <div className="px-6 py-4 bg-[#F5F0E3] border-t border-[#152D18]/14 shrink-0">
          {step === 'cart' && items.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[13px] text-[#465445]">
                <span>Subtotal ({totalQuantity} porsi)</span>
                <span className="ed-font-display font-bold text-xl text-[#152D18] ed-tabular">
                  {formatRupiah(totals.subtotal)}
                </span>
              </div>
              <button
                type="button"
                onClick={handleProceedToCheckout}
                className="w-full min-h-[46px] rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] font-bold text-sm transition-colors flex items-center justify-center gap-2"
              >
                <span>Lanjut ke Pengiriman</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {step === 'checkout' && (
            <div className="space-y-3">
              <div className="bg-[#FBF8F1] p-3.5 rounded-[16px] text-[13px] space-y-1.5 border border-[#152D18]/12 ed-tabular">
                <div className="flex justify-between text-[#465445]">
                  <span>Subtotal Menu</span>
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
                <div className="flex justify-between pt-2 border-t border-[#152D18]/12 font-bold text-sm text-[#152D18]">
                  <span>Total Tagihan</span>
                  <span>{formatRupiah(totals.grandTotal)}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="px-4 min-h-[46px] rounded-full bg-[#FBF8F1] text-[#152D18] font-bold text-xs border border-[#152D18]/16 hover:bg-[#F5F0E3] transition-colors ed-focus-dark"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={handleCreateOrderAndPay}
                  disabled={loading}
                  className="flex-1 min-h-[46px] rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] font-bold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  <span>{loading ? 'Memproses...' : 'Lanjut ke Pembayaran'}</span>
                </button>
              </div>
            </div>
          )}

          {step === 'payment' && (
            <div className="space-y-2">
              <button
                type="button"
                onClick={handleConfirmPaid}
                disabled={loading}
                className="w-full min-h-[46px] rounded-full bg-[#152D18] hover:bg-[#1E3C22] text-[#FAF6EC] font-bold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4 text-[#C8E29D]" aria-hidden="true" />
                <span>
                  {isSimulatedOrder
                    ? 'Selesaikan Simulasi Pembayaran'
                    : 'Saya Sudah Membayar'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-2 text-[13px] text-[#465445] hover:text-[#152D18] font-semibold text-center ed-focus-dark"
              >
                Ubah Rincian Pengiriman atau Metode
              </button>
            </div>
          )}

          {step === 'success' && (
            <button
              type="button"
              onClick={handleGoToTracking}
              className="w-full min-h-[46px] rounded-full bg-[#152D18] hover:bg-[#1E3C22] text-[#FAF6EC] font-bold text-sm transition-colors flex items-center justify-center gap-2"
            >
              <MapPin className="w-4 h-4 text-[#C8E29D]" aria-hidden="true" />
              <span>Buka Halaman Lacak Pesanan</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartDrawer;
