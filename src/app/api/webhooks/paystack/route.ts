import { NextResponse } from "next/server";
import { validSignature } from "@/lib/paystack";

/**
 * POST /api/webhooks/paystack — Paystack calls this when a charge settles.
 * The signature is checked before anything is trusted. With a database, this is
 * where the order would be marked paid (idempotently, keyed on the reference).
 */
export async function POST(req: Request) {
  const raw = await req.text();
  if (!validSignature(raw, req.headers.get("x-paystack-signature"))) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }
  const event = JSON.parse(raw) as { event: string; data: { reference: string; status: string; amount: number } };
  console.info(`[paystack] ${event.event} ${event.data.reference} ${event.data.status} GH₵${event.data.amount / 100}`);
  return NextResponse.json({ received: true });
}
