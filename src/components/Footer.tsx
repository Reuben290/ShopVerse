"use client";

import Link from "next/link";
import { useState } from "react";
import { Magnetic, Spotlight } from "./fx";
import { ArrowRight, Logo } from "./icons";
import { useStore } from "@/lib/store";

export default function Footer() {
  const [email, setEmail] = useState("");
  const { toast } = useStore();
  return (
    <Spotlight as="footer" className="relative overflow-hidden bg-ink text-white">
      <div className="mx-auto max-w-7xl px-6 pb-10 pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <h3 className="font-display text-4xl leading-tight">
              Style notes &amp; <em className="text-flare">early</em> access.
            </h3>
            <p className="mt-3 max-w-sm text-white/60">Drops, flash sales and double-coin weekends. One email a week, unsubscribe anytime.</p>
            <form
              className="mt-6 flex max-w-md items-center gap-2 rounded-full border border-white/15 bg-white/5 p-1.5 focus-within:border-white/40"
              onSubmit={(e) => {
                e.preventDefault();
                if (!email.includes("@")) return toast("Please enter a valid email", "info");
                setEmail("");
                toast("You're in! Check your inbox for 50 bonus coins.", "coin");
              }}
            >
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@email.com" aria-label="Email address" className="flex-1 bg-transparent px-4 text-sm outline-none placeholder:text-white/40" />
              <Magnetic>
                <button className="btn btn-primary !py-2.5">Subscribe <ArrowRight width={16} height={16} className="arrow" /></button>
              </Magnetic>
            </form>
          </div>
          {[
            ["Shop", [["/shop", "All products"], ["/shop?deals=flash", "Flash sales"], ["/shop?sort=newest", "New in"], ["/rewards#mystery", "Mystery boxes"]]],
            ["Account", [["/account", "Orders & tracking"], ["/wishlist", "Wishlist"], ["/rewards", "ShopCoins"], ["/account#returns", "Returns"]]],
            ["Company", [["/seller", "Sell on ShopVerse"], ["/admin", "Admin"], ["/account#help", "Help centre"], ["/account#privacy", "Privacy"]]],
          ].map(([h, links]) => (
            <div key={h as string}>
              <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-white/40">{h as string}</p>
              <ul className="space-y-2.5">
                {(links as string[][]).map(([href, l]) => (
                  <li key={href}><Link href={href} className="ulink text-white/80 hover:text-white">{l}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-20 select-none font-display text-[19vw] leading-[0.8] tracking-tight text-white/[0.06] lg:text-[15rem]" aria-hidden>
          ShopVerse
        </div>
        <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-sm text-white/50 md:flex-row md:items-center">
          <div className="flex items-center gap-2">
            <Logo className="h-7 w-7" /> © 2026 ShopVerse. Made in Accra.
          </div>
          <div className="flex flex-wrap gap-2">
            {["MTN MoMo", "Telecel Cash", "AT Money", "Visa", "Mastercard", "PayPal"].map((m) => (
              <span key={m} className="rounded-md border border-white/10 px-2 py-1 text-[11px]">{m}</span>
            ))}
          </div>
        </div>
      </div>
    </Spotlight>
  );
}
