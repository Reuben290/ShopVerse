"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Magnetic, Reveal, Spotlight, Tilt } from "@/components/fx";
import { Arrow, Coin, Fire, Gift } from "@/components/icons";
import { BADGES, cedi, img, products, TIERS } from "@/lib/data";
import { useStore } from "@/lib/store";

const PRIZES = [
  { label: "10 coins", coins: 10, odds: 30, color: "#ff3d6e" },
  { label: "25 coins", coins: 25, odds: 25, color: "#12332b" },
  { label: "50 coins", coins: 50, odds: 18, color: "#e8883a" },
  { label: "Free delivery", code: "FREESHIP", odds: 12, color: "#0d0d0f" },
  { label: "100 coins", coins: 100, odds: 8, color: "#ff3d6e" },
  { label: "10% off", code: "WELCOME10", odds: 5, color: "#12332b" },
  { label: "250 coins", coins: 250, odds: 1.5, color: "#e8883a" },
  { label: "500 coins", coins: 500, odds: 0.5, color: "#0d0d0f" },
];

const CHALLENGES = [
  { label: "Try 3 new brands", done: 1, of: 3, reward: 150 },
  { label: "Leave a photo review", done: 0, of: 1, reward: 50 },
  { label: "Choose eco delivery 3 times", done: 2, of: 3, reward: 100 },
];

const QUIZ = [
  { q: "Your weekend uniform?", a: ["Sneakers & a tee", "Something tailored", "Whatever's comfy"] },
  { q: "Pick a palette", a: ["Earthy & warm", "Monochrome", "Loud colour"] },
  { q: "You splurge on…", a: ["Tech", "Shoes", "Home"] },
];

const BOXES = [
  { name: "Sneakerhead Box", price: 600, worth: 1100, img: "1600185365483-26d7a4cc7519" },
  { name: "Glow-Up Box", price: 250, worth: 420, img: "1556228578-8c89e6adf883" },
  { name: "Gadget Grab Bag", price: 800, worth: 1500, img: "1505740420928-5e560c06d30e" },
];

function Wheel() {
  const { lastSpin, markSpun, addCoins, toast, award } = useStore();
  const [rot, setRot] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [won, setWon] = useState<string | null>(null);
  const spunToday = lastSpin === new Date().toISOString().slice(0, 10);
  const seg = 360 / PRIZES.length;

  const spin = () => {
    if (spinning || spunToday) return;
    let r = Math.random() * 100;
    const idx = PRIZES.findIndex((p) => (r -= p.odds) < 0);
    const i = idx < 0 ? 0 : idx;
    const target = 360 * 6 + (360 - (i * seg + seg / 2));
    setSpinning(true);
    setWon(null);
    setRot((x) => x - (x % 360) + target);
    setTimeout(() => {
      const p = PRIZES[i];
      setSpinning(false);
      setWon(p.label);
      markSpun();
      award("spinner");
      if (p.coins) addCoins(p.coins, "Daily spin");
      else {
        sessionStorage.setItem("sv:coupon", p.code!);
        toast(`You won ${p.label}! Applied to your next checkout.`, "coin");
      }
    }, 4200);
  };

  const gradient = PRIZES.map((p, i) => `${p.color} ${i * seg}deg ${(i + 1) * seg}deg`).join(",");

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[auto_1fr]">
      <div className="relative mx-auto h-[300px] w-[300px] sm:h-[360px] sm:w-[360px]">
        <div className="absolute left-1/2 top-[-6px] z-10 h-0 w-0 -translate-x-1/2 border-x-[14px] border-t-[24px] border-x-transparent border-t-white drop-shadow" />
        <div
          className="h-full w-full rounded-full border-[6px] border-white/80 shadow-[0_30px_80px_-20px_rgba(255,61,110,.5)]"
          style={{ background: `conic-gradient(${gradient})`, transform: `rotate(${rot}deg)`, transition: spinning ? "transform 4.2s cubic-bezier(.12,.8,.18,1)" : "none" }}
        >
          {PRIZES.map((p, i) => (
            <span key={i} className="absolute left-1/2 top-1/2 origin-left text-[11px] font-bold uppercase tracking-wide text-white" style={{ transform: `rotate(${i * seg + seg / 2 - 90}deg) translateX(46px)` }}>
              {p.label}
            </span>
          ))}
        </div>
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"><Magnetic>
          <button onClick={spin} disabled={spinning || spunToday} className="grid h-20 w-20 place-items-center rounded-full bg-white text-sm font-black uppercase text-ink shadow-xl transition hover:scale-105 active:scale-95 disabled:cursor-not-allowed" data-cursor="Spin">
            {spinning ? "…" : spunToday ? "Done" : "Spin"}
          </button>
        </Magnetic></div>
      </div>
      <div>
        <h2 className="font-display text-5xl">Daily <em className="text-flare">spin</em></h2>
        <p className="mt-3 text-white/65">One free spin a day. No purchase needed, nothing hidden. Here are the exact odds:</p>
        <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
          {PRIZES.map((p) => (
            <li key={p.label} className="flex justify-between border-b border-white/10 py-1"><span>{p.label}</span><span className="tabular-nums text-white/50">{p.odds}%</span></li>
          ))}
        </ul>
        <p className="mt-5 min-h-7 text-lg" aria-live="polite">
          {won ? <>🎉 You won <b className="text-amber">{won}</b>!</> : spunToday ? "Come back tomorrow for another spin." : ""}
        </p>
      </div>
    </div>
  );
}

