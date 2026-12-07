"use client";

import { useEffect, type ReactNode } from "react";
import { CANCELLED, statusLabel } from "@/lib/orders";

export const money = (n: number) => "₵" + n.toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const ago = (t: number) => {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
};

const TONE: Record<string, string> = {
  Pending: "bg-[#c2410c]",
  Paid: "bg-[#6d5df5]",
  Processing: "bg-[#6d5df5]",
  Shipped: "bg-[#0e7490]",
  Delivered: "bg-[#15803d]",
  Cancelled: "bg-[#a8a29e]",
};

/** A status is always a word; the square only helps scanning. */
export function Status({ value }: { value: number }) {
  const label = statusLabel(value);
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] ${value === CANCELLED ? "text-stone-500 line-through" : ""}`}>
      <span className={`h-2 w-2 ${TONE[label]}`} aria-hidden />
      {label}
    </span>
  );
}

export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-300 pb-4">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight">{title}</h1>
        {sub && <p className="mt-0.5 text-[13px] text-stone-500">{sub}</p>}
      </div>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}

export const btn = "inline-flex items-center gap-1.5 border border-stone-300 bg-white px-3 py-1.5 text-[13px] font-medium hover:border-stone-900 active:translate-y-px disabled:pointer-events-none disabled:opacity-40";
export const btnPrimary = "inline-flex items-center gap-1.5 border border-[#121733] bg-[#121733] px-3 py-1.5 text-[13px] font-medium text-white hover:bg-[#6d5df5] hover:border-[#6d5df5] active:translate-y-px disabled:pointer-events-none disabled:opacity-40";
export const field = "border border-stone-300 bg-white px-2.5 py-1.5 text-[13px] outline-none focus:border-stone-900";

/** Right-hand panel for details and forms. Esc closes it. */
export function Panel({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-label={title}>
      <button className="flex-1 bg-stone-900/20" onClick={onClose} aria-label="Close panel" />
      <div className="flex w-full max-w-md flex-col border-l border-stone-300 bg-[#fbfaf7] shadow-[-8px_0_24px_rgba(0,0,0,.06)]">
        <div className="flex items-center justify-between border-b border-stone-300 px-5 py-3">
          <p className="font-semibold">{title}</p>
          <button onClick={onClose} className="text-[13px] text-stone-500 hover:text-stone-900">Close <kbd className="ml-1 border border-stone-300 px-1 text-[11px]">Esc</kbd></button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="border border-dashed border-stone-300 px-4 py-10 text-center text-[13px] text-stone-500">{children}</p>;
}
