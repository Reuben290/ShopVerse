"use client";

import Image from "next/image";
import Link from "next/link";
import { cedi, img, type Product } from "@/lib/data";
import { useStore } from "@/lib/store";
import { Tilt } from "./fx";
import { Bag, Heart, Star } from "./icons";

export default function ProductCard({ p, tone = "light", priority }: { p: Product; tone?: "light" | "dark"; priority?: boolean }) {
  const { addToCart, toggleWish, wishlist } = useStore();
  const wished = wishlist.includes(p.id);
  const off = p.compareAt ? Math.round((1 - p.price / p.compareAt) * 100) : 0;
  const dark = tone === "dark";

  return (
    <Tilt max={6} className="rounded-[28px]">
      <article className={`group relative flex h-full flex-col overflow-hidden rounded-[28px] p-2 ${dark ? "bg-ink-2 text-white" : "bg-white"}`}>
        <Link href={`/product/${p.id}`} data-cursor="View" className="relative block aspect-[4/5] overflow-hidden rounded-[22px] bg-cream">
          <Image
            src={img(p.image, 700)}
            alt={p.title}
            fill
            priority={priority}
            sizes="(max-width:768px) 50vw, 25vw"
            className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.07]"
          />
          {p.gallery[1] && (
            <Image src={img(p.gallery[1], 700)} alt="" fill sizes="25vw" className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          )}
          <div className="absolute left-3 top-3 flex gap-1.5">
            {off > 0 && <span className="rounded-full bg-flare px-2.5 py-1 text-[11px] font-bold text-white">−{off}%</span>}
            {p.isNew && <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-ink">New</span>}
            {p.stock <= 6 && <span className="rounded-full bg-amber px-2.5 py-1 text-[11px] font-bold text-white">Only {p.stock} left</span>}
          </div>
        </Link>
        <button
          onClick={() => toggleWish(p.id)}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wished}
          className={`absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full backdrop-blur transition hover:scale-110 active:scale-90 ${wished ? "bg-flare text-white" : "bg-white/80 text-ink"}`}
        >
          <Heart width={17} height={17} filled={wished} />
        </button>
        <button
          onClick={() => addToCart(p)}
          className="absolute bottom-[92px] right-4 flex translate-y-3 items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-white opacity-0 shadow-lg transition-all duration-300 hover:bg-flare group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100"
        >
          <Bag width={14} height={14} /> Quick add
        </button>
        <div className="flex flex-1 flex-col gap-1 px-2 pb-2 pt-3">
          <div className="flex items-center justify-between text-xs">
            <span className={dark ? "text-white/50" : "text-mute"}>{p.brand}</span>
            <span className="flex items-center gap-1 font-medium">
              <Star width={12} height={12} className="text-amber" /> {p.rating}
              <span className={dark ? "text-white/40" : "text-mute"}>({p.reviewCount})</span>
            </span>
          </div>
          <Link href={`/product/${p.id}`} className="font-medium leading-snug hover:underline">{p.title}</Link>
          <div className="mt-auto flex items-baseline gap-2 pt-1">
            <span className="text-lg font-semibold">{cedi(p.price)}</span>
            {p.compareAt && <span className={`text-sm line-through ${dark ? "text-white/40" : "text-mute"}`}>{cedi(p.compareAt)}</span>}
          </div>
        </div>
      </article>
    </Tilt>
  );
}
