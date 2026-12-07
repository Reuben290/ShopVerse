"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import Countdown from "@/components/Countdown";
import { Magnetic, Reveal, Spotlight, Tilt } from "@/components/fx";
import { Arrow, ArrowRight, Bolt, Coin, Fire, Return, Shield, Star, Truck } from "@/components/icons";
import ProductCard from "@/components/ProductCard";
import { categories, cedi, getProduct, img, IMAGES, products, type Category } from "@/lib/data";
import { useStore } from "@/lib/store";

const RIBBON = ["Free delivery over GH₵300", "Pay with MoMo", "Verified sellers", "Escrow-protected payments", "Earn ShopCoins", "30-day returns", "Same-day in Accra"];

function Ribbon({ tone, reverse, tilt }: { tone: string; reverse?: boolean; tilt: string }) {
  return (
    <div className={`overflow-hidden py-3.5 ${tone} ${tilt}`}>
      <div className={`flex w-max gap-10 whitespace-nowrap text-sm font-bold uppercase tracking-[0.18em] ${reverse ? "marquee-slow" : "marquee"}`}>
        {[...RIBBON, ...RIBBON, ...RIBBON, ...RIBBON].map((t, i) => (
          <span key={i} className="flex items-center gap-10">
            {t} <span aria-hidden>✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const { streak, coins, recent, ready, gamification } = useStore();
  const [tab, setTab] = useState<Category | "all">("all");
  const hero = getProduct("studio-wave-headphones")!;
  const flash = products.filter((p) => p.flash);
  const trending = products
    .filter((p) => tab === "all" || p.category === tab)
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 8);
  const recentItems = recent.map(getProduct).filter(Boolean).slice(0, 4);

  return (
    <>
      {/* ---------------- HERO ---------------- */}
      <Spotlight className="grain relative overflow-hidden bg-ink pb-24 pt-40 text-white">
        <div className="pointer-events-none absolute -right-40 top-20 h-[520px] w-[520px] rounded-full bg-flare/20 blur-[120px]" />
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-flare" /> 1,200+ verified sellers across Ghana
              </span>
            </Reveal>
            <Reveal delay={80}>
              <h1 className="mt-6 font-display text-[clamp(3rem,7.5vw,6.5rem)] font-light leading-[0.95] tracking-tight">
                Shop the <br />
                whole <em className="font-normal text-coral">verse.</em>
              </h1>
            </Reveal>
            <Reveal delay={160}>
              <p className="mt-6 max-w-md text-lg text-white/65">
                Local labels, global brands and everything in between. Checkout in three taps, pay with MoMo, and earn coins every time.
              </p>
            </Reveal>
            <Reveal delay={240} className="mt-9 flex flex-wrap items-center gap-4">
              <Magnetic>
                <Link href="/shop" className="btn btn-primary !px-7 !py-4" data-cursor="Shop">
                  Start shopping <Arrow width={18} height={18} className="arrow" />
                </Link>
              </Magnetic>
              <Magnetic strength={0.25}>
                <Link href="/rewards#spin" className="btn btn-ghost !px-6 !py-4 text-white">
                  🎡 Spin for today&apos;s deal
                </Link>
              </Magnetic>
            </Reveal>
            <Reveal delay={320} className="mt-14 grid max-w-md grid-cols-3 gap-6 border-t border-white/10 pt-6">
              {[
                ["120k+", "happy shoppers"],
                ["4.9/5", "average rating"],
                ["24h", "Accra delivery"],
              ].map(([n, l]) => (
                <div key={l}>
                  <p className="font-display text-3xl">{n}</p>
                  <p className="mt-1 text-xs uppercase tracking-wider text-white/45">{l}</p>
                </div>
              ))}
            </Reveal>
          </div>

          <Reveal delay={200} className="relative">
            <Tilt max={7} className="rounded-[36px]">
              <Link href={`/product/${hero.id}`} data-cursor="View" className="relative block aspect-[4/5] overflow-hidden rounded-[36px] bg-amber">
                <Image src={img(IMAGES.heroShopper, 1100)} alt="Shopper carrying bags" fill priority sizes="(max-width:1024px) 100vw, 45vw" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent" />
                <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-white">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] opacity-70">The Harmattan Edit</p>
                    <p className="font-display text-3xl italic">Dressed for the dust.</p>
                  </div>
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-ink"><Arrow /></span>
                </div>
              </Link>
            </Tilt>
            {/* floating product chip */}
            <div className="floaty absolute -left-6 top-10 hidden w-56 rounded-3xl bg-white p-3 text-ink shadow-2xl sm:block">
              <div className="flex items-center gap-3">
                <Image src={img(hero.image, 160)} alt="" width={56} height={56} className="h-14 w-14 rounded-2xl object-cover" />
                <div>
                  <p className="text-sm font-semibold leading-tight">{hero.title}</p>
                  <p className="text-xs text-mute">
                    <span className="font-semibold text-flare">{cedi(hero.price)}</span> <s>{cedi(hero.compareAt!)}</s>
                  </p>
                </div>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-cream">
                <div className="h-full w-[82%] rounded-full bg-flare" />
              </div>
              <p className="mt-1.5 text-[11px] text-mute">82% claimed · only {hero.stock} left</p>
            </div>
            <div className="floaty absolute -bottom-6 right-6 flex items-center gap-2 rounded-full bg-forest px-4 py-3 text-sm text-white shadow-2xl [animation-delay:-2.5s]">
              <Coin className="text-amber" /> Earn <b>1 coin</b> per GH₵1
            </div>
          </Reveal>
        </div>
      </Spotlight>

      {/* ---------------- RIBBONS ---------------- */}
      <div className="relative z-10 -mt-6 overflow-hidden py-6">
        <Ribbon tone="bg-flare text-white" tilt="-rotate-[1.5deg] scale-105" />
        <Ribbon tone="bg-coral text-white absolute inset-x-0 top-6 -z-10" tilt="rotate-[1.5deg] scale-105" reverse />
      </div>

      {/* ---------------- CATEGORIES ---------------- */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-flare">Browse</p>
            <h2 className="mt-2 font-display text-5xl leading-none tracking-tight md:text-6xl">
              Find your <em>thing.</em>
            </h2>
          </div>
          <Link href="/shop" className="ulink flex items-center gap-2 font-medium">All categories <ArrowRight width={16} height={16} /></Link>
        </Reveal>
        <div className="grid auto-rows-[220px] grid-cols-2 gap-4 md:grid-cols-4">
          {categories.map((c, i) => (
            <Reveal key={c.id} delay={i * 70} className={i === 0 ? "col-span-2 row-span-2" : i === 3 ? "md:col-span-2" : ""}>
              <Tilt max={5} className="h-full rounded-[28px]">
                <Link href={`/shop?category=${c.id}`} data-cursor="Explore" className="group relative block h-full overflow-hidden rounded-[28px] bg-cream">
                  <Image src={img(c.image, i === 0 ? 1000 : 600)} alt="" fill sizes="(max-width:768px) 50vw, 33vw" className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-white">
                    <div>
                      <p className={`font-display ${i === 0 ? "text-5xl" : "text-2xl"}`}>{c.label}</p>
                      <p className="mt-1 text-sm text-white/70">{c.blurb}</p>
                    </div>
                    <span className="grid h-10 w-10 shrink-0 -rotate-45 place-items-center rounded-full bg-white/20 backdrop-blur transition-all duration-500 group-hover:rotate-0 group-hover:bg-white group-hover:text-ink">
                      <ArrowRight width={18} height={18} />
                    </span>
                  </div>
                </Link>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------- FLASH SALE ---------------- */}
      <Spotlight className="bg-ink py-20 text-white">
        <div className="mx-auto max-w-7xl px-6">
          <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-amber"><Bolt width={14} height={14} /> Flash sale</p>
              <h2 className="mt-2 font-display text-5xl leading-none tracking-tight md:text-6xl">
                Gone at <em className="text-coral">midnight.</em>
              </h2>
            </div>
            <Countdown />
          </Reveal>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {flash.map((p, i) => {
              const claimed = Math.min(95, Math.round((p.sold / (p.sold + p.stock * 20)) * 100));
              return (
                <Reveal key={p.id} delay={i * 80} className="flex flex-col gap-3">
                  <ProductCard p={p} tone="dark" />
                  <div className="px-2">
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-gradient-to-r from-amber to-flare" style={{ width: `${claimed}%` }} />
                    </div>
                    <p className="mt-1.5 flex justify-between text-xs text-white/50"><span>{claimed}% claimed</span><span>{p.stock} left</span></p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </Spotlight>

      {/* ---------------- TRENDING ---------------- */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-flare"><Fire width={14} height={14} /> Trending</p>
            <h2 className="mt-2 font-display text-5xl leading-none tracking-tight md:text-6xl">
              Worth a second <em>look.</em>
            </h2>
          </div>
          <div className="flex flex-wrap gap-2" role="tablist">
            {(["all", "shoes", "fashion", "electronics", "home"] as const).map((t) => (
              <button key={t} role="tab" aria-selected={tab === t} data-on={tab === t} onClick={() => setTab(t)} className="chip capitalize">{t}</button>
            ))}
          </div>
        </Reveal>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {trending.map((p, i) => (
            <Reveal key={p.id + tab} delay={(i % 4) * 70}>
              <ProductCard p={p} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------- PROMISES ---------------- */}
      <section className="border-y border-black/5 bg-cream">
        <div className="mx-auto grid max-w-7xl gap-px bg-black/5 md:grid-cols-4">
          {[
            [Truck, "Fast, tracked delivery", "Live map tracking from seller to door."],
            [Shield, "Escrow protection", "Sellers are paid only once you confirm delivery."],
            [Return, "Easy 30-day returns", "Print a label, drop it off, get refunded."],
            [Coin, "Coins on everything", "1 coin per GH₵1, redeem at checkout."],
          ].map(([Icon, t, d], i) => {
            const I = Icon as typeof Truck;
            return (
              <Reveal key={t as string} delay={i * 80} className="group bg-cream p-8 transition-colors hover:bg-white">
                <I className="h-8 w-8 text-flare transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-110" />
                <p className="mt-5 font-semibold">{t as string}</p>
                <p className="mt-1 text-sm text-mute">{d as string}</p>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ---------------- REWARDS ---------------- */}
      {gamification && (
        <section className="mx-auto max-w-7xl px-6 py-24">
          <Spotlight as="div" className="grain overflow-hidden rounded-[40px] bg-forest p-8 text-white md:p-14">
            <div className="grid items-center gap-12 lg:grid-cols-2">
              <Reveal>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber">ShopVerse Rewards</p>
                <h2 className="mt-3 font-display text-5xl leading-[1] tracking-tight md:text-6xl">
                  Shopping that <em className="text-amber">pays you</em> back.
                </h2>
                <p className="mt-5 max-w-md text-white/70">Collect coins, keep your streak alive, unlock tiers and badges. Clear odds, no dark patterns, and you can switch it all off anytime.</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Magnetic>
                    <Link href="/rewards" className="btn btn-light">See my rewards <Arrow width={16} height={16} className="arrow" /></Link>
                  </Magnetic>
                  <Link href="/rewards#refer" className="btn btn-ghost text-white">Invite a friend · GH₵20</Link>
                </div>
              </Reveal>
              <div className="grid grid-cols-2 gap-4">
                {[
                  ["Your coins", ready ? coins.toLocaleString() : "—", "≈ " + cedi(Math.floor(coins / 10)) + " off"],
                  ["Visit streak", ready ? `${streak} day${streak === 1 ? "" : "s"}` : "—", `${Math.max(0, 7 - streak)} to a mystery coupon`],
                  ["Daily spin", "1 free", "Win up to 500 coins"],
                  ["Badges", "6 to earn", "First review, Eco shopper…"],
                ].map(([l, v, s], i) => (
                  <Reveal key={l} delay={i * 90}>
                    <Tilt max={8} className="rounded-3xl">
                      <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                        <p className="text-xs uppercase tracking-wider text-white/50">{l}</p>
                        <p className="mt-2 font-display text-3xl">{v}</p>
                        <p className="mt-1 text-xs text-white/60">{s}</p>
                      </div>
                    </Tilt>
                  </Reveal>
                ))}
              </div>
            </div>
          </Spotlight>
        </section>
      )}

      {/* ---------------- SELLERS ---------------- */}
      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <Reveal className="relative min-h-[420px] overflow-hidden rounded-[40px]">
            <Image src={img(IMAGES.rail, 1000)} alt="A boutique clothing rail" fill sizes="50vw" className="object-cover" />
            <div className="absolute bottom-5 left-5 rounded-2xl bg-white/90 p-4 backdrop-blur">
              <p className="text-xs text-mute">Esi&apos;s Boutique · this week</p>
              <p className="font-display text-3xl">GH₵18,420</p>
              <p className="text-xs font-semibold text-emerald-600">▲ 24% vs last week</p>
            </div>
          </Reveal>
          <Reveal delay={120} className="flex flex-col justify-center rounded-[40px] bg-cream p-8 md:p-14">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-flare">For sellers</p>
            <h2 className="mt-3 font-display text-5xl leading-[1] tracking-tight">
              Your shop, <em>open</em> to the whole verse.
            </h2>
            <ul className="mt-6 space-y-3 text-ink/80">
              {["List in bulk by CSV, or let AI write your descriptions", "Weekly payouts straight to MoMo or bank", "Sales, traffic and rating insights in one dashboard", "Go live and sell while you stream"].map((t) => (
                <li key={t} className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-flare" />{t}</li>
              ))}
            </ul>
            <div className="mt-8">
              <Magnetic>
                <Link href="/manage" className="btn btn-dark">Open shop manager <Arrow width={16} height={16} className="arrow" /></Link>
              </Magnetic>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------- REVIEWS ---------------- */}
      <section className="overflow-hidden bg-ink py-24 text-white">
        <Reveal className="mx-auto mb-12 max-w-7xl px-6">
          <h2 className="font-display text-5xl tracking-tight md:text-6xl">Loved, and <em className="text-coral">reviewed.</em></h2>
          <p className="mt-3 flex items-center gap-2 text-white/60"><Star className="text-amber" width={18} /> 4.9 average from 48,000+ verified reviews</p>
        </Reveal>
        <div className="flex w-max gap-4 marquee [animation-duration:60s] hover:[animation-play-state:paused]">
          {[...Array(2)].flatMap((_, k) =>
            [
              ["Ama O.", "Accra", "Reordered my cleanser in one tap on the trotro. It was at my door before I got home."],
              ["Kofi B.", "Legon", "Flash sale + coins + a spin coupon. Got the headphones for almost half. Not complaining."],
              ["Esi A.", "Seller, Osu", "My boutique went from Instagram DMs to 300 orders a month. Payouts land every Friday."],
              ["Yaw D.", "Kumasi", "Tracking map is actually live. I watched the rider turn onto my street."],
              ["Akosua P.", "Tema", "Returned a size that didn't fit, label printed at home, refund in two days."],
            ].map(([n, w, t], i) => (
              <figure key={`${k}-${i}`} className="w-[340px] shrink-0 rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:-translate-y-1 hover:border-white/30">
                <div className="flex gap-0.5 text-amber">{[...Array(5)].map((_, j) => <Star key={j} width={14} height={14} />)}</div>
                <blockquote className="mt-4 text-white/85">&ldquo;{t}&rdquo;</blockquote>
                <figcaption className="mt-5 text-sm"><b>{n}</b> <span className="text-white/50">· {w}</span></figcaption>
              </figure>
            )),
          )}
        </div>
      </section>

      {/* ---------------- RECENTLY VIEWED ---------------- */}
      {recentItems.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-20">
          <Reveal><h2 className="mb-8 font-display text-4xl">Pick up where you <em>left off</em></h2></Reveal>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {recentItems.map((p) => <ProductCard key={p!.id} p={p!} />)}
          </div>
        </section>
      )}
    </>
  );
}
