import { describe, expect, it } from 'vitest';
import { NEXT_COURIER_STATUS, PARCEL_STATUS_ORDER, isTerminalStatus } from '../lib/constants';
import { isValidWeightInput, normalizeTrackingNumber } from '../lib/formatters';

describe('constants & parcel lifecycle rules', () => {
  it('advances statuses strictly in backend order', () => {
    expect(NEXT_COURIER_STATUS.BOOKED).toBe('PICKED_UP');
    expect(NEXT_COURIER_STATUS.PICKED_UP).toBe('IN_TRANSIT');
    expect(NEXT_COURIER_STATUS.IN_TRANSIT).toBe('OUT_FOR_DELIVERY');
    expect(NEXT_COURIER_STATUS.OUT_FOR_DELIVERY).toBe('DELIVERED');
    expect(NEXT_COURIER_STATUS.DELIVERED).toBeNull();
    expect(NEXT_COURIER_STATUS.CANCELLED).toBeNull();
  });

  it('orders non-cancelled lifecycle steps cleanly', () => {
    expect(PARCEL_STATUS_ORDER).toEqual([
      'BOOKED',
      'PICKED_UP',
      'IN_TRANSIT',
      'OUT_FOR_DELIVERY',
      'DELIVERED',
    ]);
  });

  it('identifies terminal statuses accurately', () => {
    expect(isTerminalStatus('DELIVERED')).toBe(true);
    expect(isTerminalStatus('CANCELLED')).toBe(true);
    expect(isTerminalStatus('BOOKED')).toBe(false);
    expect(isTerminalStatus('IN_TRANSIT')).toBe(false);
  });

  it('normalizes tracking numbers and validates weight inputs', () => {
    expect(normalizeTrackingNumber('  px12ab  ')).toBe('PX12AB');
    expect(isValidWeightInput('0.01')).toBe(true);
    expect(isValidWeightInput('250.5')).toBe(true);
    expect(isValidWeightInput('999999.99')).toBe(true);
    expect(isValidWeightInput('0')).toBe(false);
    expect(isValidWeightInput('1.234')).toBe(false);
    expect(isValidWeightInput('1000000')).toBe(false);
    expect(isValidWeightInput('abc')).toBe(false);
  });
});
