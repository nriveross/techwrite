import { NextRequest, NextResponse } from 'next/server';
import JSZip from 'jszip';
import { prisma } from '@/lib/prisma';
import { requireDemoAuth } from '@/lib/guards';

export async function GET(request: NextRequest) {
  const auth = requireDemoAuth(request);
  const { searchParams } = new URL(request.url);
  const siteId = searchParams.get('siteId');
  if (!siteId) return NextResponse.json({ error: 'siteId is required' }, { status: 400 });

  const [gaps, evidences] = await Promise.all([
    prisma.gap.findMany({ where: { companyId: auth.companyId, siteId, createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } }),
    prisma.evidence.findMany({ where: { companyId: auth.companyId, siteId } })
  ]);

  const zip = new JSZip();
  const summary = `HACCP Audit Summary\nOpen gaps: ${gaps.filter((g) => g.status === 'open').length}\nClosed gaps: ${gaps.filter((g) => g.status === 'closed').length}\nEvidence count: ${evidences.length}`;
  zip.file('summary.pdf', summary);

  for (const ev of evidences) {
    zip.file(`evidence/${ev.category}/${ev.filename}.txt`, `Storage key: ${ev.storageKey}\nResponsible: ${ev.responsible}`);
  }

  const content = await zip.generateAsync({ type: 'uint8array' });
  return new NextResponse(content, {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="audit-${siteId}.zip"`
    }
  });
}
