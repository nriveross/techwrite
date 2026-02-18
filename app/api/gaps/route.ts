import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireDemoAuth } from '@/lib/guards';
import { calculateRiskScore, getExpiredEvidence, getOutOfRangeRecords, hasMissingTemperatureRecords } from '@/services/gap-rules';

export async function POST(request: NextRequest) {
  const auth = requireDemoAuth(request);
  const body = await request.json();
  const site = await prisma.site.findFirst({ where: { id: body.siteId, companyId: auth.companyId } });
  if (!site) return NextResponse.json({ error: 'Site not found' }, { status: 404 });

  const temps = await prisma.temperatureRecord.findMany({
    where: { siteId: site.id, companyId: auth.companyId },
    orderBy: { recordedAt: 'desc' },
    take: 50
  });

  const evidences = await prisma.evidence.findMany({ where: { siteId: site.id, companyId: auth.companyId } });
  const now = new Date();

  const missing = hasMissingTemperatureRecords(temps, now, site.temperatureWindow);
  const outOfRange = getOutOfRangeRecords(temps);
  const expired = getExpiredEvidence(evidences.map((ev) => ev.expiryDate), now);

  const counters = { missing: missing ? 1 : 0, outOfRange: outOfRange.length, expired };
  const weights = { missing: site.riskWeightMissing, outOfRange: site.riskWeightRange, expired: site.riskWeightExpired };
  const risk = calculateRiskScore(weights, counters);

  await prisma.gap.deleteMany({ where: { siteId: site.id, companyId: auth.companyId, status: 'open' } });

  const created = [];
  if (missing) {
    created.push(
      await prisma.gap.create({
        data: {
          companyId: auth.companyId,
          siteId: site.id,
          type: 'missing_records',
          severity: 'medium',
          title: 'Faltan registros de temperatura',
          description: `No hay registros en las últimas ${site.temperatureWindow} horas.`
        }
      })
    );
  }

  for (const rec of outOfRange.slice(0, 10)) {
    created.push(
      await prisma.gap.create({
        data: {
          companyId: auth.companyId,
          siteId: site.id,
          type: 'out_of_range',
          severity: 'high',
          title: 'Temperatura fuera de rango',
          description: `${rec.equipmentName}: ${rec.value}${rec.unit} esperado ${rec.expectedMin}-${rec.expectedMax}${rec.unit}`
        }
      })
    );
  }

  if (expired > 0) {
    created.push(
      await prisma.gap.create({
        data: {
          companyId: auth.companyId,
          siteId: site.id,
          type: 'expired_training',
          severity: 'medium',
          title: 'Evidencias vencidas',
          description: `Se detectaron ${expired} evidencias con vencimiento pasado.`
        }
      })
    );
  }

  return NextResponse.json({ risk, counters, gaps: created });
}

export async function GET(request: NextRequest) {
  const auth = requireDemoAuth(request);
  const { searchParams } = new URL(request.url);
  const siteId = searchParams.get('siteId') ?? undefined;
  const gaps = await prisma.gap.findMany({
    where: { companyId: auth.companyId, ...(siteId ? { siteId } : {}) },
    orderBy: { createdAt: 'desc' }
  });
  return NextResponse.json(gaps);
}
