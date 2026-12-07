"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Magnetic } from "@/components/fx";
import { Arrow, Check, Coin, Shield } from "@/components/icons";
import { cedi, getProduct, img } from "@/lib/data";
import { COINS_PER_CEDI, COUPONS, totals } from "@/lib/pricing";
import { useStore } from "@/lib/store";

const PAYMENTS = [
  { id: "mtn", label: "MTN MoMo", sub: "Approve on your phone", color: "#ffcc00", momo: true },
  { id: "telecel", label: "Telecel Cash", sub: "Approve on your phone", color: "#e60000", momo: true },
  { id: "at", label: "AT Money", sub: "Approve on your phone", color: "#0057b8", momo: true },
  { id: "card", label: "Card", sub: "Visa, Mastercard · via Paystack", color: "#121733" },
  { id: "paypal", label: "PayPal", sub: "For international buyers", color: "#003087" },
  { id: "wallet", label: "Apple / Google Pay", sub: "One tap", color: "#555" },
  { id: "bnpl", label: "Pay in 4", sub: "Buy now, pay later · 0% interest", color: "#f5a54a" },
  { id: "cod", label: "Cash on delivery", sub: "Pay the rider · cash or MoMo", color: "#2a2470" },
];

const SLOTS = ["Tomorrow · 9am–12pm", "Tomorrow · 12pm–4pm", "Tomorrow · 4pm–8pm", "Saturday · 10am–2pm"];
const PINS = [
  { label: "East Legon", x: 68, y: 32 },
  { label: "Osu", x: 44, y: 70 },
  { label: "Madina", x: 72, y: 16 },
  { label: "Spintex", x: 84, y: 54 },
];

