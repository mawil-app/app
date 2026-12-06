import { tokenize } from "./arabic";
import type { LawArticle, LawId } from "./types";

/** فهرس BM25 بسيط في الذاكرة */
export class LawIndex {
  private docs: LawArticle[];
  private tf: Map<string, number>[];
  private df = new Map<string, number>();
  private lengths: number[];
  private avgLen: number;
  private byId = new Map<string, LawArticle>();

  constructor(docs: LawArticle[]) {
    this.docs = docs;
    this.tf = docs.map((d) => {
      // العنوان والقسم لهما وزن أعلى
      const tokens = [
        ...tokenize(`${d.title} ${d.title} ${d.section}`),
        ...tokenize(d.text),
      ];
      const m = new Map<string, number>();
      for (const t of tokens) m.set(t, (m.get(t) ?? 0) + 1);
      for (const t of m.keys()) this.df.set(t, (this.df.get(t) ?? 0) + 1);
      return m;
    });
    this.lengths = this.tf.map((m) => [...m.values()].reduce((a, b) => a + b, 0));
    this.avgLen = this.lengths.reduce((a, b) => a + b, 0) / Math.max(1, docs.length);
    for (const d of docs) this.byId.set(d.id, d);
  }

  get size() {
    return this.docs.length;
  }

  get(id: string): LawArticle | undefined {
    return this.byId.get(id);
  }

  /** مواد نظام معيّن برقمها */
  findByNumber(lawId: LawId, kind: LawArticle["kind"], n: number): LawArticle | undefined {
    return this.docs.find((d) => d.lawId === lawId && d.kind === kind && d.number === n);
  }

  search(query: string, opts: { lawIds?: LawId[]; limit?: number } = {}): LawArticle[] {
    const { limit = 8 } = opts;
    const only = opts.lawIds?.length ? new Set(opts.lawIds) : null;
    const q = [...new Set(tokenize(query))];
    if (q.length === 0) return [];
    const N = this.docs.length;
    const k1 = 1.4;
    const b = 0.75;
    const scored: { doc: LawArticle; score: number }[] = [];
    this.docs.forEach((doc, i) => {
      if (only && !only.has(doc.lawId)) return;
      let score = 0;
      for (const t of q) {
        const f = this.tf[i].get(t);
        if (!f) continue;
        const df = this.df.get(t) ?? 0;
        const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
        score += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * this.lengths[i]) / this.avgLen)));
      }
      // مواد النظام مقدّمة قليلاً على مواد اللائحة
      if (score > 0) scored.push({ doc, score: doc.kind === "law" ? score * 1.1 : score });
    });
    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((s) => s.doc);
  }
}
