import { NextRequest, NextResponse } from "next/server";
import { getProductBySku } from "@/lib/catalog";
import { brand, productUrl } from "@/lib/site";

const INSTALMENTS = 4;

function splitEvenly(totalFils: number, parts: number): number[] {
  const base = Math.floor(totalFils / parts);
  const remainder = totalFils - base * parts;
  return Array.from({ length: parts }, (_, i) =>
    i < remainder ? base + 1 : base,
  );
}

export async function GET(req: NextRequest) {
  const sku = req.nextUrl.searchParams.get("sku");
  const qtyParam = req.nextUrl.searchParams.get("qty") ?? "1";

  if (!sku) {
    return NextResponse.json({ error: "sku required" }, { status: 400 });
  }

  const qty = Number(qtyParam);
  if (!Number.isInteger(qty) || qty < 1) {
    return NextResponse.json(
      { error: "qty must be a positive integer" },
      { status: 400 },
    );
  }

  const product = getProductBySku(sku);
  if (!product) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  const total = product.priceAED * qty;
  const instalmentFils = splitEvenly(Math.round(total * 100), INSTALMENTS);
  const now = new Date();

  return NextResponse.json({
    simulated: true,
    disclaimer:
      "Simulated quote for agent-commerce evaluation only. No payment is processed, no order is created, and no funds are captured.",
    quotedAt: now.toISOString(),
    sku: product.sku,
    slug: product.slug,
    title: product.title,
    url: productUrl(product.slug),
    currency: brand.currency,
    availability: product.availability,
    variants: product.variants,
    qty,
    unitPrice: product.priceAED,
    subtotal: total,
    shipping: 0,
    tax: 0,
    total,
    paymentOptions: [
      {
        id: "pay-in-full",
        label: `Pay in full — ${brand.currency} ${total}`,
        simulated: true,
        amount: total,
      },
      {
        id: "split-4",
        label: `Simulated split payment — ${INSTALMENTS} interest-free instalments`,
        simulated: true,
        instalmentCount: INSTALMENTS,
        interestRate: 0,
        fees: 0,
        instalments: instalmentFils.map((fils, i) => ({
          number: i + 1,
          amount: fils / 100,
          dueAt: new Date(
            Date.UTC(
              now.getUTCFullYear(),
              now.getUTCMonth() + i,
              now.getUTCDate(),
            ),
          ).toISOString(),
        })),
      },
    ],
  });
}
