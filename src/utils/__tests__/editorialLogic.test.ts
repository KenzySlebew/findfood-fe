import { describe, it, expect } from 'vitest';
import {
  getInitialDayIndex,
  wrapDayIndex,
  isReanimateMode,
  shouldAutoCycle,
  getGlideLeftPercent,
  computeScrollStep,
  mergeApprovedMenus,
  filterEditorialMenus,
  getPlateFallbackByCategory,
  computeSimulatorState,
  parsePlannerQueryParams,
  formatRupiah,
} from '../editorialLogic';
import { DAILY_HERO_MENUS, CURATED_WEEKLY_MENUS } from '../../data/editorialLandingData';
import type { CateringPlan } from '../../types';

describe('editorialLogic — Hero 7 Hari & Reanimate', () => {
  it('memetakan Senin=0 ... Minggu=6 termasuk getDay() === 0 untuk Minggu', () => {
    expect(getInitialDayIndex(new Date('2026-12-21T10:00:00'), '')).toBe(0); // Senin
    expect(getInitialDayIndex(new Date('2026-12-25T10:00:00'), '')).toBe(4); // Jumat
    expect(getInitialDayIndex(new Date('2026-12-27T10:00:00'), '')).toBe(6); // Minggu
  });

  it('memaksa indeks 0 (Senin) ketika ?reanimate=1 aktif', () => {
    expect(isReanimateMode('?reanimate=1')).toBe(true);
    expect(isReanimateMode('?foo=bar')).toBe(false);
    expect(getInitialDayIndex(new Date('2026-12-27T10:00:00'), '?reanimate=1')).toBe(0);
  });

  it('melakukan wrap-around indeks 0..6 dengan benar', () => {
    expect(wrapDayIndex(-1, 7)).toBe(6);
    expect(wrapDayIndex(7, 7)).toBe(0);
    expect(wrapDayIndex(15, 7)).toBe(1);
    expect(wrapDayIndex(-8, 7)).toBe(6);
  });

  it('memiliki tepat 7 menu Senin-Minggu dengan warna botani dan kontras Jumat Vermilion', () => {
    expect(DAILY_HERO_MENUS).toHaveLength(7);
    expect(DAILY_HERO_MENUS[0].dayLabel).toBe('Senin');
    expect(DAILY_HERO_MENUS[0].bgHex).toBe('#C8E29D');
    expect(DAILY_HERO_MENUS[4].dayLabel).toBe('Jumat');
    expect(DAILY_HERO_MENUS[4].bgHex).toBe('#E64A21');
    expect(DAILY_HERO_MENUS[4].textHex).toBe('#FAF6EC');
    expect(DAILY_HERO_MENUS[6].dayLabel).toBe('Minggu');
    expect(DAILY_HERO_MENUS[6].bgHex).toBe('#DCE8C8');
  });
});

