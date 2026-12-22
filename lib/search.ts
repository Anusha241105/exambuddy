const STOPWORDS = new Set([
  "the", "is", "are", "was", "were", "and", "or", "of", "to", "in", "on",
  "for", "with", "a", "an", "it", "its", "this", "that", "be", "as", "at",
  "by", "from", "what", "which", "how", "why", "do", "does", "did", "you",
  "your", "can", "will", "has", "have", "had", "not", "but", "if", "then",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

export type Hit = { index: number; text: string; score: number };

export function searchChunks(chunks: string[], query: string, topK = 3): Hit[] {
  const k1 = 1.5;
  const b = 0.75;

  const docsTokens = chunks.map(tokenize);
  const N = chunks.length;
  const avgLen = docsTokens.reduce((sum, t) => sum + t.length, 0) / (N || 1);

  const queryTerms = Array.from(new Set(tokenize(query)));

  const df = new Map<string, number>();
  for (const term of queryTerms) {
    df.set(term, docsTokens.filter((tokens) => tokens.includes(term)).length);
  }

  const scored = docsTokens.map((tokens, index) => {
    let score = 0;
    for (const term of queryTerms) {
      const tf = tokens.filter((t) => t === term).length;
      if (tf === 0) continue;
      const n = df.get(term) ?? 0;
      const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
      score += (idf * tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * tokens.length) / avgLen));
    }
    return { index, text: chunks[index], score };
  });

  return scored
    .filter((h) => h.score > 0)
    .sort((a, b2) => b2.score - a.score)
    .slice(0, topK);
}
