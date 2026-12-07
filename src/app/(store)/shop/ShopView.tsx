"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Reveal } from "@/components/fx";
import { Camera, Close, Search, Star } from "@/components/icons";
import ProductCard from "@/components/ProductCard";
import { categories, cedi, getSeller, products, type Category } from "@/lib/data";
import { search, suggest } from "@/lib/search";

const SORTS = {
  relevance: "Relevance",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  newest: "Newest",
  best: "Best-selling",
  rating: "Top rated",
} as const;
type Sort = keyof typeof SORTS;

const MAX = 8000;

export default function ShopView() {
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState(params.get("q") ?? "");
  const query = params.get("q") ?? "";
  const cat = params.get("category") as Category | null;
  const sort = (params.get("sort") as Sort) ?? "relevance";
  const deals = params.get("deals") === "flash";

  const [price, setPrice] = useState(MAX);
  const [minRating, setMinRating] = useState(0);
  const [fast, setFast] = useState(false);
  const [brands, setBrands] = useState<string[]>([]);
  const [city, setCity] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const set = (k: string, v: string | null) => {
    const p = new URLSearchParams(params.toString());
    if (v) p.set(k, v);
    else p.delete(k);
    router.replace(`/shop?${p}`, { scroll: false });
  };

  const base = useMemo(() => search(query), [query]);
  const allBrands = [...new Set(products.map((p) => p.brand))].sort();
  const cities = [...new Set(products.map((p) => getSeller(p.sellerId).city))];

  const list = useMemo(() => {
    let r = base.filter(
      (p) =>
        (!cat || p.category === cat) &&
        (!deals || p.flash || p.compareAt) &&
        p.price <= price &&
        p.rating >= minRating &&
        (!fast || p.deliveryDays <= 1) &&
        (!brands.length || brands.includes(p.brand)) &&
        (!city || getSeller(p.sellerId).city === city),
    );
    const s = [...r];
    if (sort === "price-asc") s.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") s.sort((a, b) => b.price - a.price);
    if (sort === "best") s.sort((a, b) => b.sold - a.sold);
    if (sort === "rating") s.sort((a, b) => b.rating - a.rating);
    if (sort === "newest") s.sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
    r = s;
    return r;
  }, [base, cat, deals, price, minRating, fast, brands, city, sort]);

  const didYouMean = query && base.length === 0 ? suggest(query) : null;
  const activeCount = [cat, deals, price < MAX, minRating, fast, brands.length, city].filter(Boolean).length;
  const reset = () => {
    setPrice(MAX);
    setMinRating(0);
    setFast(false);
    setBrands([]);
    setCity("");
    router.replace(query ? `/shop?q=${encodeURIComponent(query)}` : "/shop", { scroll: false });
  };

  const Filters = (
    <div className="space-y-8">
      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-mute">Category</p>
        <div className="flex flex-wrap gap-2">
          <button className="chip" data-on={!cat} onClick={() => set("category", null)}>All</button>
          {categories.map((c) => (
            <button key={c.id} className="chip" data-on={cat === c.id} onClick={() => set("category", cat === c.id ? null : c.id)}>{c.label}</button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-3 flex justify-between text-xs font-semibold uppercase tracking-widest text-mute">Max price <span className="text-ink">{price >= MAX ? "Any" : cedi(price)}</span></p>
        <input type="range" min={100} max={MAX} step={50} value={price} onChange={(e) => setPrice(+e.target.value)} className="w-full accent-flare" aria-label="Maximum price" />
      </div>
      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-mute">Rating</p>
        <div className="flex gap-2">
          {[0, 4, 4.5, 4.8].map((r) => (
            <button key={r} className="chip" data-on={minRating === r} onClick={() => setMinRating(r)}>
              {r ? <><Star width={12} height={12} className="text-amber" />{r}+</> : "Any"}
            </button>
          ))}
        </div>
      </div>
      <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-white p-4">
        <span>
          <span className="block font-medium">Next-day delivery</span>
          <span className="text-xs text-mute">Arrives tomorrow</span>
        </span>
        <input type="checkbox" checked={fast} onChange={(e) => setFast(e.target.checked)} className="peer sr-only" />
        <span className="relative h-6 w-11 rounded-full bg-sand transition peer-checked:bg-flare after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5" />
      </label>
      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-mute">Brand</p>
        <div className="space-y-1">
          {allBrands.map((b) => (
            <label key={b} className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-white">
              <input type="checkbox" className="h-4 w-4 accent-flare" checked={brands.includes(b)} onChange={() => setBrands((x) => (x.includes(b) ? x.filter((y) => y !== b) : [...x, b]))} />
              <span className="text-sm">{b}</span>
            </label>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-mute">Seller location</p>
        <select value={city} onChange={(e) => setCity(e.target.value)} className="w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm" aria-label="Seller location">
          <option value="">Anywhere in Ghana</option>
          {cities.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <button onClick={reset} className="text-sm font-medium text-flare ulink">Clear all filters</button>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-6 pb-24 pt-36">
      <Reveal>
        <nav className="text-sm text-mute" aria-label="Breadcrumb">
          <Link href="/" className="ulink">Home</Link> / <Link href="/shop" className="ulink">Shop</Link>
          {cat && <> / <span className="capitalize text-ink">{cat}</span></>}
        </nav>
        <h1 className="mt-3 font-display text-5xl tracking-tight md:text-7xl">
          {deals ? <>Flash <em className="text-flare">deals</em></> : query ? <>Results for <em>&ldquo;{query}&rdquo;</em></> : cat ? <span className="capitalize">{cat}</span> : <>Shop <em>everything</em></>}
        </h1>
      </Reveal>

      <form onSubmit={(e) => (e.preventDefault(), set("q", q || null))} className="mt-8 flex items-center gap-3 rounded-full border border-black/10 bg-white py-2 pl-5 pr-2 focus-within:border-ink">
        <Search className="text-mute" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search 20,000+ products" className="flex-1 bg-transparent outline-none" aria-label="Search" />
        <label className="grid h-10 w-10 cursor-pointer place-items-center rounded-full transition hover:bg-cream" title="Search by photo">
          <Camera />
          <input type="file" accept="image/*" className="sr-only" onChange={() => { set("q", "sneakers"); setQ("sneakers"); }} aria-label="Visual search: upload a photo" />
        </label>
        <button className="btn btn-dark !py-2.5">Search</button>
      </form>

      {didYouMean && (
        <p className="mt-4 text-sm">
          Did you mean{" "}
          <button className="font-semibold text-flare underline" onClick={() => { setQ(didYouMean); set("q", didYouMean); }}>{didYouMean}</button>?
        </p>
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-32">{Filters}</div>
        </aside>
        <div>
          <div className="mb-6 flex items-center justify-between gap-4">
            <p className="text-sm text-mute">{list.length} product{list.length === 1 ? "" : "s"}</p>
            <div className="flex items-center gap-2">
              <button onClick={() => setFiltersOpen(true)} className="chip lg:hidden">Filters {activeCount > 0 && `(${activeCount})`}</button>
              <select value={sort} onChange={(e) => set("sort", e.target.value)} className="rounded-full border border-black/10 bg-white px-4 py-2 text-sm" aria-label="Sort by">
                {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
          </div>
          {list.length === 0 ? (
            <div className="rounded-3xl bg-cream p-16 text-center">
              <p className="font-display text-3xl">Nothing here… yet.</p>
              <p className="mt-2 text-mute">Try loosening a filter or searching something else.</p>
              <button onClick={reset} className="btn btn-dark mt-6">Reset filters</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
              {list.map((p, i) => (
                <Reveal key={p.id} delay={(i % 3) * 60}>
                  <ProductCard p={p} priority={i < 3} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* mobile filter drawer */}
      <div className={`fixed inset-0 z-[60] lg:hidden ${filtersOpen ? "" : "pointer-events-none"}`} data-lenis-prevent>
        <div className={`absolute inset-0 bg-ink/50 transition-opacity ${filtersOpen ? "opacity-100" : "opacity-0"}`} onClick={() => setFiltersOpen(false)} />
        <div className={`absolute inset-y-0 right-0 w-[86%] max-w-sm overflow-y-auto bg-paper p-6 transition-transform duration-500 ${filtersOpen ? "" : "translate-x-full"}`}>
          <div className="mb-6 flex items-center justify-between">
            <p className="font-display text-2xl">Filters</p>
            <button onClick={() => setFiltersOpen(false)} aria-label="Close filters"><Close /></button>
          </div>
          {Filters}
          <button onClick={() => setFiltersOpen(false)} className="btn btn-dark mt-8 w-full">Show {list.length} results</button>
        </div>
      </div>
    </div>
  );
}
