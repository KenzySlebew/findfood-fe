import React, { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ChefHat,
  Edit3,
  Package,
  Plus,
  Sparkles,
  Trash2,
  Truck,
  Wallet,
} from 'lucide-react';
import type {
  CateringPlan,
  Ingredient,
  Order,
  OrderStatus,
  TenderRequest,
} from '../../types';
import { formatRupiah } from '../../utils/editorialLogic';
import {
  computeInventorySummary,
  getOrderStatusMeta,
  resolveMenuCategoryLabel,
} from '../../utils/operationalLogic';
import type { VendorBankDetails } from './DashboardModals';

interface VendorDashboardViewProps {
  orders: Order[];
  menus: CateringPlan[];
  ingredients: Ingredient[];
  openTenders: TenderRequest[];
  bankDetails: VendorBankDetails;
  withdrawnAmount: number;
  isSimulated: boolean;
  onUpdateOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  onOpenAddMenu: () => void;
  onOpenAiHelper: () => void;
  onOpenEditMenu: (menu: CateringPlan) => void;
  onToggleMenu: (menuId: string) => void;
  onDeleteMenu: (menuId: string) => void;
  onOpenAddIngredient: () => void;
  onDeleteIngredient: (ingId: string) => void;
  onOpenBidTender: (tender: TenderRequest) => void;
  onOpenBankModal: () => void;
  onWithdrawBalance: (amount: number) => void;
}

