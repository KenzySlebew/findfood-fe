import type { CateringPlan, MenuItem } from '../types';
import {
  CARD_BACKDROP_SEQUENCE,
  DAILY_HERO_MENUS,
  SIMULATOR_TIERS,
  type EditorialCategoryFilter,
  type EditorialMenuCard,
  type SimulatorTierId,
} from '../data/editorialLandingData';

const CATEGORY_LABELS: Record<string, string> = {
  nasi_kotak: 'Nasi Kotak',
  prasmanan: 'Prasmanan',
  diet_sehat: 'Diet Sehat',
  tumpeng: 'Tumpeng',
  snack_box: 'Snack Box',
  minuman: 'Minuman',
  lainnya: 'Paket Khusus',
};

const CATEGORY_FALLBACK_PLATES: Record<string, string> = {
  nasi_kotak: '/images/plates/senin-liwet.png',
  prasmanan: '/images/plates/selasa-soto.png',
  diet_sehat: '/images/plates/rabu-salmon.png',
  tumpeng: '/images/plates/sabtu-tumpeng.png',
  snack_box: '/images/plates/kamis-sate.png',
  minuman: '/images/plates/minggu-iga.png',
};

export function isReanimateMode(search: string): boolean {
  const params = new URLSearchParams(search);
  return params.get('reanimate') === '1';
}

/**
 * Memetakan Date.getDay() (0=Minggu, 1=Senin..6=Sabtu) ke indeks 0=Senin..6=Minggu.
 * Jika ?reanimate=1 aktif, selalu mulai di indeks 0 (Senin) agar deterministik.
 */
export function getInitialDayIndex(now: Date, search: string): number {
  if (isReanimateMode(search)) {
    return 0;
  }
  const jsDay = now.getDay(); // 0 = Sunday, 1 = Monday ... 6 = Saturday
  return jsDay === 0 ? 6 : jsDay - 1;
}

export function wrapDayIndex(index: number, total = 7): number {
  if (total <= 0) return 0;
  return ((index % total) + total) % total;
}

export function shouldAutoCycle(opts: {
  reduced: boolean;
  reanimateActive: boolean;
  isPaused: boolean;
  isHovering: boolean;
}): boolean {
  if (opts.reduced || opts.isPaused) return false;
  if (!opts.reanimateActive && opts.isHovering) return false;
  return true;
}

const DESKTOP_GLIDE_LEFT = ['16.67%', '50%', '83.33%'] as const;

export function getGlideLeftPercent(step: number, isDesktop: boolean): string {
  if (!isDesktop) return '50%';
  const safe = Math.min(DESKTOP_GLIDE_LEFT.length - 1, Math.max(0, Math.round(step)));
  return DESKTOP_GLIDE_LEFT[safe];
}

export function computeScrollStep(progress: number): number {
  const clamped = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));
  if (clamped < 0.34) return 0;
  if (clamped < 0.68) return 1;
  return 2;
}

export function getPlateFallbackByCategory(kategori?: string | null): string {
  if (!kategori) return '/images/plates/senin-liwet.png';
  return CATEGORY_FALLBACK_PLATES[kategori.toLowerCase()] || '/images/plates/senin-liwet.png';
}

function normalizeEditorialCategory(
  kategori?: string | null
): Exclude<EditorialCategoryFilter, 'semua'> {
  const lower = (kategori || '').toLowerCase();
  if (lower === 'prasmanan' || lower === 'diet_sehat' || lower === 'tumpeng' || lower === 'nasi_kotak') {
    return lower;
  }
  return 'nasi_kotak';
}

function mapCategoryToCartCategory(
  kategori: Exclude<EditorialCategoryFilter, 'semua'>
): MenuItem['category'] {
  if (kategori === 'diet_sehat') return 'healthy';
  if (kategori === 'nasi_kotak') return 'bento';
  return 'nusantara';
}

/**
 * Menyaring hanya menu tersedia dari vendor berstatus APPROVED,
 * lalu melengkapi hingga `limit` kartu dari fallbackMenus tanpa duplikasi ID.
 */
