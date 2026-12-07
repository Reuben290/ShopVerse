"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Magnetic, Reveal } from "@/components/fx";
import { Arrow, Close, Coin, Minus, Plus, Truck } from "@/components/icons";
import ProductCard from "@/components/ProductCard";
import { cedi, getProduct, img, products } from "@/lib/data";
import { COUPONS, FREE_DELIVERY_OVER, totals } from "@/lib/pricing";
import { useStore } from "@/lib/store";

export default function CartPage() {
  const { cart, saved, subtotal, setQty, remove, saveForLater, moveToCart, ready, toast } = useStore();
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState<string | null>(null);
  const t = totals(subtotal, applied, 0);
  const toFree = Math.max(0, FREE_DELIVERY_OVER - subtotal);
  const suggestions = products.filter((p) => !cart.some((c) => c.productId === p.id) && p.price < 400).slice(0, 4);

  const apply = (e: React.FormEvent) => {
    e.preventDefault();
    const k = code.trim().toUpperCase();
    if (!COUPONS[k]) return toast("That code isn't valid", "info");
    setApplied(k);
    sessionStorage.setItem("sv:coupon", k);
    toast(`Applied: ${COUPONS[k].label}`);
  };

  if (!ready) return <div className="min-h-screen" />;

  return (
    <div className="mx-auto max-w-7xl px-6 pb-24 pt-36">
      <h1 className="font-display text-5xl tracking-tight md:text-7xl">Your <em>bag</em></h1>

      {cart.length === 0 ? (
        <Reveal className="mt-10 rounded-[36px] bg-cream p-16 text-center">
          <p className="font-display text-4xl">Your bag is feeling light.</p>
          <p className="mt-2 text-mute">Fill it with something you&apos;ll love — or spin for a coupon first.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Magnetic><Link href="/shop" className="btn btn-dark">Start shopping <Arrow width={16} className="arrow" /></Link></Magnetic>
            <Link href="/rewards#spin" className="btn btn-ghost">Daily spin</Link>
          </div>
        </Reveal>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div>
            {/* free delivery progress */}
            <div className="mb-6 rounded-3xl bg-white p-5">
              <p className="flex items-center gap-2 text-sm">
                <Truck width={18} className="text-flare" />
                {toFree > 0 ? <>Add <b>{cedi(toFree)}</b> more for free delivery</> : <b>You&apos;ve unlocked free delivery 🎉</b>}
              </p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-cream">
                <div className="h-full rounded-full bg-gradient-to-r from-amber to-flare transition-all duration-700" style={{ width: `${Math.min(100, (subtotal / FREE_DELIVERY_OVER) * 100)}%` }} />
              </div>
            </div>

            <ul className="divide-y divide-black/5 rounded-3xl bg-white">
              {cart.map((i) => {
                const p = getProduct(i.productId)!;
                return (
                  <li key={i.key} className="flex gap-4 p-4 sm:gap-6 sm:p-5">
                    <Link href={`/product/${p.id}`} className="relative h-28 w-24 shrink-0 overflow-hidden rounded-2xl bg-cream sm:h-32 sm:w-28">
                      <Image src={img(p.image, 300)} alt={p.title} fill className="object-cover transition-transform duration-500 hover:scale-110" />
                    </Link>
                    <div className="flex flex-1 flex-col">
                      <div className="flex justify-between gap-4">
                        <div>
                          <Link href={`/product/${p.id}`} className="font-medium hover:underline">{p.title}</Link>
                          <p className="text-sm text-mute">{i.color}{i.size && ` · Size ${i.size}`}</p>
                        </div>
                        <p className="font-semibold">{cedi(p.price * i.qty)}</p>
                      </div>
                      <div className="mt-auto flex flex-wrap items-center gap-3 pt-3">
                        <div className="flex items-center rounded-full border border-black/10">
                          <button onClick={() => setQty(i.key, i.qty - 1)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-cream" aria-label="Decrease"><Minus width={14} /></button>
                          <span className="w-6 text-center text-sm font-semibold tabular-nums">{i.qty}</span>
                          <button onClick={() => setQty(i.key, Math.min(p.stock, i.qty + 1))} className="grid h-9 w-9 place-items-center rounded-full hover:bg-cream" aria-label="Increase"><Plus width={14} /></button>
                        </div>
                        <button onClick={() => saveForLater(i.key)} className="ulink text-sm text-mute hover:text-ink">Save for later</button>
                        <button onClick={() => remove(i.key)} className="ml-auto grid h-9 w-9 place-items-center rounded-full text-mute transition hover:bg-flare/10 hover:text-flare" aria-label="Remove"><Close width={16} /></button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {saved.length > 0 && (
              <div className="mt-10">
                <h2 className="mb-4 font-display text-2xl">Saved for later</h2>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {saved.map((i) => {
                    const p = getProduct(i.productId)!;
                    return (
                      <li key={i.key} className="flex items-center gap-3 rounded-2xl bg-white p-3">
                        <Image src={img(p.image, 160)} alt="" width={56} height={56} className="h-14 w-14 rounded-xl object-cover" />
                        <div className="flex-1 text-sm"><p className="font-medium">{p.title}</p><p className="text-mute">{cedi(p.price)}</p></div>
                        <button onClick={() => moveToCart(i.key)} className="chip">Move to bag</button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-[32px] bg-ink p-6 text-white">
              <h2 className="font-display text-2xl">Summary</h2>
              <form onSubmit={apply} className="mt-5 flex gap-2">
                <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Coupon or gift card" className="flex-1 rounded-full bg-white/10 px-4 py-2.5 text-sm uppercase outline-none placeholder:normal-case placeholder:text-white/40 focus:bg-white/15" aria-label="Coupon code" />
                <button className="rounded-full bg-white px-4 text-sm font-semibold text-ink transition hover:bg-flare hover:text-white">Apply</button>
              </form>
              <p className="mt-2 text-xs text-white/40">Try WELCOME10, FRIEND20 or FREESHIP</p>
              <dl className="mt-6 space-y-3 text-sm">
                <div className="flex justify-between"><dt className="text-white/60">Subtotal</dt><dd>{cedi(subtotal)}</dd></div>
                {t.discount > 0 && <div className="flex justify-between text-emerald-400"><dt>{applied}</dt><dd>−{cedi(t.discount)}</dd></div>}
                <div className="flex justify-between"><dt className="text-white/60">Delivery</dt><dd>{t.delivery ? cedi(t.delivery) : "Free"}</dd></div>
                <div className="flex justify-between border-t border-white/10 pt-3 text-lg font-semibold"><dt>Total</dt><dd>{cedi(t.total)}</dd></div>
              </dl>
              <p className="mt-3 flex items-center gap-1.5 text-xs text-amber"><Coin width={14} /> You&apos;ll earn {Math.floor(t.total)} ShopCoins</p>
              <Magnetic strength={0.15} className="mt-6 w-full">
                <Link href="/checkout" className="btn btn-primary w-full !py-4" data-cursor="Pay">Checkout <Arrow width={16} className="arrow" /></Link>
              </Magnetic>
              <p className="mt-3 text-center text-xs text-white/40">Guest checkout available · MoMo, card, PayPal, BNPL, cash on delivery</p>
            </div>
          </aside>
        </div>
      )}

      {suggestions.length > 0 && (
        <section className="mt-20">
          <Reveal><h2 className="mb-8 font-display text-3xl">Little <em>extras</em> under GH₵400</h2></Reveal>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {suggestions.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
