import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { canWrite, requireDemoAuth } from '@/lib/guards';

export async function POST(request: NextRequest) {
  const auth = requireDemoAuth(request);
  if (!canWrite(auth.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const body = await request.json();
  const record = await prisma.temperatureRecord.create({
    data: {
      siteId: body.siteId,
      companyId: auth.companyId,
      recorderId: auth.userId,
      equipmentType: body.equipmentType,
      equipmentName: body.equipmentName,
      unit: body.unit ?? 'C',
      value: body.value,
      expectedMin: body.expectedMin,
      expectedMax: body.expectedMax,
      evidenceId: body.evidenceId ?? null
    }
  });
  return NextResponse.json(record, { status: 201 });
}
