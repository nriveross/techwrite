import { describe, expect, it } from 'vitest';
import { calculateRiskScore, getExpiredEvidence, getOutOfRangeRecords, hasMissingTemperatureRecords } from '@/services/gap-rules';

describe('gap rules', () => {
  it('detects missing temperature windows', () => {
    const now = new Date('2026-01-03T12:00:00Z');
    const records = [{ recordedAt: new Date('2026-01-02T10:00:00Z'), value: 2, expectedMin: 0, expectedMax: 4 }];
    expect(hasMissingTemperatureRecords(records, now, 24)).toBe(true);
  });

  it('detects out-of-range measurements', () => {
    const records = [
      { recordedAt: new Date(), value: 5, expectedMin: 0, expectedMax: 4 },
      { recordedAt: new Date(), value: 3, expectedMin: 0, expectedMax: 4 }
    ];
    expect(getOutOfRangeRecords(records)).toHaveLength(1);
  });

  it('calculates risk score with expired evidence', () => {
    const expired = getExpiredEvidence([new Date('2025-01-01'), null], new Date('2025-02-01'));
    const result = calculateRiskScore({ missing: 4, outOfRange: 3, expired: 2 }, { missing: 1, outOfRange: 1, expired });
    expect(result.level).toBe('medium');
    expect(result.score).toBe(9);
  });
});
