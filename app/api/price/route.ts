import { NextRequest, NextResponse } from "next/server";
import { getProductBySku } from "@/lib/catalog";

export async function GET(req: NextRequest) {
  const sku = req.nextUrl.searchParams.get("sku");
  if (!sku) {
    return NextResponse.json({ error: "sku required" }, { status: 400 });
  }
  const product = getProductBySku(sku);
  if (!product) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  // Small artificial delay so the skeleton is visible, like a real
  // pricing service round-trip.
  await new Promise((r) => setTimeout(r, 400));
  return NextResponse.json({ sku, price: product.priceAED, currency: "AED" });
}
