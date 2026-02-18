import { prisma } from '@/lib/prisma';
import { canWrite, requireDemoAuth } from '@/lib/guards';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const auth = requireDemoAuth(request);
  const sites = await prisma.site.findMany({ where: { companyId: auth.companyId } });
  return NextResponse.json(sites);
}

export async function POST(request: NextRequest) {
  const auth = requireDemoAuth(request);
  if (!canWrite(auth.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const body = await request.json();
  const site = await prisma.site.create({
    data: {
      companyId: auth.companyId,
      name: body.name,
      location: body.location,
      temperatureWindow: body.temperatureWindow ?? 24
    }
  });
  return NextResponse.json(site, { status: 201 });
}
