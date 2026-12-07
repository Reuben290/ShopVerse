import { NextResponse } from "next/server";
import { paystackEnabled, verify } from "@/lib/paystack";

/** GET /api/payments/verify?reference= — confirms with Paystack that a payment succeeded. */
export async function GET(req: Request) {
  const reference = new URL(req.url).searchParams.get("reference");
  if (!reference || !/^[A-Za-z0-9_-]{4,64}$/.test(reference)) return NextResponse.json({ error: "Missing reference." }, { status: 400 });
  if (!paystackEnabled()) return NextResponse.json({ error: "Payments are in demo mode." }, { status: 400 });
  try {
    const tx = await verify(reference);
    return NextResponse.json({ paid: tx.status === "success", status: tx.status, amount: tx.amount / 100, channel: tx.channel, paidAt: tx.paid_at });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
