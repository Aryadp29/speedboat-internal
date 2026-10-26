import { describe, expect, it } from 'vitest';

import {
  createRouteSchema,
  createScheduleSchema,
  createVesselSchema,
  updateVesselSchema,
} from '@/features/master-data/schemas';

describe('master data schemas', () => {
  it('accepts a valid vessel and coerces capacity to a number', () => {
    const result = createVesselSchema.safeParse({
      name: 'Kapal Uji',
      capacity: '32',
      status: 'aktif',
      documentExpiryDate: '2027-12-31',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.capacity).toBe(32);
    }
  });

  it('rejects an impossible vessel document date', () => {
    const result = createVesselSchema.safeParse({
      name: 'Kapal Uji',
      capacity: '32',
      status: 'aktif',
      documentExpiryDate: '2027-02-30',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.documentExpiryDate?.[0]).toBe(
        'Tanggal tidak valid.',
      );
    }
  });

  it('rejects an unknown vessel status', () => {
    const result = createVesselSchema.safeParse({
      name: 'Kapal Uji',
      capacity: '32',
      status: 'rusak',
      documentExpiryDate: '2027-12-31',
    });

    expect(result.success).toBe(false);
  });

  it('requires an id for updates', () => {
    const result = updateVesselSchema.safeParse({
      name: 'Kapal Uji',
      capacity: '32',
      status: 'aktif',
      documentExpiryDate: '2027-12-31',
    });

    expect(result.success).toBe(false);
  });

  it('accepts a valid route and coerces the fare', () => {
    const result = createRouteSchema.safeParse({
      origin: 'Makarti Jaya',
      destination: 'Palembang',
      fare: '100000',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.fare).toBe(100000);
    }
  });

  it('rejects a route whose origin equals its destination', () => {
    const result = createRouteSchema.safeParse({
      origin: 'Palembang',
      destination: 'palembang',
      fare: '100000',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.destination?.[0]).toBe(
        'Asal dan tujuan harus berbeda.',
      );
    }
  });

  it('accepts a valid schedule', () => {
    const result = createScheduleSchema.safeParse({
      routeId: 'route-1',
      departureTime: '06:00',
      voyageNumber: '1',
      direction: 'berangkat',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.voyageNumber).toBe(1);
    }
  });

  it('rejects an invalid schedule time, voyage number, or direction', () => {
    const invalidTime = createScheduleSchema.safeParse({
      routeId: 'route-1',
      departureTime: '24:00',
      voyageNumber: '1',
      direction: 'berangkat',
    });
    const invalidNumber = createScheduleSchema.safeParse({
      routeId: 'route-1',
      departureTime: '06:00',
      voyageNumber: '0',
      direction: 'berangkat',
    });
    const invalidDirection = createScheduleSchema.safeParse({
      routeId: 'route-1',
      departureTime: '06:00',
      voyageNumber: '1',
      direction: 'balik',
    });

    expect(invalidTime.success).toBe(false);
    expect(invalidNumber.success).toBe(false);
    expect(invalidDirection.success).toBe(false);
  });
});
