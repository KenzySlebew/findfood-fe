import type {
  AdminDashboardMetrics,
  Order,
  OrderStatus,
  TenderRequest,
  VendorListItem,
} from '../types';

export function cleanWaNumber(raw: string): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0062')) return `62${digits.slice(4).replace(/^0+/, '')}`;
  if (digits.startsWith('62')) return `62${digits.slice(2).replace(/^0+/, '')}`;
  if (digits.startsWith('0')) return `62${digits.replace(/^0+/, '')}`;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

export function formatWaDisplay(raw: string): string {
  const cleaned = cleanWaNumber(raw);
  if (!cleaned) return '-';
  if (cleaned.startsWith('62') && cleaned.length >= 10) {
    const local = cleaned.slice(2);
    const p1 = local.slice(0, 3);
    const p2 = local.slice(3, 7);
    const p3 = local.slice(7);
    return p3 ? `+62 ${p1}-${p2}-${p3}` : `+62 ${p1}-${p2}`;
  }
  return `+${cleaned}`;
}

export function buildWaLink(raw: string, message?: string): string | null {
  const cleaned = cleanWaNumber(raw);
  if (cleaned.length < 10 || cleaned.length > 15) return null;
  const query = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${cleaned}${query}`;
}

export function buildDispatchResi(orderId: string): string {
  const alnum = (orderId || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const suffix = alnum.length >= 4 ? alnum.slice(-6) : 'DISPATCH';
  return `SAJI-${suffix}`;
}

const MENU_CATEGORY_LABELS: Record<string, string> = {
  nasi_kotak: 'Nasi Kotak / Bento',
  prasmanan: 'Prasmanan',
  diet_sehat: 'Diet Sehat',
  snack_box: 'Snack Box',
  tumpeng: 'Tumpeng',
  minuman: 'Minuman',
  lainnya: 'Lainnya',
};

export function resolveMenuCategoryLabel(kategori?: string | null): string {
  if (!kategori) return MENU_CATEGORY_LABELS.nasi_kotak;
  return MENU_CATEGORY_LABELS[kategori] || kategori;
}

export interface OrderStatusMeta {
  label: string;
  shortLabel: string;
  stepIndex: number;
  tone: 'sage' | 'amber' | 'forest' | 'error';
}

export function getOrderStatusMeta(status: OrderStatus): OrderStatusMeta {
  switch (status) {
    case 'PENDING':
      return { label: 'Menunggu Konfirmasi', shortLabel: 'Menunggu', stepIndex: 0, tone: 'amber' };
    case 'PROCESSING':
      return { label: 'Sedang Dimasak', shortLabel: 'Dimasak', stepIndex: 1, tone: 'sage' };
    case 'DELIVERY':
      return { label: 'Dalam Pengiriman', shortLabel: 'Dikirim', stepIndex: 2, tone: 'forest' };
    case 'COMPLETED':
      return { label: 'Pesanan Selesai', shortLabel: 'Selesai', stepIndex: 3, tone: 'forest' };
    case 'CANCELLED':
    default:
      return { label: 'Dibatalkan', shortLabel: 'Batal', stepIndex: -1, tone: 'error' };
  }
}

export interface ReconciledAdminMetrics {
  isSimulated: boolean;
  totalGmvPaid: number;
  totalOrders: number;
  completedOrders: number;
  pendingOrders: number;
  totalVendors: number;
  approvedVendors: number;
  pendingVendors: number;
  openTenders: number;
  totalTenders: number;
  totalUsers: number | null;
}

export function computeAdminReconciledMetrics(params: {
  metrics: AdminDashboardMetrics | null;
  vendors: VendorListItem[];
  orders: Order[];
  tenders: TenderRequest[];
}): ReconciledAdminMetrics {
  const { metrics, vendors, orders, tenders } = params;
  if (metrics) {
    return {
      isSimulated: false,
      totalGmvPaid: metrics.overview.totalGmvLunas,
      totalOrders: metrics.overview.totalOrders,
      completedOrders: metrics.breakdowns.ordersByStatus.COMPLETED,
      pendingOrders: metrics.breakdowns.ordersByStatus.PENDING,
      totalVendors: metrics.overview.totalVendors,
      approvedVendors: metrics.breakdowns.vendorsByStatus.APPROVED,
      pendingVendors: metrics.breakdowns.vendorsByStatus.PENDING,
      openTenders: metrics.breakdowns.tendersByStatus.OPEN,
      totalTenders: metrics.overview.totalTenders,
      totalUsers: metrics.overview.totalUsers,
    };
  }

  return {
    isSimulated: true,
    totalGmvPaid: orders
      .filter((o) => o.statusPembayaran === 'PAID' && o.statusPesanan !== 'CANCELLED')
      .reduce((sum, o) => sum + (o.totalHarga || 0), 0),
    totalOrders: orders.length,
    completedOrders: orders.filter((o) => o.statusPesanan === 'COMPLETED').length,
    pendingOrders: orders.filter((o) => o.statusPesanan === 'PENDING').length,
    totalVendors: vendors.length,
    approvedVendors: vendors.filter((v) => v.statusVerifikasi === 'APPROVED').length,
    pendingVendors: vendors.filter((v) => v.statusVerifikasi === 'PENDING').length,
    openTenders: tenders.filter((t) => t.status === 'OPEN').length,
    totalTenders: tenders.length,
    totalUsers: null,
  };
}

export function computeInventorySummary(
  items: Array<{ qty: number; minThreshold?: number }>
): { totalItems: number; lowStockCount: number; outOfStockCount: number } {
  let lowStockCount = 0;
  let outOfStockCount = 0;
  for (const item of items) {
    const threshold = item.minThreshold ?? 5;
    if (item.qty <= 0) {
      outOfStockCount += 1;
      lowStockCount += 1;
    } else if (item.qty <= threshold) {
      lowStockCount += 1;
    }
  }
  return {
    totalItems: items.length,
    lowStockCount,
    outOfStockCount,
  };
}
