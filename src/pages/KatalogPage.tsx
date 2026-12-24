import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  MapPin,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Star,
  Store,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import type { MenuItem, User, VendorDetail } from '../types';
import { api } from '../services/api';
import { EditorialNavbar } from '../components/landing/EditorialNavbar';
import { EditorialFooter } from '../components/landing/EditorialFooter';
import { DishQuickViewModal, VendorProfileModal } from '../components/katalog/KatalogModals';
import { CURATED_KATALOG_DISHES, KATALOG_CATEGORY_TABS } from '../data/katalogData';
import {
  CATALOG_AREAS,
  filterAndSortCatalog,
  getCategoryPlateBg,
  mapCateringPlanToCatalogItem,
  type CatalogAreaId,
  type CatalogPaxRange,
  type CatalogSortBy,
  type ExtendedMenuItem,
} from '../utils/catalogLogic';
import { formatRupiah } from '../utils/editorialLogic';

export type { ExtendedMenuItem };

interface KatalogPageProps {
  user?: User | null;
  onOpenAuth?: (tab?: 'login' | 'register') => void;
  onLogout?: () => void;
  onAddToCart: (dish: MenuItem) => void;
  cartItemCount: number;
  cartSubtotal: number;
  onOpenCart?: () => void;
}

export const KatalogPage: React.FC<KatalogPageProps> = ({
  user = null,
  onOpenAuth = () => {},
  onLogout = () => {},
  onAddToCart,
  cartItemCount,
  cartSubtotal,
  onOpenCart = () => {},
}) => {
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get('search') || '';

  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState(urlSearch);
  const [selectedArea, setSelectedArea] = useState<CatalogAreaId>('all');
  const [budgetRange, setBudgetRange] = useState(150000);
  const [selectedPaxRange, setSelectedPaxRange] = useState<CatalogPaxRange>('all');
  const [sortBy, setSortBy] = useState<CatalogSortBy>('relevance');

  const [filterHalal, setFilterHalal] = useState(true);
  const [filterNoMsg, setFilterNoMsg] = useState(false);
  const [filterLowCal, setFilterLowCal] = useState(false);
  const [filterVegetarian, setFilterVegetarian] = useState(false);

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());

  const [quickViewDish, setQuickViewDish] = useState<ExtendedMenuItem | null>(null);
  const [modalQty, setModalQty] = useState(1);

  const [apiDishes, setApiDishes] = useState<ExtendedMenuItem[]>([]);
  const [isLoadingApi, setIsLoadingApi] = useState(false);
  const [isApiOnline, setIsApiOnline] = useState(false);
  const [selectedVendorDetail, setSelectedVendorDetail] = useState<VendorDetail | null>(null);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) {
      setSearchQuery(q);
      setCurrentPage(1);
    }
  }, [searchParams]);

  useEffect(() => {
    let isMounted = true;
    setIsLoadingApi(true);
    api
      .getMenus({
        search: searchQuery || undefined,
        limit: 50,
      })
      .then((res) => {
        if (!isMounted) return;
        setIsApiOnline(true);
        if (res.data?.menus && res.data.menus.length > 0) {
          setApiDishes(res.data.menus.map(mapCateringPlanToCatalogItem));
        } else {
          setApiDishes([]);
        }
      })
      .catch(() => {
        if (!isMounted) return;
        setIsApiOnline(false);
      })
      .finally(() => {
        if (isMounted) setIsLoadingApi(false);
      });
    return () => {
      isMounted = false;
    };
  }, [searchQuery]);

  const combinedDishes = useMemo(() => {
    if (apiDishes.length > 0) {
      const apiIds = new Set(apiDishes.map((d) => d.id));
      const remaining = CURATED_KATALOG_DISHES.filter((d) => !apiIds.has(d.id));
      return [...apiDishes, ...remaining];
    }
    return CURATED_KATALOG_DISHES;
  }, [apiDishes]);

  const filteredDishes = useMemo(
    () =>
      filterAndSortCatalog(combinedDishes, {
        category: activeFilter,
        area: selectedArea,
        search: searchQuery,
        maxBudget: budgetRange,
        paxRange: selectedPaxRange,
        filterHalal,
        filterNoMsg,
        filterLowCal,
        filterVegetarian,
        sortBy,
      }),
    [
      combinedDishes,
      activeFilter,
      selectedArea,
      searchQuery,
      budgetRange,
      selectedPaxRange,
      filterHalal,
      filterNoMsg,
      filterLowCal,
      filterVegetarian,
      sortBy,
    ]
  );

  const totalPages = Math.max(1, Math.ceil(filteredDishes.length / itemsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedDishes = useMemo(() => {
    const start = (safeCurrentPage - 1) * itemsPerPage;
    return filteredDishes.slice(start, start + itemsPerPage);
  }, [filteredDishes, safeCurrentPage, itemsPerPage]);

  const activeFilterCount =
    (activeFilter !== 'all' ? 1 : 0) +
    (selectedArea !== 'all' ? 1 : 0) +
    (budgetRange < 150000 ? 1 : 0) +
    (selectedPaxRange !== 'all' ? 1 : 0) +
    (filterNoMsg ? 1 : 0) +
    (filterLowCal ? 1 : 0) +
    (filterVegetarian ? 1 : 0);

  const handleAdd = (dish: MenuItem) => {
    onAddToCart(dish);
    setAddedIds((prev) => new Set(prev).add(dish.id));
    setTimeout(() => {
      setAddedIds((prev) => {
        const next = new Set(prev);
        next.delete(dish.id);
        return next;
      });
    }, 1200);
  };

  const handleAddMultiple = (dish: ExtendedMenuItem, qty: number) => {
    for (let i = 0; i < qty; i++) {
      onAddToCart(dish);
    }
  };

  const handleOpenVendor = async (vendorName: string) => {
    try {
      const res = await api.getVendors({ search: vendorName, limit: 1 });
      const foundVendor = res.data?.vendors?.[0];
      if (foundVendor) {
        const detailRes = await api.getVendorDetail(foundVendor.id);
        setSelectedVendorDetail(detailRes.data || null);
        return;
      }
    } catch {
      // Fallback to curated vendor info
    }
    const matchingDish = combinedDishes.find((d) => d.vendor === vendorName);
    setSelectedVendorDetail({
      id: 'v_fallback',
      namaToko: vendorName,
      alamat: matchingDish?.vendorAddress || 'Area Jabodetabek',
      nomorTelepon: null,
      statusVerifikasi: 'APPROVED',
      ratingRataRata: matchingDish?.rating || 4.8,
    });
  };

  const handleResetFilters = () => {
    setActiveFilter('all');
    setSearchQuery('');
    setSelectedArea('all');
    setBudgetRange(150000);
    setSelectedPaxRange('all');
    setSortBy('relevance');
    setFilterHalal(true);
    setFilterNoMsg(false);
    setFilterLowCal(false);
    setFilterVegetarian(false);
    setCurrentPage(1);
  };

  const renderFilterControls = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-[#152D18]/12">
        <span className="ed-font-display font-bold text-lg text-[#152D18]">Filter Menu</span>
        <button
          type="button"
          onClick={handleResetFilters}
          className="text-[13px] font-bold text-[#C83814] underline ed-focus-dark"
        >
          Reset
        </button>
      </div>

      {/* Budget Range */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-[13px]">
          <label htmlFor="katalog-budget-slider" className="font-bold text-[#152D18]">
            Maksimal per porsi
          </label>
          <span className="font-bold text-[#152D18] bg-[#C8E29D] px-2.5 py-0.5 rounded-full ed-tabular">
            {formatRupiah(budgetRange)}
          </span>
        </div>
        <input
          id="katalog-budget-slider"
          type="range"
          min={25000}
          max={150000}
          step={5000}
          value={budgetRange}
          onChange={(e) => {
            setBudgetRange(Number(e.target.value));
            setCurrentPage(1);
          }}
          className="w-full accent-[#152D18] h-2 bg-[#F5F0E3] rounded-full ed-focus-dark"
        />
        <div className="flex justify-between text-[12px] text-[#465445] ed-tabular">
          <span>Rp 25.000</span>
          <span>Rp 150.000</span>
        </div>
      </div>

      {/* Minimum Pax */}
      <div className="space-y-2.5 pt-4 border-t border-[#152D18]/12">
        <span className="text-[13px] font-bold text-[#152D18] block">Kapasitas Pesanan (Pax)</span>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { id: 'all', label: 'Semua' },
              { id: '10-25', label: '10 - 25' },
              { id: '25-100', label: '25 - 100' },
              { id: '100+', label: '100+' },
            ] as ReadonlyArray<{ id: CatalogPaxRange; label: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={selectedPaxRange === item.id}
              onClick={() => {
                setSelectedPaxRange(item.id);
                setCurrentPage(1);
              }}
              className={`min-h-[40px] rounded-[12px] text-[13px] font-semibold transition-colors ed-focus-dark ${
                selectedPaxRange === item.id
                  ? 'bg-[#152D18] text-[#FAF6EC]'
                  : 'bg-[#F5F0E3] text-[#152D18] hover:bg-[#C8E29D]/50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Diet & Standards (All wired to real state) */}
      <div className="space-y-2.5 pt-4 border-t border-[#152D18]/12">
        <span className="text-[13px] font-bold text-[#152D18] block">Preferensi &amp; Standar</span>
        <div className="space-y-2.5 text-[13px] text-[#152D18]">
          <label className="flex items-center gap-2.5 min-h-[36px]">
            <input
              type="checkbox"
              checked={filterHalal}
              onChange={(e) => {
                setFilterHalal(e.target.checked);
                setCurrentPage(1);
              }}
              className="w-4 h-4 accent-[#152D18] rounded ed-focus-dark"
            />
            <span>Halal</span>
          </label>
          <label className="flex items-center gap-2.5 min-h-[36px]">
            <input
              type="checkbox"
              checked={filterNoMsg}
              onChange={(e) => {
                setFilterNoMsg(e.target.checked);
                setCurrentPage(1);
              }}
              className="w-4 h-4 accent-[#152D18] rounded ed-focus-dark"
            />
            <span>Tanpa MSG sintetis</span>
          </label>
          <label className="flex items-center gap-2.5 min-h-[36px]">
            <input
              type="checkbox"
              checked={filterLowCal}
              onChange={(e) => {
                setFilterLowCal(e.target.checked);
                setCurrentPage(1);
              }}
              className="w-4 h-4 accent-[#152D18] rounded ed-focus-dark"
            />
            <span>Rendah kalori (&lt;500 kkal)</span>
          </label>
          <label className="flex items-center gap-2.5 min-h-[36px]">
            <input
              type="checkbox"
              checked={filterVegetarian}
              onChange={(e) => {
                setFilterVegetarian(e.target.checked);
                setCurrentPage(1);
              }}
              className="w-4 h-4 accent-[#152D18] rounded ed-focus-dark"
            />
            <span>Plant-based &amp; vegetarian</span>
          </label>
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full max-w-[1600px] mx-auto px-[10px] sm:px-[14px] py-[14px] flex flex-col gap-[14px]">
      {/* BLOCK 1: SAGE OPENING WORKSPACE BAR + EMBEDDED NAVBAR */}
      <section className="w-full rounded-[24px] sm:rounded-[28px] bg-[#C8E29D] text-[#152D18] overflow-hidden">
        <EditorialNavbar
          variant="page"
          user={user}
          cartCount={cartItemCount}
          textColor="#152D18"
          onOpenAuth={onOpenAuth}
          onOpenCart={onOpenCart}
          onLogout={onLogout}
        />

        <div className="px-5 sm:px-8 lg:px-10 pb-8 pt-2 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h1 className="ed-font-display font-black text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[0.98] tracking-[-0.03em] text-[#152D18]">
                Katalog Hidangan.
              </h1>
              <p className="mt-2.5 text-sm text-[#1F3B22] max-w-xl leading-relaxed">
                Cari paket bento rapat, prasmanan, menu sehat, hingga snack box sesuai anggaran dan area acara Anda.
              </p>
            </div>
            <div className="self-start md:self-auto px-4 py-2 rounded-full bg-[#152D18] text-[#F5F0E3] text-[13px] font-bold ed-tabular">
              {filteredDishes.length} menu siap dipesan
            </div>
          </div>

          {/* Search & Real Delivery Area Bar */}
          <div className="bg-[#FBF8F1] rounded-[20px] lg:rounded-full p-2 flex flex-col lg:flex-row items-stretch lg:items-center gap-2 border border-[#152D18]/15">
            <div className="flex items-center gap-2.5 flex-1 px-3 py-1.5">
              <Search className="w-4 h-4 text-[#465445] shrink-0" aria-hidden="true" />
              <label htmlFor="katalog-search-input" className="sr-only">
                Cari menu atau nama dapur
              </label>
              <input
                id="katalog-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Cari nasi liwet, bulgogi, rendang, nama dapur..."
                className="w-full bg-transparent text-sm text-[#152D18] placeholder:text-[#465445] outline-none ed-focus-dark"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setCurrentPage(1);
                  }}
                  aria-label="Hapus kata pencarian"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#465445] hover:text-[#152D18] ed-focus-dark"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="hidden lg:block w-px h-7 bg-[#152D18]/15" />

            <div className="flex items-center gap-2.5 lg:w-[340px] px-3 py-1.5">
              <MapPin className="w-4 h-4 text-[#152D18] shrink-0" aria-hidden="true" />
              <label htmlFor="katalog-area-select" className="sr-only">
                Filter area pengiriman
              </label>
              <select
                id="katalog-area-select"
                value={selectedArea}
                onChange={(e) => {
                  setSelectedArea(e.target.value as CatalogAreaId);
                  setCurrentPage(1);
                }}
                className="w-full bg-transparent text-[13px] font-semibold text-[#152D18] outline-none ed-focus-dark"
              >
                {CATALOG_AREAS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Category Segmented Pills */}
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter kategori menu">
            {KATALOG_CATEGORY_TABS.map((tab) => {
              const active = activeFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setActiveFilter(tab.value);
                    setCurrentPage(1);
                  }}
                  className={`min-h-[44px] px-4 rounded-full text-[13px] font-semibold transition-colors ed-focus-dark ${
                    active
                      ? 'bg-[#152D18] text-[#FAF6EC]'
                      : 'bg-[#FBF8F1] text-[#152D18] hover:bg-[#F5F0E3]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* BLOCK 2: WARM CREAM FILTER + BOCADO COLOR-BACKED DISH GRID */}
      <section className="w-full rounded-[24px] sm:rounded-[28px] bg-[#F5F0E3] text-[#152D18] p-5 sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Mobile Filter Toggle */}
          <div className="lg:hidden flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              aria-expanded={mobileFiltersOpen}
              className="min-h-[44px] px-4 rounded-full bg-[#FBF8F1] border border-[#152D18]/16 text-[13px] font-bold text-[#152D18] inline-flex items-center gap-2 ed-focus-dark"
            >
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
              <span>Filter ({activeFilterCount})</span>
            </button>
            <div className="flex items-center gap-2">
              <label htmlFor="katalog-sort-mobile" className="sr-only">
                Urutkan menu
              </label>
              <select
                id="katalog-sort-mobile"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as CatalogSortBy)}
                className="min-h-[44px] px-3.5 rounded-full bg-[#FBF8F1] border border-[#152D18]/16 text-[13px] font-semibold text-[#152D18] ed-focus-dark"
              >
                <option value="relevance">Paling Relevan</option>
                <option value="price-asc">Harga Terendah</option>
                <option value="price-desc">Harga Tertinggi</option>
                <option value="rating">Rating Tertinggi</option>
                <option value="calories">Kalori Terendah</option>
              </select>
            </div>
          </div>

          {mobileFiltersOpen && (
            <div className="lg:hidden bg-[#FBF8F1] rounded-[20px] p-5 border border-[#152D18]/14">
              {renderFilterControls()}
            </div>
          )}

          {/* Desktop Sidebar Filter */}
          <aside className="hidden lg:block lg:col-span-3 bg-[#FBF8F1] p-6 rounded-[22px] border border-[#152D18]/14 sticky top-6">
            {renderFilterControls()}
          </aside>

          {/* Right Catalog Area */}
          <div className="lg:col-span-9 space-y-6">
            {/* Desktop Status & Sort Bar */}
            <div className="hidden lg:flex items-center justify-between gap-4 pb-4 border-b border-[#152D18]/12">
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-[#152D18] ed-tabular">
                  Menampilkan {filteredDishes.length} menu
                </span>
                <span className="text-[13px] text-[#465445]">
                  {isApiOnline && apiDishes.length > 0 ? 'Sumber: Katalog Live' : 'Sumber: Katalog Kurasi'}
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <label htmlFor="katalog-sort-desktop" className="text-[13px] text-[#465445] font-medium">
                  Urutkan:
                </label>
                <select
                  id="katalog-sort-desktop"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as CatalogSortBy)}
                  className="min-h-[42px] px-4 rounded-full bg-[#FBF8F1] border border-[#152D18]/15 text-[13px] font-semibold text-[#152D18] ed-focus-dark"
                >
                  <option value="relevance">Paling Relevan</option>
                  <option value="price-asc">Harga Terendah</option>
                  <option value="price-desc">Harga Tertinggi</option>
                  <option value="rating">Rating Tertinggi</option>
                  <option value="calories">Kalori Terendah</option>
                </select>
              </div>
            </div>

            {/* Loading State (R-27) */}
            {isLoadingApi && (
              <div className="space-y-4" role="status" aria-live="polite">
                <p className="text-[13px] font-semibold text-[#465445]">
                  Memuat menu dari dapur mitra...
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {[0, 1, 2].map((idx) => (
                    <div
                      key={idx}
                      className="h-[360px] rounded-[22px] bg-[#FBF8F1] border border-[#152D18]/10 p-5 flex flex-col justify-between"
                    >
                      <div className="h-44 rounded-[16px] bg-[#152D18]/8" />
                      <div className="space-y-2">
                        <div className="h-4 w-2/3 rounded bg-[#152D18]/10" />
                        <div className="h-3 w-full rounded bg-[#152D18]/8" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Empty State (R-27) */}
            {!isLoadingApi && paginatedDishes.length === 0 && (
              <div className="bg-[#FBF8F1] rounded-[24px] p-10 text-center border border-[#152D18]/14 space-y-3">
                <div className="w-14 h-14 rounded-full bg-[#F5F0E3] text-[#152D18] flex items-center justify-center mx-auto">
                  <UtensilsCrossed className="w-6 h-6" aria-hidden="true" />
                </div>
                <h2 className="ed-font-display font-bold text-xl text-[#152D18]">
                  Tidak ada menu yang cocok dengan filter ini
                </h2>
                <p className="text-sm text-[#465445] max-w-md mx-auto">
                  Coba pilih area Semua Area Jabodetabek, naikkan batas harga, atau reset filter diet Anda.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-2 min-h-[44px] px-6 rounded-full bg-[#152D18] hover:bg-[#1E3C22] text-[#FAF6EC] text-sm font-bold transition-colors"
                >
                  Reset semua filter
                </button>
              </div>
            )}

            {/* Catalog Dish Grid */}
            {!isLoadingApi && paginatedDishes.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {paginatedDishes.map((dish) => {
                  const isAdded = addedIds.has(dish.id);
                  return (
                    <article
                      key={dish.id}
                      className="rounded-[22px] bg-[#FBF8F1] border border-[#152D18]/12 overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        {/* Bocado-style Colored Plate Bay */}
                        <div
                          className="h-48 flex items-center justify-center p-4"
                          style={{ backgroundColor: getCategoryPlateBg(dish.category) }}
                        >
                          <img
                            src={dish.image}
                            alt={dish.name}
                            width={144}
                            height={144}
                            loading="lazy"
                            className="w-36 h-36 rounded-full object-cover ed-plate-shadow"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = '/images/katalog-nasikotak.jpg';
                            }}
                          />
                        </div>

                        <div className="p-5 space-y-2">
                          <div className="flex items-center justify-between gap-2 text-[13px]">
                            <button
                              type="button"
                              onClick={() => handleOpenVendor(dish.vendor)}
                              className="inline-flex items-center gap-1.5 text-[#465445] hover:text-[#152D18] font-semibold truncate ed-focus-dark"
                            >
                              <Store className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span className="truncate">{dish.vendor}</span>
                            </button>
                            <span className="inline-flex items-center gap-1 font-bold text-[#152D18] shrink-0 ed-tabular">
                              <Star className="w-3.5 h-3.5 fill-[#F2992E] text-[#152D18]" aria-hidden="true" />
                              {dish.rating.toFixed(1)}
                            </span>
                          </div>

                          <h2 className="ed-font-display font-bold text-xl leading-snug text-[#152D18]">
                            <button
                              type="button"
                              onClick={() => {
                                setQuickViewDish(dish);
                                setModalQty(1);
                              }}
                              className="text-left hover:underline ed-focus-dark"
                            >
                              {dish.name}
                            </button>
                          </h2>

                          <p className="text-[13px] text-[#465445] leading-relaxed line-clamp-2">
                            {dish.description}
                          </p>

                          <div className="flex items-center gap-3 text-[12px] font-medium text-[#465445] pt-1 ed-tabular">
                            <span>{dish.calories} kkal</span>
                            {dish.minPax && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>Min {dish.minPax} porsi</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="px-5 pb-5 pt-3 border-t border-[#152D18]/10 flex items-center justify-between gap-3">
                        <div className="ed-tabular">
                          <span className="block text-[12px] text-[#465445]">Per porsi</span>
                          <span className="font-bold text-base text-[#152D18]">
                            {formatRupiah(dish.price)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setQuickViewDish(dish);
                              setModalQty(1);
                            }}
                            className="min-h-[44px] px-3.5 rounded-full bg-[#F5F0E3] hover:bg-[#C8E29D]/50 text-[#152D18] text-[13px] font-semibold transition-colors ed-focus-dark"
                          >
                            Detail
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAdd(dish)}
                            aria-label={`Tambah ${dish.name} ke keranjang`}
                            className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
                              isAdded
                                ? 'bg-[#2D7A47] text-[#FAF6EC]'
                                : 'bg-[#152D18] hover:bg-[#1E3C22] text-[#FAF6EC]'
                            }`}
                          >
                            {isAdded ? (
                              <Check className="w-5 h-5" aria-hidden="true" />
                            ) : (
                              <Plus className="w-5 h-5" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <nav aria-label="Navigasi halaman katalog" className="pt-4 flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={safeCurrentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  aria-label="Halaman sebelumnya"
                  className="w-11 h-11 rounded-full bg-[#FBF8F1] text-[#152D18] border border-[#152D18]/15 flex items-center justify-center disabled:opacity-40 ed-focus-dark"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const num = idx + 1;
                  const active = safeCurrentPage === num;
                  return (
                    <button
                      key={num}
                      type="button"
                      aria-current={active ? 'page' : undefined}
                      onClick={() => setCurrentPage(num)}
                      className={`w-11 h-11 rounded-full text-[13px] font-bold ed-tabular transition-colors ed-focus-dark ${
                        active
                          ? 'bg-[#152D18] text-[#FAF6EC]'
                          : 'bg-[#FBF8F1] text-[#152D18] border border-[#152D18]/15 hover:bg-[#C8E29D]/50'
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
                <button
                  type="button"
                  disabled={safeCurrentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Halaman berikutnya"
                  className="w-11 h-11 rounded-full bg-[#FBF8F1] text-[#152D18] border border-[#152D18]/15 flex items-center justify-center disabled:opacity-40 ed-focus-dark"
                >
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </nav>
            )}
          </div>
        </div>
      </section>

      {/* BLOCK 3: WARM SAND ESCALATION TO AI PLANNER */}
      <section className="w-full rounded-[24px] sm:rounded-[28px] bg-[#C9B48B] text-[#152D18] p-6 sm:p-8 lg:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <h2 className="ed-font-display font-black text-2xl sm:text-3xl leading-tight text-[#152D18]">
            Butuh susunan menu khusus untuk 50 hingga 500+ tamu?
          </h2>
          <p className="mt-2 text-sm text-[#243925] leading-relaxed">
            Masukkan jumlah porsi dan pagu anggaran di AI Smart Planner agar sistem menyusun paket menu lengkap siap tender.
          </p>
        </div>
        <Link
          to="/ai-planner"
          className="min-h-[46px] px-6 rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] text-sm font-bold transition-colors inline-flex items-center gap-2 shrink-0"
        >
          <span>Buka AI Smart Planner</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </section>

      {/* STICKY CART BAR */}
      {cartItemCount > 0 && (
        <div className="sticky bottom-4 z-30 max-w-4xl mx-auto w-full px-2">
          <div className="bg-[#152D18] text-[#F5F0E3] rounded-[24px] px-5 py-3.5 shadow-2xl border border-[#F5F0E3]/20 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={onOpenCart}
                aria-label="Buka rincian keranjang"
                className="w-11 h-11 rounded-full bg-[#C8E29D] text-[#152D18] flex items-center justify-center shrink-0"
              >
                <ShoppingBag className="w-5 h-5" aria-hidden="true" />
              </button>
              <div className="ed-tabular">
                <p className="text-sm font-bold">Keranjang Acara ({cartItemCount} porsi)</p>
                <p className="text-[13px] text-[#C2D0BD]">Subtotal {formatRupiah(cartSubtotal)}</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={onOpenCart}
                className="flex-1 sm:flex-none min-h-[44px] px-4 rounded-full bg-[#1E3C22] hover:bg-[#2D5E2F] text-[#F5F0E3] text-[13px] font-semibold transition-colors"
              >
                Lihat Keranjang
              </button>
              <Link
                to="/pricing"
                className="flex-1 sm:flex-none min-h-[44px] px-5 rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] text-[13px] font-bold transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <span>Checkout</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* EDITORIAL FOOTER */}
      <EditorialFooter />

      {/* MODALS */}
      <DishQuickViewModal
        dish={quickViewDish}
        qty={modalQty}
        onChangeQty={setModalQty}
        onClose={() => setQuickViewDish(null)}
        onAddMultiple={handleAddMultiple}
      />
      <VendorProfileModal
        vendor={selectedVendorDetail}
        onClose={() => setSelectedVendorDetail(null)}
      />
    </div>
  );
};

export default KatalogPage;
