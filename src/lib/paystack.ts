import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { getProduct } from "./data";
import { COUPONS, totals } from "./pricing";

const API = "https://api.paystack.co";

export const paystackEnabled = () => !!process.env.PAYSTACK_SECRET_KEY;

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(API + path, {
    ...init,
    headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`, "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });
  const body = await res.json();
  if (!res.ok || !body.status) throw new Error(body.message ?? `Paystack error ${res.status}`);
  return body.data as T;
}

export type CheckoutItem = { productId: string; qty: number };

/** Recomputes the amount on the server from catalogue prices; never trusts a client total. */
export function priceCart(items: CheckoutItem[], coupon: string | null, coinsUsed: number) {
  if (!Array.isArray(items) || items.length === 0 || items.length > 50) throw new Error("Your bag is empty.");
  let subtotal = 0;
  for (const i of items) {
    const p = getProduct(String(i.productId));
    const qty = Math.floor(Number(i.qty));
    if (!p || !(qty >= 1 && qty <= p.stock)) throw new Error("An item in your bag is unavailable.");
    subtotal += p.price * qty;
  }
  const code = coupon && COUPONS[coupon] ? coupon : null;
  const coins = Math.max(0, Math.min(Math.floor(Number(coinsUsed) || 0), 1_000_000));
  return { subtotal, code, coins, ...totals(subtotal, code, coins) };
}

export const CHANNELS: Record<string, string[]> = {
  mtn: ["mobile_money"],
  telecel: ["mobile_money"],
  at: ["mobile_money"],
  card: ["card"],
  wallet: ["apple_pay", "card"],
  bank: ["bank_transfer", "bank"],
};

export function initialize(input: { email: string; amountGhs: number; reference: string; channels: string[]; metadata: object; callbackUrl: string }) {
  return call<{ authorization_url: string; access_code: string; reference: string }>("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({
      email: input.email,
      amount: Math.round(input.amountGhs * 100), // pesewas
      currency: "GHS",
      reference: input.reference,
      channels: input.channels,
      metadata: input.metadata,
      callback_url: input.callbackUrl,
    }),
  });
}

export function verify(reference: string) {
  return call<{ status: string; amount: number; currency: string; channel: string; reference: string; paid_at: string; metadata: unknown }>(
    `/transaction/verify/${encodeURIComponent(reference)}`,
  );
}

export function validSignature(raw: string, signature: string | null) {
  if (!signature || !process.env.PAYSTACK_SECRET_KEY) return false;
  const expected = createHmac("sha512", process.env.PAYSTACK_SECRET_KEY).update(raw).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}
