import { products, SYNONYMS, type Product } from "./data";

/** Damerau-lite Levenshtein distance, early-exits past `max`. */
function distance(a: string, b: string, max = 2) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

const words = (p: Product) =>
  `${p.title} ${p.brand} ${p.category} ${p.tags.join(" ")} ${p.colors.map((c) => c.name).join(" ")}`
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

const index = products.map((p) => ({ p, w: words(p) }));

/** Scores each product against the query; tolerates typos and expands synonyms. */
export function search(q: string): Product[] {
  const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return products;
  const scored = index
    .map(({ p, w }) => {
      let score = 0;
      for (const t of terms) {
        const variants = [t, ...(SYNONYMS[t] ?? [])];
        let best = 0;
        for (const v of variants) {
          for (const word of w) {
            if (word === v) best = Math.max(best, 3);
            else if (word.startsWith(v)) best = Math.max(best, 2);
            else if (v.length > 3 && distance(word, v, v.length > 6 ? 2 : 1) <= (v.length > 6 ? 2 : 1)) best = Math.max(best, 1);
          }
        }
        if (!best) return { p, score: 0 };
        score += best;
      }
      return { p, score: score + p.rating / 10 };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored.map((x) => x.p);
}

export const POPULAR = ["sneakers", "headphones", "sunglasses", "leather jacket", "smartwatch", "sofa"];

/** "Did you mean" suggestion when the query matches nothing exactly. */
export function suggest(q: string): string | null {
  const t = q.toLowerCase().trim();
  if (!t) return null;
  const vocab = new Set(index.flatMap((x) => x.w));
  let best: [string, number] | null = null;
  for (const v of vocab) {
    const d = distance(t, v, 3);
    if (d > 0 && d <= 2 && (!best || d < best[1])) best = [v, d];
  }
  return best?.[0] ?? null;
}
