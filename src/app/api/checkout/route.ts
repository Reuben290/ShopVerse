import { randomBytes } from "crypto";

export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { CHANNELS, initialize, paystackEnabled, priceCart } from "@/lib/paystack";

/** POST /api/checkout — prices the bag server-side and opens a Paystack transaction. */
export async function POST(req: Request) {
  let body: { items?: { productId: string; qty: number }[]; coupon?: string | null; coinsUsed?: number; email?: string; method?: string; name?: string; phone?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  let priced;
  try {
    priced = priceCart(body.items ?? [], body.coupon ?? null, body.coinsUsed ?? 0);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }

  const reference = "SV" + randomBytes(5).toString("hex").toUpperCase();

  if (!paystackEnabled() || !CHANNELS[body.method ?? ""]) {
    return NextResponse.json({ mode: "demo", reference, total: priced.total });
  }

  const email = String(body.email ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email for your receipt." }, { status: 400 });
  }
  if (priced.total < 1) return NextResponse.json({ error: "Order total is too low to charge." }, { status: 400 });

  try {
    const origin = new URL(req.url).origin;
    const tx = await initialize({
      email,
      amountGhs: priced.total,
      reference,
      channels: CHANNELS[body.method!],
      callbackUrl: `${origin}/checkout`,
      metadata: {
        name: String(body.name ?? "").slice(0, 80),
        phone: String(body.phone ?? "").slice(0, 20),
        coupon: priced.code,
        items: (body.items ?? []).map((i) => `${i.productId}×${i.qty}`).join(", "),
      },
    });
    return NextResponse.json({ mode: "paystack", reference: tx.reference, accessCode: tx.access_code, total: priced.total });
  } catch (e) {
    return NextResponse.json({ error: `Couldn't start payment: ${(e as Error).message}` }, { status: 502 });
  }
}

/** GET /api/checkout — tells the client whether real (test) payments are switched on. */
export async function GET() {
  const key = process.env.PAYSTACK_SECRET_KEY ?? "";
  return NextResponse.json({ paystack: paystackEnabled(), live: key.startsWith("sk_live_") });
}
