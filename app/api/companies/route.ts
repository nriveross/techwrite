import { prisma } from '@/lib/prisma';
import { canWrite, requireDemoAuth } from '@/lib/guards';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const auth = requireDemoAuth(request);
  const companies = await prisma.company.findMany({ where: { id: auth.companyId }, include: { sites: true } });
  return NextResponse.json(companies);
}

export async function POST(request: NextRequest) {
  const auth = requireDemoAuth(request);
  if (!canWrite(auth.role) || auth.role === 'operator') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const body = await request.json();
  const company = await prisma.company.create({ data: { name: body.name } });
  return NextResponse.json(company, { status: 201 });
}
