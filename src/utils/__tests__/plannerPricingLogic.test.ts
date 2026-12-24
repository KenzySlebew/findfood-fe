import { describe, expect, it } from 'vitest';
import {
  clampNumericInput,
  computeCheckoutTotals,
  computeVendorBatchMetrics,
  resolveCartStepOnClose,
  resolveOrderPersistenceMode,
  resolvePricingCheckoutMode,
  validateCheckoutForm,
} from '../plannerPricingLogic';

describe('plannerPricingLogic', () => {
  it('computes unified checkout totals and returns zero fees for empty or non-positive subtotal', () => {
    expect(computeCheckoutTotals(100000)).toEqual({
      subtotal: 100000,
      deliveryFee: 25000,
      escrowFee: 5000,
      taxAmount: 0,
      grandTotal: 130000,
    });
    expect(computeCheckoutTotals(0)).toEqual({
      subtotal: 0,
      deliveryFee: 0,
      escrowFee: 0,
      taxAmount: 0,
      grandTotal: 0,
    });
    expect(computeCheckoutTotals(-5000).grandTotal).toBe(0);
    expect(computeCheckoutTotals(Number.NaN).grandTotal).toBe(0);
  });

  it('rejects blank or whitespace-only checkout fields with Indonesian error messages', () => {
    const invalid = validateCheckoutForm({
      recipientName: '   ',
      recipientPhone: '123',
      deliveryAddress: 'pendek',
    });
    expect(invalid.valid).toBe(false);
    expect(invalid.errors.recipientName).toBeTruthy();
    expect(invalid.errors.recipientPhone).toBeTruthy();
    expect(invalid.errors.deliveryAddress).toBeTruthy();

    const valid = validateCheckoutForm({
      recipientName: 'Nadia Putri',
      recipientPhone: '0812-3456-7890',
      deliveryAddress: 'Jl. Kemang Raya No. 12, Jakarta Selatan',
    });
    expect(valid.valid).toBe(true);
    expect(valid.errors).toEqual({});
  });

  it('resolves pricing checkout mode in strict priority: cart > quote > sample > empty', () => {
    const quote = { title: 'Tender Kurnia', total: 4200000, source: 'planner' as const };
    expect(
      resolvePricingCheckoutMode({
        cartItemCount: 2,
        cartSubtotal: 90000,
        selectedQuote: quote,
        sampleLoaded: true,
      })
    ).toBe('cart');
    expect(
      resolvePricingCheckoutMode({
        cartItemCount: 0,
        cartSubtotal: 0,
        selectedQuote: quote,
        sampleLoaded: true,
      })
    ).toBe('quote');
    expect(
      resolvePricingCheckoutMode({
        cartItemCount: 0,
        cartSubtotal: 0,
        selectedQuote: null,
        sampleLoaded: true,
      })
    ).toBe('sample');
    expect(
      resolvePricingCheckoutMode({
        cartItemCount: 0,
        cartSubtotal: 0,
        selectedQuote: null,
        sampleLoaded: false,
      })
    ).toBe('empty');
  });

  it('computes vendor batch HPP metrics safely without NaN or Infinity', () => {
    const normal = computeVendorBatchMetrics(150, 45000, 28200);
    expect(normal.totalHpp).toBe(4230000);
    expect(normal.totalRevenue).toBe(6750000);
    expect(normal.totalProfit).toBe(2520000);
    expect(normal.marginPercent).toBeCloseTo(37.3, 1);

    const edge = computeVendorBatchMetrics(0, 0, 28200);
    expect(Number.isFinite(edge.marginPercent)).toBe(true);
    expect(Number.isFinite(edge.foodCostPercent)).toBe(true);
    expect(edge.pax).toBe(1);
    expect(edge.marginPercent).toBe(0);
  });

  it('resets CartDrawer step from success back to cart on close while keeping active steps', () => {
    expect(resolveCartStepOnClose('success')).toBe('cart');
    expect(resolveCartStepOnClose('checkout')).toBe('checkout');
    expect(resolveCartStepOnClose('payment')).toBe('payment');
  });

  it('distinguishes saved server orders with payment-session fallback from unpersisted offline simulations', () => {
    expect(
      resolveOrderPersistenceMode({
        isAuthenticated: true,
        orderCreatedOnServer: true,
        paymentSessionLoaded: true,
      })
    ).toBe('live');
    expect(
      resolveOrderPersistenceMode({
        isAuthenticated: true,
        orderCreatedOnServer: true,
        paymentSessionLoaded: false,
      })
    ).toBe('saved_payment_fallback');
    expect(
      resolveOrderPersistenceMode({
        isAuthenticated: false,
        orderCreatedOnServer: false,
        paymentSessionLoaded: false,
      })
    ).toBe('simulated_offline');
  });

  it('clamps numeric draft strings safely on blur without snapping mid-typing', () => {
    expect(clampNumericInput('60000', 20000, 250000, 45000)).toBe(60000);
    expect(clampNumericInput('5', 20, 1500, 120)).toBe(20);
    expect(clampNumericInput('', 20, 1500, 120)).toBe(120);
    expect(clampNumericInput('999999', 20, 1500, 120)).toBe(1500);
  });
});
