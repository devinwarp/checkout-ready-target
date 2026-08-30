import { NextRequest, NextResponse } from "next/server";
import { getProductBySku } from "@/lib/catalog";
import {
  CURRENCY,
  SIMULATION_NOTICE,
  buildSplitPaymentOption,
  parseQty,
} from "@/lib/agent-commerce";

type OrderRequest = {
  sku?: unknown;
  qty?: unknown;
  variant?: unknown;
  paymentOption?: unknown;
};

export async function POST(req: NextRequest) {
  let body: OrderRequest;
  try {
    body = (await req.json()) as OrderRequest;
  } catch {
    return NextResponse.json({ error: "invalid JSON body" }, { status: 400 });
  }

  const sku = typeof body.sku === "string" ? body.sku : null;
  if (!sku) {
    return NextResponse.json(
      {
        error: "sku required",
        example: { sku: "DNC-001", qty: 2, variant: "Sand", paymentOption: "split-4" },
      },
      { status: 400 },
    );
  }

  const product = getProductBySku(sku);
  if (!product) {
    return NextResponse.json({ error: "unknown sku", sku }, { status: 404 });
  }

  const qty = parseQty(
    typeof body.qty === "number" || typeof body.qty === "string"
      ? String(body.qty)
      : null,
  );
  if (qty === null) {
    return NextResponse.json(
      { error: "qty must be an integer between 1 and 99" },
      { status: 400 },
    );
  }

  const variant =
    typeof body.variant === "string" ? body.variant : product.variants[0];
  if (!product.variants.includes(variant)) {
    return NextResponse.json(
      { error: "unknown variant", variant, variants: product.variants },
      { status: 400 },
    );
  }

  const paymentOption =
    typeof body.paymentOption === "string" ? body.paymentOption : "pay-in-full";
  if (paymentOption !== "pay-in-full" && paymentOption !== "split-4") {
    return NextResponse.json(
      {
        error: "unknown paymentOption",
        paymentOption,
        paymentOptions: ["pay-in-full", "split-4"],
      },
      { status: 400 },
    );
  }

  const subtotal = product.priceAED * qty;
  const shipping = subtotal >= 500 ? 0 : 25;
  const total = subtotal + shipping;

  return NextResponse.json(
    {
      simulated: true,
      notice: SIMULATION_NOTICE,
      status: "confirmed_simulation",
      orderId: `SIM-ORD-${product.sku}-${qty}-${paymentOption}`,
      sku: product.sku,
      title: product.title,
      variant,
      qty,
      currency: CURRENCY,
      subtotal,
      shipping,
      total,
      paymentOption,
      schedule:
        paymentOption === "split-4"
          ? buildSplitPaymentOption(total).instalments
          : [{ number: 1, amount: total, dueInDays: 0 }],
    },
    { status: 201 },
  );
}
