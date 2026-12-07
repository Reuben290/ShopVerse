export const STATUSES = ["Pending", "Paid", "Processing", "Shipped", "Delivered"] as const;
export const CANCELLED = -1;

export const statusLabel = (i: number) => (i === CANCELLED ? "Cancelled" : STATUSES[i]);

/**
 * Where an order is in its lifecycle. A status set by the shop manager wins;
 * otherwise (demo only) an order advances one step every 20 seconds.
 */
export function statusIndex(o: { placedAt: number; status?: number; paymentState?: string }, now: number) {
  if (o.status !== undefined) return o.status;
  const start = o.paymentState === "cod" ? 0 : 1;
  return Math.min(4, start + Math.floor((now - o.placedAt) / 20000));
}
