export const STATUSES = ["Pending", "Paid", "Processing", "Shipped", "Delivered"] as const;

/** Demo: an order advances one status every 20 seconds after it is placed. */
export const statusIndex = (placedAt: number, now: number) => Math.min(4, 1 + Math.floor((now - placedAt) / 20000));
