import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { canWrite, requireDemoAuth } from '@/lib/guards';
import { uploadToStorage } from '@/lib/storage';
import { chunkText, extractTextFromPdf, extractTextFromXlsx } from '@/services/extract';

export async function POST(request: NextRequest) {
  const auth = requireDemoAuth(request);
  if (!canWrite(auth.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const formData = await request.formData();
  const file = formData.get('file') as File;
  const siteId = String(formData.get('siteId'));
  const category = String(formData.get('category'));
  const area = String(formData.get('area'));
  const responsible = String(formData.get('responsible'));
  const documentDate = new Date(String(formData.get('date')));
  const expiryDateRaw = formData.get('expiryDate');

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const key = `${auth.companyId}/${siteId}/${Date.now()}-${file.name}`;
  await uploadToStorage(key, buffer, file.type);

  let extractedText = '';
  if (file.type === 'application/pdf') extractedText = await extractTextFromPdf(buffer);
  if (file.type.includes('sheet') || file.name.endsWith('.xlsx')) extractedText = extractTextFromXlsx(buffer);

  const evidence = await prisma.evidence.create({
    data: {
      companyId: auth.companyId,
      siteId,
      uploaderId: auth.userId,
      filename: file.name,
      mimeType: file.type,
      storageKey: key,
      documentDate,
      category,
      area,
      responsible,
      expiryDate: expiryDateRaw ? new Date(String(expiryDateRaw)) : null,
      extractedText
    }
  });

  if (extractedText) {
    await prisma.documentChunk.createMany({
      data: chunkText(extractedText).map((content, chunkIndex) => ({
        companyId: auth.companyId,
        siteId,
        evidenceId: evidence.id,
        chunkIndex,
        content
      }))
    });
  }

  return NextResponse.json(evidence, { status: 201 });
}

export async function GET(request: NextRequest) {
  const auth = requireDemoAuth(request);
  const { searchParams } = new URL(request.url);
  const siteId = searchParams.get('siteId') ?? undefined;
  const category = searchParams.get('category') ?? undefined;

  const items = await prisma.evidence.findMany({
    where: {
      companyId: auth.companyId,
      ...(siteId ? { siteId } : {}),
      ...(category ? { category } : {})
    },
    orderBy: { documentDate: 'desc' }
  });
  return NextResponse.json(items);
}
