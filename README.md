# Dunes & Co — checkout-ready-target

A small Next.js storefront for **Dunes & Co**, a fictional Dubai home-goods
merchant (ceramics, textiles, small furniture, prices in AED).

This repo is a demo fixture for the Checkout Ready hackathon project.

```bash
npm install
npm run dev
```

## Agent-commerce layer

An autonomous shopping agent can discover, price and (simulated) purchase
without rendering JavaScript:

- `/llms.txt` — entry point: describes the catalog endpoint and purchase flow.
- `GET /api/catalog` — every product with `sku`, `slug` (matching
  `/products/{slug}`), `price`, `currency`, `availability` and `variants`.
- `GET /api/checkout/quote?sku=DNC-001&qty=1` (optional `&variant=`) — totals
  plus payment options, including 4 interest-free instalments. Every quote is
  marked `"simulated": true`; no payment is taken and no order is created.
- Product pages server-render the price, variants and a JSON-LD `Product` block
  with per-variant offers and availability.
