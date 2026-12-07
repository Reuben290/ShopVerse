"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Magnetic, Reveal } from "@/components/fx";
import { Arrow, Check, Coin, Truck } from "@/components/icons";
import { cedi, getProduct, img } from "@/lib/data";
import { STATUSES, statusIndex, statusLabel } from "@/lib/orders";
import { useStore } from "@/lib/store";


function Confetti() {
  const bits = Array.from({ length: 48 });
  return (
    <div className="pointer-events-none fixed inset-0 z-[80] overflow-hidden" aria-hidden>
      {bits.map((_, i) => (
        <span
          key={i}
          className="absolute top-[-10px] h-3 w-2 rounded-sm"
          style={{
            left: `${(i * 37) % 100}%`,
            background: ["#6d5df5", "#f5a54a", "#2a2470", "#f2ece1"][i % 4],
            animation: `fall ${2.2 + (i % 5) * 0.4}s ${(i % 8) * 0.08}s cubic-bezier(.2,.6,.4,1) forwards`,
            transform: `rotate(${i * 30}deg)`,
          }}
        />
      ))}
      <style>{`@keyframes fall{to{transform:translateY(110vh) rotate(720deg);opacity:.2}}`}</style>
    </div>
  );
}

export default function OrderPage() {
  const { id } = useParams<{ id: string }>();
  const { orders, ready, addToCart } = useStore();
  const [now, setNow] = useState(Date.now());
  const [party, setParty] = useState(true);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    const c = setTimeout(() => setParty(false), 4000);
    return () => (clearInterval(t), clearTimeout(c));
  }, []);

  if (!ready) return <div className="min-h-screen" />;
  const o = orders.find((x) => x.id === id);
  if (!o)
    return (
      <div className="mx-auto max-w-3xl px-6 pb-24 pt-40 text-center">
        <h1 className="font-display text-5xl">Order not found</h1>
        <Link href="/account" className="btn btn-dark mt-8">See my orders</Link>
      </div>
    );

  const s = statusIndex(o, now);
  const fresh = now - o.placedAt < 10000;
  const progress = s / 4;

  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 pt-36">
      {fresh && party && <Confetti />}
      <Reveal className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-sm text-mute">Order #{o.id} · {new Date(o.placedAt).toLocaleString("en-GB")}</p>
          <h1 className="mt-2 font-display text-5xl tracking-tight md:text-6xl">{s < 0 ? <>This order was <em className="text-flare">cancelled.</em></> : s === 4 ? <>Delivered. <em className="text-flare">Enjoy!</em></> : <>Thank you — it&apos;s <em className="text-flare">on its way.</em></>}</h1>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-forest px-5 py-3 text-white">
          <Coin className="text-amber" /> <b>+{o.coinsEarned}</b> ShopCoins earned
        </div>
      </Reveal>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        {/* live map */}
        <Reveal className="relative aspect-[16/10] overflow-hidden rounded-[32px] bg-[#dfe7dc]">
          <svg viewBox="0 0 160 100" className="absolute inset-0 h-full w-full" aria-hidden>
            <path d="M0 70 Q50 55 80 68 T160 55" stroke="#fff" strokeWidth="3" fill="none" />
            <path d="M30 0 L50 100M110 0 Q100 50 120 100M0 30 H160" stroke="#fff" strokeWidth="2" fill="none" />
            <path id="route" d="M20 85 C 50 80, 45 40, 80 45 S 120 20, 140 20" stroke="#121733" strokeWidth="1.6" strokeDasharray="3 3" fill="none" />
            <circle cx="20" cy="85" r="3" fill="#121733" />
            <circle cx="140" cy="20" r="4" fill="#6d5df5" />
          </svg>
          <div
            className="absolute grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ink text-white shadow-xl transition-all duration-1000"
            style={{ left: `${12.5 + progress * 75}%`, top: `${85 - progress * 65}%` }}
          >
            <Truck width={18} />
          </div>
          <div className="absolute left-4 top-4 rounded-2xl bg-white/90 px-4 py-3 text-sm backdrop-blur">
            <p className="font-semibold">{statusLabel(s)}</p>
            <p className="text-xs text-mute">{s < 4 ? `ETA ${o.slot}` : "Left at your door"}</p>
          </div>
        </Reveal>

        {/* timeline */}
        <Reveal delay={100} className="rounded-[32px] bg-white p-6">
          <h2 className="font-display text-2xl">Status</h2>
          <ol className="mt-5 space-y-0">
            {STATUSES.map((st, i) => (
              <li key={st} className="relative flex gap-4 pb-6 last:pb-0">
                {i < 4 && <span className={`absolute left-[11px] top-6 h-full w-0.5 transition-colors duration-700 ${i < s ? "bg-flare" : "bg-sand"}`} />}
                <span className={`relative z-10 grid h-6 w-6 place-items-center rounded-full transition-all duration-500 ${i <= s ? "bg-flare text-white" : "bg-sand"} ${i === s && s < 4 ? "ring-4 ring-flare/20" : ""}`}>
                  {i <= s && <Check width={13} />}
                </span>
                <div>
                  <p className={`font-medium ${i <= s ? "" : "text-mute"}`}>{st}</p>
                  <p className="text-xs text-mute">
                    {["Order received", o.paymentState === "cod" ? "Pay the rider on delivery" : `Paid with ${o.payment}${o.paymentState === "demo" ? " (demo)" : ""}`, "Seller is packing your items", "With your rider", o.address][i]}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-xs text-mute">{o.status === undefined ? "Demo: status advances every 20 seconds until the shop updates it." : "Updated by the shop."}</p>
        </Reveal>
      </div>

      <Reveal className="mt-6 rounded-[32px] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl">Items</h2>
          <div className="flex gap-2">
            <button onClick={() => print()} className="btn btn-ghost !py-2 text-sm">Download invoice</button>
            <button onClick={() => o.items.forEach((i) => addToCart(getProduct(i.productId)!, { color: i.color, size: i.size, qty: i.qty }))} className="btn btn-dark !py-2 text-sm">Reorder all</button>
          </div>
        </div>
        <ul className="mt-4 divide-y divide-black/5">
          {o.items.map((i) => {
            const p = getProduct(i.productId)!;
            return (
              <li key={i.key} className="flex items-center gap-4 py-3">
                <Image src={img(p.image, 120)} alt="" width={56} height={56} className="h-14 w-14 rounded-xl object-cover" />
                <p className="flex-1 text-sm">{p.title}<span className="block text-xs text-mute">{i.color}{i.size && ` · ${i.size}`} · ×{i.qty}</span></p>
                <p className="font-medium">{cedi(i.price * i.qty)}</p>
              </li>
            );
          })}
        </ul>
        <dl className="mt-4 space-y-1 border-t border-black/5 pt-4 text-sm">
          {o.discount > 0 && <div className="flex justify-between text-emerald-700"><dt>Discount</dt><dd>−{cedi(o.discount)}</dd></div>}
          {o.coinsUsed > 0 && <div className="flex justify-between text-amber"><dt>{o.coinsUsed} coins redeemed</dt><dd>−{cedi(Math.floor(o.coinsUsed / 10))}</dd></div>}
          <div className="flex justify-between"><dt className="text-mute">Delivery</dt><dd>{o.delivery ? cedi(o.delivery) : "Free"}</dd></div>
          <div className="flex justify-between text-lg font-semibold"><dt>Total paid</dt><dd>{cedi(o.total)}</dd></div>
        </dl>
      </Reveal>

      <div className="mt-10 flex flex-wrap gap-3">
        <Magnetic><Link href="/shop" className="btn btn-primary">Keep shopping <Arrow width={16} className="arrow" /></Link></Magnetic>
        <Link href="/rewards" className="btn btn-ghost">Spend my coins</Link>
      </div>
    </div>
  );
}
