import type { CateringPlan, MenuItem } from '../types';

export type CatalogAreaId = 'all' | 'jaksel' | 'jakpus' | 'jakbar' | 'bsd' | 'bekasi';
export type CatalogSortBy = 'relevance' | 'price-asc' | 'price-desc' | 'rating' | 'calories';
export type CatalogPaxRange = 'all' | '10-25' | '25-100' | '100+';

export interface ExtendedMenuItem extends MenuItem {
  vendor: string;
  minPax?: number;
  badge?: string;
  packaging?: string;
  halalLabel: string;
  leadTime?: string;
  ingredients?: string[];
  allergens?: string[];
  protein?: number;
  carbs?: number;
  fat?: number;
  isHalal: boolean;
  noMsg: boolean;
  isLowCalorie: boolean;
  isVegetarian: boolean;
  coverageAreas: CatalogAreaId[];
  vendorAddress?: string | null;
  isLiveApi?: boolean;
}

export interface CatalogFilterState {
  category: string;
  area: CatalogAreaId;
  search: string;
  maxBudget: number;
  paxRange: CatalogPaxRange;
  filterHalal: boolean;
  filterNoMsg: boolean;
  filterLowCal: boolean;
  filterVegetarian: boolean;
  sortBy: CatalogSortBy;
}

export const CATALOG_AREAS: ReadonlyArray<{ id: CatalogAreaId; label: string }> = [
  { id: 'all', label: 'Semua Area Jabodetabek' },
  { id: 'jaksel', label: 'Jakarta Selatan (SCBD, Kemang, Kuningan)' },
  { id: 'jakpus', label: 'Jakarta Pusat (Thamrin, Menteng, Sudirman)' },
  { id: 'jakbar', label: 'Jakarta Barat (Puri, Kebon Jeruk, Tomang)' },
  { id: 'bsd', label: 'Tangerang & BSD City (Serpong, Karawaci)' },
  { id: 'bekasi', label: 'Bekasi & Cikarang (Summarecon, GIIC)' },
];

const CATEGORY_PLATE_BG: Record<string, string> = {
  nusantara: '#E64A21',
  bento: '#F2992E',
  healthy: '#C8E29D',
  snack: '#C9B48B',
  live: '#1E3C22',
  western: '#F5B88E',
};

const AREA_KEYWORDS: Record<Exclude<CatalogAreaId, 'all'>, readonly string[]> = {
  jaksel: ['selatan', 'scbd', 'kuningan', 'kemang', 'cilandak', 'senopati', 'kebayoran', 'mampang'],
  jakpus: ['pusat', 'thamrin', 'menteng', 'sudirman', 'monas', 'sahid', 'tanah abang'],
  jakbar: ['barat', 'puri', 'kebon jeruk', 'tomang', 'slipi', 'grogol'],
  bsd: ['tangerang', 'bsd', 'serpong', 'karawaci', 'bintaro', 'alam sutera'],
  bekasi: ['bekasi', 'summarecon', 'cikarang', 'harapan indah', 'giic'],
};

export function getCategoryPlateBg(category: MenuItem['category'] | string): string {
  return CATEGORY_PLATE_BG[(category || '').toLowerCase()] || '#E64A21';
}

export function matchesDeliveryArea(
  item: Pick<ExtendedMenuItem, 'coverageAreas' | 'vendorAddress'>,
  area: CatalogAreaId
): boolean {
  if (area === 'all') return true;
  if (item.coverageAreas.includes('all') || item.coverageAreas.includes(area)) {
    return true;
  }
  const addr = (item.vendorAddress || '').toLowerCase().trim();
  if (!addr) return false;
  return AREA_KEYWORDS[area].some((kw) => addr.includes(kw));
}

function normalizePlanCategory(kategori?: string | null): MenuItem['category'] {
  const lower = (kategori || '').toLowerCase();
  if (lower === 'nasi_kotak' || lower === 'bento') return 'bento';
  if (lower === 'diet_sehat' || lower === 'healthy') return 'healthy';
  if (lower === 'snack_box' || lower === 'snack') return 'snack';
  if (lower === 'live') return 'live';
  if (lower === 'western') return 'western';
  return 'nusantara';
}