describe('editorialLogic — Menu Minggu Ini (APPROVED filter & fallback)', () => {
  it('menyaring hanya vendor APPROVED dan melengkapi hingga 6 kartu dari kurasi tanpa duplikat', () => {
    const mockApi: CateringPlan[] = [
      {
        id: 'live-1',
        vendorId: 'v1',
        nama: 'Paket Approved',
        harga: 35000,
        kategori: 'nasi_kotak',
        tags: ['halal'],
        tersedia: true,
        fotoUrl: null,
        vendor: { id: 'v1', namaToko: 'Dapur Resmi', statusVerifikasi: 'APPROVED', ratingRataRata: 4.9 },
      },
      {
        id: 'live-2',
        vendorId: 'v2',
        nama: 'Paket Pending',
        harga: 30000,
        kategori: 'nasi_kotak',
        tags: [],
        tersedia: true,
        fotoUrl: 'https://example.com/pending.jpg',
        vendor: { id: 'v2', namaToko: 'Dapur Pending', statusVerifikasi: 'PENDING', ratingRataRata: 4.2 },
      },
    ];
    const merged = mergeApprovedMenus(mockApi, CURATED_WEEKLY_MENUS, 6);
    expect(merged).toHaveLength(6);
    expect(merged.some((m) => m.id === 'live-1')).toBe(true);
    expect(merged.some((m) => m.id === 'live-2')).toBe(false);
    expect(merged[0].plateImage).toBe(getPlateFallbackByCategory('nasi_kotak'));
    expect(merged[0].isLivePhoto).toBe(false);
  });

  it('menandai isLivePhoto=true ketika API mengembalikan fotoUrl valid dan fallback saat kosong', () => {
    const mockApi: CateringPlan[] = [
      {
        id: 'live-photo',
        vendorId: 'v1',
        nama: 'Prasmanan VIP',
        harga: 55000,
        kategori: 'prasmanan',
        tags: [],
        tersedia: true,
        fotoUrl: 'https://cdn.saji.ai/vip.jpg',
        vendor: { id: 'v1', namaToko: 'Boga Utama', statusVerifikasi: 'APPROVED' },
      },
    ];
    const merged = mergeApprovedMenus(mockApi, CURATED_WEEKLY_MENUS, 6);
    expect(merged[0].isLivePhoto).toBe(true);
    expect(merged[0].plateImage).toBe('https://cdn.saji.ai/vip.jpg');
    expect(merged[0].fallbackPlateImage).toBe(getPlateFallbackByCategory('prasmanan'));
  });

  it('fallback penuh ke 6 kartu kurasi saat API null/offline dan memfilter kategori secara akurat', () => {
    const merged = mergeApprovedMenus(null, CURATED_WEEKLY_MENUS, 6);
    expect(merged).toHaveLength(6);
    const filtered = filterEditorialMenus(merged, 'nasi_kotak');
    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.every((m) => m.kategori === 'nasi_kotak')).toBe(true);
    expect(filterEditorialMenus(merged, 'semua')).toHaveLength(6);
  });
});

describe('editorialLogic — Simulator Meja & Prefill AIPlanner', () => {
  it('menghitung total Rupiah, jumlah piring representatif (2-6), dan query AIPlanner', () => {
    const res = computeSimulatorState(100, 'reguler');
    expect(res.pricePerPortion).toBe(35000);
    expect(res.totalBudget).toBe(3500000);
    expect(res.plates.length).toBeGreaterThanOrEqual(2);
    expect(res.plates.length).toBeLessThanOrEqual(6);
    expect(res.aiPlannerUrl).toBe('/ai-planner?porsi=100&budget=3500000');
    expect(formatRupiah(35000)).toBe('Rp 35.000');
  });

  it('menangani query param AIPlanner valid (termasuk Hemat Rp25rb) maupun rusak/ekstrem', () => {
    expect(parsePlannerQueryParams('?porsi=100&budget=2500000')).toEqual({ pax: 100, budgetPerPax: 25000 });
    expect(parsePlannerQueryParams('?porsi=abc&budget=-500')).toEqual({});
    expect(parsePlannerQueryParams('?porsi=0&budget=999999999')).toEqual({});
    expect(parsePlannerQueryParams('?porsi=5000&budget=900000000')).toEqual({ pax: 1000, budgetPerPax: 120000 });
    expect(parsePlannerQueryParams('?porsi=50&budget=100000')).toEqual({ pax: 50, budgetPerPax: 25000 });
  });

  it('menghitung budgetPerPax menggunakan porsi asli (bukan porsi ter-clamp) dan menangani budget non-numerik', () => {
    // 125.000.000 / 5000 = Rp 25.000/porsi (bukan 125.000.000 / 1000 = 120.000!)
    expect(parsePlannerQueryParams('?porsi=5000&budget=125000000')).toEqual({
      pax: 1000,
      budgetPerPax: 25000,
    });
    // 300.000 / 5 = Rp 60.000/porsi
    expect(parsePlannerQueryParams('?porsi=5&budget=300000')).toEqual({
      pax: 10,
      budgetPerPax: 60000,
    });
    expect(parsePlannerQueryParams('?porsi=100&budget=abc')).toEqual({ pax: 100 });
  });
});

