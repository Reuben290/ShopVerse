"use client";

import { useState } from "react";
import BarChart from "@/components/BarChart";
import { Reveal, Spotlight } from "@/components/fx";
import { cedi } from "@/lib/data";
import { useStore } from "@/lib/store";

const GMV = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((label, i) => ({ label, value: [182, 214, 251, 298, 412, 365][i] * 1000 }));

const SELLERS = [
  { name: "Adwoa Prints", city: "Cape Coast", kyc: "Pending" },
  { name: "Tamale Leatherworks", city: "Tamale", kyc: "Pending" },
  { name: "Volt Tech Hub", city: "Tema", kyc: "Verified" },
];
const FLAGS = [
  { id: "SV9QW2Z", risk: 87, why: "5 orders in 10 min, new device", total: 6400 },
  { id: "SV4LM8T", risk: 64, why: "Billing/delivery region mismatch", total: 2150 },
  { id: "SV1KC3B", risk: 41, why: "High-value first order", total: 7400 },
];
const AUDIT = [
  "09:41 · support@ refunded #SV2WQ0E (GH₵560)",
  "09:12 · moderator@ removed listing 'Replica watch' (prohibited)",
  "08:55 · finance@ exported November reconciliation",
  "08:30 · super@ granted 'moderator' role to kojo@",
];

export default function Admin() {
  const { toast } = useStore();
  const [sellers, setSellers] = useState(SELLERS);
  const [flags, setFlags] = useState(FLAGS);
  const [audit, setAudit] = useState(AUDIT);
  const log = (t: string) => setAudit((a) => [`${new Date().toTimeString().slice(0, 5)} · you ${t}`, ...a]);

  return (
    <Spotlight className="min-h-screen bg-ink pb-24 pt-36 text-white">
      <div className="mx-auto max-w-7xl px-6">
        <p className="text-sm text-white/50">Role: Super admin</p>
        <h1 className="mt-2 font-display text-5xl tracking-tight md:text-7xl">Admin <em className="text-coral">console</em></h1>

        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[["GMV (Dec, MTD)", cedi(365000)], ["Active sellers", "1,214"], ["Open disputes", "17"], ["Commission (Dec)", cedi(36500)]].map(([l, v], i) => (
            <Reveal key={l} delay={i * 60} className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <p className="text-xs uppercase tracking-wider text-white/50">{l}</p>
              <p className="mt-2 font-display text-4xl">{v}</p>
            </Reveal>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <Reveal className="rounded-[32px] border border-white/10 bg-white/5 p-6">
            <h2 className="font-display text-2xl">Gross merchandise value</h2>
            <p className="mb-6 text-sm text-white/50">Monthly, GH₵</p>
            <BarChart dark data={GMV} format={(n) => `₵${Math.round(n / 1000)}k`} />
          </Reveal>
          <Reveal delay={80} className="rounded-[32px] border border-white/10 bg-white/5 p-6">
            <h2 className="font-display text-2xl">Seller approvals</h2>
            <ul className="mt-4 space-y-2">
              {sellers.map((s) => (
                <li key={s.name} className="flex items-center gap-3 rounded-2xl bg-white/5 p-3 text-sm">
                  <span className="flex-1"><b>{s.name}</b><span className="block text-xs text-white/50">{s.city}</span></span>
                  {s.kyc === "Pending" ? (
                    <>
                      <button onClick={() => (setSellers((x) => x.map((y) => (y.name === s.name ? { ...y, kyc: "Verified" } : y))), log(`approved seller ${s.name}`))} className="rounded-full bg-emerald-500 px-3 py-1 text-xs font-semibold text-ink hover:bg-emerald-400">Approve</button>
                      <button onClick={() => (setSellers((x) => x.filter((y) => y.name !== s.name)), log(`rejected seller ${s.name}`))} className="rounded-full border border-white/20 px-3 py-1 text-xs hover:border-white">Reject</button>
                    </>
                  ) : <span className="text-xs text-emerald-400">✓ Verified</span>}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <Reveal className="rounded-[32px] border border-white/10 bg-white/5 p-6">
            <h2 className="font-display text-2xl">Fraud queue</h2>
            <ul className="mt-4 space-y-2">
              {flags.map((f) => (
                <li key={f.id} className="flex items-center gap-3 rounded-2xl bg-white/5 p-3 text-sm">
                  <span className={`grid h-10 w-10 place-items-center rounded-full text-xs font-bold ${f.risk > 75 ? "bg-flare" : f.risk > 50 ? "bg-amber text-ink" : "bg-white/15"}`} title="Risk score">{f.risk}</span>
                  <span className="flex-1"><b className="font-mono text-xs">{f.id}</b> · {cedi(f.total)}<span className="block text-xs text-white/50">{f.risk > 75 ? "High risk" : f.risk > 50 ? "Medium risk" : "Low risk"}: {f.why}</span></span>
                  <button onClick={() => (setFlags((x) => x.filter((y) => y.id !== f.id)), log(`cleared order ${f.id}`), toast("Order released"))} className="rounded-full border border-white/20 px-3 py-1 text-xs hover:border-white">Clear</button>
                  <button onClick={() => (setFlags((x) => x.filter((y) => y.id !== f.id)), log(`blocked order ${f.id}`), toast("Order blocked & refunded", "info"))} className="rounded-full bg-flare px-3 py-1 text-xs font-semibold hover:bg-flare/80">Block</button>
                </li>
              ))}
              {!flags.length && <li className="text-sm text-white/50">Queue is clear 🎉</li>}
            </ul>
          </Reveal>
          <Reveal delay={80} className="rounded-[32px] border border-white/10 bg-white/5 p-6">
            <h2 className="font-display text-2xl">Audit log</h2>
            <ul className="mt-4 space-y-2 font-mono text-xs text-white/70">
              {audit.map((a, i) => <li key={i} className="border-b border-white/5 pb-2">{a}</li>)}
            </ul>
          </Reveal>
        </div>
      </div>
    </Spotlight>
  );
}