export default function Checkout() {
  const router = useRouter();
  const { cart, subtotal, coins, placeOrder, ready } = useStore();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [pin, setPin] = useState(0);
  const [slot, setSlot] = useState(SLOTS[0]);
  const [pay, setPay] = useState("mtn");
  const [momo, setMomo] = useState("");
  const [useCoins, setUseCoins] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [err, setErr] = useState("");
  const [coupon, setCoupon] = useState<string | null>(null);

  useEffect(() => setCoupon(sessionStorage.getItem("sv:coupon")), []);
  useEffect(() => {
    if (ready && cart.length === 0 && !placing) router.replace("/cart");
  }, [ready, cart.length, placing, router]);

  const coinsUsed = useCoins ? Math.min(coins, Math.max(0, subtotal - 1) * COINS_PER_CEDI) : 0;
  const t = totals(subtotal, coupon, coinsUsed);
  const method = PAYMENTS.find((p) => p.id === pay)!;

  const next = () => {
    setErr("");
    if (step === 0) {
      if (name.trim().length < 2) return setErr("Please add your name.");
      if (!/^0\d{9}$/.test(phone.replace(/\s/g, ""))) return setErr("Phone should be 10 digits, e.g. 024 123 4567.");
      if (street.trim().length < 3) return setErr("Add a street or landmark so the rider can find you.");
    }
    if (step === 1 && method.momo && !/^0\d{9}$/.test((momo || phone).replace(/\s/g, ""))) return setErr("Enter the MoMo number to charge.");
    setStep((s) => s + 1);
  };

  const place = async () => {
    setPlacing(true);
    await new Promise((r) => setTimeout(r, 1400)); // simulate payment intent + webhook confirmation
    const order = placeOrder({
      items: cart.map((i) => ({ ...i, price: getProduct(i.productId)!.price })),
      subtotal,
      discount: t.discount,
      coinsUsed,
      delivery: t.delivery,
      total: t.total,
      payment: method.label,
      address: `${street}, ${PINS[pin].label}, Accra`,
      slot,
    });
    sessionStorage.removeItem("sv:coupon");
    router.push(`/order/${order.id}`);
  };

  if (!ready || cart.length === 0) return <div className="min-h-screen" />;

  const steps = ["Delivery", "Payment", "Review"];
  const input = "w-full rounded-2xl border border-black/10 bg-white px-4 py-3.5 outline-none transition focus:border-ink";

  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 pt-36">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h1 className="font-display text-5xl tracking-tight md:text-6xl">Checkout</h1>
        <ol className="flex items-center gap-2 text-sm" aria-label="Checkout steps">
          {steps.map((s, i) => (
            <li key={s} className="flex items-center gap-2">
              <button onClick={() => i < step && setStep(i)} className={`flex items-center gap-2 rounded-full px-3 py-1.5 font-medium transition ${i === step ? "bg-ink text-white" : i < step ? "bg-emerald-100 text-emerald-800" : "text-mute"}`} aria-current={i === step ? "step" : undefined}>
                <span className="grid h-5 w-5 place-items-center rounded-full bg-current/10 text-[11px]">{i < step ? <Check width={12} /> : i + 1}</span>
                {s}
              </button>
              {i < 2 && <span className="h-px w-6 bg-black/15" />}
            </li>
          ))}
        </ol>
      </div>
      <p className="mt-3 text-sm text-mute">Checking out as guest · <Link href="/account" className="ulink text-ink">Sign in</Link> to use saved addresses</p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          {step === 0 && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium">Full name<input className={`${input} mt-1.5`} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
                <label className="text-sm font-medium">Phone<input className={`${input} mt-1.5`} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="024 123 4567" inputMode="tel" autoComplete="tel" /></label>
                <label className="text-sm font-medium sm:col-span-2">Street, house no. or landmark<input className={`${input} mt-1.5`} value={street} onChange={(e) => setStreet(e.target.value)} placeholder="12 Boundary Rd, opposite the Shell station" autoComplete="street-address" /></label>
              </div>
              <div>
                <p className="mb-2 text-sm font-medium">Drop a pin</p>
                <div className="relative aspect-[16/8] overflow-hidden rounded-3xl bg-[#dfe7dc]" role="radiogroup" aria-label="Delivery area">
                  <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 50" aria-hidden>
                    <path d="M0 40 Q30 30 50 38 T100 30" stroke="#fff" strokeWidth="1.6" fill="none" />
                    <path d="M20 0 L35 50M60 0 Q55 25 70 50M0 18 H100" stroke="#fff" strokeWidth="1" fill="none" />
                    <path d="M0 46 Q40 44 100 48 V50 H0Z" fill="#a9cbe0" />
                  </svg>
                  {PINS.map((p, i) => (
                    <button key={p.label} role="radio" aria-checked={pin === i} onClick={() => setPin(i)} className="group absolute -translate-x-1/2 -translate-y-full" style={{ left: `${p.x}%`, top: `${p.y * 2}%` }}>
                      <span className={`block rounded-full px-3 py-1 text-xs font-semibold shadow-md transition ${pin === i ? "scale-110 bg-flare text-white" : "bg-white group-hover:scale-105"}`}>{p.label}</span>
                      <span className={`mx-auto block h-2 w-0.5 ${pin === i ? "bg-flare" : "bg-white"}`} />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-sm font-medium">Delivery slot</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {SLOTS.map((s) => (
                    <button key={s} onClick={() => setSlot(s)} className={`rounded-2xl border p-4 text-left text-sm transition ${slot === s ? "border-ink bg-ink text-white" : "border-black/10 bg-white hover:border-ink"}`} aria-pressed={slot === s}>{s}</button>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Payment method">
                {PAYMENTS.map((m) => (
                  <button key={m.id} role="radio" aria-checked={pay === m.id} onClick={() => setPay(m.id)} className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 ${pay === m.id ? "border-ink bg-white shadow-lg" : "border-black/10 bg-white/60 hover:border-black/30"}`}>
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[10px] font-bold text-white" style={{ background: m.color, color: m.id === "mtn" ? "#000" : "#fff" }}>{m.label.slice(0, 2).toUpperCase()}</span>
                    <span className="flex-1"><span className="block text-sm font-semibold">{m.label}</span><span className="text-xs text-mute">{m.sub}</span></span>
                    <span className={`h-5 w-5 rounded-full border-2 transition ${pay === m.id ? "border-[6px] border-flare" : "border-black/20"}`} />
                  </button>
                ))}
              </div>
              {method.momo && (
                <label className="block text-sm font-medium">{method.label} number
                  <input className={`${input} mt-1.5`} value={momo || phone} onChange={(e) => setMomo(e.target.value)} inputMode="tel" />
                  <span className="mt-1.5 block text-xs font-normal text-mute">You&apos;ll get a prompt on this phone to approve with your PIN.</span>
                </label>
              )}
              {pay === "card" && <p className="rounded-2xl bg-cream p-4 text-sm">Card details are entered in the secure Paystack window on the next step. They never touch our servers.</p>}
              {pay === "bnpl" && <p className="rounded-2xl bg-cream p-4 text-sm">4 payments of <b>{cedi(Math.ceil(t.total / 4))}</b>, every 2 weeks. No interest when paid on time.</p>}
              <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-forest p-5 text-white">
                <span className="flex items-center gap-3">
                  <Coin className="text-amber" />
                  <span><span className="block font-semibold">Use my ShopCoins</span><span className="text-xs text-white/60">{coins.toLocaleString()} coins = {cedi(Math.floor(coins / COINS_PER_CEDI))} off</span></span>
                </span>
                <input type="checkbox" checked={useCoins} onChange={(e) => setUseCoins(e.target.checked)} className="peer sr-only" />
                <span className="relative h-6 w-11 rounded-full bg-white/20 transition peer-checked:bg-amber after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5" />
              </label>
            </>
          )}

          {step === 2 && (
            <div className="space-y-4">
              {[
                ["Deliver to", `${name} · ${phone}`, `${street}, ${PINS[pin].label}, Accra`, 0],
                ["Slot", slot, "Rider calls 15 minutes before arrival", 0],
                ["Pay with", method.label, method.momo ? `Prompt to ${momo || phone}` : method.sub, 1],
              ].map(([h, a, b, s]) => (
                <div key={h as string} className="flex items-start justify-between rounded-3xl bg-white p-5">
                  <div><p className="text-xs uppercase tracking-widest text-mute">{h}</p><p className="mt-1 font-semibold">{a}</p><p className="text-sm text-mute">{b}</p></div>
                  <button onClick={() => setStep(s as number)} className="ulink text-sm font-medium">Edit</button>
                </div>
              ))}
              <p className="flex items-center gap-2 text-sm text-mute"><Shield width={16} className="text-emerald-700" /> Your payment is held in escrow until you confirm delivery.</p>
            </div>
          )}

          {err && <p className="rounded-2xl bg-flare/10 p-3 text-sm font-medium text-flare" role="alert">{err}</p>}

          <div className="flex items-center gap-3">
            {step > 0 && <button onClick={() => setStep((s) => s - 1)} className="btn btn-ghost">Back</button>}
            {step < 2 ? (
              <Magnetic strength={0.2}>
                <button onClick={next} className="btn btn-dark !px-8">Continue <Arrow width={16} className="arrow" /></button>
              </Magnetic>
            ) : (
              <Magnetic strength={0.2}>
                <button onClick={place} disabled={placing} className="btn btn-primary !px-10 !py-4 disabled:opacity-70" data-cursor="Pay">
                  {placing ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" /> {method.momo ? "Waiting for approval…" : "Processing…"}</> : <>Place order · {cedi(t.total)}</>}
                </button>
              </Magnetic>
            )}
          </div>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-[32px] bg-white p-6">
            <h2 className="font-display text-2xl">Order</h2>
            <ul className="mt-4 space-y-3">
              {cart.map((i) => {
                const p = getProduct(i.productId)!;
                return (
                  <li key={i.key} className="flex items-center gap-3">
                    <div className="relative">
                      <Image src={img(p.image, 120)} alt="" width={52} height={52} className="h-13 w-13 rounded-xl object-cover" />
                      <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-ink text-[10px] font-bold text-white">{i.qty}</span>
                    </div>
                    <p className="flex-1 text-sm">{p.title}<span className="block text-xs text-mute">{i.color}{i.size && ` · ${i.size}`}</span></p>
                    <p className="text-sm font-medium">{cedi(p.price * i.qty)}</p>
                  </li>
                );
              })}
            </ul>
            <dl className="mt-6 space-y-2 border-t border-black/5 pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-mute">Subtotal</dt><dd>{cedi(subtotal)}</dd></div>
              {t.discount > 0 && <div className="flex justify-between text-emerald-700"><dt>{coupon} · {COUPONS[coupon!].label}</dt><dd>−{cedi(t.discount)}</dd></div>}
              {t.coinValue > 0 && <div className="flex justify-between text-amber"><dt>ShopCoins</dt><dd>−{cedi(t.coinValue)}</dd></div>}
              <div className="flex justify-between"><dt className="text-mute">Delivery</dt><dd>{t.delivery ? cedi(t.delivery) : "Free"}</dd></div>
              <div className="flex justify-between pt-2 text-lg font-semibold"><dt>Total</dt><dd>{cedi(t.total)}</dd></div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
