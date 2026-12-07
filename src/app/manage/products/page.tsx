"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { categories, img } from "@/lib/data";
import { CAN, useManage } from "@/lib/manage";
import { btn, Empty, field, money, PageHead } from "../ui";

const LOW = 6;

/** Edits commit on Enter or blur, revert on Esc. */
function NumberCell({ value, onSave, disabled, prefix, label }: { value: number; onSave: (n: number) => void; disabled?: boolean; prefix?: string; label: string }) {
  const [draft, setDraft] = useState<string | null>(null);
  if (disabled) return <span className="tabular-nums">{prefix}{value.toLocaleString()}</span>;
  const commit = () => {
    if (draft === null) return;
    const n = Number(draft);
    if (Number.isFinite(n) && n >= 0 && n !== value) onSave(Math.round(n * 100) / 100);
    setDraft(null);
  };
  return (
    <label className="inline-flex items-center border border-transparent px-1 hover:border-stone-300 focus-within:border-stone-900 focus-within:bg-white">
      {prefix && <span className="text-stone-500">{prefix}</span>}
      <input
        aria-label={label}
        value={draft ?? String(value)}
        inputMode="decimal"
        onChange={(e) => setDraft(e.target.value.replace(/[^\d.]/g, ""))}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
          if (e.key === "Escape") setDraft(null);
        }}
        className="w-16 bg-transparent py-1 text-right tabular-nums outline-none"
      />
    </label>
  );
}

function Products() {
  const params = useSearchParams();
  const router = useRouter();
  const { catalogue, editProduct, session } = useManage();
  const filter = params.get("filter") ?? "all";
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  const canPrice = CAN.editPrices(session?.role);

  const list = catalogue.filter(
    (p) =>
      (filter === "all" || (filter === "low" && p.stock <= LOW && !p.hidden) || (filter === "hidden" && p.hidden) || (filter === "out" && p.stock === 0)) &&
      (!cat || p.category === cat) &&
      (!q || p.title.toLowerCase().includes(q.toLowerCase())),
  );
  const stockValue = catalogue.reduce((n, p) => n + p.price * p.stock, 0);

  return (
    <>
      <PageHead title="Products" sub={`${catalogue.length} products${CAN.seeMoney(session?.role) ? ` · ${money(stockValue)} of stock on hand` : ""}`}>
        <button className={btn} onClick={() => alert("Bulk import takes a CSV with columns: title, price, stock, category. Wire it to /api/v1/products when the backend is ready.")}>Import CSV</button>
      </PageHead>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {[["all", "All"], ["low", "Low stock"], ["out", "Sold out"], ["hidden", "Hidden"]].map(([id, l]) => (
          <button key={id} onClick={() => router.replace(id === "all" ? "/manage/products" : `/manage/products?filter=${id}`, { scroll: false })} className={`border px-2.5 py-1 text-[13px] ${filter === id ? "border-stone-900 bg-stone-900 text-white" : "border-stone-300 bg-white hover:border-stone-900"}`}>
            {l}
          </button>
        ))}
        <select value={cat} onChange={(e) => setCat(e.target.value)} className={field} aria-label="Category">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a product" className={`${field} w-56`} aria-label="Find a product" />
      </div>

      <p className="mt-3 text-[12px] text-stone-500">
        Click a number to change it. Enter saves, Esc cancels.{!canPrice && " Only owners and managers can change prices."}
      </p>

      <div className="mt-2 overflow-x-auto">
        {list.length === 0 ? (
          <Empty>No products match.</Empty>
        ) : (
          <table className="w-full min-w-[720px] border border-stone-300 bg-[#fbfaf7] text-left">
            <thead className="text-[12px] text-stone-500">
              <tr>
                <th className="px-4 py-2 font-medium">Product</th>
                <th className="font-medium">Category</th>
                <th className="font-medium">Sold</th>
                <th className="text-right font-medium">Price</th>
                <th className="text-right font-medium">Stock</th>
                <th className="px-4 text-right font-medium">On store</th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id} className={`border-t border-stone-300 ${p.hidden ? "text-stone-400" : ""}`}>
                  <td className="px-4 py-2">
                    <span className="flex items-center gap-3">
                      <Image src={img(p.image, 80)} alt="" width={36} height={36} className={`h-9 w-9 object-cover ${p.hidden ? "opacity-40 grayscale" : ""}`} />
                      <span>
                        <Link href={`/product/${p.id}`} target="_blank" className="hover:underline">{p.title}</Link>
                        <span className="block text-[12px] text-stone-500">{p.brand}</span>
                      </span>
                    </span>
                  </td>
                  <td className="text-[13px] capitalize">{p.category}</td>
                  <td className="text-[13px] tabular-nums">{p.sold.toLocaleString()}</td>
                  <td className="text-right"><NumberCell label={`Price of ${p.title}`} prefix="₵" value={p.price} disabled={!canPrice} onSave={(n) => editProduct(p.id, { price: n })} /></td>
                  <td className="text-right">
                    <span className="inline-flex items-center gap-2">
                      {p.stock === 0 ? <span className="text-[12px] text-[#b91c1c]">Sold out</span> : p.stock <= LOW && <span className="text-[12px] text-[#c2410c]">Low</span>}
                      <NumberCell label={`Stock of ${p.title}`} value={p.stock} onSave={(n) => editProduct(p.id, { stock: Math.floor(n) })} />
                    </span>
                  </td>
                  <td className="px-4 text-right">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-[13px]">
                      {p.hidden ? "Hidden" : "Live"}
                      <input type="checkbox" checked={!p.hidden} onChange={() => editProduct(p.id, { hidden: !p.hidden })} className="accent-[#6d5df5]" aria-label={`Show ${p.title} on the store`} />
                    </label>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

export default function ProductsPage() {
  return (
    <Suspense>
      <Products />
    </Suspense>
  );
}
