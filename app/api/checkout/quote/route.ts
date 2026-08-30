import { NextRequest, NextResponse } from "next/server";
import { getProductBySku } from "@/lib/catalog";
import {
  CURRENCY,
  SIMULATION_NOTICE,
  SITE_URL,
  buildSplitPaymentOption,
  parseQty,
} from "@/lib/agent-commerce";

export async function GET(req: NextRequest) {
  const sku = req.nextUrl.searchParams.get("sku");
  if (!sku) {
    return NextResponse.json(
      { error: "sku required", example: "/api/checkout/quote?sku=DNC-001&qty=2" },
      { status: 400 },
    );
  }

  const product = getProductBySku(sku);
  if (!product) {
    return NextResponse.json({ error: "unknown sku", sku }, { status: 404 });
  }

  const qty = parseQty(req.nextUrl.searchParams.get("qty"));
  if (qty === null) {
    return NextResponse.json(
      { error: "qty must be an integer between 1 and 99" },
      { status: 400 },
    );
  }

  const variant = req.nextUrl.searchParams.get("variant");
  if (variant && !product.variants.includes(variant)) {
    return NextResponse.json(
      { error: "unknown variant", variant, variants: product.variants },
      { status: 400 },
    );
  }

  const subtotal = product.priceAED * qty;
  const shipping = subtotal >= 500 ? 0 : 25;
  const total = subtotal + shipping;

  return NextResponse.json({
    simulated: true,
    notice: SIMULATION_NOTICE,
    quoteId: `SIM-${product.sku}-${qty}`,
    sku: product.sku,
    slug: product.slug,
    title: product.title,
    url: `${SITE_URL}/products/${product.slug}`,
    variant: variant ?? null,
    variants: product.variants,
    availability: product.availability,
    qty,
    currency: CURRENCY,
    unitPrice: product.priceAED,
    subtotal,
    shipping,
    tax: 0,
    total,
    paymentOptions: [
      {
        id: "pay-in-full",
        label: `Pay AED ${total} now`,
        simulated: true,
        currency: CURRENCY,
        total,
      },
      buildSplitPaymentOption(total),
    ],
    next: {
      order: "POST /api/checkout/order",
      body: { sku: product.sku, qty, variant: variant ?? product.variants[0] },
    },
  });
}
