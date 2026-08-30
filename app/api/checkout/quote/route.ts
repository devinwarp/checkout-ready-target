import { NextRequest, NextResponse } from "next/server";
import { getProductBySku } from "@/lib/catalog";
import { buildQuote } from "@/lib/agent-commerce";

const MAX_QTY = 99;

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
    return NextResponse.json({ error: "not found", sku }, { status: 404 });
  }

  const qtyParam = req.nextUrl.searchParams.get("qty") ?? "1";
  const qty = Number(qtyParam);
  if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) {
    return NextResponse.json(
      { error: `qty must be an integer between 1 and ${MAX_QTY}`, qty: qtyParam },
      { status: 400 },
    );
  }

  return NextResponse.json(buildQuote(product, qty), {
    headers: { "Cache-Control": "no-store" },
  });
}
