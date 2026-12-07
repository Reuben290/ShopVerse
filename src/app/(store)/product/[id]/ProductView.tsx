"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type PointerEvent } from "react";
import { Magnetic, Reveal } from "@/components/fx";
import { Arrow, Bag, Bell, Check, Close, Heart, Minus, Plus, Return, Shield, Star, Store, Truck } from "@/components/icons";
import ProductCard from "@/components/ProductCard";
import { cedi, getProduct, getSeller, img, products, reviewsFor } from "@/lib/data";
import { useStore } from "@/lib/store";

const REGIONS = { "Greater Accra": 0, Ashanti: 1, Western: 1, Central: 1, Northern: 2, Volta: 2 } as const;

export default function ProductView({ id }: { id: string }) {
  const p = getProduct(id)!;
  const seller = getSeller(p.sellerId);
  const { addToCart, toggleWish, wishlist, viewed, alerts, toggleAlert } = useStore();
  const [active, setActive] = useState(0);
  const [color, setColor] = useState(p.colors[0].name);
  const [size, setSize] = useState<string | undefined>(undefined);
  const [qty, setQty] = useState(1);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [region, setRegion] = useState<keyof typeof REGIONS>("Greater Accra");
  const [guide, setGuide] = useState(false);
  const [needSize, setNeedSize] = useState(false);
  const [tab, setTab] = useState<"details" | "reviews" | "qa">("details");

  useEffect(() => viewed(p.id), [p.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const reviews = reviewsFor(p);
  const fit = reviews.reduce((a, r) => ({ ...a, [r.fit ?? "true"]: (a[r.fit ?? "true"] ?? 0) + 1 }), {} as Record<string, number>);
  const similar = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  const together = products.filter((x) => x.category !== p.category).sort((a, b) => b.sold - a.sold).slice(0, 2);
  const bundle = p.price + together.reduce((n, x) => n + x.price, 0);
  const eta = new Date(Date.now() + (p.deliveryDays + REGIONS[region]) * 864e5).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  const wished = wishlist.includes(p.id);

  const add = () => {
    if (p.sizes && !size) {
      setNeedSize(true);
      return;
    }
    addToCart(p, { color, size, qty });
  };

  const onZoom = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };

  return (
    <div className="mx-auto max-w-7xl px-6 pb-24 pt-36">
      <nav className="mb-6 text-sm text-mute" aria-label="Breadcrumb">
        <Link href="/" className="ulink">Home</Link> / <Link href={`/shop?category=${p.category}`} className="ulink capitalize">{p.category}</Link> / <span className="text-ink">{p.title}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr]">
        {/* gallery */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div
            className="relative aspect-square overflow-hidden rounded-[32px] bg-cream"
            onPointerMove={onZoom}
            onPointerLeave={() => setZoom(null)}
            data-cursor="Zoom"
          >
            <Image
              src={img(p.gallery[active], 1400)}
              alt={p.title}
              fill
              priority
              sizes="(max-width:1024px) 100vw, 55vw"
              className="object-cover transition-transform duration-200"
              style={zoom ? { transform: "scale(2)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
            />
            {p.compareAt && <span className="absolute left-5 top-5 rounded-full bg-flare px-3 py-1.5 text-xs font-bold text-white">Save {cedi(p.compareAt - p.price)}</span>}
            <span className="absolute bottom-5 left-5 rounded-full bg-white/85 px-3 py-1.5 text-xs font-medium backdrop-blur">Hover to zoom</span>
          </div>
          {p.gallery.length > 1 && (
            <div className="mt-3 flex gap-3">
              {p.gallery.map((g, i) => (
                <button key={g} onClick={() => setActive(i)} aria-label={`Image ${i + 1}`} className={`relative h-20 w-20 overflow-hidden rounded-2xl ring-2 ring-offset-2 ring-offset-paper transition ${i === active ? "ring-ink" : "ring-transparent opacity-70 hover:opacity-100"}`}>
                  <Image src={img(g, 200)} alt="" fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* info */}
        <div>
          <p className="text-sm font-medium text-mute">{p.brand}</p>
          <h1 className="mt-1 font-display text-5xl leading-[1.02] tracking-tight">{p.title}</h1>
          <button onClick={() => setTab("reviews")} className="mt-3 flex items-center gap-2 text-sm">
            <span className="flex text-amber">{[...Array(5)].map((_, i) => <Star key={i} width={15} height={15} className={i < Math.round(p.rating) ? "" : "opacity-25"} />)}</span>
            <b>{p.rating}</b> <span className="ulink text-mute">{p.reviewCount} reviews</span> · <span className="text-mute">{p.sold.toLocaleString()} sold</span>
          </button>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-4xl font-semibold">{cedi(p.price)}</span>
            {p.compareAt && <span className="text-xl text-mute line-through">{cedi(p.compareAt)}</span>}
          </div>
          <p className="mt-1 text-sm text-mute">or 4 payments of {cedi(Math.ceil(p.price / 4))} with Buy Now Pay Later · earn <b className="text-amber">{Math.floor(p.price)} coins</b></p>

          <p className="mt-6 text-ink/80">{p.description}</p>

          {/* colour */}
          <div className="mt-8">
            <p className="mb-3 text-sm"><span className="text-mute">Colour:</span> <b>{color}</b></p>
            <div className="flex gap-3">
              {p.colors.map((c) => (
                <button key={c.name} onClick={() => setColor(c.name)} aria-label={c.name} aria-pressed={color === c.name} className={`h-10 w-10 rounded-full ring-2 ring-offset-2 ring-offset-paper transition hover:scale-110 ${color === c.name ? "ring-ink" : "ring-transparent"}`} style={{ background: c.hex, boxShadow: "inset 0 0 0 1px rgba(0,0,0,.1)" }} />
              ))}
            </div>
          </div>

          {/* size */}
          {p.sizes && (
            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between text-sm">
                <p><span className="text-mute">Size:</span> <b>{size ?? "Select"}</b></p>
                <button onClick={() => setGuide(true)} className="ulink font-medium">Size guide</button>
              </div>
              <div className={`flex flex-wrap gap-2 rounded-2xl transition ${needSize ? "animate-[shake_.4s] ring-2 ring-flare ring-offset-4 ring-offset-paper" : ""}`}>
                {p.sizes.map((s, i) => {
                  const out = i === p.sizes!.length - 1 && p.stock < 10;
                  return (
                    <button key={s} disabled={out} onClick={() => (setSize(s), setNeedSize(false))} className={`h-12 min-w-14 rounded-xl border px-3 text-sm font-medium transition ${size === s ? "border-ink bg-ink text-white" : "border-black/10 bg-white hover:border-ink"} disabled:cursor-not-allowed disabled:opacity-30 disabled:line-through`}>
                      {s}
                    </button>
                  );
                })}
              </div>
              {needSize && <p className="mt-2 text-sm text-flare">Pick a size first.</p>}
              <p className="mt-3 text-sm text-mute">
                Fits like: <b className="text-ink">{(fit.true ?? 0) >= (fit.small ?? 0) ? "True to size" : "Runs small"}</b> — {Math.round(((fit.true ?? 0) / reviews.length) * 100)}% of buyers say true to size
              </p>
            </div>
          )}

          {/* qty + actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full border border-black/10 bg-white">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-12 w-12 place-items-center rounded-full hover:bg-cream" aria-label="Decrease quantity"><Minus width={16} /></button>
              <span className="w-6 text-center font-semibold tabular-nums">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(p.stock, q + 1))} className="grid h-12 w-12 place-items-center rounded-full hover:bg-cream" aria-label="Increase quantity"><Plus width={16} /></button>
            </div>
            <Magnetic strength={0.2} className="flex-1">
              <button onClick={add} className="btn btn-primary w-full !py-4" data-cursor="Add">
                <Bag width={18} height={18} /> Add to bag · {cedi(p.price * qty)}
              </button>
            </Magnetic>
            <button onClick={() => toggleWish(p.id)} aria-pressed={wished} aria-label="Wishlist" className={`grid h-14 w-14 place-items-center rounded-full border transition hover:scale-105 active:scale-95 ${wished ? "border-flare bg-flare text-white" : "border-black/10 bg-white"}`}>
              <Heart filled={wished} />
            </button>
          </div>
          <p className={`mt-3 text-sm font-medium ${p.stock <= 6 ? "text-flare" : "text-emerald-700"}`}>
            {p.stock <= 6 ? `Hurry — only ${p.stock} left in stock` : "In stock, ready to ship"}
          </p>

          <button onClick={() => toggleAlert(p.id)} className="mt-4 flex items-center gap-2 text-sm font-medium">
            <Bell width={16} height={16} className={alerts.includes(p.id) ? "text-flare" : ""} />
            <span className="ulink">{alerts.includes(p.id) ? "Price-drop alert is on" : "Alert me if the price drops"}</span>
          </button>

          {/* delivery */}
          <div className="mt-8 divide-y divide-black/5 rounded-3xl bg-white">
            <div className="flex items-center gap-4 p-5">
              <Truck className="shrink-0 text-flare" />
              <div className="flex-1 text-sm">
                <p>Arrives by <b>{eta}</b></p>
                <p className="text-mute">Free over GH₵300 · tracked</p>
              </div>
              <select value={region} onChange={(e) => setRegion(e.target.value as keyof typeof REGIONS)} className="rounded-lg border border-black/10 px-2 py-1.5 text-sm" aria-label="Delivery region">
                {Object.keys(REGIONS).map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-4 p-5 text-sm"><Return className="shrink-0 text-flare" /> <p>Free 30-day returns · refund in 48h</p></div>
            <div className="flex items-center gap-4 p-5 text-sm"><Shield className="shrink-0 text-flare" /> <p>Escrow protection: seller is paid after you confirm delivery</p></div>
          </div>

          {/* seller */}
          <div className="mt-4 flex items-center gap-4 rounded-3xl bg-cream p-5">
            <div className="grid h-12 w-12 place-items-center rounded-full bg-ink text-white"><Store width={20} /></div>
            <div className="flex-1">
              <p className="flex items-center gap-1.5 font-semibold">{seller.name} {seller.verified && <Check width={15} className="rounded-full bg-emerald-600 p-0.5 text-white" />}</p>
              <p className="text-xs text-mute">{seller.city} · ★ {seller.rating} · {(seller.followers / 1000).toFixed(1)}k followers · since {seller.since}</p>
            </div>
            <Link href={`/shop?q=${encodeURIComponent(p.brand)}`} className="btn btn-ghost !px-4 !py-2 text-xs">Visit shop</Link>
          </div>
        </div>
      </div>

      {/* tabs */}
      <section className="mt-20">
        <div className="flex gap-6 border-b border-black/10" role="tablist">
          {(["details", "reviews", "qa"] as const).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`relative pb-3 text-sm font-semibold transition ${tab === t ? "text-ink" : "text-mute hover:text-ink"}`}>
              {{ details: "Details", reviews: `Reviews (${p.reviewCount})`, qa: "Questions" }[t]}
              <span className={`absolute inset-x-0 -bottom-px h-0.5 bg-flare transition-transform duration-300 ${tab === t ? "scale-x-100" : "scale-x-0"}`} />
            </button>
          ))}
        </div>
        <div className="py-8">
          {tab === "details" && (
            <ul className="grid gap-3 sm:grid-cols-2">
              {p.highlights.map((h) => <li key={h} className="flex items-center gap-3 rounded-2xl bg-white p-4"><Check className="text-flare" width={18} /> {h}</li>)}
            </ul>
          )}
          {tab === "reviews" && (
            <div className="grid gap-8 md:grid-cols-[240px_1fr]">
              <div>
                <p className="font-display text-6xl">{p.rating}</p>
                <div className="flex text-amber">{[...Array(5)].map((_, i) => <Star key={i} width={16} />)}</div>
                <p className="mt-1 text-sm text-mute">{p.reviewCount} verified reviews</p>
                {[5, 4, 3, 2, 1].map((s) => {
                  const pct = s === 5 ? 78 : s === 4 ? 15 : s === 3 ? 5 : 1;
                  return (
                    <div key={s} className="mt-2 flex items-center gap-2 text-xs">
                      {s}★<div className="h-1.5 flex-1 rounded-full bg-sand"><div className="h-full rounded-full bg-amber" style={{ width: `${pct}%` }} /></div>{pct}%
                    </div>
                  );
                })}
              </div>
              <div className="space-y-4">
                {reviews.map((r) => (
                  <Reveal key={r.name} className="rounded-3xl bg-white p-6">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold">{r.name} {r.verified && <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">Verified purchase</span>}</p>
                      <span className="text-xs text-mute">{r.date}</span>
                    </div>
                    <div className="mt-1 flex text-amber">{[...Array(5)].map((_, i) => <Star key={i} width={13} className={i < r.rating ? "" : "opacity-25"} />)}</div>
                    <p className="mt-3 text-ink/80">{r.text}</p>
                  </Reveal>
                ))}
              </div>
            </div>
          )}
          {tab === "qa" && (
            <div className="space-y-4">
              {[
                ["Does this ship outside Accra?", "Yes, nationwide. Kumasi and Takoradi are next-day, the north is 2–3 days."],
                ["Can I pay on delivery?", "Absolutely — cash or MoMo on delivery is available at checkout."],
              ].map(([q, a]) => (
                <div key={q} className="rounded-3xl bg-white p-6">
                  <p className="font-semibold">Q: {q}</p>
                  <p className="mt-2 text-ink/75"><b className="text-flare">{seller.name}:</b> {a}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* frequently bought together */}
      <Reveal as="section" className="mt-10 rounded-[36px] bg-ink p-8 text-white md:p-10">
        <h2 className="font-display text-3xl">Frequently bought <em className="text-flare">together</em></h2>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          {[p, ...together].map((x, i) => (
            <div key={x.id} className="flex items-center gap-4">
              {i > 0 && <Plus className="text-white/40" />}
              <Link href={`/product/${x.id}`} className="group flex items-center gap-3 rounded-2xl bg-white/5 p-2 pr-4 transition hover:bg-white/10">
                <Image src={img(x.image, 160)} alt="" width={64} height={64} className="h-16 w-16 rounded-xl object-cover" />
                <div>
                  <p className="text-sm font-medium">{x.title}</p>
                  <p className="text-sm text-white/60">{cedi(x.price)}</p>
                </div>
              </Link>
            </div>
          ))}
          <div className="ml-auto text-right">
            <p className="text-sm text-white/60">Bundle price (−5%)</p>
            <p className="text-2xl font-semibold">{cedi(Math.round(bundle * 0.95))}</p>
            <button
              onClick={() => [p, ...together].forEach((x) => addToCart(x))}
              className="btn btn-light mt-2 !py-2.5"
            >
              Add all three <Arrow width={16} className="arrow" />
            </button>
          </div>
        </div>
      </Reveal>

      <section className="mt-20">
        <Reveal><h2 className="mb-8 font-display text-4xl">Similar <em>items</em></h2></Reveal>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {similar.map((x) => <ProductCard key={x.id} p={x} />)}
        </div>
      </section>

      {/* size guide */}
      {guide && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-ink/60 p-4 backdrop-blur" onClick={() => setGuide(false)} data-lenis-prevent>
          <div className="w-full max-w-md rounded-3xl bg-paper p-6" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Size guide">
            <div className="flex items-center justify-between">
              <p className="font-display text-2xl">Size guide</p>
              <button onClick={() => setGuide(false)} aria-label="Close"><Close /></button>
            </div>
            <table className="mt-4 w-full text-sm">
              <thead><tr className="text-left text-mute"><th className="py-2">{p.category === "shoes" ? "EU" : "Size"}</th><th>{p.category === "shoes" ? "UK" : "Chest (cm)"}</th><th>{p.category === "shoes" ? "Foot (cm)" : "Waist (cm)"}</th></tr></thead>
              <tbody>
                {p.sizes!.map((s, i) => (
                  <tr key={s} className="border-t border-black/5">
                    <td className="py-2 font-medium">{s}</td>
                    <td>{p.category === "shoes" ? 5.5 + i : 84 + i * 6}</td>
                    <td>{p.category === "shoes" ? (24.5 + i * 0.7).toFixed(1) : 68 + i * 6}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <style>{`@keyframes shake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}`}</style>
    </div>
  );
}
