export type TempInput = {
  recordedAt: Date;
  value: number;
  expectedMin: number;
  expectedMax: number;
};

export function hasMissingTemperatureRecords(records: TempInput[], now: Date, windowHours: number): boolean {
  if (!records.length) return true;
  const latest = records.reduce((acc, item) => (item.recordedAt > acc ? item.recordedAt : acc), records[0].recordedAt);
  const msLimit = windowHours * 60 * 60 * 1000;
  return now.getTime() - latest.getTime() > msLimit;
}

export function getOutOfRangeRecords(records: TempInput[]): TempInput[] {
  return records.filter((record) => record.value < record.expectedMin || record.value > record.expectedMax);
}

export function getExpiredEvidence(expiryDates: Array<Date | null>, now: Date): number {
  return expiryDates.filter((date) => date && date.getTime() < now.getTime()).length;
}

export function calculateRiskScore(weights: { missing: number; outOfRange: number; expired: number }, counters: { missing: number; outOfRange: number; expired: number }) {
  const score = counters.missing * weights.missing + counters.outOfRange * weights.outOfRange + counters.expired * weights.expired;
  if (score >= 15) return { score, level: 'high' as const };
  if (score >= 7) return { score, level: 'medium' as const };
  return { score, level: 'low' as const };
}