export const VendorDashboardView: React.FC<VendorDashboardViewProps> = ({
  orders,
  menus,
  ingredients,
  openTenders,
  bankDetails,
  withdrawnAmount,
  isSimulated,
  onUpdateOrderStatus,
  onOpenAddMenu,
  onOpenAiHelper,
  onOpenEditMenu,
  onToggleMenu,
  onDeleteMenu,
  onOpenAddIngredient,
  onDeleteIngredient,
  onOpenBidTender,
  onOpenBankModal,
  onWithdrawBalance,
}) => {
  const [activeTab, setActiveTab] = useState<
    'incoming_orders' | 'catalog' | 'inventory' | 'rfq' | 'payout'
  >('incoming_orders');
  const [confirmDeleteMenuId, setConfirmDeleteMenuId] = useState<string | null>(null);
  const [confirmDeleteIngId, setConfirmDeleteIngId] = useState<string | null>(null);

  const inventorySummary = computeInventorySummary(
    ingredients.map((i) => ({ qty: i.stok, minThreshold: 10 }))
  );

  const earnedTotal = orders
    .filter((o) => o.statusPembayaran === 'PAID' && o.statusPesanan !== 'CANCELLED')
    .reduce((sum, o) => sum + (o.totalHarga || 0), 0);
  const availableBalance = Math.max(0, earnedTotal - withdrawnAmount);

  return (
    <div className="space-y-6">
      {/* TABS BAR */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#152D18]/10">
        <div role="tablist" aria-label="Menu dashboard mitra dapur" className="flex flex-wrap gap-2">
          {(
            [
              { id: 'incoming_orders', label: `Pesanan Masuk (${orders.length})` },
              { id: 'catalog', label: `Katalog Menu (${menus.length})` },
              { id: 'inventory', label: `Inventaris (${ingredients.length})` },
              { id: 'rfq', label: `Tender Terbuka (${openTenders.length})` },
              { id: 'payout', label: 'Saldo & Rekening' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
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

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenAiHelper}
            className="min-h-[44px] px-4 py-2 rounded-full bg-[#FBF8F1] border border-[#152D18]/20 text-[#152D18] text-[13px] font-bold inline-flex items-center gap-1.5 hover:bg-[#C8E29D]/50 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#C83814]" />
            Bantuan AI Menu
          </button>
          <button
            type="button"
            onClick={onOpenAddMenu}
            className="min-h-[44px] px-4 py-2 rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Tambah Menu
          </button>
        </div>
      </div>

      {/* TAB 1: INCOMING ORDERS */}
      {activeTab === 'incoming_orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-[#FBF8F1] rounded-[22px] p-10 text-center border border-[#152D18]/10">
              <ChefHat className="w-8 h-8 mx-auto text-[#465445] mb-3" />
              <h3 className="ed-font-display text-[22px] font-bold text-[#152D18]">
                Belum ada pesanan masuk
              </h3>
              <p className="text-[14px] text-[#465445] mt-1">
                Pesanan dari klien atau tender yang dimenangkan akan tampil di sini.
              </p>
            </div>
          ) : (
            orders.map((ord) => {
              const meta = getOrderStatusMeta(ord.statusPesanan);
              return (
                <div
                  key={ord.id}
                  className="bg-[#FBF8F1] rounded-[22px] p-5 sm:p-6 border border-[#152D18]/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[12px] font-bold ed-tabular text-[#465445]">
                        {ord.id}
                      </span>
                      <span
                        className={`px-3 py-0.5 rounded-full text-[11px] font-bold ${
                          meta.tone === 'error'
                            ? 'bg-[#C83814]/15 text-[#9A270B]'
                            : meta.tone === 'amber'
                              ? 'bg-[#C9B48B]/50 text-[#152D18]'
                              : 'bg-[#C8E29D] text-[#152D18]'
                        }`}
                      >
                        {meta.label}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F5F0E3] text-[#152D18] text-[11px] font-bold">
                        {ord.statusPembayaran}
                      </span>
                    </div>
                    <h3 className="ed-font-display text-[20px] font-bold text-[#152D18]">
                      {ord.client?.name || 'Klien Acara'}
                    </h3>
                    <p className="text-[13px] text-[#465445]">
                      {ord.catatan || ord.alamatKirim || 'Pesanan katering terjadwal'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
                    <span className="ed-font-display text-[20px] font-black text-[#152D18] ed-tabular mr-2">
                      {formatRupiah(ord.totalHarga)}
                    </span>

                    {ord.statusPesanan === 'PENDING' && (
                      <button
                        type="button"
                        onClick={() => onUpdateOrderStatus(ord.id, 'PROCESSING')}
                        className="min-h-[42px] px-4 py-2 rounded-full bg-[#152D18] text-[#F5F0E3] text-[12px] font-bold inline-flex items-center gap-1.5 hover:bg-[#1E3C22] cursor-pointer"
                      >
                        <ChefHat className="w-3.5 h-3.5" />
                        Mulai Masak
                      </button>
                    )}

                    {ord.statusPesanan === 'PROCESSING' && (
                      <button
                        type="button"
                        onClick={() => onUpdateOrderStatus(ord.id, 'DELIVERY')}
                        className="min-h-[42px] px-4 py-2 rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] text-[12px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        Kirim Pesanan
                      </button>
                    )}

                    {ord.statusPesanan === 'DELIVERY' && (
                      <button
                        type="button"
                        onClick={() => onUpdateOrderStatus(ord.id, 'COMPLETED')}
                        className="min-h-[42px] px-4 py-2 rounded-full bg-[#152D18] text-[#F5F0E3] text-[12px] font-bold inline-flex items-center gap-1.5 hover:bg-[#1E3C22] cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Tandai Selesai
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: CATALOG MENUS */}
      {activeTab === 'catalog' && (
        menus.length === 0 ? (
          <div className="bg-[#FBF8F1] rounded-[22px] p-10 text-center border border-[#152D18]/10">
            <ChefHat className="w-8 h-8 mx-auto text-[#465445] mb-3" />
            <h3 className="ed-font-display text-[22px] font-bold text-[#152D18]">
              Katalog menu Anda masih kosong
            </h3>
            <p className="text-[14px] text-[#465445] mt-1">
              Tambahkan paket katering pertama Anda atau gunakan Bantuan AI Menu di kanan atas.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {menus.map((menu) => (
              <div
                key={menu.id}
                className="bg-[#FBF8F1] rounded-[22px] p-5 border border-[#152D18]/10 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#F5F0E3] text-[#152D18] text-[11px] font-bold">
                      {resolveMenuCategoryLabel(menu.kategori)}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                        menu.tersedia
                          ? 'bg-[#C8E29D] text-[#152D18]'
                          : 'bg-[#C9B48B]/45 text-[#465445]'
                      }`}
                    >
                      {menu.tersedia ? 'Tersedia' : 'Nonaktif'}
                    </span>
                  </div>

                  <h3 className="ed-font-display text-[20px] font-bold text-[#152D18] mt-3 leading-snug">
                    {menu.nama}
                  </h3>
                  {menu.deskripsi && (
                    <p className="text-[13px] text-[#465445] mt-1 line-clamp-2">{menu.deskripsi}</p>
                  )}

                  <div className="mt-3 flex items-baseline justify-between text-[13px] ed-tabular">
                    <span className="ed-font-display text-[20px] font-black text-[#152D18]">
                      {formatRupiah(menu.harga)}
                    </span>
                    {menu.perkiraanModal ? (
                      <span className="text-[#465445]">
                        HPP {formatRupiah(menu.perkiraanModal)}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#152D18]/10 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenEditMenu(menu)}
                    className="min-h-[44px] px-3.5 py-1.5 rounded-full bg-[#F5F0E3] text-[#152D18] text-[12px] font-bold inline-flex items-center gap-1 hover:bg-[#C8E29D]/60 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleMenu(menu.id)}
                    className="min-h-[44px] px-3.5 py-1.5 rounded-full border border-[#152D18]/20 text-[#152D18] text-[12px] font-bold hover:bg-[#F5F0E3] cursor-pointer"
                  >
                    {menu.tersedia ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>

                  {confirmDeleteMenuId === menu.id ? (
                    <div className="inline-flex items-center gap-1.5 ml-auto">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteMenu(menu.id);
                          setConfirmDeleteMenuId(null);
                        }}
                        className="min-h-[44px] px-3.5 py-1 rounded-full bg-[#C83814] text-[#FAF6EC] text-[11px] font-bold cursor-pointer"
                      >
                        Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteMenuId(null)}
                        className="min-h-[44px] px-3 py-1 rounded-full bg-[#F5F0E3] text-[#152D18] text-[11px] font-bold cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Hapus ${menu.nama}`}
                      onClick={() => setConfirmDeleteMenuId(menu.id)}
                      className="ml-auto w-11 h-11 rounded-full text-[#9A270B] hover:bg-[#C83814]/10 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* TAB 3: INVENTORY */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FBF8F1] rounded-[20px] p-4 sm:p-5 border border-[#152D18]/10">
            <div className="flex flex-wrap items-center gap-4 text-[13px] font-bold ed-tabular">
              <span className="inline-flex items-center gap-1.5 text-[#152D18]">
                <Package className="w-4 h-4" />
                Total Bahan: {inventorySummary.totalItems}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#9A270B]">
                <AlertTriangle className="w-4 h-4" />
                Stok Menipis (&le;10): {inventorySummary.lowStockCount}
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenAddIngredient}
              className="min-h-[42px] px-4 py-2 rounded-full bg-[#152D18] text-[#F5F0E3] text-[12px] font-bold inline-flex items-center gap-1.5 hover:bg-[#1E3C22] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Tambah Bahan
            </button>
          </div>

          {ingredients.length === 0 ? (
            <div className="bg-[#FBF8F1] rounded-[20px] p-8 text-center text-[14px] text-[#465445] border border-[#152D18]/10">
              Belum ada bahan baku tercatat. Klik Tambah Bahan untuk mulai memantau stok dapur.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {ingredients.map((ing) => {
                const isLow = ing.stok <= 10;
                return (
                  <div
                    key={ing.id}
                    className="bg-[#FBF8F1] rounded-[18px] p-4 sm:p-5 border border-[#152D18]/10 flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-[15px] font-bold text-[#152D18]">{ing.nama}</p>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            isLow
                              ? 'bg-[#C83814]/15 text-[#9A270B]'
                              : 'bg-[#C8E29D] text-[#152D18]'
                          }`}
                        >
                          {isLow ? 'Menipis' : 'Aman'}
                        </span>
                      </div>
                      <p className="text-[13px] text-[#465445] ed-tabular mt-1">
                        Stok: <strong className="text-[#152D18]">{ing.stok} {ing.satuan}</strong> &middot; Harga {formatRupiah(ing.harga)}/{ing.satuan}
                      </p>
                    </div>

                    {confirmDeleteIngId === ing.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteIngredient(ing.id);
                            setConfirmDeleteIngId(null);
                          }}
                          className="min-h-[44px] px-3.5 py-1 rounded-full bg-[#C83814] text-[#FAF6EC] text-[11px] font-bold cursor-pointer"
                        >
                          Hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteIngId(null)}
                          className="min-h-[44px] px-3 py-1 rounded-full bg-[#F5F0E3] text-[#152D18] text-[11px] font-bold cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        aria-label={`Hapus bahan ${ing.nama}`}
                        onClick={() => setConfirmDeleteIngId(ing.id)}
                        className="w-11 h-11 rounded-full text-[#9A270B] hover:bg-[#C83814]/10 flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: OPEN RFQ TENDERS */}
      {activeTab === 'rfq' && (
        openTenders.length === 0 ? (
          <div className="bg-[#FBF8F1] rounded-[22px] p-10 text-center border border-[#152D18]/10">
            <Package className="w-8 h-8 mx-auto text-[#465445] mb-3" />
            <h3 className="ed-font-display text-[22px] font-bold text-[#152D18]">
              Belum ada tender RFQ terbuka
            </h3>
            <p className="text-[14px] text-[#465445] mt-1">
              Permintaan penawaran baru dari klien acara akan tampil di sini.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {openTenders.map((t) => (
              <div
                key={t.id}
                className="bg-[#FBF8F1] rounded-[22px] p-5 sm:p-6 border border-[#152D18]/10 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#F5F0E3] text-[#152D18] text-[11px] font-bold">
                      {t.kategoriAcara}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#C8E29D] text-[#152D18] text-[11px] font-bold">
                      {t.status}
                    </span>
                  </div>
                  <h3 className="ed-font-display text-[20px] font-bold text-[#152D18] mt-3 leading-snug">
                    {t.ringkasanRFQ}
                  </h3>
                  <p className="text-[13px] text-[#465445] mt-1">
                    Diet: {t.preferensiDiet}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#152D18]/10 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-[13px] ed-tabular">
                    <p className="font-bold text-[#152D18]">
                      {t.jumlahPorsi} pax &middot; Maks {formatRupiah(t.budgetMaksimalPerPorsi)}/pax
                    </p>
                    <p className="text-[#465445]">Total {formatRupiah(t.totalTargetBudget)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenBidTender(t)}
                    className="min-h-[44px] px-4 py-2 rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] text-[12px] font-bold cursor-pointer"
                  >
                    Ajukan Penawaran
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* TAB 5: PAYOUT & BANK ACCOUNT */}
      {activeTab === 'payout' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-[#152D18] text-[#F5F0E3] rounded-[22px] p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#C8E29D]">
                  <Wallet className="w-4 h-4" />
                  Saldo Pesanan Lunas
                </span>
                {isSimulated && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#1E3C22] text-[#C2D0BD] text-[11px] font-semibold">
                    Simulasi Saldo
                  </span>
                )}
              </div>
              <p className="ed-font-display text-[36px] sm:text-[44px] font-black text-[#F5F0E3] ed-tabular mt-3 leading-none">
                {formatRupiah(availableBalance)}
              </p>
              <p className="text-[13px] text-[#C2D0BD] mt-2 leading-relaxed">
                Dihitung langsung dari pesanan berstatus lunas (PAID) pada daftar pesanan masuk Anda.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={availableBalance <= 0}
                onClick={() => onWithdrawBalance(availableBalance)}
                className="min-h-[46px] px-6 py-2.5 rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] text-[14px] font-bold disabled:opacity-45 cursor-pointer"
              >
                {isSimulated ? 'Simulasi Pencairan Dana' : 'Ajukan Pencairan Dana'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#FBF8F1] rounded-[22px] p-6 border border-[#152D18]/10 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-[#152D18]">
                <Building2 className="w-5 h-5" />
                <h3 className="ed-font-display text-[20px] font-bold">Rekening Tujuan</h3>
              </div>
              <div className="mt-4 space-y-2 text-[14px]">
                <p className="font-bold text-[#152D18]">{bankDetails.bankName}</p>
                <p className="text-[#465445] ed-tabular">{bankDetails.accountNumber}</p>
                <p className="text-[#465445]">a.n. {bankDetails.accountHolder}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenBankModal}
              className="min-h-[44px] px-4 py-2 rounded-full border border-[#152D18]/20 text-[#152D18] text-[13px] font-bold hover:bg-[#F5F0E3] cursor-pointer"
            >
              Ubah Rekening Pencairan
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
