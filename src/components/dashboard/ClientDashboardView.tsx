import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  ClipboardList,
  FileText,
  Plus,
  ShoppingBag,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { Order, TenderRequest, User } from '../../types';
import { formatRupiah } from '../../utils/editorialLogic';
import { getOrderStatusMeta } from '../../utils/operationalLogic';
import type { InvoiceSummaryData } from './DashboardModals';

interface ClientDashboardViewProps {
  user: User;
  orders: Order[];
  tenders: TenderRequest[];
  isSimulated: boolean;
  onCancelOrder: (orderId: string) => void;
  onOpenBids: (tender: TenderRequest) => void;
  onOpenInvoice: (invoice: InvoiceSummaryData) => void;
}

export const ClientDashboardView: React.FC<ClientDashboardViewProps> = ({
  user,
  orders,
  tenders,
  isSimulated,
  onCancelOrder,
  onOpenBids,
  onOpenInvoice,
}) => {
  const [activeTab, setActiveTab] = useState<'orders' | 'tenders' | 'invoices'>('orders');
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  const buildInvoiceFromOrder = (ord: Order): InvoiceSummaryData => {
    const subtotal = ord.totalHarga;
    const ppn = Math.round(subtotal * 0.11);
    return {
      orderId: ord.id,
      referenceNo: `INV-${ord.id.toUpperCase().slice(0, 12)}`,
      clientName: user.name,
      vendorName: ord.vendor?.namaToko || 'Mitra Dapur Saji.AI',
      itemSummary:
        ord.catatan ||
        (ord.items && ord.items.length > 0
          ? ord.items.map((it) => `${it.namaMenu} (${it.jumlah}x)`).join(', ')
          : `Pesanan Katering ${ord.jenisPesanan}`),
      subtotal,
      ppn,
      total: subtotal + ppn,
      dateLabel: ord.createdAt
        ? new Date(ord.createdAt).toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })
        : 'Hari ini',
      isSimulated,
    };
  };

  return (
    <div className="space-y-6">
      {/* TABS BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#152D18]/10">
        <div role="tablist" aria-label="Menu dashboard klien" className="flex flex-wrap gap-2">
          {(
            [
              { id: 'orders', label: `Pesanan (${orders.length})` },
              { id: 'tenders', label: `Tender RFQ (${tenders.length})` },
              { id: 'invoices', label: `Ringkasan Tagihan (${orders.length})` },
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
          <Link
            to="/katalog"
            className="min-h-[44px] px-4 py-2 rounded-full bg-[#FBF8F1] border border-[#152D18]/20 text-[#152D18] text-[13px] font-bold inline-flex items-center gap-1.5 hover:bg-[#C8E29D]/50"
          >
            <Plus className="w-4 h-4" />
            Pesan Katalog
          </Link>
          <Link
            to="/ai-planner"
            className="min-h-[44px] px-4 py-2 rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] text-[13px] font-bold inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            Buat RFQ AI
          </Link>
        </div>
      </div>

      {/* TAB 1: ORDERS */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-[#FBF8F1] rounded-[22px] p-10 text-center border border-[#152D18]/10">
              <ShoppingBag className="w-8 h-8 mx-auto text-[#465445] mb-3" />
              <h3 className="ed-font-display text-[22px] font-bold text-[#152D18]">
                Belum ada pesanan aktif
              </h3>
              <p className="text-[14px] text-[#465445] mt-1">
                Pilih paket katering di Katalog atau susun spesifikasi acara di AI Planner.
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
                      {ord.vendor?.namaToko || 'Mitra Dapur Saji.AI'}
                    </h3>
                    <p className="text-[13px] text-[#465445]">
                      {ord.catatan || ord.alamatKirim || 'Pesanan katering terjadwal'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
                    <div className="mr-2 text-left lg:text-right">
                      <p className="ed-font-display text-[22px] font-black text-[#152D18] ed-tabular">
                        {formatRupiah(ord.totalHarga)}
                      </p>
                      <p className="text-[12px] text-[#465445]">{ord.jenisPesanan}</p>
                    </div>

                    <Link
                      to={`/tracking?orderId=${encodeURIComponent(ord.id)}`}
                      className="min-h-[42px] px-4 py-2 rounded-full bg-[#152D18] text-[#F5F0E3] text-[12px] font-bold inline-flex items-center gap-1.5 hover:bg-[#1E3C22]"
                    >
                      Lacak
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => onOpenInvoice(buildInvoiceFromOrder(ord))}
                      className="min-h-[42px] px-4 py-2 rounded-full border border-[#152D18]/20 text-[#152D18] text-[12px] font-bold inline-flex items-center gap-1.5 hover:bg-[#F5F0E3] cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Tagihan
                    </button>

                    {ord.statusPesanan === 'PENDING' && (
                      confirmCancelId === ord.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onCancelOrder(ord.id);
                              setConfirmCancelId(null);
                            }}
                            className="min-h-[40px] px-3 py-1 rounded-full bg-[#C83814] text-[#FAF6EC] text-[12px] font-bold cursor-pointer"
                          >
                            Ya, Batalkan
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="min-h-[40px] px-3 py-1 rounded-full bg-[#F5F0E3] text-[#152D18] text-[12px] font-bold cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(ord.id)}
                          className="min-h-[42px] px-3.5 py-2 rounded-full border border-[#C83814]/35 text-[#9A270B] text-[12px] font-bold inline-flex items-center gap-1 hover:bg-[#C83814]/10 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Batalkan
                        </button>
                      )
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: TENDERS */}
      {activeTab === 'tenders' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tenders.length === 0 ? (
            <div className="md:col-span-2 bg-[#FBF8F1] rounded-[22px] p-10 text-center border border-[#152D18]/10">
              <ClipboardList className="w-8 h-8 mx-auto text-[#465445] mb-3" />
              <h3 className="ed-font-display text-[22px] font-bold text-[#152D18]">
                Belum ada Tender RFQ
              </h3>
              <p className="text-[14px] text-[#465445] mt-1">
                Gunakan AI Planner untuk menyebarkan permintaan penawaran ke mitra dapur.
              </p>
            </div>
          ) : (
            tenders.map((t) => (
              <div
                key={t.id}
                className="bg-[#FBF8F1] rounded-[22px] p-5 sm:p-6 border border-[#152D18]/10 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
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
                    Preferensi: {t.preferensiDiet}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#152D18]/10 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-[13px] ed-tabular">
                    <p className="font-bold text-[#152D18]">
                      {t.jumlahPorsi} pax &middot; {formatRupiah(t.budgetMaksimalPerPorsi)}/pax
                    </p>
                    <p className="text-[#465445]">
                      Total target {formatRupiah(t.totalTargetBudget)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenBids(t)}
                    className="min-h-[44px] px-4 py-2 rounded-full bg-[#152D18] text-[#F5F0E3] text-[12px] font-bold hover:bg-[#1E3C22] cursor-pointer"
                  >
                    Lihat Penawaran ({t._count?.bids ?? t.bids?.length ?? 0})
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: INVOICES */}
      {activeTab === 'invoices' && (
        orders.length === 0 ? (
          <div className="bg-[#FBF8F1] rounded-[22px] p-10 text-center border border-[#152D18]/10">
            <FileText className="w-8 h-8 mx-auto text-[#465445] mb-3" />
            <h3 className="ed-font-display text-[22px] font-bold text-[#152D18]">
              Belum ada ringkasan tagihan
            </h3>
            <p className="text-[14px] text-[#465445] mt-1">
              Tagihan yang siap cetak akan muncul otomatis setelah Anda membuat pesanan.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((ord) => {
              const inv = buildInvoiceFromOrder(ord);
              return (
                <div
                  key={ord.id}
                  className="bg-[#FBF8F1] rounded-[20px] p-5 border border-[#152D18]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-[12px] font-bold ed-tabular text-[#465445]">
                      {inv.referenceNo} &middot; {inv.dateLabel}
                    </p>
                    <p className="text-[15px] font-bold text-[#152D18] mt-0.5">
                      {inv.vendorName}
                    </p>
                    <p className="text-[13px] text-[#465445]">{inv.itemSummary}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-left sm:text-right">
                      <span className="ed-font-display text-[20px] font-black text-[#152D18] ed-tabular block">
                        {formatRupiah(inv.total)}
                      </span>
                      <span className="text-[11px] text-[#465445]">Termasuk est. PPN 11%</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenInvoice(inv)}
                      className="min-h-[44px] px-4 py-2 rounded-full bg-[#152D18] text-[#F5F0E3] text-[12px] font-bold inline-flex items-center gap-1.5 hover:bg-[#1E3C22] cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Buka Tagihan
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}
    </div>
  );
};
