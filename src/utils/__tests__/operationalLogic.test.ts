import { describe, it, expect } from 'vitest';
import {
  cleanWaNumber,
  formatWaDisplay,
  buildWaLink,
  buildDispatchResi,
  getOrderStatusMeta,
  computeAdminReconciledMetrics,
  computeInventorySummary,
  resolveMenuCategoryLabel,
} from '../operationalLogic';
import type { AdminDashboardMetrics, Order, TenderRequest, VendorListItem } from '../../types';

describe('operationalLogic', () => {
  describe('WhatsApp number helpers', () => {
    it('normalizes local 08xx, +62, +62 08xx, 0062, spaces, and dashes to 62xxx', () => {
      expect(cleanWaNumber('0812-3456-7890')).toBe('6281234567890');
      expect(cleanWaNumber('+62 812 9988 7766')).toBe('6281299887766');
      expect(cleanWaNumber('+62 0812-3456-7890')).toBe('6281234567890');
      expect(cleanWaNumber('0062 812-3456-7890')).toBe('6281234567890');
      expect(cleanWaNumber('81234567890')).toBe('6281234567890');
      expect(cleanWaNumber('   ')).toBe('');
    });

    it('formats readable Indonesian phone display and rejects malformed or overly long wa.me links', () => {
      expect(formatWaDisplay('081234567890')).toBe('+62 812-3456-7890');
      expect(formatWaDisplay('+62 0812-3456-7890')).toBe('+62 812-3456-7890');
      expect(formatWaDisplay('')).toBe('-');
      expect(buildWaLink('0812-3456-7890', 'Halo Saji')).toBe(
        'https://wa.me/6281234567890?text=Halo%20Saji'
      );
      expect(buildWaLink('+62 0812-3456-7890')).toBe('https://wa.me/6281234567890');
      expect(buildWaLink('12345')).toBeNull();
      expect(buildWaLink('08123456789012345678')).toBeNull();
      expect(buildWaLink('')).toBeNull();
    });
  });

  describe('buildDispatchResi & resolveMenuCategoryLabel', () => {
    it('generates a clean non-empty dispatch resi code for DELIVERY transitions', () => {
      const resi = buildDispatchResi('ord-demo-89b');
      expect(resi).toMatch(/^SAJI-[A-Z0-9]{4,}$/);
      expect(buildDispatchResi('')).toMatch(/^SAJI-[A-Z0-9]{4,}$/);
    });

    it('maps raw Prisma category slugs to readable Indonesian labels', () => {
      expect(resolveMenuCategoryLabel('nasi_kotak')).toBe('Nasi Kotak / Bento');
      expect(resolveMenuCategoryLabel('prasmanan')).toBe('Prasmanan');
      expect(resolveMenuCategoryLabel(null)).toBe('Nasi Kotak / Bento');
    });
  });

  describe('getOrderStatusMeta', () => {
    it('maps every OrderStatus to Indonesian label, step index, and tone', () => {
      expect(getOrderStatusMeta('PENDING')).toEqual({
        label: 'Menunggu Konfirmasi',
        shortLabel: 'Menunggu',
        stepIndex: 0,
        tone: 'amber',
      });
      expect(getOrderStatusMeta('PROCESSING').stepIndex).toBe(1);
      expect(getOrderStatusMeta('DELIVERY').stepIndex).toBe(2);
      expect(getOrderStatusMeta('COMPLETED').stepIndex).toBe(3);
      expect(getOrderStatusMeta('CANCELLED')).toEqual({
        label: 'Dibatalkan',
        shortLabel: 'Batal',
        stepIndex: -1,
        tone: 'error',
      });
    });
  });

  describe('computeAdminReconciledMetrics', () => {
    const sampleVendors: VendorListItem[] = [
      { id: 'v1', namaToko: 'Dapur A', ratingRataRata: 4.8, statusVerifikasi: 'APPROVED' },
      { id: 'v2', namaToko: 'Dapur B', ratingRataRata: 0, statusVerifikasi: 'PENDING' },
    ];
    const sampleOrders: Order[] = [
      {
        id: 'o1',
        clientId: 'c1',
        vendorId: 'v1',
        jenisPesanan: 'REGULAR',
        totalHarga: 1200000,
        statusPesanan: 'COMPLETED',
        statusPembayaran: 'PAID',
      },
      {
        id: 'o2',
        clientId: 'c2',
        vendorId: 'v1',
        jenisPesanan: 'REGULAR',
        totalHarga: 500000,
        statusPesanan: 'PENDING',
        statusPembayaran: 'UNPAID',
      },
      {
        id: 'o3',
        clientId: 'c3',
        vendorId: 'v1',
        jenisPesanan: 'REGULAR',
        totalHarga: 900000,
        statusPesanan: 'CANCELLED',
        statusPembayaran: 'PAID',
      },
    ];
    const sampleTenders: TenderRequest[] = [
      {
        id: 't1',
        clientId: 'c1',
        ringkasanRFQ: 'Lunch 100 pax',
        kategoriAcara: 'Corporate',
        preferensiDiet: 'Halal',
        totalTargetBudget: 3500000,
        budgetMaksimalPerPorsi: 35000,
        jumlahPorsi: 100,
        status: 'OPEN',
      },
    ];

    it('reconciles strictly from displayed fallback arrays and excludes CANCELLED orders from GMV', () => {
      const res = computeAdminReconciledMetrics({
        metrics: null,
        vendors: sampleVendors,
        orders: sampleOrders,
        tenders: sampleTenders,
      });

      expect(res.isSimulated).toBe(true);
      expect(res.totalGmvPaid).toBe(1200000);
      expect(res.totalOrders).toBe(3);
      expect(res.completedOrders).toBe(1);
      expect(res.pendingOrders).toBe(1);
      expect(res.totalVendors).toBe(2);
      expect(res.approvedVendors).toBe(1);
      expect(res.pendingVendors).toBe(1);
      expect(res.openTenders).toBe(1);
      expect(res.totalTenders).toBe(1);
      expect(res.totalUsers).toBeNull();
    });

    it('uses authoritative live backend metrics when available', () => {
      const live: AdminDashboardMetrics = {
        overview: {
          totalUsers: 42,
          totalVendors: 9,
          totalMenus: 55,
          totalTenders: 6,
          totalOrders: 18,
          totalGmvLunas: 24500000,
          totalPesananSelesaiLunas: 14,
        },
        breakdowns: {
          usersByRole: { CLIENT: 31, VENDOR: 9, SUPER_ADMIN: 2 },
          vendorsByStatus: { PENDING: 2, APPROVED: 6, REJECTED: 1 },
          tendersByStatus: { OPEN: 3, BIDDING_CLOSED: 1, COMPLETED: 2, CANCELLED: 0 },
          ordersByStatus: { PENDING: 2, PROCESSING: 1, DELIVERY: 1, COMPLETED: 14, CANCELLED: 0 },
        },
      };

      const res = computeAdminReconciledMetrics({
        metrics: live,
        vendors: sampleVendors,
        orders: sampleOrders,
        tenders: sampleTenders,
      });

      expect(res.isSimulated).toBe(false);
      expect(res.totalGmvPaid).toBe(24500000);
      expect(res.totalVendors).toBe(9);
      expect(res.pendingVendors).toBe(2);
      expect(res.openTenders).toBe(3);
      expect(res.totalUsers).toBe(42);
    });
  });

  describe('computeInventorySummary', () => {
    it('counts total, low-stock, and out-of-stock ingredients accurately', () => {
      expect(
        computeInventorySummary([
          { qty: 20 },
          { qty: 5 },
          { qty: 0 },
          { qty: 8, minThreshold: 10 },
        ])
      ).toEqual({
        totalItems: 4,
        lowStockCount: 3,
        outOfStockCount: 1,
      });
    });
  });
});
