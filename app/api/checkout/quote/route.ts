import { NextRequest, NextResponse } from "next/server";
import { getProduct, getProductBySku } from "@/lib/catalog";
import { buildQuote, SIMULATION_DISCLAIMER } from "@/lib/agent-commerce";

const MAX_QTY = 99;

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const sku = params.get("sku");
  const qtyParam = params.get("qty") ?? "1";

  if (!sku) {
    return NextResponse.json(
      {
        simulated: true,
        error: "sku required",
        example: "/api/checkout/quote?sku=DNC-001&qty=2",
      },
      { status: 400 },
    );
  }

  const product = getProductBySku(sku) ?? getProduct(sku);
  if (!product) {
    return NextResponse.json(
      { simulated: true, error: `unknown sku: ${sku}` },
      { status: 404 },
    );
  }

  const quantity = Number(qtyParam);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QTY) {
    return NextResponse.json(
      {
        simulated: true,
        error: `qty must be an integer between 1 and ${MAX_QTY}`,
      },
      { status: 400 },
    );
  }

  return NextResponse.json(buildQuote(product, quantity), {
    headers: { "X-Simulated-Checkout": "true", "X-Notice": SIMULATION_DISCLAIMER },
  });
}
