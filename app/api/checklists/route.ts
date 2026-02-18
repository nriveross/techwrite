import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { canWrite, requireDemoAuth } from '@/lib/guards';

export async function POST(request: NextRequest) {
  const auth = requireDemoAuth(request);
  if (!canWrite(auth.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const body = await request.json();
  const record = await prisma.checklistRecord.create({
    data: {
      companyId: auth.companyId,
      siteId: body.siteId,
      recorderId: auth.userId,
      templateId: body.templateId,
      answersJson: body.answers,
      comment: body.comment,
      photoKey: body.photoKey
    }
  });
  return NextResponse.json(record, { status: 201 });
}
