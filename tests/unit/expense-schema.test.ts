import { describe, expect, it } from 'vitest';

import {
  crewTripReportSchema,
  otherExpenseSchema,
  voidExpenseSchema,
} from '@/features/expenses/schemas';

describe('crew trip report schema', () => {
  it('parses passenger, fuel liters, and fuel amount values', () => {
    const result = crewTripReportSchema.safeParse({
      tripId: 'trip-1',
      passengerCount: '24',
      fuelLiters: '12,5',
      fuelAmount: '450000',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({
        tripId: 'trip-1',
        passengerCount: 24,
        fuelLiters: 12.5,
        fuelAmount: 450000,
      });
    }
  });

  it('rejects empty, negative, and decimal currency values', () => {
    expect(
      crewTripReportSchema.safeParse({
        tripId: 'trip-1',
        passengerCount: '',
        fuelLiters: '10',
        fuelAmount: '450000',
      }).success,
    ).toBe(false);

    expect(
      crewTripReportSchema.safeParse({
        tripId: 'trip-1',
        passengerCount: '10',
        fuelLiters: '-1',
        fuelAmount: '450000',
      }).success,
    ).toBe(false);

    expect(
      crewTripReportSchema.safeParse({
        tripId: 'trip-1',
        passengerCount: '10',
        fuelLiters: '10',
        fuelAmount: '450000.50',
      }).success,
    ).toBe(false);
  });

  it('rejects fuel without positive volume and cost', () => {
    expect(
      crewTripReportSchema.safeParse({
        tripId: 'trip-1',
        passengerCount: '0',
        fuelLiters: '0',
        fuelAmount: '0',
      }).success,
    ).toBe(false);
  });
});

describe('other expense schema', () => {
  it('requires a description, positive amount, and identifiers', () => {
    const valid = otherExpenseSchema.safeParse({
      tripId: 'trip-1',
      description: 'Biaya pelabuhan',
      amount: '25000',
    });

    expect(valid.success).toBe(true);

    expect(
      otherExpenseSchema.safeParse({
        tripId: 'trip-1',
        description: '  ',
        amount: '25000',
      }).success,
    ).toBe(false);

    expect(
      otherExpenseSchema.safeParse({
        tripId: 'trip-1',
        description: 'Biaya pelabuhan',
        amount: '0',
      }).success,
    ).toBe(false);
  });

  it('validates the expense identifier used for cancellation', () => {
    expect(voidExpenseSchema.safeParse({ tripId: 'trip-1', expenseId: 'expense-1' }).success).toBe(
      true,
    );
    expect(voidExpenseSchema.safeParse({ tripId: 'trip-1', expenseId: '' }).success).toBe(false);
  });
});