export function mergeApprovedMenus(
  apiMenus: CateringPlan[] | null | undefined,
  fallbackMenus: EditorialMenuCard[],
  limit = 6
): EditorialMenuCard[] {
  const approvedLive: EditorialMenuCard[] = [];
  const seenIds = new Set<string>();

  if (Array.isArray(apiMenus)) {
    for (const plan of apiMenus) {
      if (!plan.tersedia) continue;
      if (plan.vendor?.statusVerifikasi !== 'APPROVED') continue;
      if (seenIds.has(plan.id)) continue;

      const rawCat = (plan.kategori || '').toLowerCase();
      const normalizedCat = normalizeEditorialCategory(plan.kategori);
      const displayCategoryLabel = CATEGORY_LABELS[rawCat] || CATEGORY_LABELS[normalizedCat];
      const fallbackImg = getPlateFallbackByCategory(plan.kategori);
      const trimmedPhoto = plan.fotoUrl?.trim() || '';
      const hasLivePhoto = trimmedPhoto.length > 0;
      const backdropHex =
        CARD_BACKDROP_SEQUENCE[approvedLive.length % CARD_BACKDROP_SEQUENCE.length];

      seenIds.add(plan.id);
      approvedLive.push({
        id: plan.id,
        name: plan.nama,
        vendorName: plan.vendor?.namaToko || 'Mitra Saji.AI',
        kategori: normalizedCat,
        categoryLabel: displayCategoryLabel,
        harga: plan.harga,
        prepTime: 'Siap H-1',
        minPortion: 20,
        backdropHex,
        plateImage: hasLivePhoto ? trimmedPhoto : fallbackImg,
        fallbackPlateImage: fallbackImg,
        isLivePhoto: hasLivePhoto,
        cartItem: {
          id: plan.id,
          name: plan.nama,
          category: mapCategoryToCartCategory(normalizedCat),
          description: plan.deskripsi || `Paket ${displayCategoryLabel} dari ${plan.vendor?.namaToko || 'Mitra Saji.AI'}.`,
          price: plan.harga,
          rating: plan.vendor?.ratingRataRata || 4.9,
          calories: 600,
          image: hasLivePhoto ? trimmedPhoto : fallbackImg,
          tag: displayCategoryLabel,
        },
      });

      if (approvedLive.length >= limit) break;
    }
  }

  const result = [...approvedLive];
  for (const fallback of fallbackMenus) {
    if (result.length >= limit) break;
    if (seenIds.has(fallback.id)) continue;
    seenIds.add(fallback.id);
    result.push({
      ...fallback,
      backdropHex: CARD_BACKDROP_SEQUENCE[result.length % CARD_BACKDROP_SEQUENCE.length],
    });
  }

  return result;
}

export function filterEditorialMenus(
  menus: EditorialMenuCard[],
  category: EditorialCategoryFilter
): EditorialMenuCard[] {
  if (category === 'semua') return menus;
  return menus.filter((m) => m.kategori === category);
}

export interface SimulatorPlatePosition {
  id: number;
  xPct: number;
  yPct: number;
  angleDeg: number;
  image: string;
}

export interface SimulatorResult {
  portions: number;
  tierId: SimulatorTierId;
  pricePerPortion: number;
  totalBudget: number;
  plateCount: number;
  plates: SimulatorPlatePosition[];
  aiPlannerUrl: string;
}

export function computeSimulatorState(
  portions: number,
  tierId: SimulatorTierId
): SimulatorResult {
  const safePortions = Math.max(20, Math.round(portions));
  const tier = SIMULATOR_TIERS.find((t) => t.id === tierId) || SIMULATOR_TIERS[1];
  const pricePerPortion = tier.pricePerPortion;
  const totalBudget = safePortions * pricePerPortion;

  // Map portion tiers (20, 50, 100, 200, 500) -> 2..6 representative plates on circular table
  let plateCount = 2;
  if (safePortions >= 500) plateCount = 6;
  else if (safePortions >= 200) plateCount = 5;
  else if (safePortions >= 100) plateCount = 4;
  else if (safePortions >= 50) plateCount = 3;

  const radiusPct = 32;
  const startAngleDeg = -35;
  const plates: SimulatorPlatePosition[] = Array.from({ length: plateCount }, (_, i) => {
    const angleDeg = startAngleDeg + (360 / plateCount) * i;
    const rad = (angleDeg * Math.PI) / 180;
    const xPct = Number((50 + radiusPct * Math.cos(rad)).toFixed(2));
    const yPct = Number((50 + radiusPct * Math.sin(rad)).toFixed(2));
    return {
      id: i + 1,
      xPct,
      yPct,
      angleDeg,
      image: DAILY_HERO_MENUS[i % DAILY_HERO_MENUS.length].plateImage,
    };
  });

  return {
    portions: safePortions,
    tierId: tier.id,
    pricePerPortion,
    totalBudget,
    plateCount,
    plates,
    aiPlannerUrl: `/ai-planner?porsi=${safePortions}&budget=${totalBudget}`,
  };
}

/**
 * Parsing pasif query params `/ai-planner?porsi=100&budget=3500000`
 * Clamp aman ke pax [10..1000] dan budgetPerPax [25000..120000] kelipatan 2500.
 */
export function parsePlannerQueryParams(search: string): {
  pax?: number;
  budgetPerPax?: number;
} {
  const params = new URLSearchParams(search);
  const rawPorsi = params.get('porsi');
  const rawBudget = params.get('budget');

  if (!rawPorsi && !rawBudget) return {};

  const parsedPorsi = rawPorsi !== null ? Number(rawPorsi) : NaN;
  const parsedBudget = rawBudget !== null ? Number(rawBudget) : NaN;

  if (!Number.isFinite(parsedPorsi) || parsedPorsi <= 0) {
    return {};
  }

  const clampedPax = Math.min(1000, Math.max(10, Math.round(parsedPorsi)));
  const result: { pax?: number; budgetPerPax?: number } = { pax: clampedPax };

  if (Number.isFinite(parsedBudget) && parsedBudget > 0) {
    const rawPerPax = parsedBudget / parsedPorsi;
    const roundedStep = Math.round(rawPerPax / 2500) * 2500;
    result.budgetPerPax = Math.min(120000, Math.max(25000, roundedStep));
  }

  return result;
}

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rp ${safe.toLocaleString('id-ID')}`;
}
