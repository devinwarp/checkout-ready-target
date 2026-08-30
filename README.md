# Dunes & Co — checkout-ready-target

A small Next.js storefront for **Dunes & Co**, a fictional Dubai home-goods
merchant (ceramics, textiles, small furniture, prices in AED).

This repo is a demo fixture for the Checkout Ready hackathon project. It now
ships an agent-commerce layer so an autonomous shopping agent can discover,
price and purchase a product without executing any JavaScript:

- `public/llms.txt` — entry point describing the endpoints and purchase flow.
- `GET /api/catalog` — every product with sku, slug, price, currency,
  availability and variants.
- `GET /api/checkout/quote?sku=&qty=` — line totals plus payment options,
  including a **simulated** 4-instalment split-payment option.
- `POST /api/checkout/order` — **simulated** order confirmation.
- Product pages server-render the price, variants and a JSON-LD `Product`
  block with `offers`, `availability` and one `Offer` per variant.

All checkout endpoints are simulated — nothing is charged and no order is
fulfilled.

```bash
npm install
npm run dev
```
