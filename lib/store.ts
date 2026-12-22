export type Doc = { name: string; chunks: string[] };

const g = globalThis as unknown as { __docs?: Map<string, Doc> };

export const docs: Map<string, Doc> = g.__docs ?? (g.__docs = new Map());
