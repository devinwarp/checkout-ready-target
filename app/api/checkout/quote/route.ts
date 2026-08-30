import { NextRequest, NextResponse } from "next/server";
import { getProductBySku } from "@/lib/catalog";
import { buildQuote } from "@/lib/agentCommerce";

const MAX_QTY = 99;

export async function GET(req: NextRequest) {
  const sku = req.nextUrl.searchParams.get("sku");
  const qtyParam = req.nextUrl.searchParams.get("qty") ?? "1";

  if (!sku) {
    return NextResponse.json({ error: "sku required" }, { status: 400 });
  }

  const quantity = Number(qtyParam);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QTY) {
    return NextResponse.json(
      { error: `qty must be an integer between 1 and ${MAX_QTY}` },
      { status: 400 },
    );
  }

  const product = getProductBySku(sku);
  if (!product) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  return NextResponse.json(buildQuote(product, quantity));
}
