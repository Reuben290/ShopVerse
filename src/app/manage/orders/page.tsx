"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { getProduct } from "@/lib/data";
import { CAN, useManage, type MOrder } from "@/lib/manage";
import { CANCELLED, STATUSES } from "@/lib/orders";
import { ago, btn, btnPrimary, Empty, field, money, PageHead, Panel, Status } from "../ui";

const VIEWS: { id: string; label: string; test: (o: MOrder) => boolean }[] = [
  { id: "all", label: "All", test: () => true },
  { id: "pack", label: "To pack", test: (o) => o.status === 0 || o.status === 1 },
  { id: "ship", label: "To ship", test: (o) => o.status === 2 },
  { id: "out", label: "Out for delivery", test: (o) => o.status === 3 },
  { id: "done", label: "Delivered", test: (o) => o.status === 4 },
  { id: "cod", label: "Cash on delivery", test: (o) => o.paymentState === "cod" && o.status !== CANCELLED },
  { id: "cancelled", label: "Cancelled", test: (o) => o.status === CANCELLED },
];

const NEXT: Record<number, [string, number]> = { 0: ["Start packing", 2], 1: ["Start packing", 2], 2: ["Mark shipped", 3], 3: ["Mark delivered", 4] };
const PAY_LABEL = { paid: "Paid", cod: "Collect on delivery", demo: "Paid (demo)" } as const;

const esc = (v: string) => v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function printSlip(o: MOrder) {
  const w = open("", "_blank", "width=420,height=640");
  if (!w) return;
  const rows = o.items.map((i) => `<tr><td>${i.qty} ×</td><td>${esc(String(getProduct(i.productId)?.title ?? i.productId))}<br><small>${esc(String(i.color))}${i.size ? " · " + i.size : ""}</small></td></tr>`).join("");
  w.document.write(`<!doctype html><title>Packing slip ${o.id}</title>
  <style>body{font:13px/1.5 ui-monospace,Menlo,monospace;padding:24px;color:#111}h1{font-size:16px;margin:0}table{width:100%;border-collapse:collapse;margin:16px 0}td{border-top:1px dashed #999;padding:6px 4px;vertical-align:top}small{color:#555}</style>
  <h1>Esi's Boutique · ShopVerse</h1><p>Order <b>${o.id}</b><br>${new Date(o.placedAt).toLocaleString("en-GB")}</p>
  <p><b>${esc(String(o.customer.name))}</b><br>${esc(String(o.customer.phone))}<br>${esc(String(o.address))}<br>Slot: ${esc(String(o.slot))}</p>
  <table>${rows}</table>
  <p>${o.paymentState === "cod" ? `<b>COLLECT ${money(o.total)} ON DELIVERY</b>` : "Prepaid · nothing to collect"}</p>
  ${o.note ? `<p>Note: ${esc(String(o.note))}</p>` : ""}<script>print()</script>`);
  w.document.close();
}

