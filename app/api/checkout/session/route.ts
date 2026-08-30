import { NextRequest, NextResponse } from "next/server";
import {
  CURRENCY,
  SITE_URL,
  splitIntoInstalments,
} from "@/lib/agent-commerce";
import { getProductBySku } from "@/lib/catalog";

const SIMULATION_NOTICE =
  "SIMULATED — no payment is taken, no card is charged and no goods ship. This endpoint exists so purchasing agents can complete a checkout flow against a demo fixture.";

type SessionRequest = {
  sku?: unknown;
  qty?: unknown;
  variant?: unknown;
  paymentOption?: unknown;
};

export async function POST(req: NextRequest) {
  let body: SessionRequest;
  try {
    body = (await req.json()) as SessionRequest;
  } catch {
    return NextResponse.json({ error: "JSON body required" }, { status: 400 });
  }

  const sku = typeof body.sku === "string" ? body.sku : null;
  if (!sku) {
    return NextResponse.json({ error: "sku required" }, { status: 400 });
  }

  const product = getProductBySku(sku);
  if (!product) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  const qty = body.qty === undefined ? 1 : Number(body.qty);
  if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
    return NextResponse.json(
      { error: "qty must be an integer between 1 and 99" },
      { status: 400 },
    );
  }

  const variant =
    typeof body.variant === "string" ? body.variant : product.variants[0];
  if (!product.variants.includes(variant)) {
    return NextResponse.json(
      { error: "unknown variant", variants: product.variants },
      { status: 400 },
    );
  }

  const paymentOption =
    typeof body.paymentOption === "string" ? body.paymentOption : "pay-in-full";
  if (paymentOption !== "pay-in-full" && paymentOption !== "split-4") {
    return NextResponse.json(
      { error: "paymentOption must be 'pay-in-full' or 'split-4'" },
      { status: 400 },
    );
  }

  const total = product.priceAED * qty;
  const schedule =
    paymentOption === "split-4"
      ? splitIntoInstalments(total)
      : {
          instalmentCount: 1,
          intervalDays: 0,
          instalments: [{ number: 1, amount: total, dueInDays: 0 }],
        };

  return NextResponse.json(
    {
      simulated: true,
      notice: SIMULATION_NOTICE,
      status: "confirmed_simulated",
      sessionId: `sim_${product.sku.toLowerCase()}_${qty}`,
      sku: product.sku,
      title: product.title,
      productUrl: `${SITE_URL}/products/${product.slug}`,
      variant,
      qty,
      currency: CURRENCY,
      total,
      paymentOption,
      ...schedule,
      paymentCaptured: false,
      fulfilment:
        "No goods ship from this fixture. Contact the merchant for a real order.",
    },
    { status: 201 },
  );
}

export function GET() {
  return NextResponse.json(
    {
      error: "method not allowed",
      hint: "POST { sku, qty, variant, paymentOption } to create a simulated checkout session. Price it first with GET /api/checkout/quote?sku=&qty=.",
    },
    { status: 405, headers: { Allow: "POST" } },
  );
}
