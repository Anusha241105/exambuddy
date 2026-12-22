export function chunkText(text: string, size = 800, overlap = 150): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  const chunks: string[] = [];
  let start = 0;

  while (start < clean.length) {
    let end = Math.min(start + size, clean.length);

    if (end < clean.length) {
      const lastBreak = Math.max(
        clean.lastIndexOf(". ", end),
        clean.lastIndexOf(" ", end)
      );
      if (lastBreak > start + size / 2) end = lastBreak + 1;
    }

    chunks.push(clean.slice(start, end).trim());
    if (end >= clean.length) break;
    start = Math.max(end - overlap, start + 1);
  }

  return chunks;
}