describe('editorialLogic — Final Review Regression Guards', () => {
  it('menjaga label kategori asli untuk snack_box/minuman/lainnya, menyaring REJECTED/tersedia=false/duplikat/whitespace fotoUrl', () => {
    const mockApi: CateringPlan[] = [
      {
        id: 'snack-1',
        vendorId: 'v1',
        nama: 'Snack Box Premium',
        harga: 22000,
        kategori: 'snack_box',
        tags: [],
        tersedia: true,
        fotoUrl: '   ',
        vendor: { id: 'v1', namaToko: 'Kue Nusantara', statusVerifikasi: 'APPROVED' },
      },
      {
        id: 'snack-1', // duplikat
        vendorId: 'v1',
        nama: 'Snack Box Duplikat',
        harga: 22000,
        kategori: 'snack_box',
        tags: [],
        tersedia: true,
        fotoUrl: null,
        vendor: { id: 'v1', namaToko: 'Kue Nusantara', statusVerifikasi: 'APPROVED' },
      },
      {
        id: 'rej-1',
        vendorId: 'v2',
        nama: 'Menu Rejected',
        harga: 25000,
        kategori: 'minuman',
        tags: [],
        tersedia: true,
        fotoUrl: null,
        vendor: { id: 'v2', namaToko: 'Toko Ditolak', statusVerifikasi: 'REJECTED' },
      },
      {
        id: 'off-1',
        vendorId: 'v1',
        nama: 'Menu Nonaktif',
        harga: 25000,
        kategori: 'nasi_kotak',
        tags: [],
        tersedia: false,
        fotoUrl: null,
        vendor: { id: 'v1', namaToko: 'Kue Nusantara', statusVerifikasi: 'APPROVED' },
      },
    ];
    const merged = mergeApprovedMenus(mockApi, CURATED_WEEKLY_MENUS, 6);
    expect(merged).toHaveLength(6);
    expect(merged[0].id).toBe('snack-1');
    expect(merged[0].categoryLabel).toBe('Snack Box');
    expect(merged[0].isLivePhoto).toBe(false);
    expect(merged[0].plateImage).toBe('/images/plates/kamis-sate.png');
    expect(merged.some((m) => m.id === 'rej-1')).toBe(false);
    expect(merged.some((m) => m.id === 'off-1')).toBe(false);
    expect(new Set(merged.map((m) => m.id)).size).toBe(6);
  });

  it('menghentikan auto-cycle Hero saat pengguna mengklik (isPaused=true) bahkan ketika ?reanimate=1 aktif', () => {
    expect(shouldAutoCycle({ reduced: false, reanimateActive: true, isPaused: true, isHovering: false })).toBe(false);
    expect(shouldAutoCycle({ reduced: false, reanimateActive: true, isPaused: false, isHovering: true })).toBe(true);
    expect(shouldAutoCycle({ reduced: false, reanimateActive: false, isPaused: false, isHovering: true })).toBe(false);
    expect(shouldAutoCycle({ reduced: true, reanimateActive: true, isPaused: false, isHovering: false })).toBe(false);
  });

  it('menjaga posisi piring HowItWorks tetap terpusat (50%) pada layar mobile dan glide horizontal pada desktop', () => {
    expect(getGlideLeftPercent(0, false)).toBe('50%');
    expect(getGlideLeftPercent(2, false)).toBe('50%');
    expect(getGlideLeftPercent(0, true)).toBe('16.67%');
    expect(getGlideLeftPercent(1, true)).toBe('50%');
    expect(getGlideLeftPercent(2, true)).toBe('83.33%');
  });

  it('memetakan scroll progress (0..1) ke langkah aktif 0, 1, 2 secara akurat', () => {
    expect(computeScrollStep(-0.1)).toBe(0);
    expect(computeScrollStep(0)).toBe(0);
    expect(computeScrollStep(0.33)).toBe(0);
    expect(computeScrollStep(0.34)).toBe(1);
    expect(computeScrollStep(0.67)).toBe(1);
    expect(computeScrollStep(0.68)).toBe(2);
    expect(computeScrollStep(1.2)).toBe(2);
  });
});
