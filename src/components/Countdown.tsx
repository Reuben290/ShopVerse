"use client";

import { useEffect, useState } from "react";

/** Counts down to the next local midnight (flash sales reset nightly). */
export default function Countdown({ className = "" }: { className?: string }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => {
      const end = new Date();
      end.setHours(24, 0, 0, 0);
      setLeft(Math.max(0, end.getTime() - Date.now()));
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  const s = Math.floor((left ?? 0) / 1000);
  const parts = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60];
  return (
    <div className={`flex gap-2 ${className}`} role="timer" aria-label="Time left in flash sale">
      {parts.map((n, i) => (
        <div key={i} className="flex flex-col items-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/10 font-mono text-2xl font-semibold tabular-nums">
            {left === null ? "--" : String(n).padStart(2, "0")}
          </span>
          <span className="mt-1 text-[10px] uppercase tracking-widest text-white/50">{["hrs", "min", "sec"][i]}</span>
        </div>
      ))}
    </div>
  );
}
