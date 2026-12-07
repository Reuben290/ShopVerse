"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { CAN, ManageProvider, useManage, type Role } from "@/lib/manage";
import { btnPrimary, field } from "./ui";

const NAV = [
  { href: "/manage", label: "Today", key: "t" },
  { href: "/manage/orders", label: "Orders", key: "o" },
  { href: "/manage/products", label: "Products", key: "p" },
  { href: "/manage/customers", label: "Customers", key: "c" },
  { href: "/manage/team", label: "Team", key: "m" },
];

const ROLES: { role: Role; name: string; can: string }[] = [
  { role: "Owner", name: "Esi Asante", can: "Everything, including team and money" },
  { role: "Manager", name: "Kwame Darko", can: "Orders, products and prices, customers" },
  { role: "Staff", name: "Akua Frimpong", can: "Pack and ship orders, update stock" },
];

function SignIn() {
  const { signIn } = useManage();
  const [pick, setPick] = useState(0);
  return (
    <div className="grid min-h-screen place-items-center bg-[#f3f1ec] p-6 text-stone-900">
      <form
        className="w-full max-w-sm border border-stone-300 bg-[#fbfaf7]"
        onSubmit={(e) => {
          e.preventDefault();
          signIn(ROLES[pick].name, ROLES[pick].role);
        }}
      >
        <div className="flex items-center gap-2.5 border-b border-stone-300 px-5 py-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="" width={28} height={28} className="rounded-md" />
          <div>
            <p className="text-[15px] font-semibold leading-tight">Esi&apos;s Boutique</p>
            <p className="text-[12px] text-stone-500">Shop manager · ShopVerse</p>
          </div>
        </div>
        <fieldset className="px-5 py-4">
          <legend className="mb-2 px-5 text-[12px] font-medium uppercase tracking-wide text-stone-500">Sign in as</legend>
          {ROLES.map((r, i) => (
            <label key={r.role} className={`flex cursor-pointer gap-3 border px-3 py-2.5 ${i ? "-mt-px" : ""} ${pick === i ? "relative z-10 border-stone-900 bg-white" : "border-stone-300"}`}>
              <input type="radio" name="role" checked={pick === i} onChange={() => setPick(i)} className="mt-1 accent-[#6d5df5]" />
              <span>
                <span className="block text-[14px] font-medium">{r.name} <span className="font-normal text-stone-500">· {r.role}</span></span>
                <span className="text-[12px] text-stone-500">{r.can}</span>
              </span>
            </label>
          ))}
          <label className="mt-4 block text-[12px] text-stone-500">
            PIN
            <input className={`${field} mt-1 w-full tracking-[0.4em]`} defaultValue="4821" type="password" inputMode="numeric" aria-label="PIN" />
          </label>
          <button className={`${btnPrimary} mt-4 w-full justify-center py-2`}>Sign in</button>
          <p className="mt-3 text-[12px] text-stone-500">Demo accounts. The PIN is filled in for you.</p>
        </fieldset>
      </form>
    </div>
  );
}

function Frame({ children }: { children: ReactNode }) {
  const { session, signOut, ready, orders } = useManage();
  const path = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState(false);

  // "g" then a letter jumps between sections, like a lot of tools people already know.
  useEffect(() => {
    let armed = false;
    let t: ReturnType<typeof setTimeout>;
    const k = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select") || e.metaKey || e.ctrlKey) return;
      if (e.key === "g") {
        armed = true;
        clearTimeout(t);
        t = setTimeout(() => (armed = false), 900);
        return;
      }
      if (armed) {
        const n = NAV.find((x) => x.key === e.key);
        if (n) router.push(n.href);
        armed = false;
      }
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [router]);

  useEffect(() => setMenu(false), [path]);

  if (!ready) return <div className="min-h-screen bg-[#f3f1ec]" />;
  if (!session) return <SignIn />;

  const toPack = orders.filter((o) => o.status === 1 || o.status === 0).length;
  const nav = NAV.filter((n) => n.href !== "/manage/team" || CAN.manageTeam(session.role) || session.role === "Manager");

  return (
    <div className="min-h-screen bg-[#f3f1ec] text-[14px] text-stone-900 antialiased">
      <div className="flex">
        <aside className={`fixed inset-y-0 left-0 z-40 w-56 flex-col border-r border-stone-300 bg-[#fbfaf7] md:flex ${menu ? "flex" : "hidden"}`}>
          <div className="flex items-center gap-2.5 border-b border-stone-300 px-4 py-3.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="" width={26} height={26} className="rounded-md" />
            <div className="leading-tight">
              <p className="text-[14px] font-semibold">Esi&apos;s Boutique</p>
              <p className="text-[11px] text-stone-500">Accra · ShopVerse seller</p>
            </div>
          </div>
          <nav className="flex-1 py-2" aria-label="Manager">
            {nav.map((n) => {
              const active = n.href === "/manage" ? path === "/manage" : path.startsWith(n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-current={active ? "page" : undefined}
                  className={`group flex items-center justify-between border-l-2 px-4 py-1.5 ${active ? "border-[#6d5df5] bg-stone-200/60 font-medium" : "border-transparent text-stone-600 hover:bg-stone-200/40 hover:text-stone-900"}`}
                >
                  {n.label}
                  <span className="flex items-center gap-2">
                    {n.label === "Orders" && toPack > 0 && <span className="bg-[#121733] px-1.5 text-[11px] font-medium tabular-nums text-white">{toPack}</span>}
                    <kbd className="hidden text-[11px] text-stone-400 group-hover:inline">g {n.key}</kbd>
                  </span>
                </Link>
              );
            })}
          </nav>
          <div className="border-t border-stone-300 px-4 py-3 text-[12px]">
            <p className="font-medium">{session.name}</p>
            <p className="text-stone-500">{session.role}</p>
            <div className="mt-2 flex gap-3">
              <Link href="/" className="underline decoration-stone-300 underline-offset-2 hover:decoration-stone-900">View store</Link>
              <button onClick={signOut} className="underline decoration-stone-300 underline-offset-2 hover:decoration-stone-900">Sign out</button>
            </div>
          </div>
        </aside>
        <div className="min-w-0 flex-1 md:pl-56">
          <div className="flex items-center justify-between border-b border-stone-300 bg-[#fbfaf7] px-4 py-2.5 md:hidden">
            <button onClick={() => setMenu((m) => !m)} className="text-[13px] font-medium" aria-expanded={menu}>{menu ? "Close" : "Menu"}</button>
            <p className="text-[13px] font-semibold">Esi&apos;s Boutique</p>
            <span className="w-10" />
          </div>
          <main className="mx-auto max-w-6xl px-5 py-6 md:px-8 md:py-8">{children}</main>
        </div>
      </div>
    </div>
  );
}

export default function Shell({ children }: { children: ReactNode }) {
  return (
    <ManageProvider>
      <Frame>{children}</Frame>
    </ManageProvider>
  );
}
