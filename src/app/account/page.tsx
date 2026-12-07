"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Reveal } from "@/components/fx";
import { Arrow, Check, Close } from "@/components/icons";
import { cedi, getProduct, img } from "@/lib/data";
import { STATUSES, statusIndex } from "@/lib/orders";
import { useStore } from "@/lib/store";

const CHANNELS = ["Email", "SMS", "Push", "In-app"] as const;
const TOPICS = ["Order updates", "Price drops", "Abandoned bag", "Promotions"] as const;
const REASONS = ["Wrong size", "Not as described", "Arrived damaged", "Changed my mind"];

export default function Account() {
  const { orders, ready, toast, coins, tier, gamification, setGamification } = useStore();
  const [now, setNow] = useState(Date.now());
  const [prefs, setPrefs] = useState<Record<string, boolean>>({ "Order updates|Email": true, "Order updates|SMS": true, "Order updates|Push": true, "Price drops|Push": true });
  const [ret, setRet] = useState<{ step: number; order?: string; reason?: string } | null>(null);
  const [chat, setChat] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(t);
  }, []);

  const exportData = () => {
    const blob = new Blob([localStorage.getItem("shopverse:v1") ?? "{}"], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "shopverse-my-data.json";
    a.click();
  };
  const deleteAccount = () => {
    if (!confirm("Delete your account and all local data? This can't be undone.")) return;
    localStorage.removeItem("shopverse:v1");
    location.href = "/";
  };

  if (!ready) return <div className="min-h-screen" />;
  const delivered = orders.filter((o) => statusIndex(o.placedAt, now) === 4);

  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 pt-36">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-sm text-mute">Guest shopper · {tier.name} tier · {coins.toLocaleString()} coins</p>
          <h1 className="mt-2 font-display text-5xl tracking-tight md:text-7xl">My <em>account</em></h1>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-ghost !py-2.5 text-sm" onClick={() => toast("Sign-in with phone OTP, Google or Apple coming soon", "info")}>Sign in</button>
          <button className="btn btn-dark !py-2.5 text-sm" onClick={() => toast("Two-factor authentication enabled")}>Enable 2FA</button>
        </div>
      </div>

      {/* orders */}
      <Reveal as="section" className="mt-12">
        <h2 className="font-display text-3xl">Orders &amp; tracking</h2>
        {orders.length === 0 ? (
          <div className="mt-4 rounded-3xl bg-cream p-10 text-center">
            <p className="text-mute">No orders yet.</p>
            <Link href="/shop" className="btn btn-dark mt-4">Start shopping</Link>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {orders.map((o) => {
              const s = statusIndex(o.placedAt, now);
              return (
                <li key={o.id}>
                  <Link href={`/order/${o.id}`} className="group flex flex-wrap items-center gap-4 rounded-3xl bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-lg">
                    <div className="flex -space-x-3">
                      {o.items.slice(0, 3).map((i) => (
                        <Image key={i.key} src={img(getProduct(i.productId)!.image, 120)} alt="" width={48} height={48} className="h-12 w-12 rounded-full border-2 border-white object-cover" />
                      ))}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold">#{o.id}</p>
                      <p className="text-xs text-mute">{new Date(o.placedAt).toLocaleDateString("en-GB")} · {o.items.length} item(s) · {cedi(o.total)}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${s === 4 ? "bg-emerald-100 text-emerald-800" : "bg-amber/15 text-amber"}`}>{STATUSES[s]}</span>
                    <Arrow width={18} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Reveal>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {/* returns */}
        <Reveal as="section" className="rounded-[32px] bg-white p-6" >
          <h2 id="returns" className="font-display text-2xl">Returns &amp; refunds</h2>
          {!ret ? (
            <>
              <p className="mt-2 text-sm text-mute">Start a return in three steps and print your label at home.</p>
              <button onClick={() => setRet({ step: 0 })} disabled={!delivered.length} className="btn btn-dark mt-5 !py-2.5 text-sm disabled:opacity-40">Start a return</button>
              {!delivered.length && <p className="mt-2 text-xs text-mute">Available once an order is delivered.</p>}
            </>
          ) : (
            <div className="mt-4 space-y-3">
              <div className="flex gap-1">{[0, 1, 2].map((i) => <span key={i} className={`h-1 flex-1 rounded-full ${i <= ret.step ? "bg-flare" : "bg-sand"}`} />)}</div>
              {ret.step === 0 && delivered.map((o) => (
                <button key={o.id} onClick={() => setRet({ step: 1, order: o.id })} className="w-full rounded-2xl border border-black/10 p-3 text-left text-sm hover:border-ink">Order #{o.id} · {cedi(o.total)}</button>
              ))}
              {ret.step === 1 && REASONS.map((r) => (
                <button key={r} onClick={() => setRet({ ...ret, step: 2, reason: r })} className="w-full rounded-2xl border border-black/10 p-3 text-left text-sm hover:border-ink">{r}</button>
              ))}
              {ret.step === 2 && (
                <div className="rounded-2xl bg-cream p-4 text-sm">
                  <p className="flex items-center gap-2 font-semibold"><Check width={16} className="text-emerald-700" /> Return approved for #{ret.order}</p>
                  <p className="mt-1 text-mute">Reason: {ret.reason}. Refund to original payment within 48h of drop-off.</p>
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => print()} className="btn btn-dark !py-2 text-xs">Print label</button>
                    <button onClick={() => setRet(null)} className="btn btn-ghost !py-2 text-xs">Done</button>
                  </div>
                </div>
              )}
            </div>
          )}
        </Reveal>

        {/* help */}
        <Reveal as="section" delay={80} className="rounded-[32px] bg-ink p-6 text-white">
          <h2 id="help" className="font-display text-2xl">Help centre</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {["Where is my order?", "How do ShopCoins work?", "Paying with MoMo", "Returns policy"].map((q) => (
              <li key={q}><details className="group rounded-2xl bg-white/5 p-3 open:bg-white/10"><summary className="cursor-pointer list-none font-medium">{q}<span className="float-right transition group-open:rotate-45">+</span></summary><p className="mt-2 text-white/60">Our help articles are managed in the admin CMS. Chat with us for anything urgent.</p></details></li>
            ))}
          </ul>
          <button onClick={() => setChat(true)} className="btn btn-light mt-5 !py-2.5 text-sm">Chat with the AI assistant</button>
        </Reveal>
      </div>

      {/* notifications */}
      <Reveal as="section" className="mt-6 overflow-x-auto rounded-[32px] bg-white p-6">
        <h2 className="font-display text-2xl">Notifications</h2>
        <p className="mt-1 text-sm text-mute">Every channel is opt-in, per category.</p>
        <table className="mt-5 w-full min-w-[480px] text-sm">
          <thead><tr><th className="pb-3 text-left font-medium text-mute">Topic</th>{CHANNELS.map((c) => <th key={c} className="pb-3 font-medium text-mute">{c}</th>)}</tr></thead>
          <tbody>
            {TOPICS.map((t) => (
              <tr key={t} className="border-t border-black/5">
                <td className="py-3">{t}</td>
                {CHANNELS.map((c) => {
                  const k = `${t}|${c}`;
                  return (
                    <td key={c} className="text-center">
                      <input type="checkbox" aria-label={`${t} by ${c}`} checked={!!prefs[k]} onChange={() => setPrefs((p) => ({ ...p, [k]: !p[k] }))} className="h-4 w-4 accent-flare" />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </Reveal>

      {/* privacy */}
      <Reveal as="section" className="mt-6 rounded-[32px] bg-cream p-6">
        <h2 id="privacy" className="font-display text-2xl">Privacy &amp; data</h2>
        <p className="mt-1 text-sm text-mute">Under the Ghana Data Protection Act 2012 and GDPR, your data is yours.</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button onClick={exportData} className="btn btn-dark !py-2.5 text-sm">Export my data</button>
          <button onClick={deleteAccount} className="btn btn-ghost !py-2.5 text-sm text-flare">Delete account</button>
          <label className="ml-auto flex items-center gap-3 text-sm">
            Games &amp; rewards
            <input type="checkbox" checked={gamification} onChange={(e) => setGamification(e.target.checked)} className="peer sr-only" />
            <span className="relative h-6 w-11 rounded-full bg-sand transition peer-checked:bg-flare after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5" />
          </label>
        </div>
      </Reveal>

      {chat && <Assistant onClose={() => setChat(false)} />}
    </div>
  );
}

function Assistant({ onClose }: { onClose: () => void }) {
  const [msgs, setMsgs] = useState([{ me: false, t: "Hi! I'm Verse, your shopping assistant. Ask me about orders, sizes or gift ideas." }]);
  const [q, setQ] = useState("");
  const reply = (t: string) => {
    const s = t.toLowerCase();
    if (s.includes("order") || s.includes("track")) return "You can follow any order live from My account → Orders. The map updates as your rider moves.";
    if (s.includes("gift")) return "For gifts under GH₵500, people love the Instant Film Camera's little sibling, the Forest bottle, or a Mystery Box from Rewards.";
    if (s.includes("size")) return "Every product page has a size guide and 'fits like' feedback from verified buyers.";
    if (s.includes("coin")) return "You earn 1 coin per GH₵1. Redeem 10 coins for GH₵1 off at checkout.";
    return "Good question! I'll pass that to a human teammate. Average reply time is under 5 minutes.";
  };
  return (
    <div className="fixed bottom-24 right-6 z-[60] flex h-[460px] w-[340px] flex-col overflow-hidden rounded-3xl bg-paper shadow-2xl" role="dialog" aria-label="Shopping assistant" data-lenis-prevent>
      <div className="flex items-center justify-between bg-ink p-4 text-white">
        <p className="font-semibold">Verse · AI assistant</p>
        <button onClick={onClose} aria-label="Close chat"><Close width={18} /></button>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto p-4">
        {msgs.map((m, i) => (
          <p key={i} className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${m.me ? "ml-auto bg-flare text-white" : "bg-white"}`}>{m.t}</p>
        ))}
      </div>
      <form
        className="flex gap-2 border-t border-black/5 p-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!q.trim()) return;
          setMsgs((m) => [...m, { me: true, t: q }, { me: false, t: reply(q) }]);
          setQ("");
        }}
      >
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask anything…" className="flex-1 rounded-full bg-white px-4 text-sm outline-none" aria-label="Message" />
        <button className="btn btn-primary !px-4 !py-2 text-sm">Send</button>
      </form>
    </div>
  );
}
