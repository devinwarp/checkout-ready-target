import { NextRequest, NextResponse } from "next/server";
import { getProductBySku } from "@/lib/catalog";
import {
  CURRENCY,
  INSTALMENT_COUNT,
  SIMULATION_NOTICE,
  productUrl,
  slugifyVariant,
  splitIntoInstalments,
} from "@/lib/agent-commerce";

export const dynamic = "force-dynamic";

export function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const sku = params.get("sku");
  const qtyParam = params.get("qty") ?? "1";
  const variant = params.get("variant");

  if (!sku) {
    return NextResponse.json(
      { error: "sku required", example: "/api/checkout/quote?sku=DNC-001&qty=1" },
      { status: 400 },
    );
  }

  const qty = Number(qtyParam);
  if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
    return NextResponse.json(
      { error: "qty must be an integer between 1 and 99" },
      { status: 400 },
    );
  }

  const product = getProductBySku(sku);
  if (!product) {
    return NextResponse.json(
      { error: `unknown sku: ${sku}`, catalogEndpoint: "/api/catalog" },
      { status: 404 },
    );
  }

  if (variant && !product.variants.includes(variant)) {
    return NextResponse.json(
      { error: `unknown variant: ${variant}`, variants: product.variants },
      { status: 400 },
    );
  }

  const unitPrice = product.priceAED;
  const total = unitPrice * qty;
  const instalments = splitIntoInstalments(total);

  return NextResponse.json({
    simulated: true,
    notice: SIMULATION_NOTICE,
    quoteId: `SIM-${product.sku}-${qty}${variant ? `-${slugifyVariant(variant)}` : ""}`,
    sku: product.sku,
    slug: product.slug,
    title: product.title,
    url: productUrl(product.slug),
    variant: variant ?? null,
    variants: product.variants,
    availability: product.availability,
    quantity: qty,
    currency: CURRENCY,
    unitPrice,
    subtotal: total,
    shipping: 0,
    tax: 0,
    total,
    paymentOptions: [
      {
        id: "pay-in-full",
        type: "full",
        label: `Pay ${CURRENCY} ${total} now`,
        simulated: true,
        currency: CURRENCY,
        total,
      },
      {
        id: "split-4",
        type: "split_payment",
        label: `4 interest-free instalments of about ${CURRENCY} ${instalments[INSTALMENT_COUNT - 1].amount}`,
        simulated: true,
        currency: CURRENCY,
        total,
        instalmentCount: INSTALMENT_COUNT,
        interestRate: 0,
        fees: 0,
        instalments,
      },
    ],
  });
}
