"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CAN, useManage } from "@/lib/manage";
import { CANCELLED } from "@/lib/orders";
import { ago, Empty, field, money, PageHead } from "../ui";

export default function Customers() {
  const { orders, session } = useManage();
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"recent" | "spend" | "orders">("recent");
  const showMoney = CAN.seeMoney(session?.role);

  const people = useMemo(() => {
    const map = new Map<string, { name: string; phone: string; email: string; orders: number; spend: number; last: number; cod: number }>();
    for (const o of orders) {
      if (o.status === CANCELLED) continue;
      const key = o.customer.phone || o.customer.email || o.customer.name;
      const c = map.get(key) ?? { ...o.customer, orders: 0, spend: 0, last: 0, cod: 0 };
      c.orders += 1;
      c.spend += o.total;
      c.last = Math.max(c.last, o.placedAt);
      if (o.paymentState === "cod") c.cod += 1;
      map.set(key, c);
    }
    const s = q.trim().toLowerCase();
    return [...map.values()]
      .filter((c) => !s || c.name.toLowerCase().includes(s) || c.phone.replace(/\s/g, "").includes(s.replace(/\s/g, "")))
      .sort((a, b) => (sort === "spend" ? b.spend - a.spend : sort === "orders" ? b.orders - a.orders : b.last - a.last));
  }, [orders, q, sort]);

  return (
    <>
      <PageHead title="Customers" sub={`${people.length} people have ordered`} />
      <div className="mt-4 flex flex-wrap gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or phone" className={`${field} w-64`} aria-label="Search customers" />
        <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className={field} aria-label="Sort">
          <option value="recent">Most recent</option>
          {showMoney && <option value="spend">Highest spend</option>}
          <option value="orders">Most orders</option>
        </select>
      </div>
      <div className="mt-3 overflow-x-auto">
        {people.length === 0 ? (
          <Empty>No customers yet.</Empty>
        ) : (
          <table className="w-full min-w-[640px] border border-stone-300 bg-[#fbfaf7] text-left">
            <thead className="text-[12px] text-stone-500">
              <tr>
                <th className="px-4 py-2 font-medium">Name</th>
                <th className="font-medium">Contact</th>
                <th className="text-right font-medium">Orders</th>
                {showMoney && <th className="text-right font-medium">Spent</th>}
                <th className="px-4 text-right font-medium">Last order</th>
              </tr>
            </thead>
            <tbody>
              {people.map((c) => (
                <tr key={c.name + c.phone} className="border-t border-stone-300 hover:bg-white">
                  <td className="px-4 py-2.5">
                    <Link href={`/manage/orders?q=${encodeURIComponent(c.name)}`} className="hover:underline">{c.name}</Link>
                    {c.orders > 1 && <span className="ml-2 border border-stone-300 px-1 text-[11px] text-stone-500">Repeat</span>}
                  </td>
                  <td className="text-[13px]">{c.phone}<span className="block text-[12px] text-stone-500">{c.email}</span></td>
                  <td className="text-right tabular-nums">{c.orders}</td>
                  {showMoney && <td className="text-right tabular-nums">{money(c.spend)}</td>}
                  <td className="px-4 text-right text-[13px] text-stone-500">{ago(c.last)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
