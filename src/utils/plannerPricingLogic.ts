export const DELIVERY_FEE_FLAT = 25000;
export const ESCROW_FEE_FLAT = 5000;

export interface SelectedQuote {
  title: string;
  total: number;
  source: 'planner' | 'subscription';
  detail?: string;
}

export interface CheckoutTotals {
  subtotal: number;
  deliveryFee: number;
  escrowFee: number;
  taxAmount: number;
  grandTotal: number;
}

export interface CheckoutFormInput {
  recipientName: string;
  recipientPhone: string;
  deliveryAddress: string;
}

export interface CheckoutValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof CheckoutFormInput, string>>;
}

export type CheckoutSourceMode = 'cart' | 'quote' | 'sample' | 'empty';

export interface VendorBatchMetrics {
  pax: number;
  rawCostPerPax: number;
  sellingPrice: number;
  totalHpp: number;
  totalRevenue: number;
  grossProfitPerPax: number;
  totalProfit: number;
  marginPercent: number;
  foodCostPercent: number;
}

export function computeCheckoutTotals(subtotal: number): CheckoutTotals {
  if (!Number.isFinite(subtotal) || subtotal <= 0) {
    return {
      subtotal: 0,
      deliveryFee: 0,
      escrowFee: 0,
      taxAmount: 0,
      grandTotal: 0,
    };
  }
  const safeSubtotal = Math.round(subtotal);
  return {
    subtotal: safeSubtotal,
    deliveryFee: DELIVERY_FEE_FLAT,
    escrowFee: ESCROW_FEE_FLAT,
    taxAmount: 0,
    grandTotal: safeSubtotal + DELIVERY_FEE_FLAT + ESCROW_FEE_FLAT,
  };
}

export function validateCheckoutForm(input: CheckoutFormInput): CheckoutValidationResult {
  const errors: Partial<Record<keyof CheckoutFormInput, string>> = {};

  if (!input.recipientName.trim() || input.recipientName.trim().length < 2) {
    errors.recipientName = 'Nama pemesan atau PIC wajib diisi.';
  }

  const digitsOnly = input.recipientPhone.replace(/\D/g, '');
  if (digitsOnly.length < 8) {
    errors.recipientPhone = 'Masukkan nomor telepon atau WhatsApp minimal 8 digit.';
  }

  if (!input.deliveryAddress.trim() || input.deliveryAddress.trim().length < 8) {
    errors.deliveryAddress = 'Alamat pengiriman lengkap wajib diisi (minimal 8 karakter).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function resolvePricingCheckoutMode(params: {
  cartItemCount: number;
  cartSubtotal: number;
  selectedQuote: SelectedQuote | null;
  sampleLoaded: boolean;
}): CheckoutSourceMode {
  if (params.cartItemCount > 0 && params.cartSubtotal > 0) return 'cart';
  if (params.selectedQuote !== null) return 'quote';
  if (params.sampleLoaded) return 'sample';
  return 'empty';
}

export function computeVendorBatchMetrics(
  pax: number,
  sellingPrice: number,
  rawCostPerPax = 28200
): VendorBatchMetrics {
  const safePax = Number.isFinite(pax) && pax >= 1 ? Math.round(pax) : 1;
  const safeCost = Number.isFinite(rawCostPerPax) && rawCostPerPax >= 0 ? Math.round(rawCostPerPax) : 0;
  const safeSell = Number.isFinite(sellingPrice) && sellingPrice > 0 ? Math.round(sellingPrice) : 0;

  const totalHpp = safeCost * safePax;
  const totalRevenue = safeSell * safePax;
  const grossProfitPerPax = safeSell - safeCost;
  const totalProfit = grossProfitPerPax * safePax;

  const marginPercent =
    safeSell > 0 ? Number(((grossProfitPerPax / safeSell) * 100).toFixed(1)) : 0;
  const foodCostPercent =
    safeSell > 0 ? Number(((safeCost / safeSell) * 100).toFixed(1)) : 0;

  return {
    pax: safePax,
    rawCostPerPax: safeCost,
    sellingPrice: safeSell,
    totalHpp,
    totalRevenue,
    grossProfitPerPax,
    totalProfit,
    marginPercent,
    foodCostPercent,
  };
}

export type CartStep = 'cart' | 'checkout' | 'payment' | 'success';

export function resolveCartStepOnClose(currentStep: CartStep): CartStep {
  return currentStep === 'success' ? 'cart' : currentStep;
}

export type OrderPersistenceMode = 'live' | 'saved_payment_fallback' | 'simulated_offline';

export function resolveOrderPersistenceMode(params: {
  isAuthenticated: boolean;
  orderCreatedOnServer: boolean;
  paymentSessionLoaded: boolean;
}): OrderPersistenceMode {
  if (!params.isAuthenticated || !params.orderCreatedOnServer) {
    return 'simulated_offline';
  }
  return params.paymentSessionLoaded ? 'live' : 'saved_payment_fallback';
}

export function clampNumericInput(
  raw: string,
  min: number,
  max: number,
  fallback: number
): number {
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, Math.round(parsed)));
}
