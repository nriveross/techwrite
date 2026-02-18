export interface EmbeddingProvider {
  embed(text: string): Promise<number[]>;
}

export class OpenAIEmbeddingProvider implements EmbeddingProvider {
  async embed(text: string): Promise<number[]> {
    // TODO(P1): integrar llamada real a OpenAI embeddings.
    return Array.from({ length: 12 }, (_, i) => (text.length % (i + 3)) / 10);
  }
}

export class OllamaEmbeddingProvider implements EmbeddingProvider {
  async embed(text: string): Promise<number[]> {
    // TODO(P1): integrar endpoint local de Ollama.
    return Array.from({ length: 12 }, (_, i) => (text.length % (i + 5)) / 10);
  }
}

export function cosineSimilarity(a: number[], b: number[]) {
  const dot = a.reduce((acc, val, i) => acc + val * (b[i] ?? 0), 0);
  const normA = Math.sqrt(a.reduce((acc, val) => acc + val * val, 0));
  const normB = Math.sqrt(b.reduce((acc, val) => acc + val * val, 0));
  if (!normA || !normB) return 0;
  return dot / (normA * normB);
}
