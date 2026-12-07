"use client";

import { useStore } from "@/lib/store";
import { Check, Coin, Bell } from "./icons";

export default function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-[70] flex -translate-x-1/2 flex-col items-center gap-2" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="flex animate-[toast_.5s_cubic-bezier(.16,1,.3,1)] items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-white shadow-2xl">
          {t.tone === "coin" ? <Coin width={18} height={18} className="text-amber" /> : t.tone === "info" ? <Bell width={18} height={18} className="text-flare" /> : <Check width={18} height={18} className="text-emerald-400" />}
          {t.text}
        </div>
      ))}
      <style>{`@keyframes toast{from{opacity:0;transform:translateY(20px) scale(.95)}}`}</style>
    </div>
  );
}
