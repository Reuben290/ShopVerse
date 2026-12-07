"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { categories, cedi, img, IMAGES } from "@/lib/data";
import { POPULAR, search } from "@/lib/search";
import { useStore } from "@/lib/store";
import { Magnetic } from "./fx";
import { Bag, Chevron, Close, Coin, Heart, Logo, Menu, Mic, Search, User } from "./icons";

function Dropdown({ label, children, dark, wide, right, aria }: { label: ReactNode; right?: boolean; aria?: string; children: ReactNode; dark: boolean; wide?: boolean }) {
  const [open, setOpen] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const enter = () => {
    clearTimeout(t.current);
    setOpen(true);
  };
  const leave = () => {
    t.current = setTimeout(() => setOpen(false), 140);
  };
  return (
    <div
      className="relative"
      onPointerEnter={enter}
      onPointerLeave={leave}
      onFocus={enter}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      <button
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={aria}
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium transition-colors ${dark ? "hover:bg-white/10" : "hover:bg-black/5"}`}
      >
        {label}
        {!aria && <Chevron width={14} height={14} className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />}
      </button>
      <div
        className={`absolute left-0 top-full pt-3 transition-all duration-300 ease-[cubic-bezier(.16,1,.3,1)] ${wide ? "-left-24" : ""} ${right ? "left-auto right-0" : ""} ${open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"}`}
      >
        <div className="overflow-hidden rounded-3xl border border-black/5 bg-white text-ink shadow-[0_30px_80px_-20px_rgba(0,0,0,.35)]" onClick={() => setOpen(false)}>
          {children}
        </div>
      </div>
    </div>
  );
}

function SearchOverlay({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const [listening, setListening] = useState(false);
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const results = q ? search(q).slice(0, 5) : [];

  useEffect(() => {
    input.current?.focus();
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [onClose]);

  const go = (term: string) => {
    onClose();
    router.push(`/shop?q=${encodeURIComponent(term)}`);
  };

  const voice = () => {
    const W = window as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec };
    const SR = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!SR) return alert("Voice search isn't supported in this browser.");
    const r = new SR();
    r.lang = "en-GH";
    r.onresult = (e) => setQ(e.results[0][0].transcript);
    r.onend = () => setListening(false);
    setListening(true);
    r.start();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-ink/60 p-4 pt-24 backdrop-blur-md" onClick={onClose} data-lenis-prevent>
      <div className="w-full max-w-2xl rounded-3xl bg-paper p-3 shadow-2xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Search">
        <form onSubmit={(e) => (e.preventDefault(), q && go(q))} className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3">
          <Search className="text-mute" />
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder='Try "snekers" or "shades"…' className="flex-1 bg-transparent text-lg outline-none" aria-label="Search products" />
          <button type="button" onClick={voice} aria-label="Voice search" className={`rounded-full p-2 transition ${listening ? "animate-pulse bg-flare text-white" : "hover:bg-black/5"}`}>
            <Mic />
          </button>
          <button type="button" onClick={onClose} aria-label="Close search" className="rounded-full p-2 hover:bg-black/5">
            <Close />
          </button>
        </form>
        <div className="p-3">
          {!q && (
            <>
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-mute">Popular right now</p>
              <div className="flex flex-wrap gap-2">
                {POPULAR.map((p) => (
                  <button key={p} onClick={() => go(p)} className="chip bg-white">{p}</button>
                ))}
              </div>
            </>
          )}
          {q && results.length === 0 && <p className="p-3 text-mute">No matches yet — press Enter to search everything.</p>}
          <ul>
            {results.map((p) => (
              <li key={p.id}>
                <Link href={`/product/${p.id}`} onClick={onClose} className="flex items-center gap-4 rounded-2xl p-2 transition hover:bg-white">
                  <Image src={img(p.image, 120)} alt="" width={56} height={56} className="h-14 w-14 rounded-xl object-cover" />
                  <div className="flex-1">
                    <p className="font-medium">{p.title}</p>
                    <p className="text-sm capitalize text-mute">{p.category} · {p.brand}</p>
                  </div>
                  <span className="font-semibold">{cedi(p.price)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

type SpeechRec = {
  lang: string;
  start: () => void;
  onresult: (e: { results: { 0: { transcript: string } }[] }) => void;
  onend: () => void;
};

export default function Nav() {
  const path = usePathname();
  const { cartCount, wishlist, coins, ready } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [searching, setSearching] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [bump, setBump] = useState(false);

  useEffect(() => {
    let last = scrollY;
    const on = () => {
      const y = scrollY;
      setScrolled(y > 24);
      setHidden((h) => (y > 300 && y > last + 4 ? true : y < last - 4 ? false : h));
      last = y;
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!ready || !cartCount) return;
    setBump(true);
    const t = setTimeout(() => setBump(false), 450);
    return () => clearTimeout(t);
  }, [cartCount, ready]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearching(true);
      }
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, []);

  useEffect(() => setMobile(false), [path]);

  const overDark = ["/", "/rewards", "/admin"].includes(path) && !scrolled;
  const iconBtn = `relative grid h-10 w-10 place-items-center rounded-full transition-colors ${overDark ? "hover:bg-white/10" : "hover:bg-black/5"}`;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)] ${hidden && !mobile ? "-translate-y-full" : ""} ${overDark ? "text-white" : "text-ink"}`}
      >
        <div className="bg-ink py-1.5 text-center text-[11px] font-medium tracking-wide text-white/80">
          Free delivery on orders over GH₵300 · Pay with MoMo, card or on delivery
        </div>
        <div className={`mx-auto mt-2 flex max-w-7xl items-center gap-2 rounded-full px-3 py-2 transition-all duration-500 sm:px-4 ${scrolled ? "mx-3 border border-black/5 bg-paper/80 shadow-[0_10px_40px_-15px_rgba(0,0,0,.25)] backdrop-blur-xl xl:mx-auto" : ""}`}>
          <Link href="/" className="mr-2 flex items-center gap-2 text-lg font-bold tracking-tight" aria-label="ShopVerse home">
            <Logo className="h-9 w-9 shadow-md" />
            <span>Shop<span className="font-display italic font-medium text-flare">Verse</span></span>
          </Link>

          <nav className="hidden items-center lg:flex" aria-label="Main">
            <Dropdown label="Shop" dark={overDark} wide>
              <div className="grid w-[680px] grid-cols-[1fr_1fr_220px] gap-2 p-4">
                {categories.map((c) => (
                  <Link key={c.id} href={`/shop?category=${c.id}`} className="group flex items-center gap-3 rounded-2xl p-2 transition hover:bg-cream">
                    <Image src={img(c.image, 120)} alt="" width={48} height={48} className="h-12 w-12 rounded-xl object-cover transition-transform duration-500 group-hover:scale-110" />
                    <div>
                      <p className="font-semibold">{c.label}</p>
                      <p className="text-xs text-mute">{c.blurb}</p>
                    </div>
                  </Link>
                ))}
                <Link href="/shop?sort=newest" className="group relative col-start-3 row-span-3 row-start-1 overflow-hidden rounded-2xl">
                  <Image src={img(IMAGES.heroTeal, 400)} alt="" fill className="object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                  <div className="absolute bottom-3 left-3 text-white">
                    <p className="text-xs uppercase tracking-widest opacity-80">New in</p>
                    <p className="font-display text-xl italic">The Harmattan Edit</p>
                  </div>
                </Link>
              </div>
            </Dropdown>
            <Dropdown label="Deals" dark={overDark}>
              <div className="w-64 p-2">
                {[
                  ["/shop?deals=flash", "⚡ Flash sales", "Ends tonight"],
                  ["/rewards#spin", "🎡 Daily spin", "One free spin a day"],
                  ["/rewards#mystery", "🎁 Mystery boxes", "Curated surprises"],
                  ["/rewards#refer", "🤝 Share-to-earn", "GH₵20 for you + a friend"],
                ].map(([h, l, s]) => (
                  <Link key={h} href={h} className="block rounded-xl px-3 py-2.5 transition hover:bg-cream">
                    <p className="text-sm font-semibold">{l}</p>
                    <p className="text-xs text-mute">{s}</p>
                  </Link>
                ))}
              </div>
            </Dropdown>
            <Link href="/rewards" className={`rounded-full px-3 py-2 text-sm font-medium transition-colors ${overDark ? "hover:bg-white/10" : "hover:bg-black/5"}`}>Rewards</Link>
            <Link href="/seller" className={`rounded-full px-3 py-2 text-sm font-medium transition-colors ${overDark ? "hover:bg-white/10" : "hover:bg-black/5"}`}>Sell</Link>
          </nav>

          <button
            onClick={() => setSearching(true)}
            className={`ml-auto hidden items-center gap-2 rounded-full border px-4 py-2 text-sm transition md:flex ${overDark ? "border-white/20 text-white/70 hover:border-white/50" : "border-black/10 text-mute hover:border-black/30"}`}
          >
            <Search width={16} height={16} />
            Search products
            <kbd className="ml-6 rounded border border-current/30 px-1.5 text-[10px] opacity-70">Ctrl K</kbd>
          </button>

          <div className="ml-auto flex items-center md:ml-2">
            <button className={`${iconBtn} md:hidden`} onClick={() => setSearching(true)} aria-label="Search">
              <Search />
            </button>
            <Link href="/rewards" className={`hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold sm:flex ${overDark ? "hover:bg-white/10" : "hover:bg-black/5"}`} title="Your ShopCoins">
              <Coin width={18} height={18} className="text-amber" />
              {ready ? coins.toLocaleString() : "—"}
            </Link>
            <Link href="/wishlist" className={iconBtn} aria-label={`Wishlist, ${wishlist.length} items`}>
              <Heart />
              {wishlist.length > 0 && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-flare" />}
            </Link>
            <Dropdown label={<User />} aria="Account menu" right dark={overDark}>
              <div className="w-56 p-2 text-sm">
                <p className="px-3 py-2 text-xs text-mute">Signed in as guest</p>
                {[
                  ["/account", "Orders & tracking"],
                  ["/wishlist", "Wishlist"],
                  ["/rewards", "Rewards & badges"],
                  ["/seller", "Seller centre"],
                  ["/admin", "Admin console"],
                ].map(([h, l]) => (
                  <Link key={h} href={h} className="block rounded-xl px-3 py-2 transition hover:bg-cream">{l}</Link>
                ))}
              </div>
            </Dropdown>
            <Magnetic strength={0.3}>
              <Link href="/cart" className={`relative ml-1 flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition ${overDark ? "bg-white text-ink hover:bg-flare hover:text-white" : "bg-ink text-white hover:bg-flare"}`} aria-label={`Bag, ${cartCount} items`}>
                <Bag width={18} height={18} />
                <span className={bump ? "pop" : ""}>{ready ? cartCount : 0}</span>
              </Link>
            </Magnetic>
            <button className={`${iconBtn} lg:hidden`} onClick={() => setMobile((m) => !m)} aria-label="Menu" aria-expanded={mobile}>
              {mobile ? <Close /> : <Menu />}
            </button>
          </div>
        </div>

        {/* mobile menu */}
        <div className={`mx-3 mt-2 overflow-hidden rounded-3xl bg-paper text-ink shadow-xl transition-all duration-500 lg:hidden ${mobile ? "max-h-[80vh] opacity-100" : "max-h-0 opacity-0"}`}>
          <div className="grid grid-cols-2 gap-2 p-4">
            {categories.map((c) => (
              <Link key={c.id} href={`/shop?category=${c.id}`} className="rounded-2xl bg-white p-3 font-medium">{c.label}</Link>
            ))}
            <Link href="/rewards" className="rounded-2xl bg-ink p-3 font-medium text-white">Rewards</Link>
            <Link href="/seller" className="rounded-2xl bg-flare p-3 font-medium text-white">Sell on ShopVerse</Link>
            <Link href="/account" className="rounded-2xl bg-white p-3 font-medium">My orders</Link>
            <Link href="/admin" className="rounded-2xl bg-white p-3 font-medium">Admin</Link>
          </div>
        </div>
      </header>
      {searching && <SearchOverlay onClose={() => setSearching(false)} />}
    </>
  );
}
