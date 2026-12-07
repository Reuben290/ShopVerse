"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getProduct, products, type Product } from "./data";
import { CANCELLED, statusIndex } from "./orders";
import { useStore } from "./store";

export type Role = "Owner" | "Manager" | "Staff";
export type Member = { id: string; name: string; email: string; role: Role; lastActive: string };

export type MOrder = {
  id: string;
  placedAt: number;
  customer: { name: string; phone: string; email: string };
  items: { productId: string; qty: number; price: number; color: string; size?: string }[];
  total: number;
  payment: string;
  paymentState: "paid" | "cod" | "demo";
  address: string;
  slot: string;
  status: number; // index into STATUSES, or CANCELLED
  source: "store" | "phone";
  note?: string;
};

type ProductEdit = { price?: number; stock?: number; hidden?: boolean };

type State = {
  session: { name: string; role: Role } | null;
  seedOrders: MOrder[];
  edits: Record<string, ProductEdit>;
  team: Member[];
  log: { at: number; who: string; text: string }[];
};

const KEY = "shopverse:manage:v1";
const PEOPLE = [
  ["Abena Owusu", "0244 118 220", "Spintex"],
  ["Kojo Mensah", "0201 553 901", "Adenta"],
  ["Nana Ama Boateng", "0559 774 012", "Dzorwulu"],
  ["Selorm Agbeko", "0245 360 188", "Tesano"],
  ["Fiifi Quansah", "0277 902 341", "Labone"],
  ["Mariam Issah", "0240 667 539", "Madina"],
  ["Kwesi Arthur", "0208 410 773", "Achimota"],
  ["Dede Ankrah", "0554 128 690", "Osu"],
];

function seed(): MOrder[] {
  const now = Date.now();
  const pick = [0, 2, 8, 12, 3, 10, 15, 19, 6, 13, 1, 20];
  return pick.map((pi, i) => {
    const p = products[pi % products.length];
    const qty = i % 4 === 0 ? 2 : 1;
    const [name, phone, area] = PEOPLE[i % PEOPLE.length];
    const status = [0, 1, 1, 2, 2, 3, 4, 4, 4, 4, 3, CANCELLED][i];
    const cod = i % 3 === 0;
    return {
      id: "SV" + (4810 + i * 37).toString(36).toUpperCase().padStart(6, "Q"),
      placedAt: now - (i * 5.5 + 0.4) * 3600_000,
      customer: { name, phone, email: name.split(" ")[0].toLowerCase() + "@example.com" },
      items: [{ productId: p.id, qty, price: p.price, color: p.colors[0].name, size: p.sizes?.[2] }],
      total: p.price * qty + (p.price * qty >= 300 ? 0 : 25),
      payment: cod ? "Cash on delivery" : ["MTN MoMo", "Card", "Telecel Cash"][i % 3],
      paymentState: cod ? "cod" : "paid",
      address: `${area}, Accra`,
      slot: ["Today · 4pm–8pm", "Tomorrow · 9am–12pm", "Tomorrow · 12pm–4pm"][i % 3],
      status,
      source: i % 5 === 4 ? "phone" : "store",
      note: i === 2 ? "Gift wrap, please. No receipt in the box." : undefined,
    } satisfies MOrder;
  });
}

const TEAM: Member[] = [
  { id: "u1", name: "Esi Asante", email: "esi@shopverse.app", role: "Owner", lastActive: "Now" },
  { id: "u2", name: "Kwame Darko", email: "kwame@shopverse.app", role: "Manager", lastActive: "12 min ago" },
  { id: "u3", name: "Akua Frimpong", email: "akua@shopverse.app", role: "Staff", lastActive: "Yesterday" },
  { id: "u4", name: "Yaw Boakye", email: "yaw@shopverse.app", role: "Staff", lastActive: "3 days ago" },
];

export const CAN = {
  editPrices: (r?: Role) => r === "Owner" || r === "Manager",
  manageTeam: (r?: Role) => r === "Owner",
  seeMoney: (r?: Role) => r === "Owner" || r === "Manager",
};

