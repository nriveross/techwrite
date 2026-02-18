import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { canWrite, requireDemoAuth } from '@/lib/guards';

export async function GET(request: NextRequest) {
  const auth = requireDemoAuth(request);
  const { searchParams } = new URL(request.url);
  const siteId = searchParams.get('siteId') ?? undefined;
  const rows = await prisma.capa.findMany({
    where: { companyId: auth.companyId, ...(siteId ? { siteId } : {}) },
    include: { gap: true },
    orderBy: { createdAt: 'desc' }
  });
  return NextResponse.json(rows);
}

export async function POST(request: NextRequest) {
  const auth = requireDemoAuth(request);
  if (!canWrite(auth.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const body = await request.json();

  const capa = await prisma.capa.create({
    data: {
      companyId: auth.companyId,
      siteId: body.siteId,
      gapId: body.gapId,
      title: body.title,
      probableCause: body.probableCause,
      assigneeId: body.assigneeId,
      dueDate: new Date(body.dueDate),
      createdBy: auth.userId
    }
  });

  return NextResponse.json(capa, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const auth = requireDemoAuth(request);
  if (!canWrite(auth.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const body = await request.json();

  const updated = await prisma.capa.update({
    where: { id: body.id },
    data: {
      status: body.status,
      closureComment: body.closureComment,
      closureFileKey: body.closureFileKey,
      closedBy: body.status === 'closed' ? auth.userId : null,
      closedAt: body.status === 'closed' ? new Date() : null
    }
  });

  if (body.status === 'closed') {
    await prisma.gap.update({ where: { id: updated.gapId }, data: { status: 'closed', closedAt: new Date() } });
  }

  return NextResponse.json(updated);
}
