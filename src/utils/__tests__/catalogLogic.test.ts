import { describe, expect, it } from 'vitest';
import {
  filterAndSortCatalog,
  getCategoryPlateBg,
  mapCateringPlanToCatalogItem,
  matchesDeliveryArea,
  type ExtendedMenuItem,
} from '../catalogLogic';

const sampleItems: ExtendedMenuItem[] = [
  {
    id: 'm1',
    name: 'Nasi Liwet Komplit',
    category: 'nusantara',
    description: 'Nasi liwet teri dan ayam suwir.',
    price: 38000,
    rating: 4.8,
    calories: 620,
    image: '/images/katalog-liwet.jpg',
    vendor: 'Dapur Kemang',
    halalLabel: 'Standar Halal & Kemasan Higienis (Data Kurasi)',
    isHalal: true,
    noMsg: true,
    isLowCalorie: false,
    isVegetarian: false,
    coverageAreas: ['jaksel', 'jakpus'],
  },
  {
    id: 'm2',
    name: 'Quinoa Salad Bowl',
    category: 'healthy',
    description: 'Quinoa organik rendah kalori.',
    price: 42000,
    rating: 5.0,
    calories: 440,
    image: '/images/katalog-quinoa.jpg',
    vendor: 'NutriPlate BSD',
    halalLabel: 'Standar Halal & Kemasan Higienis (Data Kurasi)',
    isHalal: true,
    noMsg: true,
    isLowCalorie: true,
    isVegetarian: true,
    coverageAreas: ['bsd'],
  },
  {
    id: 'm3',
    name: 'Prasmanan Akbar 100 Pax',
    category: 'nusantara',
    description: 'Setup prasmanan lengkap untuk acara besar.',
    price: 65000,
    rating: 4.9,
    calories: 740,
    minPax: 100,
    image: '/images/katalog-liwet.jpg',
    vendor: 'Larasati Royal Catering',
    halalLabel: 'Standar Halal & Kemasan Higienis (Data Kurasi)',
    isHalal: true,
    noMsg: true,
    isLowCalorie: false,
    isVegetarian: false,
    coverageAreas: ['jaksel', 'jakpus', 'bekasi'],
  },
];

describe('catalogLogic', () => {
  it('maps each category to its semantic editorial backdrop color', () => {
    expect(getCategoryPlateBg('nusantara')).toBe('#E64A21');
    expect(getCategoryPlateBg('bento')).toBe('#F2992E');
    expect(getCategoryPlateBg('healthy')).toBe('#C8E29D');
    expect(getCategoryPlateBg('snack')).toBe('#C9B48B');
    expect(getCategoryPlateBg('live')).toBe('#1E3C22');
  });

  it('matches delivery areas via coverageAreas and vendor address aliases', () => {
    expect(matchesDeliveryArea({ coverageAreas: ['bsd'] }, 'all')).toBe(true);
    expect(matchesDeliveryArea({ coverageAreas: ['jaksel'] }, 'jaksel')).toBe(true);
    expect(matchesDeliveryArea({ coverageAreas: ['jaksel'] }, 'bekasi')).toBe(false);
    expect(
      matchesDeliveryArea({ coverageAreas: [], vendorAddress: 'SCBD Sudirman Lt. 10' }, 'jaksel')
    ).toBe(true);
    expect(
      matchesDeliveryArea({ coverageAreas: [], vendorAddress: 'Jl. Gading Serpong Raya' }, 'bsd')
    ).toBe(true);
    expect(
      matchesDeliveryArea({ coverageAreas: [], vendorAddress: null }, 'jaksel')
    ).toBe(false);
  });

  it('filters by area, budget, pax, diet, search, and sorts correctly', () => {
    const res = filterAndSortCatalog(sampleItems, {
      category: 'all',
      area: 'bsd',
      search: 'quinoa',
      maxBudget: 50000,
      paxRange: 'all',
      filterHalal: true,
      filterNoMsg: true,
      filterLowCal: true,
      filterVegetarian: true,
      sortBy: 'price-asc',
    });
    expect(res.map((d) => d.id)).toEqual(['m2']);

    const byPriceDesc = filterAndSortCatalog(sampleItems, {
      category: 'all',
      area: 'all',
      search: '',
      maxBudget: 150000,
      paxRange: 'all',
      filterHalal: true,
      filterNoMsg: false,
      filterLowCal: false,
      filterVegetarian: false,
      sortBy: 'price-desc',
    });
    expect(byPriceDesc.map((d) => d.id)).toEqual(['m3', 'm2', 'm1']);
  });

  it('maps live CateringPlan with honest fallback and normalized area', () => {
    const mapped = mapCateringPlanToCatalogItem({
      id: 'live-1',
      vendorId: 'v1',
      nama: 'Bento Ayam Madu',
      harga: 45000,
      kategori: 'nasi_kotak',
      tags: ['vegetarian'],
      tersedia: true,
      vendor: { id: 'v1', namaToko: 'Dapur Thamrin', alamat: 'Jl. MH Thamrin, Jakarta Pusat' },
    });
    expect(mapped.category).toBe('bento');
    expect(mapped.isVegetarian).toBe(true);
    expect(mapped.noMsg).toBe(false);
    expect(mapped.isLiveApi).toBe(true);
    expect(matchesDeliveryArea(mapped, 'jakpus')).toBe(true);
    expect(matchesDeliveryArea(mapped, 'bekasi')).toBe(false);

    const taggedNoMsg = mapCateringPlanToCatalogItem({
      id: 'live-2',
      vendorId: 'v1',
      nama: 'Soto Organik',
      harga: 48000,
      kategori: 'prasmanan',
      tags: ['Tanpa MSG'],
      tersedia: true,
    });
    expect(taggedNoMsg.noMsg).toBe(true);
  });

  it('filters paxRange consistently as minimum-order eligibility without dropping 30-40 pax buffets on 100+', () => {
    const withStall: ExtendedMenuItem[] = [
      ...sampleItems,
      {
        id: 'm4',
        name: 'Sate Live Stall',
        category: 'live',
        description: 'Live cooking stall.',
        price: 46000,
        rating: 4.9,
        calories: 610,
        minPax: 40,
        image: '/images/plates/kamis-sate.png',
        vendor: 'Sate Cak Nur',
        halalLabel: 'Data Kurasi',
        isHalal: true,
        noMsg: true,
        isLowCalorie: false,
        isVegetarian: false,
        coverageAreas: ['all'],
      },
    ];
    const baseFilters = {
      category: 'all',
      area: 'all' as const,
      search: '',
      maxBudget: 150000,
      filterHalal: true,
      filterNoMsg: false,
      filterLowCal: false,
      filterVegetarian: false,
      sortBy: 'relevance' as const,
    };

    expect(
      filterAndSortCatalog(withStall, { ...baseFilters, paxRange: '10-25' }).map((d) => d.id)
    ).toEqual(['m1', 'm2']);
    expect(
      filterAndSortCatalog(withStall, { ...baseFilters, paxRange: '25-100' }).map((d) => d.id)
    ).toEqual(['m1', 'm2', 'm3', 'm4']);
    expect(
      filterAndSortCatalog(withStall, { ...baseFilters, paxRange: '100+' }).map((d) => d.id)
    ).toEqual(['m1', 'm2', 'm3', 'm4']);
  });
});
