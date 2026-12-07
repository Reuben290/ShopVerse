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
| `/seller` | Seller centre: sales, orders workflow, inventory, AI-written listings, CSV upload |
| `/admin` | Admin console: GMV, seller approvals, fraud queue, audit log |

### Interaction details

Custom cursor, cursor spotlight, magnetic buttons, 3D tilt cards, scroll reveal,
auto-hiding sticky nav, dropdown and mega menus, Lenis smooth scrolling and a
progress-ring back-to-top button. All motion respects `prefers-reduced-motion`,
and the custom cursor only appears on fine pointers.

### Notes

This is the phase-1 front end. Data lives in `src/lib/data.ts` and client state
(cart, coins, orders) is persisted to `localStorage`; payments and order status are
simulated. The API, database, payments and search services described in the spec
plug in behind these same screens.
