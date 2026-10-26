import { describe, expect, it } from 'vitest';

import { createMaintenanceSchema, updateMaintenanceSchema } from '@/features/maintenance/schemas';

const validInput = {
  vesselId: 'vessel-1',
  date: '2026-10-26',
  serviceType: '  Servis mesin  ',
  cost: '850000',
  description: '  Ganti bearing mesin kanan.  ',
  sourceTripId: 'trip-1',
};

describe('maintenance schema', () => {
  it('parses and normalizes maintenance values', () => {
    const result = createMaintenanceSchema.safeParse(validInput);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({
        vesselId: 'vessel-1',
        date: '2026-10-26',
        serviceType: 'Servis mesin',
        cost: 850_000,
        description: 'Ganti bearing mesin kanan.',
        sourceTripId: 'trip-1',
      });
    }
  });

  it('converts empty optional values to null', () => {
    const result = createMaintenanceSchema.safeParse({
      ...validInput,
      description: '   ',
      sourceTripId: '',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.description).toBeNull();
      expect(result.data.sourceTripId).toBeNull();
    }
  });

  it('rejects missing vessel, invalid date, and short service type', () => {
    expect(createMaintenanceSchema.safeParse({ ...validInput, vesselId: '' }).success).toBe(false);
    expect(createMaintenanceSchema.safeParse({ ...validInput, date: '2026-02-30' }).success).toBe(
      false,
    );
    expect(createMaintenanceSchema.safeParse({ ...validInput, serviceType: '  ' }).success).toBe(
      false,
    );
  });

  it('rejects empty, negative, decimal, and excessive costs', () => {
    expect(createMaintenanceSchema.safeParse({ ...validInput, cost: '' }).success).toBe(false);
    expect(createMaintenanceSchema.safeParse({ ...validInput, cost: '-1' }).success).toBe(false);
    expect(createMaintenanceSchema.safeParse({ ...validInput, cost: '1000.50' }).success).toBe(
      false,
    );
    expect(createMaintenanceSchema.safeParse({ ...validInput, cost: '1000000001' }).success).toBe(
      false,
    );
    expect(createMaintenanceSchema.safeParse({ ...validInput, cost: '0' }).success).toBe(true);
  });

  it('requires an identifier when updating', () => {
    expect(updateMaintenanceSchema.safeParse({ ...validInput, id: '' }).success).toBe(false);
    expect(updateMaintenanceSchema.safeParse({ ...validInput, id: 'maintenance-1' }).success).toBe(
      true,
    );
  });
});
