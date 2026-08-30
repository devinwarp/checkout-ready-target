# Dunes & Co — checkout-ready-target

A small Next.js storefront for **Dunes & Co**, a fictional Dubai home-goods
merchant (ceramics, textiles, small furniture, prices in AED).

This repo is a demo fixture for the Checkout Ready hackathon project. It now
ships an agent-commerce layer: an autonomous agent can discover, price and
"purchase" a product without rendering JavaScript.

```bash
npm install
npm run dev
```

## Agent-commerce layer

- `/llms.txt` (`public/llms.txt`) — entry point: endpoints, purchase flow and
  the product list. Also served at `/public/llms.txt`.
- `GET /api/catalog` — every product with `sku`, `slug` (matching
  `/products/{slug}`), `price`, `currency`, `availability` and `variants`.
  Optional `?sku=` returns one product.
- `GET /api/checkout/quote?sku=&qty=[&variant=]` — totals plus payment
  options, including `split-4`: 4 equal interest-free instalments 14 days
  apart.
- `POST /api/checkout/session` — creates a checkout session.
- Product pages server-render the price, availability, variants and a JSON-LD
  `Product` block with per-variant `offers`.

Every payment flow is **simulated** (`"simulated": true` on every response):
nothing is charged and no order is created.