function StyleQuiz() {
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const { addCoins } = useStore();
  const done = i >= QUIZ.length;
  const pick = (a: string) => {
    setAnswers((x) => [...x, a]);
    setI((n) => n + 1);
    if (i === QUIZ.length - 1) addCoins(30, "Style quiz complete");
  };
  const recs = products.filter((p) => (answers[2] === "Tech" ? p.category === "electronics" : answers[2] === "Home" ? p.category === "home" : p.category === "shoes")).slice(0, 3);
  return (
    <div className="rounded-[32px] bg-white p-7">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-flare">60-second style quiz</p>
      {!done ? (
        <>
          <div className="mt-3 flex gap-1">{QUIZ.map((_, k) => <span key={k} className={`h-1 flex-1 rounded-full transition ${k < i ? "bg-flare" : "bg-sand"}`} />)}</div>
          <p className="mt-5 font-display text-3xl">{QUIZ[i].q}</p>
          <div className="mt-5 grid gap-2">
            {QUIZ[i].a.map((a) => (
              <button key={a} onClick={() => pick(a)} className="rounded-2xl border border-black/10 p-4 text-left font-medium transition hover:translate-x-1 hover:border-ink">{a}</button>
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="mt-3 font-display text-3xl">Your picks are ready ✨</p>
          <div className="mt-5 grid grid-cols-3 gap-3">
            {recs.map((p) => (
              <Link key={p.id} href={`/product/${p.id}`} className="group">
                <div className="relative aspect-square overflow-hidden rounded-2xl"><Image src={img(p.image, 300)} alt={p.title} fill className="object-cover transition group-hover:scale-110" /></div>
                <p className="mt-1.5 text-xs font-medium">{p.title}</p>
              </Link>
            ))}
          </div>
          <button onClick={() => (setI(0), setAnswers([]))} className="ulink mt-4 text-sm text-mute">Retake</button>
        </>
      )}
    </div>
  );
}

export default function Rewards() {
  const { coins, lifetimeSpend, tier, nextTier, streak, badges, ready, toast, gamification, setGamification } = useStore();
  const pct = nextTier ? ((lifetimeSpend - tier.min) / (nextTier.min - tier.min)) * 100 : 100;
  const refLink = "shopverse.app/r/GUEST20";

  if (!ready) return <div className="min-h-screen bg-ink" />;

  if (!gamification)
    return (
      <div className="bg-ink px-6 pb-24 pt-44 text-center text-white">
        <h1 className="font-display text-5xl">Rewards are switched off</h1>
        <p className="mt-3 text-white/60">You opted out of games and rewards. You still earn coins quietly in the background.</p>
        <button onClick={() => setGamification(true)} className="btn btn-light mt-8">Turn rewards back on</button>
      </div>
    );

  return (
    <>
      <Spotlight className="grain bg-ink pb-20 pt-40 text-white">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal className="grid items-end gap-10 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber">ShopVerse Rewards</p>
              <h1 className="mt-3 font-display text-6xl leading-[0.95] tracking-tight md:text-7xl">
                {coins.toLocaleString()} <em className="text-amber">coins</em>
              </h1>
              <p className="mt-3 text-white/60">Worth {cedi(Math.floor(coins / 10))} at checkout · {tier.name} member</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold">{tier.name}</span>
                <span className="text-white/50">{nextTier ? `${cedi(nextTier.min - lifetimeSpend)} to ${nextTier.name}` : "Top tier!"}</span>
              </div>
              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-gradient-to-r from-amber to-flare transition-all duration-1000" style={{ width: `${pct}%` }} />
              </div>
              <div className="mt-4 flex justify-between text-[11px] uppercase tracking-wider text-white/40">
                {TIERS.map((t) => <span key={t.name} className={t.name === tier.name ? "text-white" : ""}>{t.name}</span>)}
              </div>
            </div>
          </Reveal>

          <Reveal className="mt-20" delay={100}>
            <div id="spin" className="scroll-mt-32"><Wheel /></div>
          </Reveal>
        </div>
      </Spotlight>

      <div className="mx-auto max-w-6xl px-6 py-20">
        {/* streak + challenges */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Reveal className="rounded-[32px] bg-forest p-7 text-white">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-amber"><Fire width={14} /> Visit streak</p>
            <p className="mt-3 font-display text-5xl">{streak} day{streak === 1 ? "" : "s"}</p>
            <div className="mt-6 grid grid-cols-7 gap-2">
              {[...Array(7)].map((_, i) => (
                <div key={i} className={`grid aspect-square place-items-center rounded-2xl text-sm font-bold transition ${i < streak % 8 || streak >= 7 ? "bg-amber text-ink" : "bg-white/10 text-white/40"}`}>
                  {i === 6 ? <Gift width={18} /> : i + 1}
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm text-white/60">{streak >= 7 ? "Mystery coupon unlocked: STREAK7 🎁" : `${7 - streak} more day${7 - streak === 1 ? "" : "s"} to unlock a mystery coupon.`}</p>
          </Reveal>
          <Reveal delay={80} className="rounded-[32px] bg-white p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-flare">Challenges</p>
            <ul className="mt-5 space-y-5">
              {CHALLENGES.map((c) => (
                <li key={c.label}>
                  <div className="flex justify-between text-sm"><span className="font-medium">{c.label}</span><span className="flex items-center gap-1 text-amber"><Coin width={14} /> {c.reward}</span></div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-cream"><div className="h-full rounded-full bg-ink" style={{ width: `${(c.done / c.of) * 100}%` }} /></div>
                  <p className="mt-1 text-xs text-mute">{c.done}/{c.of}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* badges */}
        <Reveal as="section" className="mt-20">
          <h2 className="font-display text-5xl">Badges</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {BADGES.map((b, i) => {
              const has = badges.includes(b.id);
              return (
                <Reveal key={b.id} delay={i * 60}>
                  <Tilt max={14} className="rounded-3xl">
                    <div className={`flex aspect-[3/4] flex-col items-center justify-center rounded-3xl p-4 text-center ${has ? "bg-gradient-to-br from-amber to-flare text-white" : "bg-white"}`}>
                      <span className={`text-4xl ${has ? "" : "opacity-30 grayscale"}`}>{b.icon}</span>
                      <p className="mt-3 text-sm font-semibold">{b.label}</p>
                      <p className={`mt-1 text-[11px] ${has ? "text-white/80" : "text-mute"}`}>{b.desc}</p>
                    </div>
                  </Tilt>
                </Reveal>
              );
            })}
          </div>
        </Reveal>

        {/* tiers */}
        <Reveal as="section" className="mt-20">
          <h2 className="font-display text-5xl">Tiers &amp; <em>perks</em></h2>
          <div className="mt-8 grid gap-4 md:grid-cols-4">
            {TIERS.map((t) => (
              <div key={t.name} className={`rounded-3xl p-6 transition hover:-translate-y-1 ${t.name === tier.name ? "bg-ink text-white" : "bg-white"}`}>
                <p className="font-display text-2xl">{t.name}</p>
                <p className={`text-xs ${t.name === tier.name ? "text-white/50" : "text-mute"}`}>from {cedi(t.min)} spent</p>
                <ul className="mt-4 space-y-1.5 text-sm">{t.perks.map((p) => <li key={p}>· {p}</li>)}</ul>
              </div>
            ))}
          </div>
        </Reveal>

        {/* referral + quiz */}
        <div className="mt-20 grid gap-6 lg:grid-cols-2">
          <Reveal className="rounded-[32px] bg-flare p-7 text-white">
            <h2 id="refer" className="scroll-mt-32 font-display text-4xl">Share-to-earn</h2>
            <p className="mt-2 text-white/80">Give a friend GH₵20 off their first order. You get GH₵20 when it ships. Group buys unlock even lower prices when 3 friends join within 24 hours.</p>
            <div className="mt-6 flex items-center gap-2 rounded-full bg-white/15 p-1.5">
              <code className="flex-1 truncate px-4 text-sm">{refLink}</code>
              <button onClick={() => (navigator.clipboard.writeText("https://" + refLink), toast("Referral link copied"))} className="btn btn-light !py-2.5 text-sm">Copy</button>
            </div>
            <div className="mt-4 flex gap-2 text-sm">
              <a href={`https://wa.me/?text=${encodeURIComponent("Get GH₵20 off on ShopVerse: https://" + refLink)}`} target="_blank" rel="noreferrer" className="chip border-white/30 text-white hover:border-white">WhatsApp</a>
              <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent("GH₵20 off on ShopVerse: https://" + refLink)}`} target="_blank" rel="noreferrer" className="chip border-white/30 text-white hover:border-white">X</a>
            </div>
          </Reveal>
          <Reveal delay={80}><StyleQuiz /></Reveal>
        </div>

        {/* mystery boxes */}
        <Reveal as="section" className="mt-20">
          <h2 id="mystery" className="scroll-mt-32 font-display text-5xl">Mystery <em className="text-flare">boxes</em></h2>
          <p className="mt-2 text-mute">Curated surprise bundles at a fixed price. Always worth more than you pay.</p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {BOXES.map((b, i) => (
              <Reveal key={b.name} delay={i * 80}>
                <Tilt className="rounded-[32px]">
                  <div className="group relative overflow-hidden rounded-[32px] bg-ink p-6 text-white">
                    <div className="relative mb-5 aspect-[4/3] overflow-hidden rounded-2xl">
                      <Image src={img(b.img, 600)} alt="" fill className="object-cover blur-md transition duration-700 group-hover:scale-110 group-hover:blur-sm" />
                      <span className="absolute inset-0 grid place-items-center text-6xl">?</span>
                    </div>
                    <p className="font-display text-2xl">{b.name}</p>
                    <p className="mt-1 text-sm text-white/60">Worth up to {cedi(b.worth)}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xl font-semibold">{cedi(b.price)}</span>
                      <button onClick={() => toast(`${b.name} reserved — we'll notify you when it ships!`, "coin")} className="btn btn-light !py-2 text-sm">Reserve <Arrow width={14} className="arrow" /></button>
                    </div>
                  </div>
                </Tilt>
              </Reveal>
            ))}
          </div>
        </Reveal>

        {/* wrapped */}
        <Reveal className="mt-20 overflow-hidden rounded-[40px] bg-gradient-to-br from-flare via-amber to-forest p-10 text-white md:p-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em]">Coming December 31</p>
          <h2 className="mt-3 font-display text-5xl md:text-6xl">Your ShopVerse <em>Wrapped</em> 2026</h2>
          <p className="mt-3 max-w-lg text-white/85">Your top brands, your most-loved category, coins earned and the badges you collected — ready to share.</p>
          <Magnetic><button onClick={() => toast("We'll notify you when your Wrapped is ready", "info")} className="btn btn-light mt-6">Notify me</button></Magnetic>
        </Reveal>

        <p className="mt-10 text-center text-sm text-mute">
          Prefer to shop without games? <button onClick={() => setGamification(false)} className="ulink font-medium text-ink">Turn off rewards</button> · Set a monthly spending reminder in your account.
        </p>
      </div>
    </>
  );
}
