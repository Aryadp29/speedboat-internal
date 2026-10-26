import { describe, expect, it } from 'vitest';

import {
  createRandom,
  getFuelAmount,
  getFuelLiters,
  getPassengerBaseline,
  getPassengerCount,
  randomInt,
  roundTo,
} from '../../prisma/seed-planning';

describe('dummy passenger planning', () => {
  it('makes weekday morning voyages busier than late voyages', () => {
    expect(getPassengerBaseline(1, 1, 'berangkat')).toBe(18);
    expect(getPassengerBaseline(1, 2, 'berangkat')).toBe(14);
  });

  it('makes weekend voyages busier and keeps the 08:00 trip highest', () => {
    expect(getPassengerBaseline(6, 1, 'berangkat')).toBe(25);
    expect(getPassengerBaseline(6, 2, 'berangkat')).toBe(29);
    expect(getPassengerBaseline(0, 1, 'pulang')).toBe(26);
  });

  it('clamps generated passengers to the vessel capacity', () => {
    expect(
      getPassengerCount({
        weekday: 6,
        voyageNumber: 2,
        direction: 'berangkat',
        capacity: 32,
        variation: 10,
      }),
    ).toBe(32);

    expect(
      getPassengerCount({
        weekday: 1,
        voyageNumber: 2,
        direction: 'berangkat',
        capacity: 32,
        variation: -20,
      }),
    ).toBe(4);
  });

  it('calculates fuel liters and rounded rupiah amount', () => {
    expect(getFuelLiters(20, 0)).toBe(29);
    expect(getFuelAmount(29)).toBe(348_000);
    expect(roundTo(1.234, 2)).toBe(1.23);
  });

  it('produces deterministic pseudo-random sequences', () => {
    const first = createRandom(123);
    const second = createRandom(123);

    expect([first(), first(), first()]).toEqual([second(), second(), second()]);
  });

  it('keeps random integers inside the requested range', () => {
    const random = createRandom(7);

    for (let index = 0; index < 50; index += 1) {
      const value = randomInt(random, 3, 9);
      expect(value).toBeGreaterThanOrEqual(3);
      expect(value).toBeLessThanOrEqual(9);
    }
  });
});
