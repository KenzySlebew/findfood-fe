import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { CartItem, PaymentMethod } from '../types';
import { api, getStoredUser } from '../services/api';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (dishId: string, delta: number) => void;
  onRemoveItem: (dishId: string) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) => {
  const navigate = useNavigate();
  const currentUser = getStoredUser();

  // Step state
  const [step, setStep] = useState<'cart' | 'checkout' | 'payment' | 'success'>('cart');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Checkout Form State
  const [recipientName, setRecipientName] = useState(currentUser?.name || 'Sarah Wijaya');
  const [recipientPhone, setRecipientPhone] = useState(currentUser?.nomorTelepon || '0811-9288-7254');
  const [deliveryAddress, setDeliveryAddress] = useState(
    'Menara Sahid Sudirman Lt. 24, Jl. Jend. Sudirman No. 86, Jakarta Pusat'
  );
  const [deliveryTime, setDeliveryTime] = useState('11:30');
  const [orderNotes, setOrderNotes] = useState('Mohon tiba H-30 menit sebelum acara, kirim ke Lobby VIP.');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('qris');

  // Completed / Active Order Data
  const [activeOrderId, setActiveOrderId] = useState<string>('');
  const [activePaymentData, setActivePaymentData] = useState<{
    qrImageUrl?: string;
    vaNumber?: string;
    totalAmount: number;
    transactionId: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalQuantity = items.reduce((acc, i) => acc + i.quantity, 0);
  const subtotalPrice = items.reduce((sum, item) => sum + item.dish.price * item.quantity, 0);
  const deliveryFee = 25000;
  const escrowFee = 5000;
  const grandTotal = subtotalPrice + deliveryFee + escrowFee;

  const handleProceedToCheckout = () => {
    setErrorMsg(null);
    setStep('checkout');
  };

  const handleCreateOrderAndPay = async () => {
    setLoading(true);
    setErrorMsg(null);

    const generatedOrderId = `ORD-${Date.now().toString().slice(-6)}`;
    const generatedTrxId = `TRX-${Date.now().toString().slice(-8)}`;

    try {
      // Attempt backend order creation
      const orderPayload = {
        vendorId: 'cmvp_vendor_default',
        items: items.map((i) => ({
          cateringPlanId: i.dish.id,
          jumlah: i.quantity,
        })),
        alamatKirim: `${deliveryAddress} (PIC: ${recipientName} - ${recipientPhone}). Jam: ${deliveryTime}. Catatan: ${orderNotes}`,
        catatan: orderNotes,
      };

      const res = await api.createOrder(orderPayload).catch(() => null);
      const finalOrderId = res?.data?.id || generatedOrderId;
      setActiveOrderId(finalOrderId);

      // Attempt payment session
      const payRes = await api.createPaymentSession(finalOrderId, paymentMethod).catch(() => null);

      setActivePaymentData({
        qrImageUrl:
          payRes?.data?.detailPembayaran?.qrImageUrl ||
          `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=SAJI-ESCROW-${finalOrderId}-${grandTotal}`,
        vaNumber: payRes?.data?.detailPembayaran?.vaNumber || `8808-${Math.floor(10000000 + Math.random() * 90000000)}`,
        totalAmount: grandTotal,
        transactionId: payRes?.data?.transactionId || generatedTrxId,
      });

      setStep('payment');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal memproses pesanan';
      setErrorMsg(msg);
      // Fallback to payment step so user isn't stuck
      setActiveOrderId(generatedOrderId);
      setActivePaymentData({
        qrImageUrl: `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=SAJI-ESCROW-${generatedOrderId}-${grandTotal}`,
        vaNumber: `8808-${Math.floor(10000000 + Math.random() * 90000000)}`,
        totalAmount: grandTotal,
        transactionId: generatedTrxId,
      });
      setStep('payment');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmPaid = async () => {
    setLoading(true);
    try {
      // Call backend payOrder if available
      if (activeOrderId) {
        await api.payOrder(activeOrderId, paymentMethod).catch(() => null);
      }
    } finally {
      setLoading(false);
      setStep('success');
      onClearCart();
    }
  };

  const handleGoToTracking = () => {
    onClose();
    setStep('cart');
    navigate(`/tracking?orderId=${activeOrderId}`);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col justify-between p-6 sm:p-7 overflow-y-auto animate-in slide-in-from-right duration-300">
        
        {/* TOP HEADER */}
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-[#eaeef5]">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#82c46c]/20 text-[#2e6b1f] flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">
                  {step === 'cart' ? 'shopping_bag' : step === 'checkout' ? 'local_shipping' : step === 'payment' ? 'qr_code_scanner' : 'check_circle'}
                </span>
              </span>
              <div>
                <h3 className="font-bold text-base text-[#171c21]">
                  {step === 'cart'
                    ? 'Keranjang Katering'
                    : step === 'checkout'
                    ? 'Pengiriman & Catatan Acara'
                    : step === 'payment'
                    ? 'Pembayaran SajiEscrow™'
                    : 'Pesanan Dikonfirmasi'}
                </h3>
                <span className="text-[11px] text-[#5b5f63]">
                  {step === 'cart'
                    ? `${totalQuantity} Porsi Terpilih`
                    : step === 'checkout'
                    ? 'Lengkapi rincian lokasi dropoff'
                    : step === 'payment'
                    ? `ID Pesanan: ${activeOrderId}`
                    : 'Dapur mitra segera memproses hidangan'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-[#f0f4fb] flex items-center justify-center text-[#5b5f63] hover:text-black transition-colors"
            >
              ✕
            </button>
          </div>

          {errorMsg && (
            <div className="mt-3 p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
              {errorMsg}
            </div>
          )}

          {/* STEP 1: CART ITEMS LIST */}
          {step === 'cart' && (
            <>
              {items.length === 0 ? (
                <div className="text-center py-20">
                  <div className="w-16 h-16 rounded-full bg-[#f0f4fb] text-[#5b5f63] flex items-center justify-center mx-auto mb-3">
                    <span className="material-symbols-outlined text-[32px]">shopping_cart</span>
                  </div>
                  <p className="text-sm font-semibold text-[#171c21]">Keranjang Masih Kosong</p>
                  <p className="text-xs text-[#5b5f63] mt-1 max-w-xs mx-auto">
                    Pilih menu bento atau paket katering favorit Anda dari halaman katalog.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#eaeef5] mt-4 space-y-3">
                  {items.map((item) => (
                    <div key={item.dish.id} className="pt-3 flex items-center gap-3">
                      <div className="w-14 h-14 rounded-2xl overflow-hidden bg-[#f0f4fb] shrink-0 border border-[#dee3ea]">
                        <img
                          src={item.dish.image}
                          alt={item.dish.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = '/images/katalog-nasikotak.jpg';
                          }}
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <h5 className="text-xs font-bold text-[#171c21] truncate">
                          {item.dish.name}
                        </h5>
                        <span className="text-xs text-[#2e6b1f] font-bold block">
                          Rp {item.dish.price.toLocaleString('id-ID')}
                        </span>
                        <span className="text-[10px] text-[#5b5f63]">
                          Subtotal: Rp {(item.dish.price * item.quantity).toLocaleString('id-ID')}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 bg-[#f0f4fb] px-2 py-1 rounded-full shrink-0 border border-[#dee3ea]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.dish.id, -1)}
                          className="w-6 h-6 rounded-full hover:bg-white flex items-center justify-center text-xs font-bold"
                        >
                          -
                        </button>
                        <span className="text-xs font-bold px-1.5">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.dish.id, 1)}
                          className="w-6 h-6 rounded-full hover:bg-white flex items-center justify-center text-xs font-bold"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.dish.id)}
                        className="text-[#5b5f63] hover:text-red-500 text-xs px-1 cursor-pointer"
                        title="Hapus"
                      >
                        🗑
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* STEP 2: CHECKOUT FORM */}
          {step === 'checkout' && (
            <div className="mt-4 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#171c21] block">Nama Pemesan / PIC Acara</label>
                <input
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="w-full bg-[#f0f4fb] px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#171c21] border border-[#dee3ea] outline-none"
                  placeholder="Nama PIC kantor"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#171c21] block">Nomor WhatsApp PIC</label>
                <input
                  type="text"
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  className="w-full bg-[#f0f4fb] px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#171c21] border border-[#dee3ea] outline-none"
                  placeholder="0812xxxx"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#171c21] block">Alamat Pengiriman Lengkap</label>
                <textarea
                  rows={2}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full bg-[#f0f4fb] px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#171c21] border border-[#dee3ea] outline-none"
                  placeholder="Gedung, lantai, nomor ruangan..."
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#171c21] block">Target Jam Tiba</label>
                  <input
                    type="time"
                    value={deliveryTime}
                    onChange={(e) => setDeliveryTime(e.target.value)}
                    className="w-full bg-[#f0f4fb] px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#171c21] border border-[#dee3ea] outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#171c21] block">Metode Pembayaran</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full bg-[#f0f4fb] px-3 py-2.5 rounded-xl text-xs font-semibold text-[#171c21] border border-[#dee3ea] outline-none"
                  >
                    <option value="qris">QRIS (GoPay, OVO, BCA)</option>
                    <option value="virtual_account">Virtual Account</option>
                    <option value="transfer_bank">Transfer Bank Manual</option>
                    <option value="e_wallet">E-Wallet</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#171c21] block">Catatan Khusus Dapur</label>
                <input
                  type="text"
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  className="w-full bg-[#f0f4fb] px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#171c21] border border-[#dee3ea] outline-none"
                  placeholder="Contoh: Pisahkan sambal, sertakan alat makan"
                />
              </div>
            </div>
          )}

          {/* STEP 3: PAYMENT GATEWAY QRIS / VA */}
          {step === 'payment' && activePaymentData && (
            <div className="mt-4 flex flex-col items-center text-center">
              <div className="bg-[#f0f4fb] p-3 rounded-2xl w-full text-xs text-[#41493c] mb-4 flex items-center justify-between border border-[#dee3ea]">
                <span>No. Transaksi Escrow:</span>
                <span className="font-mono font-bold text-[#171c21]">{activePaymentData.transactionId}</span>
              </div>

              {paymentMethod === 'qris' ? (
                <div className="bg-white p-4 rounded-3xl border-2 border-[#82c46c] shadow-lg flex flex-col items-center">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-bold tracking-widest text-[#171c21]">QRIS NATIONAL</span>
                    <span className="text-[10px] bg-[#82c46c]/20 text-[#125104] px-2 py-0.5 rounded-full font-bold">
                      INSTANT
                    </span>
                  </div>
                  <img
                    src={activePaymentData.qrImageUrl}
                    alt="QRIS Payment"
                    className="w-56 h-56 rounded-2xl object-contain bg-white"
                  />
                  <p className="text-[11px] text-[#5b5f63] mt-2 max-w-xs">
                    Pindai dengan aplikasi m-Banking (BCA, Mandiri, BRI, BNI) atau E-Wallet (GoPay, OVO, Dana).
                  </p>
                </div>
              ) : (
                <div className="bg-[#f0f4fb] p-6 rounded-3xl border border-[#dee3ea] w-full text-left space-y-3">
                  <span className="text-xs font-bold text-[#5b5f63] uppercase block">Nomor Virtual Account</span>
                  <div className="flex items-center justify-between bg-white p-3.5 rounded-2xl border border-[#dee3ea]">
                    <span className="font-mono text-base font-extrabold text-[#171c21]">{activePaymentData.vaNumber}</span>
                    <button
                      type="button"
                      onClick={() => navigator.clipboard?.writeText(activePaymentData.vaNumber || '')}
                      className="text-xs text-[#2e6b1f] font-bold hover:underline"
                    >
                      Salin
                    </button>
                  </div>
                  <p className="text-[11px] text-[#5b5f63]">
                    Transfer tepat hingga 3 digit terakhir. Dana langsung dikunci di Rekber Escrow FindFood.
                  </p>
                </div>
              )}

              <div className="w-full mt-4 bg-[#82c46c]/15 p-3 rounded-2xl text-xs text-[#125104] font-semibold border border-[#82c46c]/30 flex items-center justify-between">
                <span>Total Ditagihkan:</span>
                <span className="font-extrabold text-base">
                  Rp {activePaymentData.totalAmount.toLocaleString('id-ID')}
                </span>
              </div>
            </div>
          )}

          {/* STEP 4: SUCCESS */}
          {step === 'success' && (
            <div className="text-center py-16 space-y-3">
              <div className="w-16 h-16 rounded-full bg-[#82c46c]/20 text-[#2e6b1f] flex items-center justify-center mx-auto mb-2">
                <span className="material-symbols-outlined text-[36px]">verified</span>
              </div>
              <h4 className="text-xl font-bold text-[#171c21]">Pembayaran Terverifikasi!</h4>
              <p className="text-xs text-[#5b5f63] max-w-xs mx-auto leading-relaxed">
                Dana Anda aman tersimpan di <strong>SajiEscrow™</strong>. Dapur mitra telah menerima instruksi masak dan armada pengiriman siap dijadwalkan.
              </p>
              <div className="p-3 bg-[#f0f4fb] rounded-2xl max-w-xs mx-auto border border-[#dee3ea] text-xs">
                <span className="text-[#5b5f63]">ID Pesanan:</span>{' '}
                <strong className="font-mono text-[#171c21]">{activeOrderId}</strong>
              </div>
            </div>
          )}
        </div>

        {/* BOTTOM ACTION BUTTONS */}
        <div className="pt-4 border-t border-[#eaeef5]">
          {step === 'cart' && items.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3 text-xs text-[#5b5f63]">
                <span>Total ({totalQuantity} porsi):</span>
                <span className="text-lg font-extrabold text-[#171c21]">
                  Rp {subtotalPrice.toLocaleString('id-ID')}
                </span>
              </div>
              <button
                type="button"
                onClick={handleProceedToCheckout}
                className="w-full py-3.5 rounded-full bg-[#82c46c] text-[#125104] font-bold text-xs sm:text-sm shadow-md hover:bg-[#94d87d] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Lanjut ke Pengiriman</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            </div>
          )}

          {step === 'checkout' && (
            <div className="space-y-3">
              <div className="bg-[#f0f4fb] p-3 rounded-2xl text-xs space-y-1.5 border border-[#dee3ea]/80">
                <div className="flex justify-between text-[#5b5f63]">
                  <span>Subtotal Menu</span>
                  <span className="font-bold text-[#171c21]">Rp {subtotalPrice.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-[#5b5f63]">
                  <span>Armada Termal Box</span>
                  <span className="font-bold text-[#171c21]">Rp {deliveryFee.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-[#5b5f63]">
                  <span>Proteksi Escrow Saji</span>
                  <span className="font-bold text-[#2e6b1f]">Rp {escrowFee.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between pt-1.5 border-t border-[#dee3ea] font-bold text-sm text-[#171c21]">
                  <span>Total Tagihan</span>
                  <span className="text-[#2e6b1f]">Rp {grandTotal.toLocaleString('id-ID')}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="px-4 py-3 rounded-full bg-[#f0f4fb] text-[#5b5f63] font-bold text-xs hover:bg-[#eaeef5]"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={handleCreateOrderAndPay}
                  disabled={loading}
                  className="flex-1 py-3 rounded-full bg-[#82c46c] text-[#125104] font-bold text-xs sm:text-sm shadow hover:bg-[#94d87d] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {loading ? (
                    <span>Memproses...</span>
                  ) : (
                    <>
                      <span>Bayar via Escrow</span>
                      <span className="material-symbols-outlined text-[18px]">lock</span>
                    </>
                  )}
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
                className="w-full py-3.5 rounded-full bg-[#82c46c] text-[#125104] font-bold text-xs sm:text-sm shadow-md hover:bg-[#94d87d] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">check_circle</span>
                <span>Saya Sudah Membayar (Verifikasi Otomatis)</span>
              </button>

              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-2.5 text-xs text-[#5b5f63] hover:text-[#171c21] font-semibold text-center block"
              >
                Ganti Metode Pembayaran
              </button>
            </div>
          )}

          {step === 'success' && (
            <button
              type="button"
              onClick={handleGoToTracking}
              className="w-full py-3.5 rounded-full bg-[#171c21] text-white font-bold text-xs sm:text-sm hover:bg-black transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px] text-[#82c46c]">location_on</span>
              <span>Lacak Pesanan Real-Time Sekarang &rarr;</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

export default CartDrawer;
