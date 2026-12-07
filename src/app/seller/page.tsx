"use client";

import Image from "next/image";
import { useState } from "react";
import BarChart from "@/components/BarChart";
import { Magnetic, Reveal, Tilt } from "@/components/fx";
import { Check, Plus } from "@/components/icons";
import { cedi, img, products } from "@/lib/data";
import { useStore } from "@/lib/store";

const SALES = [
  ["Mon", 1820], ["Tue", 2140], ["Wed", 1960], ["Thu", 2680], ["Fri", 3420], ["Sat", 3910], ["Sun", 2490],
].map(([label, value]) => ({ label: label as string, value: value as number }));

const ORDERS = [
  { id: "SV8K2LQ", buyer: "Ama O.", item: "Moto Leather Jacket", total: 1890, status: "New" },
  { id: "SV3PX9A", buyer: "Kwame A.", item: "Noir Classic Sunglasses", total: 420, status: "Packed" },
  { id: "SV7HD1C", buyer: "Efua M.", item: "Crochet Poncho Top ×2", total: 680, status: "With courier" },
  { id: "SV2WQ0E", buyer: "Yaw D.", item: "Commuter Daypack", total: 560, status: "Delivered" },
];
const FLOW = ["New", "Packed", "With courier", "Delivered"];

export default function Seller() {
  const { toast } = useStore();
  const [orders, setOrders] = useState(ORDERS);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [writing, setWriting] = useState(false);
  const mine = products.filter((p) => p.sellerId === "esi-boutique");

  const advance = (id: string) =>
    setOrders((o) => o.map((x) => (x.id === id ? { ...x, status: FLOW[Math.min(3, FLOW.indexOf(x.status) + 1)] } : x)));

  const aiWrite = async () => {
    if (!title.trim()) return toast("Add a product title first", "info");
    setWriting(true);
    const text = `Meet the ${title.trim()}: made in small batches in Accra with materials chosen to last. Easy to style, easy to care for, and built for the way you actually live.`;
    setDesc("");
    for (let i = 0; i <= text.length; i += 3) {
      setDesc(text.slice(0, i));
      await new Promise((r) => setTimeout(r, 12));
    }
    setDesc(text);
    setWriting(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-6 pb-24 pt-36">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="flex items-center gap-2 text-sm text-mute">Esi&apos;s Boutique · Accra <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800"><Check width={12} /> KYC verified</span></p>
          <h1 className="mt-2 font-display text-5xl tracking-tight md:text-7xl">Seller <em className="text-flare">centre</em></h1>
        </div>
        <div className="flex gap-2">
          <label className="btn btn-ghost cursor-pointer !py-2.5 text-sm">Bulk CSV upload<input type="file" accept=".csv" className="sr-only" onChange={(e) => e.target.files?.[0] && toast(`Imported ${e.target.files[0].name}`)} /></label>
          <Magnetic><a href="#new" className="btn btn-primary !py-2.5 text-sm"><Plus width={16} /> New listing</a></Magnetic>
        </div>
      </div>

      {/* KPIs */}
      <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          ["Sales this week", cedi(18420), "▲ 24% vs last week"],
          ["Conversion rate", "3.8%", "Target ≥ 3%"],
          ["Orders", "64", "8 awaiting packing"],
          ["Next payout", cedi(15230), "Friday · MTN MoMo"],
        ].map(([l, v, s], i) => (
          <Reveal key={l} delay={i * 60}>
            <Tilt max={6} className="rounded-3xl">
              <div className={`rounded-3xl p-5 ${i === 3 ? "bg-forest text-white" : "bg-white"}`}>
                <p className={`text-xs uppercase tracking-wider ${i === 3 ? "text-white/60" : "text-mute"}`}>{l}</p>
                <p className="mt-2 font-display text-4xl">{v}</p>
                <p className={`mt-1 text-xs ${i === 3 ? "text-amber" : "text-mute"}`}>{s}</p>
              </div>
            </Tilt>
          </Reveal>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Reveal className="rounded-[32px] bg-white p-6">
          <h2 className="font-display text-2xl">Revenue, last 7 days</h2>
          <p className="mb-6 text-sm text-mute">Hover a bar for the day&apos;s total.</p>
          <BarChart data={SALES} format={(n) => (n >= 1000 ? `₵${(n / 1000).toFixed(1)}k` : `₵${n}`)} />
        </Reveal>
        <Reveal delay={80} className="rounded-[32px] bg-ink p-6 text-white">
          <h2 className="font-display text-2xl">Traffic sources</h2>
          <ul className="mt-6 space-y-4 text-sm">
            {[["Search", 46], ["Home feed", 22], ["Live shopping", 14], ["Referrals", 11], ["Social", 7]].map(([l, v]) => (
              <li key={l as string}>
                <div className="flex justify-between"><span>{l}</span><span className="tabular-nums text-white/60">{v}%</span></div>
                <div className="mt-1.5 h-1.5 rounded-full bg-white/10"><div className="h-full rounded-full bg-amber" style={{ width: `${(v as number) * 2}%` }} /></div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      {/* orders */}
      <Reveal as="section" className="mt-6 overflow-x-auto rounded-[32px] bg-white p-6">
        <h2 className="font-display text-2xl">Orders</h2>
        <table className="mt-4 w-full min-w-[640px] text-sm">
          <thead><tr className="text-left text-mute"><th className="pb-3 font-medium">Order</th><th className="font-medium">Buyer</th><th className="font-medium">Item</th><th className="font-medium">Total</th><th className="font-medium">Status</th><th /></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-t border-black/5 transition hover:bg-cream/50">
                <td className="py-3 font-mono text-xs">{o.id}</td><td>{o.buyer}</td><td>{o.item}</td><td>{cedi(o.total)}</td>
                <td><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${o.status === "Delivered" ? "bg-emerald-100 text-emerald-800" : o.status === "New" ? "bg-flare/10 text-flare" : "bg-cream"}`}>{o.status}</span></td>
                <td className="text-right">
                  {o.status !== "Delivered" && (
                    <button onClick={() => advance(o.id)} className="chip">{o.status === "New" ? "Accept & pack" : o.status === "Packed" ? "Hand to courier" : "Mark delivered"}</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Reveal>

      {/* listings + new */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Reveal className="rounded-[32px] bg-white p-6">
          <h2 className="font-display text-2xl">Inventory</h2>
          <ul className="mt-4 divide-y divide-black/5">
            {mine.map((p) => (
              <li key={p.id} className="flex items-center gap-3 py-3">
                <Image src={img(p.image, 120)} alt="" width={44} height={44} className="h-11 w-11 rounded-xl object-cover" />
                <p className="flex-1 text-sm font-medium">{p.title}<span className="block text-xs font-normal text-mute">{cedi(p.price)} · {p.sold} sold</span></p>
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${p.stock <= 6 ? "bg-amber/15 text-amber" : "bg-cream"}`}>{p.stock <= 6 ? `Low stock · ${p.stock}` : `${p.stock} in stock`}</span>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={80} className="rounded-[32px] bg-cream p-6">
          <h2 id="new" className="scroll-mt-32 font-display text-2xl">New listing</h2>
          <div className="mt-4 space-y-3">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Product title" className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none focus:border-ink" aria-label="Product title" />
            <div className="relative">
              <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={4} placeholder="Description" className="w-full resize-none rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none focus:border-ink" aria-label="Description" />
              <button onClick={aiWrite} disabled={writing} className="absolute bottom-3 right-3 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-flare disabled:opacity-60">✨ {writing ? "Writing…" : "Write with AI"}</button>
            </div>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-black/15 bg-white p-6 text-center text-sm text-mute transition hover:border-flare">
              Drop photos · backgrounds removed automatically
              <input type="file" accept="image/*" multiple className="sr-only" onChange={() => toast("Photos uploaded, backgrounds removed")} />
            </label>
            <button onClick={() => (toast("Listing submitted for review"), setTitle(""), setDesc(""))} className="btn btn-dark w-full">Publish listing</button>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