type Ctx = State & {
  ready: boolean;
  orders: MOrder[];
  catalogue: (Product & { hidden: boolean })[];
  signIn: (name: string, role: Role) => void;
  signOut: () => void;
  setStatus: (id: string, status: number) => void;
  editProduct: (id: string, e: ProductEdit) => void;
  invite: (m: Omit<Member, "id" | "lastActive">) => void;
  setRole: (id: string, role: Role) => void;
  removeMember: (id: string) => void;
};

const C = createContext<Ctx | null>(null);

export function ManageProvider({ children }: { children: ReactNode }) {
  const store = useStore();
  const [s, setS] = useState<State>({ session: null, seedOrders: [], edits: {}, team: TEAM, log: [] });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let loaded: State | null = null;
    try {
      loaded = JSON.parse(localStorage.getItem(KEY) ?? "null");
    } catch {}
    setS(loaded ?? { session: null, seedOrders: seed(), edits: {}, team: TEAM, log: [] });
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(s));
  }, [s, ready]);

  const note = useCallback((text: string) => setS((x) => ({ ...x, log: [{ at: Date.now(), who: x.session?.name ?? "Someone", text }, ...x.log].slice(0, 60) })), []);

  // Orders placed on the storefront appear here alongside phone/seed orders.
  const orders = useMemo<MOrder[]>(() => {
    const now = Date.now();
    const fromStore: MOrder[] = store.orders.map((o) => ({
      id: o.id,
      placedAt: o.placedAt,
      customer: o.customer ?? { name: "Guest", phone: "", email: "" },
      items: o.items.map((i) => ({ productId: i.productId, qty: i.qty, price: i.price, color: i.color, size: i.size })),
      total: o.total,
      payment: o.payment,
      paymentState: o.paymentState ?? "demo",
      address: o.address,
      slot: o.slot,
      status: statusIndex(o, now),
      source: "store",
    }));
    return [...fromStore, ...s.seedOrders].sort((a, b) => b.placedAt - a.placedAt);
  }, [store.orders, s.seedOrders]);

  const catalogue = useMemo(
    () => products.map((p) => ({ ...p, price: s.edits[p.id]?.price ?? p.price, stock: s.edits[p.id]?.stock ?? p.stock, hidden: !!s.edits[p.id]?.hidden })),
    [s.edits],
  );

  const value: Ctx = {
    ...s,
    ready,
    orders,
    catalogue,
    signIn: (name, role) => setS((x) => ({ ...x, session: { name, role } })),
    signOut: () => setS((x) => ({ ...x, session: null })),
    setStatus: (id, status) => {
      if (store.orders.some((o) => o.id === id)) store.setOrderStatus(id, status);
      else setS((x) => ({ ...x, seedOrders: x.seedOrders.map((o) => (o.id === id ? { ...o, status } : o)) }));
      note(`moved ${id} to ${status === CANCELLED ? "Cancelled" : ["Pending", "Paid", "Processing", "Shipped", "Delivered"][status]}`);
    },
    editProduct: (id, e) => {
      setS((x) => ({ ...x, edits: { ...x.edits, [id]: { ...x.edits[id], ...e } } }));
      const p = getProduct(id)?.title ?? id;
      if (e.price !== undefined) note(`set ${p} price to GH₵${e.price}`);
      if (e.stock !== undefined) note(`set ${p} stock to ${e.stock}`);
      if (e.hidden !== undefined) note(`${e.hidden ? "hid" : "published"} ${p}`);
    },
    invite: (m) => {
      setS((x) => ({ ...x, team: [...x.team, { ...m, id: "u" + Date.now(), lastActive: "Invited" }] }));
      note(`invited ${m.email} as ${m.role}`);
    },
    setRole: (id, role) => {
      setS((x) => ({ ...x, team: x.team.map((m) => (m.id === id ? { ...m, role } : m)) }));
      note(`changed a role to ${role}`);
    },
    removeMember: (id) => {
      setS((x) => ({ ...x, team: x.team.filter((m) => m.id !== id) }));
      note("removed a team member");
    },
  };

  return <C.Provider value={value}>{children}</C.Provider>;
}

export const useManage = () => {
  const c = useContext(C);
  if (!c) throw new Error("useManage outside provider");
  return c;
};
