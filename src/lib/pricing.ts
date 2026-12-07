export const COUPONS: Record<string, { label: string; apply: (subtotal: number) => number; freeShip?: boolean }> = {
  WELCOME10: { label: "10% off your order", apply: (s) => Math.round(s * 0.1) },
  FRIEND20: { label: "GH₵20 referral credit", apply: () => 20 },
  FREESHIP: { label: "Free delivery", apply: () => 0, freeShip: true },
  STREAK7: { label: "Mystery streak coupon: GH₵35 off", apply: (s) => (s >= 150 ? 35 : 0) },
};

export const FREE_DELIVERY_OVER = 300;
export const COINS_PER_CEDI = 10; // 10 coins = GH₵1 when redeeming

export function totals(subtotal: number, code: string | null, coinsUsed: number, deliveryFee = 25) {
  const c = code ? COUPONS[code] : undefined;
  const discount = c ? Math.min(subtotal, c.apply(subtotal)) : 0;
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_OVER || c?.freeShip ? 0 : deliveryFee;
  const coinValue = Math.min(Math.floor(coinsUsed / COINS_PER_CEDI), Math.max(0, subtotal - discount));
  const total = Math.max(0, subtotal - discount - coinValue + delivery);
  return { discount, delivery, coinValue, total };
}
