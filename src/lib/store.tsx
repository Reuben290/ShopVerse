"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getProduct, TIERS, type Product } from "./data";

export type CartItem = { key: string; productId: string; color: string; size?: string; qty: number };
export type Order = {
  id: string;
  items: (CartItem & { price: number })[];
  subtotal: number;
  discount: number;
  coinsUsed: number;
  delivery: number;
  total: number;
  payment: string;
  address: string;
  slot: string;
  placedAt: number;
  coinsEarned: number;
  customer: { name: string; phone: string; email: string };
  reference: string;
  /** paid = confirmed by Paystack; cod = pay on delivery; demo = simulated payment */
  paymentState: "paid" | "cod" | "demo";
  /** Index into STATUSES once a manager has moved the order manually. */
  status?: number;
};

type State = {
  cart: CartItem[];
  saved: CartItem[];
  wishlist: string[];
  coins: number;
  lifetimeSpend: number;
  streak: number;
  lastVisit: string;
  lastSpin: string;
  badges: string[];
  recent: string[];
  alerts: string[];
  orders: Order[];
  gamification: boolean;
};

const initial: State = {
  cart: [],
  saved: [],
  wishlist: [],
  coins: 250,
  lifetimeSpend: 1240,
  streak: 0,
  lastVisit: "",
  lastSpin: "",
  badges: [],
  recent: [],
  alerts: [],
  orders: [],
  gamification: true,
};

type Toast = { id: number; text: string; tone?: "ok" | "coin" | "info" };

type Ctx = State & {
  ready: boolean;
  cartCount: number;
  subtotal: number;
  tier: (typeof TIERS)[number];
  nextTier?: (typeof TIERS)[number];
  toasts: Toast[];
  toast: (text: string, tone?: Toast["tone"]) => void;
  addToCart: (p: Product, opts?: { color?: string; size?: string; qty?: number }) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  saveForLater: (key: string) => void;
  moveToCart: (key: string) => void;
  toggleWish: (id: string) => void;
  toggleAlert: (id: string) => void;
  viewed: (id: string) => void;
  addCoins: (n: number, why?: string) => void;
  markSpun: () => void;
  award: (badge: string) => void;
  placeOrder: (o: Omit<Order, "id" | "placedAt" | "coinsEarned">) => Order;
  setOrderStatus: (id: string, status: number) => void;
  setGamification: (on: boolean) => void;
};

const StoreCtx = createContext<Ctx | null>(null);
const KEY = "shopverse:v1";
const today = () => new Date().toISOString().slice(0, 10);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(initial);
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((text: string, tone: Toast["tone"] = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  // hydrate + daily streak
  useEffect(() => {
    let loaded = initial;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) loaded = { ...initial, ...JSON.parse(raw) };
    } catch {}
    const t = today();
    if (loaded.lastVisit !== t) {
      const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
      const streak = loaded.lastVisit === y ? loaded.streak + 1 : 1;
      loaded = { ...loaded, lastVisit: t, streak };
      if (streak >= 7 && !loaded.badges.includes("streak")) loaded.badges = [...loaded.badges, "streak"];
    }
    setS(loaded);
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(s));
  }, [s, ready]);

  const subtotal = useMemo(
    () => s.cart.reduce((n, i) => n + (getProduct(i.productId)?.price ?? 0) * i.qty, 0),
    [s.cart],
  );
  const tierIdx = TIERS.findLastIndex((t) => s.lifetimeSpend >= t.min);

  const value: Ctx = {
    ...s,
    ready,
    toasts,
    toast,
    subtotal,
    cartCount: s.cart.reduce((n, i) => n + i.qty, 0),
    tier: TIERS[tierIdx],
    nextTier: TIERS[tierIdx + 1],
    addToCart: (p, o = {}) => {
      const color = o.color ?? p.colors[0].name;
      const size = o.size ?? p.sizes?.[2];
      const key = `${p.id}|${color}|${size ?? ""}`;
      setS((st) => {
        const ex = st.cart.find((i) => i.key === key);
        const cart = ex
          ? st.cart.map((i) => (i.key === key ? { ...i, qty: Math.min(i.qty + (o.qty ?? 1), p.stock) } : i))
          : [...st.cart, { key, productId: p.id, color, size, qty: o.qty ?? 1 }];
        return { ...st, cart };
      });
      toast(`Added ${p.title} to your bag`);
    },
    setQty: (key, qty) =>
      setS((st) => ({ ...st, cart: qty <= 0 ? st.cart.filter((i) => i.key !== key) : st.cart.map((i) => (i.key === key ? { ...i, qty } : i)) })),
    remove: (key) => setS((st) => ({ ...st, cart: st.cart.filter((i) => i.key !== key) })),
    saveForLater: (key) =>
      setS((st) => {
        const it = st.cart.find((i) => i.key === key);
        return it ? { ...st, cart: st.cart.filter((i) => i.key !== key), saved: [...st.saved, it] } : st;
      }),
    moveToCart: (key) =>
      setS((st) => {
        const it = st.saved.find((i) => i.key === key);
        return it ? { ...st, saved: st.saved.filter((i) => i.key !== key), cart: [...st.cart, it] } : st;
      }),
    toggleWish: (id) =>
      setS((st) => {
        const has = st.wishlist.includes(id);
        toast(has ? "Removed from wishlist" : "Saved to wishlist", "info");
        return { ...st, wishlist: has ? st.wishlist.filter((x) => x !== id) : [...st.wishlist, id] };
      }),
    toggleAlert: (id) =>
      setS((st) => {
        const has = st.alerts.includes(id);
        toast(has ? "Price alert off" : "We'll ping you when the price drops", "info");
        return { ...st, alerts: has ? st.alerts.filter((x) => x !== id) : [...st.alerts, id] };
      }),
    viewed: (id) => setS((st) => ({ ...st, recent: [id, ...st.recent.filter((x) => x !== id)].slice(0, 8) })),
    addCoins: (n, why) => {
      setS((st) => ({ ...st, coins: st.coins + n }));
      if (why) toast(`+${n} ShopCoins · ${why}`, "coin");
    },
    markSpun: () => setS((st) => ({ ...st, lastSpin: today() })),
    award: (b) =>
      setS((st) => {
        if (st.badges.includes(b)) return st;
        toast("New badge unlocked!", "coin");
        return { ...st, badges: [...st.badges, b] };
      }),
    placeOrder: (o) => {
      const order: Order = {
        ...o,
        id: o.reference,
        placedAt: Date.now(),
        coinsEarned: Math.floor(o.total),
      };
      setS((st) => ({
        ...st,
        cart: [],
        orders: [order, ...st.orders],
        coins: st.coins - o.coinsUsed + order.coinsEarned,
        lifetimeSpend: st.lifetimeSpend + o.total,
        badges: st.badges.includes("first-order") ? st.badges : [...st.badges, "first-order"],
      }));
      return order;
    },
    setOrderStatus: (id, status) => setS((st) => ({ ...st, orders: st.orders.map((o) => (o.id === id ? { ...o, status } : o)) })),
    setGamification: (on) => setS((st) => ({ ...st, gamification: on })),
  };

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export const useStore = () => {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore outside provider");
  return c;
};
