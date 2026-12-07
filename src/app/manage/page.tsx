"use client";

import Link from "next/link";
import { CAN, useManage } from "@/lib/manage";
import { CANCELLED } from "@/lib/orders";
import { getProduct } from "@/lib/data";
import { ago, money, PageHead, Status } from "./ui";

const LOW = 6;

export default function Today() {
  const { orders, catalogue, session, log } = useManage();
  const role = session!.role;
  const dayStart = new Date().setHours(0, 0, 0, 0);
  const live = orders.filter((o) => o.status !== CANCELLED);
  const today = live.filter((o) => o.placedAt >= dayStart);
  const toPack = live.filter((o) => o.status <= 1);
  const toShip = live.filter((o) => o.status === 2);
  const codOut = live.filter((o) => o.paymentState === "cod" && o.status === 3);
  const low = catalogue.filter((p) => !p.hidden && p.stock <= LOW).sort((a, b) => a.stock - b.stock);

  const hour = new Date().getHours();
  const hello = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  // last 7 days of revenue
  const days = [...Array(7)].map((_, i) => {
    const start = new Date(dayStart - (6 - i) * 864e5);
    const end = start.getTime() + 864e5;
    const total = live.filter((o) => o.placedAt >= start.getTime() && o.placedAt < end).reduce((n, o) => n + o.total, 0);
    return { label: start.toLocaleDateString("en-GB", { weekday: "short" }), total, isToday: i === 6 };
  });
  const peak = Math.max(1, ...days.map((d) => d.total));

  const todo = [
    toPack.length && { text: `${toPack.length} order${toPack.length > 1 ? "s" : ""} to pack`, href: "/manage/orders?view=pack", why: `Oldest placed ${ago(Math.min(...toPack.map((o) => o.placedAt)))}` },
    toShip.length && { text: `${toShip.length} packed, waiting for a rider`, href: "/manage/orders?view=ship", why: "Hand over and mark shipped" },
    low.length && { text: `${low.length} product${low.length > 1 ? "s" : ""} running low`, href: "/manage/products?filter=low", why: low.slice(0, 2).map((p) => `${p.title} (${p.stock})`).join(", ") },
    codOut.length && { text: `${money(codOut.reduce((n, o) => n + o.total, 0))} cash on delivery out with riders`, href: "/manage/orders?view=cod", why: `${codOut.length} order(s) to reconcile` },
  ].filter(Boolean) as { text: string; href: string; why: string }[];

  return (
    <>
      <PageHead title={`${hello}, ${session!.name.split(" ")[0]}.`} sub={new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}>
        <Link href="/manage/orders" className="text-[13px] underline decoration-stone-300 underline-offset-2 hover:decoration-stone-900">All orders</Link>
      </PageHead>

      {/* numbers */}
      <dl className="mt-6 grid grid-cols-2 border border-stone-300 bg-[#fbfaf7] md:grid-cols-4">
        {[
          CAN.seeMoney(role) ? ["Sales today", money(today.reduce((n, o) => n + o.total, 0))] : ["Items sold today", String(today.reduce((n, o) => n + o.items.reduce((a, i) => a + i.qty, 0), 0))],
          ["Orders today", String(today.length)],
          ["To pack", String(toPack.length)],
          ["Low stock", String(low.length)],
        ].map(([k, v], i) => (
          <div key={k} className={`px-4 py-3 ${i % 2 ? "border-l" : ""} ${i > 1 ? "border-t md:border-t-0" : ""} ${i === 2 ? "md:border-l" : ""} border-stone-300`}>
            <dt className="text-[12px] text-stone-500">{k}</dt>
            <dd className="mt-0.5 text-[22px] font-semibold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <h2 className="mb-2 text-[13px] font-semibold uppercase tracking-wide text-stone-500">Needs you</h2>
          {todo.length === 0 ? (
            <p className="border border-stone-300 bg-[#fbfaf7] px-4 py-6 text-[13px] text-stone-500">Nothing waiting. Nice.</p>
          ) : (
            <ul className="border border-stone-300 bg-[#fbfaf7]">
              {todo.map((t, i) => (
                <li key={t.text} className={i ? "border-t border-stone-300" : ""}>
                  <Link href={t.href} className="group flex items-center justify-between gap-4 px-4 py-3 hover:bg-white">
                    <span>
                      <span className="block font-medium">{t.text}</span>
                      <span className="text-[12px] text-stone-500">{t.why}</span>
                    </span>
                    <span className="text-stone-400 transition group-hover:translate-x-0.5 group-hover:text-stone-900">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <h2 className="mb-2 mt-8 text-[13px] font-semibold uppercase tracking-wide text-stone-500">Latest orders</h2>
          <table className="w-full border border-stone-300 bg-[#fbfaf7] text-left">
            <tbody>
              {orders.slice(0, 6).map((o) => (
                <tr key={o.id} className="border-t border-stone-300 first:border-t-0 hover:bg-white">
                  <td className="px-4 py-2.5"><Link href={`/manage/orders?open=${o.id}`} className="font-mono text-[12px] underline decoration-stone-300 underline-offset-2">{o.id}</Link></td>
                  <td className="py-2.5">{o.customer.name}<span className="block text-[12px] text-stone-500">{getProduct(o.items[0].productId)?.title}{o.items.length > 1 && ` +${o.items.length - 1}`}</span></td>
                  <td className="py-2.5"><Status value={o.status} /></td>
                  <td className="py-2.5 pr-4 text-right text-[12px] text-stone-500">{ago(o.placedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section>
          {CAN.seeMoney(role) && (
            <>
              <h2 className="mb-2 text-[13px] font-semibold uppercase tracking-wide text-stone-500">Last 7 days</h2>
              <table className="w-full border border-stone-300 bg-[#fbfaf7]">
                <caption className="sr-only">Sales per day, last 7 days</caption>
                <tbody>
                  {days.map((d) => (
                    <tr key={d.label + d.isToday} className="border-t border-stone-300 first:border-t-0">
                      <th scope="row" className={`w-12 px-4 py-2 text-left text-[13px] font-normal ${d.isToday ? "font-semibold" : "text-stone-500"}`}>{d.label}</th>
                      <td className="py-2">
                        <div className="h-2.5 bg-stone-200"><div className={`h-full ${d.isToday ? "bg-[#6d5df5]" : "bg-stone-500"}`} style={{ width: `${(d.total / peak) * 100}%` }} /></div>
                      </td>
                      <td className="w-28 px-4 py-2 text-right text-[13px] tabular-nums">{money(d.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          <h2 className="mb-2 mt-8 text-[13px] font-semibold uppercase tracking-wide text-stone-500">Activity</h2>
          {log.length === 0 ? (
            <p className="text-[13px] text-stone-500">Changes you and your team make show up here.</p>
          ) : (
            <ol className="space-y-2 text-[13px]">
              {log.slice(0, 8).map((l) => (
                <li key={l.at + l.text} className="flex gap-3">
                  <span className="w-16 shrink-0 text-stone-500">{ago(l.at)}</span>
                  <span><b className="font-medium">{l.who.split(" ")[0]}</b> {l.text}</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </>
  );
}
