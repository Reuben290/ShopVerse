# ShopVerse

A multi-vendor e-commerce web app that makes buying fast, trustworthy and a little bit fun.
Built with Next.js (App Router), React, TypeScript and Tailwind CSS.

## Getting started

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
```

## What's inside

| Route | What it does |
|---|---|
| `/` | Home: hero, flash sale with countdown, categories, trending, rewards and seller sections |
| `/shop` | Search (typo-tolerant, synonyms, voice, visual), filters and sorting |
| `/product/[id]` | Gallery with zoom, variants, size guide, fit feedback, reviews, Q&A, delivery estimate, bundles |
| `/cart` | Bag with save-for-later, coupons and free-delivery progress |
| `/checkout` | 3-step guest checkout: address + slot, MoMo/card/PayPal/BNPL/COD, coins, review |
| `/order/[id]` | Confirmation with live tracking map and status timeline |
| `/account` | Orders, returns wizard, notification preferences, privacy controls, AI assistant |
| `/wishlist` | Private / shared / public wishlists |
| `/rewards` | ShopCoins, tiers, daily spin (published odds), streaks, badges, challenges, referral, quiz, mystery boxes |
| `/manage` | Shop manager (separate app, see below) |

## Shop manager (`/manage`)

A back office for the people running the shop, deliberately plain: no animation,
dense tables, keyboard-first. Sign in as the Owner, a Manager or Staff (demo accounts)
to see how permissions change what each person can do.

- **Today**: what needs doing right now, the day's numbers, last 7 days of sales, team activity
- **Orders**: views by stage (to pack, to ship, out for delivery, cash on delivery), search,
  bulk status changes, order detail with call/WhatsApp links and a printable packing slip
- **Products**: edit price and stock inline, hide or publish, low-stock and sold-out filters
- **Customers**: everyone who has ordered, with order count, spend and repeat flag
- **Team**: invite people, change roles, and a clear "who can do what" table

Orders placed on the storefront appear in the manager, and when the shop marks an
order shipped or delivered, the customer's tracking page updates. Shortcuts: `g` then
`t` / `o` / `p` / `c` / `m`.

## Payments (Paystack)

Checkout prices the bag on the server (`POST /api/checkout`), opens a Paystack
transaction in GHS, and confirms it with `GET /api/payments/verify` before the order is
created. `POST /api/webhooks/paystack` checks Paystack's HMAC-SHA512 signature.

Without a key, checkout runs in **demo mode** and says so on the payment step.
To switch on test payments, copy `.env.example` to `.env.local` and add a **test**
secret key from your Paystack dashboard (`sk_test_...`). On Vercel, add the same
variable under Project → Settings → Environment Variables. No real money moves with
a test key. PayPal and Pay in 4 are shown as demo only.

### Interaction details

Custom cursor, cursor spotlight, magnetic buttons, 3D tilt cards, scroll reveal,
auto-hiding sticky nav, dropdown and mega menus, Lenis smooth scrolling and a
progress-ring back-to-top button. All motion respects `prefers-reduced-motion`,
and the custom cursor only appears on fine pointers.

### Notes

Catalogue data lives in `src/lib/data.ts`. Cart, coins, orders and the manager's edits
are saved in the browser (`localStorage`), so the demo needs no database. A production
version would move these behind the API and PostgreSQL described in the spec.
