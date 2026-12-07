"use client";

import Link from "next/link";
import { useState } from "react";
import { Magnetic, Reveal } from "@/components/fx";
import { Arrow } from "@/components/icons";
import ProductCard from "@/components/ProductCard";
import { cedi, getProduct } from "@/lib/data";
import { useStore } from "@/lib/store";

export default function Wishlist() {
  const { wishlist, ready, toast } = useStore();
  const [privacy, setPrivacy] = useState<"private" | "shared" | "public">("private");
  const items = wishlist.map(getProduct).filter((p) => !!p);
  const total = items.reduce((n, p) => n + p!.price, 0);

  const share = async () => {
    const url = `${location.origin}/wishlist?ids=${wishlist.join(",")}`;
    try {
      if (navigator.share) await navigator.share({ title: "My ShopVerse wishlist", url });
      else {
        await navigator.clipboard.writeText(url);
        toast("Wishlist link copied");
      }
    } catch {}
  };

  if (!ready) return <div className="min-h-screen" />;
  return (
    <div className="mx-auto max-w-7xl px-6 pb-24 pt-36">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-5xl tracking-tight md:text-7xl">Wish<em className="text-flare">list</em></h1>
          <p className="mt-2 text-mute">{items.length} saved · {cedi(total)} total</p>
        </div>
        {items.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {(["private", "shared", "public"] as const).map((p) => (
              <button key={p} className="chip capitalize" data-on={privacy === p} onClick={() => setPrivacy(p)}>{p}</button>
            ))}
            <button onClick={share} disabled={privacy === "private"} className="btn btn-dark !py-2 text-sm disabled:opacity-40">Share list</button>
          </div>
        )}
      </div>
      {items.length === 0 ? (
        <Reveal className="mt-10 rounded-[36px] bg-cream p-16 text-center">
          <p className="font-display text-4xl">Nothing saved yet.</p>
          <p className="mt-2 text-mute">Tap the heart on anything you love and it&apos;ll wait for you here.</p>
          <Magnetic><Link href="/shop" className="btn btn-dark mt-6">Browse products <Arrow width={16} className="arrow" /></Link></Magnetic>
        </Reveal>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {items.map((p, i) => (
            <Reveal key={p!.id} delay={(i % 4) * 60}><ProductCard p={p!} /></Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
