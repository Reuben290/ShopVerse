"use client";

import { useState } from "react";

/** Single-series bar chart: thin rounded bars on a baseline, recessive grid, hover tooltip. */
export default function BarChart({ data, format, dark }: { data: { label: string; value: number }[]; format: (n: number) => string; dark?: boolean }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => d.value)) * 1.1;
  const ticks = [0, 0.5, 1].map((t) => Math.round(max * t));
  return (
    <div className="relative">
      <div className="flex h-56 items-end gap-1.5 border-b pl-12" style={{ borderColor: dark ? "rgba(255,255,255,.15)" : "rgba(0,0,0,.1)" }}>
        {ticks.map((t) => (
          <div key={t} className={`pointer-events-none absolute left-0 right-0 flex items-center gap-2 text-[10px] ${dark ? "text-white/40" : "text-mute"}`} style={{ bottom: `${(t / max) * 224 + 20}px` }}>
            <span className="w-10 text-right tabular-nums">{format(t)}</span>
            <span className={`h-px flex-1 ${dark ? "bg-white/5" : "bg-black/5"}`} />
          </div>
        ))}
        {data.map((d, i) => (
          <div
            key={d.label}
            className="relative flex h-full flex-1 cursor-default items-end justify-center"
            onPointerEnter={() => setHover(i)}
            onPointerLeave={() => setHover(null)}
            tabIndex={0}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
            aria-label={`${d.label}: ${format(d.value)}`}
          >
            <div
              className="w-full max-w-7 rounded-t-[4px] transition-all duration-300"
              style={{ height: `${(d.value / max) * 100}%`, background: "#6d5df5", opacity: hover === null || hover === i ? 1 : 0.45 }}
            />
            {hover === i && (
              <div className="absolute bottom-full z-10 mb-2 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-xs text-white shadow-lg" style={{ bottom: `${(d.value / max) * 100}%` }}>
                <b>{format(d.value)}</b> · {d.label}
              </div>
            )}
          </div>
        ))}
      </div>
      <div className={`flex gap-1.5 pl-12 pt-2 text-[10px] ${dark ? "text-white/40" : "text-mute"}`}>
        {data.map((d) => <span key={d.label} className="flex-1 text-center">{d.label}</span>)}
      </div>
    </div>
  );
}
