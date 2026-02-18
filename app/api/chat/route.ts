import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireDemoAuth } from '@/lib/guards';
import { cosineSimilarity, OllamaEmbeddingProvider, OpenAIEmbeddingProvider } from '@/services/embeddings';

export async function POST(request: NextRequest) {
  const auth = requireDemoAuth(request);
  const body = await request.json();
  const provider = process.env.EMBEDDING_PROVIDER === 'ollama' ? new OllamaEmbeddingProvider() : new OpenAIEmbeddingProvider();

  const queryEmbedding = await provider.embed(body.question);
  const chunks = await prisma.documentChunk.findMany({ where: { companyId: auth.companyId, siteId: body.siteId }, take: 150 });

  const scored = await Promise.all(
    chunks.map(async (chunk) => {
      const emb = await provider.embed(chunk.content);
      return { chunk, score: cosineSimilarity(queryEmbedding, emb) };
    })
  );

  const top = scored.sort((a, b) => b.score - a.score).slice(0, 4).filter((s) => s.score > 0.15);

  if (!top.length) {
    return NextResponse.json({
      answer: 'No encuentro evidencia en los documentos cargados. Sugiero subir registros de temperaturas, checklist o capacitación con fechas.',
      sources: []
    });
  }

  return NextResponse.json({
    answer: `Encontré evidencia relevante en ${top.length} fragmentos internos.`,
    guardrail: 'Respuesta basada solo en documentos internos. No se usan normas externas.',
    sources: top.map((item) => ({ evidenceId: item.chunk.evidenceId, chunkIndex: item.chunk.chunkIndex, snippet: item.chunk.content.slice(0, 200) }))
  });
}
