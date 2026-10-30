// BM25 with a code-aware tokenizer, shared by the site search and the Allfather lab.

export function tokenize(text: string, codeAware = true): string[] {
  const words = text.match(/[A-Za-z0-9_]+/g) ?? [];
  const tokens: string[] = [];
  for (const word of words) {
    const whole = word.toLowerCase();
    tokens.push(whole);
    if (!codeAware) continue;
    const parts = word
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .split(/[_\s]+/)
      .filter(Boolean);
    if (parts.length > 1) for (const part of parts) tokens.push(part.toLowerCase());
  }
  return tokens;
}

export interface Match {
  id: number;
  score: number;
  terms: string[];
}

export class Bm25 {
  private docs: Map<string, number>[];
  private lengths: number[];
  private average: number;
  private frequency = new Map<string, number>();

  constructor(
    texts: string[],
    private codeAware = true,
  ) {
    this.docs = texts.map((text) => {
      const counts = new Map<string, number>();
      for (const token of tokenize(text, codeAware)) counts.set(token, (counts.get(token) ?? 0) + 1);
      return counts;
    });
    this.lengths = this.docs.map((doc) => [...doc.values()].reduce((a, b) => a + b, 0));
    this.average = this.lengths.reduce((a, b) => a + b, 0) / Math.max(1, texts.length);
    for (const doc of this.docs) {
      for (const term of doc.keys()) this.frequency.set(term, (this.frequency.get(term) ?? 0) + 1);
    }
  }

  search(query: string, stopwords = STOPWORDS): Match[] {
    const terms = [...new Set(tokenize(query, this.codeAware))].filter((term) => !stopwords.has(term));
    const k1 = 1.4;
    const b = 0.72;
    const total = this.docs.length;
    return this.docs
      .map((doc, id) => {
        let score = 0;
        const matched: string[] = [];
        for (const term of terms) {
          const tf = doc.get(term);
          if (!tf) continue;
          const df = this.frequency.get(term) ?? 0;
          const idf = Math.log(1 + (total - df + 0.5) / (df + 0.5));
          score += (idf * (tf * (k1 + 1))) / (tf + k1 * (1 - b + (b * this.lengths[id]) / this.average));
          matched.push(term);
        }
        return { id, score, terms: matched };
      })
      .filter((match) => match.score > 0)
      .sort((x, y) => y.score - x.score);
  }
}

const STOPWORDS = new Set(
  'a an and are as at be by for from has how i in is it of on or that the to was were what when where which who why with'.split(' '),
);