function Detail({ o, onClose }: { o: MOrder; onClose: () => void }) {
  const { setStatus, session } = useManage();
  const next = NEXT[o.status];
  const canCancel = o.status >= 0 && o.status < 3;
  const phone = o.customer.phone.replace(/\s/g, "").replace(/^0/, "233");
  return (
    <Panel title={`Order ${o.id}`} onClose={onClose}>
      <div className="flex items-center justify-between">
        <Status value={o.status} />
        <span className="text-[12px] text-stone-500">{new Date(o.placedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span>
      </div>

      {o.status !== CANCELLED && (
        <ol className="mt-4 flex text-[11px]">
          {STATUSES.map((s, i) => (
            <li key={s} className={`flex-1 border-t-2 pt-1 ${i <= o.status ? "border-[#6d5df5] text-stone-900" : "border-stone-300 text-stone-400"}`}>{s}</li>
          ))}
        </ol>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {next && <button onClick={() => setStatus(o.id, next[1])} className={btnPrimary}>{next[0]}</button>}
        <button onClick={() => printSlip(o)} className={btn}>Print packing slip</button>
        {canCancel && (
          <button onClick={() => confirm(`Cancel order ${o.id}? The customer will be told.`) && setStatus(o.id, CANCELLED)} className={`${btn} text-[#b91c1c]`}>Cancel order</button>
        )}
      </div>

      {o.note && <p className="mt-4 border-l-2 border-[#c2410c] bg-[#fff7ed] px-3 py-2 text-[13px]">“{o.note}”</p>}

      <h3 className="mt-6 text-[12px] font-semibold uppercase tracking-wide text-stone-500">Customer</h3>
      <p className="mt-1 font-medium">{o.customer.name}</p>
      <p className="text-[13px] text-stone-600">{o.customer.phone}{o.customer.email && ` · ${o.customer.email}`}</p>
      {o.customer.phone && (
        <p className="mt-1 flex gap-3 text-[13px]">
          <a href={`tel:${o.customer.phone.replace(/\s/g, "")}`} className="underline underline-offset-2">Call</a>
          <a href={`https://wa.me/${phone}?text=${encodeURIComponent(`Hi ${o.customer.name.split(" ")[0]}, it's Esi's Boutique about your order ${o.id}.`)}`} target="_blank" rel="noreferrer" className="underline underline-offset-2">WhatsApp</a>
        </p>
      )}

      <h3 className="mt-6 text-[12px] font-semibold uppercase tracking-wide text-stone-500">Deliver to</h3>
      <p className="mt-1 text-[13px]">{o.address}<br /><span className="text-stone-500">{o.slot}</span></p>

      <h3 className="mt-6 text-[12px] font-semibold uppercase tracking-wide text-stone-500">Items</h3>
      <table className="mt-1 w-full text-[13px]">
        <tbody>
          {o.items.map((i) => (
            <tr key={i.productId + i.color + i.size} className="border-t border-stone-200 first:border-t-0">
              <td className="py-2 pr-2 tabular-nums">{i.qty}×</td>
              <td className="py-2">{getProduct(i.productId)?.title}<span className="block text-[12px] text-stone-500">{i.color}{i.size && ` · ${esc(String(i.size))}`}</span></td>
              {CAN.seeMoney(session?.role) && <td className="py-2 text-right tabular-nums">{money(i.price * i.qty)}</td>}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-4 flex items-center justify-between border-t border-stone-300 pt-3">
        <span className="text-[13px]">{o.payment} · <b className={o.paymentState === "cod" ? "text-[#c2410c]" : "text-[#15803d]"}>{PAY_LABEL[o.paymentState]}</b></span>
        <span className="font-semibold tabular-nums">{money(o.total)}</span>
      </div>
      {o.paymentState === "cod" && o.status !== CANCELLED && <p className="mt-1 text-[12px] text-stone-500">The rider collects {money(o.total)} in cash or MoMo.</p>}
    </Panel>
  );
}

function Orders() {
  const params = useSearchParams();
  const router = useRouter();
  const { orders, setStatus } = useManage();
  const view = params.get("view") ?? "all";
  const openId = params.get("open");
  const [q, setQ] = useState(params.get("q") ?? "");
  const [picked, setPicked] = useState<string[]>([]);

  const setParam = (k: string, v: string | null) => {
    const p = new URLSearchParams(params.toString());
    if (v) p.set(k, v);
    else p.delete(k);
    router.replace(`/manage/orders${p.size ? "?" + p : ""}`, { scroll: false });
  };

  const current = VIEWS.find((v) => v.id === view) ?? VIEWS[0];
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return orders.filter((o) => current.test(o) && (!s || o.id.toLowerCase().includes(s) || o.customer.name.toLowerCase().includes(s) || o.customer.phone.replace(/\s/g, "").includes(s.replace(/\s/g, ""))));
  }, [orders, current, q]);
  const open = orders.find((o) => o.id === openId);
  const pickedOrders = orders.filter((o) => picked.includes(o.id));
  const bulk = (to: number) => {
    pickedOrders.forEach((o) => setStatus(o.id, to));
    setPicked([]);
  };

  return (
    <>
      <PageHead title="Orders" sub={`${orders.filter((o) => o.status !== CANCELLED).length} open and past orders`} />

      <div className="mt-4 flex flex-wrap items-center gap-x-1 gap-y-2 border-b border-stone-300" role="tablist">
        {VIEWS.map((v) => {
          const n = orders.filter(v.test).length;
          return (
            <button key={v.id} role="tab" aria-selected={view === v.id} onClick={() => (setParam("view", v.id === "all" ? null : v.id), setPicked([]))} className={`-mb-px border-b-2 px-3 py-2 text-[13px] ${view === v.id ? "border-stone-900 font-medium" : "border-transparent text-stone-500 hover:text-stone-900"}`}>
              {v.label} <span className="tabular-nums text-stone-400">{n}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by order, name or phone" className={`${field} w-72`} aria-label="Search orders" />
        {picked.length > 0 && (
          <div className="flex items-center gap-2 text-[13px]">
            <span className="text-stone-500">{picked.length} selected</span>
            <button className={btn} onClick={() => bulk(2)}>Mark packing</button>
            <button className={btn} onClick={() => bulk(3)}>Mark shipped</button>
            <button className={btn} onClick={() => bulk(4)}>Mark delivered</button>
          </div>
        )}
      </div>

      <div className="mt-3 overflow-x-auto">
        {list.length === 0 ? (
          <Empty>No orders here{q && " match that search"}.</Empty>
        ) : (
          <table className="w-full min-w-[720px] border border-stone-300 bg-[#fbfaf7] text-left">
            <thead className="text-[12px] text-stone-500">
              <tr>
                <th className="w-10 px-3 py-2">
                  <input type="checkbox" aria-label="Select all" checked={picked.length === list.length} onChange={(e) => setPicked(e.target.checked ? list.map((o) => o.id) : [])} className="accent-[#6d5df5]" />
                </th>
                <th className="py-2 font-medium">Order</th>
                <th className="font-medium">Customer</th>
                <th className="font-medium">Items</th>
                <th className="font-medium">Payment</th>
                <th className="font-medium">Status</th>
                <th className="px-4 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {list.map((o) => (
                <tr key={o.id} onClick={() => setParam("open", o.id)} className={`cursor-pointer border-t border-stone-300 hover:bg-white ${picked.includes(o.id) ? "bg-white" : ""}`}>
                  <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" aria-label={`Select ${o.id}`} checked={picked.includes(o.id)} onChange={() => setPicked((p) => (p.includes(o.id) ? p.filter((x) => x !== o.id) : [...p, o.id]))} className="accent-[#6d5df5]" />
                  </td>
                  <td className="py-2.5">
                    <span className="font-mono text-[12px]">{o.id}</span>
                    <span className="block text-[12px] text-stone-500">{ago(o.placedAt)}{o.source === "phone" && " · phone order"}</span>
                  </td>
                  <td className="py-2.5">{o.customer.name}<span className="block text-[12px] text-stone-500">{o.address}</span></td>
                  <td className="py-2.5 text-[13px]">{getProduct(o.items[0].productId)?.title}{o.items.length > 1 && <span className="text-stone-500"> +{o.items.length - 1}</span>}</td>
                  <td className="py-2.5 text-[13px]">{o.paymentState === "cod" ? <span className="text-[#c2410c]">Collect</span> : "Paid"}<span className="block text-[12px] text-stone-500">{o.payment}</span></td>
                  <td className="py-2.5"><Status value={o.status} /></td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{money(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {open && <Detail o={open} onClose={() => setParam("open", null)} />}
    </>
  );
}

export default function OrdersPage() {
  return (
    <Suspense>
      <Orders />
    </Suspense>
  );
}
