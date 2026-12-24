// =============================================================
// ENUMS (matching Prisma schema enums)
// =============================================================
export type Role = 'SUPER_ADMIN' | 'VENDOR' | 'CLIENT';
export type VerificationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type OrderStatus = 'PENDING' | 'PROCESSING' | 'DELIVERY' | 'COMPLETED' | 'CANCELLED';
export type PaymentStatus = 'UNPAID' | 'PAID' | 'REFUNDED' | 'EXPIRED';
export type OrderType = 'REGULAR' | 'TENDER';
export type TenderStatus = 'OPEN' | 'BIDDING_CLOSED' | 'COMPLETED' | 'CANCELLED';
export type BidStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';
export type MenuKategori = 'nasi_kotak' | 'prasmanan' | 'diet_sehat' | 'snack_box' | 'tumpeng' | 'minuman' | 'lainnya';

// =============================================================
// GENERIC API RESPONSE
// =============================================================
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: unknown;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedData<T> {
  pagination: Pagination;
  [key: string]: T[] | Pagination;
}

// =============================================================
// USER & AUTH
// =============================================================
export interface User {
  id: string;
  email: string;
  name: string;
  nomorTelepon?: string | null;
  role: Role;
  vendor?: VendorProfile | null;
  // Convenience fields (flattened from vendor relation)
  namaToko?: string;
  alamatToko?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// =============================================================
// VENDOR PROFILE / TOKO KATERING
// =============================================================
export interface VendorProfile {
  id: string;
  userId?: string;
  namaToko: string;
  alamat?: string | null;
  nomorTelepon?: string | null;
  statusVerifikasi: VerificationStatus;
  ratingRataRata: number;
  createdAt?: string;
  updatedAt?: string;
}

/** Vendor detail (includes menu, reviews, counts) */
export interface VendorDetail extends VendorProfile {
  cateringPlans?: CateringPlan[];
  reviews?: Review[];
  user?: { id: string; name: string; email: string; nomorTelepon?: string | null };
  _count?: {
    cateringPlans?: number;
    reviews?: number;
    orders?: number;
  };
}

/** Vendor list item (summary) */
export interface VendorListItem {
  id: string;
  namaToko: string;
  alamat?: string | null;
  nomorTelepon?: string | null;
  ratingRataRata: number;
  statusVerifikasi: VerificationStatus;
  createdAt?: string;
  _count?: {
    cateringPlans?: number;
    reviews?: number;
    orders?: number;
  };
}

// =============================================================
// CATERING PLAN (MENU KATALOG)
// =============================================================
export interface CateringPlan {
  id: string;
  vendorId: string;
  nama: string;
  deskripsi?: string | null;
  perkiraanModal?: number | null;
  harga: number;
  kategori?: string | null;
  tags: string[];
  fotoUrl?: string | null;
  tersedia: boolean;
  vendor?: {
    id: string;
    namaToko: string;
    alamat?: string | null;
    ratingRataRata?: number;
    nomorTelepon?: string | null;
    statusVerifikasi?: VerificationStatus;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateMenuInput {
  nama: string;
  deskripsi?: string;
  perkiraanModal?: number;
  harga: number;
  kategori?: string;
  tags?: string[];
  fotoUrl?: string;
  tersedia?: boolean;
}

export interface UpdateMenuInput extends Partial<CreateMenuInput> {}

export interface MenuQueryFilter {
  page?: number;
  limit?: number;
  kategori?: string;
  search?: string;
  minHarga?: number;
  maxHarga?: number;
  sortBy?: 'terbaru' | 'termurah' | 'termahal' | 'nama';
  vendorId?: string;
}

// =============================================================
// ORDER & ORDER ITEMS
// =============================================================
export interface OrderItem {
  id: string;
  orderId: string;
  cateringPlanId?: string | null;
  cateringPlan?: { id: string; nama: string; fotoUrl?: string | null } | null;
  namaMenu: string;
  hargaSatuan: number;
  jumlah: number;
  subtotal: number;
  createdAt?: string;
}

export interface Order {
  id: string;
  clientId: string;
  vendorId: string;
  jenisPesanan: OrderType;
  totalHarga: number;
  statusPesanan: OrderStatus;
  statusPembayaran: PaymentStatus;
  metodePembayaran?: string | null;
  resiKurir?: string | null;
  alamatKirim?: string | null;
  catatan?: string | null;
  items?: OrderItem[];
  vendor?: { id: string; namaToko: string; alamat?: string | null; nomorTelepon?: string | null; ratingRataRata?: number };
  client?: { id: string; name: string; email?: string; nomorTelepon?: string | null };
  review?: { id: string; ratingScore: number; komentarClient?: string | null; createdAt?: string } | null;
  _count?: { items?: number };
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateOrderInput {
  vendorId: string;
  items: { cateringPlanId: string; jumlah: number }[];
  alamatKirim?: string;
  catatan?: string;
}

export interface UpdateOrderStatusInput {
  statusPesanan: OrderStatus;
  resiKurir?: string;
  catatanVendor?: string;
}

export interface OrderQueryFilter {
  page?: number;
  limit?: number;
  statusPesanan?: OrderStatus;
  jenisPesanan?: OrderType;
}

// =============================================================
// TENDER & RFQ (BIDDING SYSTEM)
// =============================================================
export interface TenderRequest {
  id: string;
  clientId: string;
  ringkasanRFQ: string;
  kategoriAcara: string;
  preferensiDiet: string;
  totalTargetBudget: number;
  budgetMaksimalPerPorsi: number;
  jumlahPorsi: number;
  catatanKhusus?: string | null;
  status: TenderStatus;
  deadline?: string | null;
  client?: { id: string; name: string; email?: string; nomorTelepon?: string | null };
  bids?: TenderBid[];
  _count?: { bids?: number };
  createdAt?: string;
  updatedAt?: string;
}

export interface TenderBid {
  id: string;
  tenderId: string;
  vendorId: string;
  hargaPenawaran: number;
  proposalMenu: string;
  catatanVendor?: string | null;
  status: BidStatus;
  vendor?: {
    id: string;
    namaToko: string;
    alamat?: string | null;
    ratingRataRata?: number;
    nomorTelepon?: string | null;
    statusVerifikasi?: VerificationStatus;
  };
  tender?: {
    id: string;
    ringkasanRFQ: string;
    kategoriAcara?: string;
    jumlahPorsi?: number;
    totalTargetBudget?: number;
    budgetMaksimalPerPorsi?: number;
    status?: TenderStatus;
    deadline?: string | null;
    client?: { id: string; name: string };
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateTenderInput {
  ringkasanRFQ: string;
  kategoriAcara: string;
  preferensiDiet: string;
  totalTargetBudget: number;
  jumlahPorsi: number;
  catatanKhusus?: string;
  deadline?: string;
}

export interface CreateBidInput {
  hargaPenawaran: number;
  proposalMenu: string;
  catatanVendor?: string;
}

export interface UpdateBidInput extends Partial<CreateBidInput> {}

// =============================================================
// REVIEW & RATING
// =============================================================
export interface Review {
  id: string;
  orderId: string;
  vendorId: string;
  ratingScore: number;
  komentarClient?: string | null;
  vendor?: { id: string; namaToko: string };
  order?: {
    id: string;
    jenisPesanan?: OrderType;
    totalHarga?: number;
    createdAt?: string;
    client?: { id: string; name: string };
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateReviewInput {
  orderId: string;
  ratingScore: number;
  komentarClient?: string;
  vendorId?: string;
}

// =============================================================
// INVENTORY (INGREDIENTS & RECIPES)
// =============================================================
export interface Ingredient {
  id: string;
  vendorId: string;
  nama: string;
  stok: number;
  satuan: string;
  harga: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateIngredientInput {
  nama: string;
  stok: number;
  satuan: string;
  harga: number;
}

export interface UpdateIngredientInput extends Partial<CreateIngredientInput> {}

export interface Recipe {
  id: string;
  vendorId: string;
  nama: string;
  deskripsi?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateRecipeInput {
  nama: string;
  deskripsi?: string;
}

export interface UpdateRecipeInput extends Partial<CreateRecipeInput> {}

// =============================================================
// PAYMENT GATEWAY
// =============================================================
export type PaymentMethod = 'qris' | 'transfer_bank' | 'virtual_account' | 'e_wallet';

export interface PaymentSession {
  orderId: string;
  transactionId: string;
  totalTagihan: number;
  statusPembayaran: PaymentStatus;
  metodePembayaran: PaymentMethod;
  expiredAt: string;
  detailPembayaran: {
    // QRIS
    qrString?: string;
    qrImageUrl?: string;
    instruksi?: string;
    // Transfer Bank / VA
    bank?: string;
    nomorVA?: string;
    vaNumber?: string;
    namaPenerima?: string;
    // E-Wallet
    provider?: string;
    deepLink?: string;
    checkoutUrl?: string;
  };
}

export interface PaymentStatusResponse {
  orderId: string;
  totalHarga: number;
  statusPembayaran: PaymentStatus;
  statusPesanan: OrderStatus;
  metodePembayaran?: string | null;
  namaToko: string;
  namaClient: string;
  updatedAt: string;
}

// =============================================================
// AI SYSTEM (DUAL AI)
// =============================================================
export interface VendorCatalogHelperInput {
  namaMenu: string;
  kategori: string;
  perkiraanModalPerPorsi: number;
  targetMarginPersen?: number;
  bahanUtama: string[];
}

export interface VendorCatalogHelperOutput {
  deskripsiMenarik: string;
  rekomendasiHarga: {
    hargaDasar: number;
    hargaRekomendasiJual: number;
    justifikasi: string;
  };
  saranPenyajian: string;
  tags: string[];
}

export interface ClientCustomRequestInput {
  totalBudget: number;
  jumlahPorsi: number;
  kategoriAcara: string;
  preferensiDiet: string;
  catatanKhusus?: string;
}

export interface ClientCustomRequestOutput {
  ringkasanRFQ: string;
  budgetMaksimalPerPorsi: number;
  totalTargetBudget: number;
  rekomendasiMenu: {
    karbohidrat: string;
    laukUtama: string;
    laukPendamping: string;
    pelengkap: string;
    pencuciMulut: string;
    minuman: string;
  };
  catatanVendor: string[];
  kriteriaKelayakan: string;
}

// =============================================================
// ADMIN DASHBOARD
// =============================================================
export interface AdminDashboardMetrics {
  overview: {
    totalUsers: number;
    totalVendors: number;
    totalMenus: number;
    totalTenders: number;
    totalOrders: number;
    totalGmvLunas: number;
    totalPesananSelesaiLunas: number;
  };
  breakdowns: {
    usersByRole: { CLIENT: number; VENDOR: number; SUPER_ADMIN: number };
    vendorsByStatus: { PENDING: number; APPROVED: number; REJECTED: number };
    tendersByStatus: { OPEN: number; BIDDING_CLOSED: number; COMPLETED: number; CANCELLED: number };
    ordersByStatus: { PENDING: number; PROCESSING: number; DELIVERY: number; COMPLETED: number; CANCELLED: number };
  };
}

// =============================================================
// UPLOAD
// =============================================================
export interface UploadResponse {
  filename: string;
  url: string;
}

// =============================================================
// LEGACY COMPAT (for existing HomePage components)
// These are used by SpecialCatering, CartDrawer, etc.
// =============================================================
export interface MenuItem {
  id: string;
  name: string;
  category: 'bento' | 'healthy' | 'nusantara' | 'western' | 'snack' | 'live';
  description: string;
  price: number;
  rating: number;
  calories: number;
  image: string;
  tag?: string;
}

export interface CartItem {
  dish: MenuItem;
  quantity: number;
}

export type { SelectedQuote } from '../utils/plannerPricingLogic';
