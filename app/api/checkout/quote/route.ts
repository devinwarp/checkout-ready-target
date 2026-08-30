import { NextRequest, NextResponse } from "next/server";
import {
  CURRENCY,
  INSTALMENT_COUNT,
  SITE_URL,
  splitIntoInstalments,
} from "@/lib/agent-commerce";
import { getProductBySku } from "@/lib/catalog";

const SIMULATION_NOTICE =
  "SIMULATED — this quote is a demo fixture. No payment method is charged, no real money moves, and no order is created.";

export function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const sku = params.get("sku");
  const variant = params.get("variant");

  if (!sku) {
    return NextResponse.json({ error: "sku required" }, { status: 400 });
  }

  const product = getProductBySku(sku);
  if (!product) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  const qtyParam = params.get("qty") ?? "1";
  const qty = Number(qtyParam);
  if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
    return NextResponse.json(
      { error: "qty must be an integer between 1 and 99" },
      { status: 400 },
    );
  }

  if (variant && !product.variants.includes(variant)) {
    return NextResponse.json(
      { error: "unknown variant", variants: product.variants },
      { status: 400 },
    );
  }

  const subtotal = product.priceAED * qty;
  const schedule = splitIntoInstalments(subtotal);

  return NextResponse.json({
    simulated: true,
    notice: SIMULATION_NOTICE,
    sku: product.sku,
    slug: product.slug,
    title: product.title,
    productUrl: `${SITE_URL}/products/${product.slug}`,
    variant: variant ?? null,
    variants: product.variants,
    qty,
    unitPrice: product.priceAED,
    currency: CURRENCY,
    subtotal,
    shipping: 0,
    taxIncluded: true,
    total: subtotal,
    availability: product.availability,
    paymentOptions: [
      {
        id: "pay-in-full",
        label: `Pay ${CURRENCY} ${subtotal} in full`,
        simulated: true,
        instalmentCount: 1,
        instalments: [{ number: 1, amount: subtotal, dueInDays: 0 }],
      },
      {
        id: "split-4",
        label: `${INSTALMENT_COUNT} interest-free instalments (simulated)`,
        simulated: true,
        provider: "Dunes & Co Split (simulated)",
        interestRate: 0,
        fees: 0,
        ...schedule,
      },
    ],
    next: {
      method: "POST",
      endpoint: "/api/checkout/session",
      body: {
        sku: product.sku,
        qty,
        variant: variant ?? product.variants[0],
        paymentOption: "split-4",
      },
    },
  });
}