function deriveAreasFromAddress(address?: string | null): CatalogAreaId[] {
  const addr = (address || '').toLowerCase();
  if (!addr) return ['all'];
  const matched = (Object.keys(AREA_KEYWORDS) as Array<Exclude<CatalogAreaId, 'all'>>).filter(
    (area) => AREA_KEYWORDS[area].some((kw) => addr.includes(kw))
  );
  return matched.length > 0 ? matched : ['all'];
}

export function mapCateringPlanToCatalogItem(plan: CateringPlan): ExtendedMenuItem {
  const category = normalizePlanCategory(plan.kategori);
  const tags = Array.isArray(plan.tags) ? plan.tags : [];
  const lowerTags = tags.map((t) => t.toLowerCase());
  const vendorAddress = plan.vendor?.alamat || null;

  return {
    id: plan.id,
    name: plan.nama,
    category,
    description:
      plan.deskripsi ||
      `Paket katering siap pesan dari ${plan.vendor?.namaToko || 'mitra dapur Saji.AI'}.`,
    price: plan.harga,
    rating: plan.vendor?.ratingRataRata || 4.8,
    calories: category === 'healthy' ? 460 : category === 'snack' ? 350 : 620,
    protein: 34,
    carbs: 68,
    fat: 20,
    image: plan.fotoUrl?.trim() || '/images/katalog-nasikotak.jpg',
    vendor: plan.vendor?.namaToko || 'Mitra Dapur Saji.AI',
    badge: plan.tersedia ? 'Tersedia' : 'Pre-Order',
    packaging: 'Kemasan Food-Grade Tertutup',
    halalLabel: 'Data Mitra Dapur Terverifikasi',
    leadTime: 'Konfirmasi H-1',
    ingredients: tags.length > 0 ? tags : ['Bahan segar pilihan', 'Bumbu rempah alami'],
    allergens: [],
    isHalal: true,
    noMsg: lowerTags.some((t) => t.includes('no msg') || t.includes('tanpa msg')),
    isLowCalorie: category === 'healthy' || lowerTags.some((t) => t.includes('diet') || t.includes('rendah kalori')),
    isVegetarian: lowerTags.some((t) => t.includes('veg') || t.includes('plant')),
    coverageAreas: deriveAreasFromAddress(vendorAddress),
    vendorAddress,
    isLiveApi: true,
  };
}

export function filterAndSortCatalog(
  items: ExtendedMenuItem[],
  filters: CatalogFilterState
): ExtendedMenuItem[] {
  const q = filters.search.trim().toLowerCase();

  return items
    .filter((dish) => {
      if (filters.category !== 'all' && dish.category !== filters.category) {
        return false;
      }
      if (!matchesDeliveryArea(dish, filters.area)) {
        return false;
      }
      if (dish.price > filters.maxBudget) {
        return false;
      }
      const effectiveMinPax = dish.minPax ?? 1;
      if (filters.paxRange === '10-25' && effectiveMinPax > 25) {
        return false;
      }
      if (filters.paxRange === '25-100' && effectiveMinPax > 100) {
        return false;
      }
      if (filters.filterHalal && !dish.isHalal) return false;
      if (filters.filterNoMsg && !dish.noMsg) return false;
      if (filters.filterLowCal && !dish.isLowCalorie) return false;
      if (filters.filterVegetarian && !dish.isVegetarian) return false;

      if (q) {
        const matchName = dish.name.toLowerCase().includes(q);
        const matchVendor = dish.vendor.toLowerCase().includes(q);
        const matchDesc = dish.description.toLowerCase().includes(q);
        const matchIng = dish.ingredients?.some((ing) => ing.toLowerCase().includes(q)) || false;
        if (!matchName && !matchVendor && !matchDesc && !matchIng) {
          return false;
        }
      }

      return true;
    })
    .sort((a, b) => {
      if (filters.sortBy === 'price-asc') return a.price - b.price;
      if (filters.sortBy === 'price-desc') return b.price - a.price;
      if (filters.sortBy === 'rating') return b.rating - a.rating;
      if (filters.sortBy === 'calories') return (a.calories || 999) - (b.calories || 999);
      return 0;
    });
}
