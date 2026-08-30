import { NextRequest, NextResponse } from "next/server";
import { getProductBySku } from "@/lib/catalog";

export async function GET(req: NextRequest) {
  const sku = req.nextUrl.searchParams.get("sku");
  const product = sku ? getProductBySku(sku) : undefined;
  if (!product) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  await new Promise((r) => setTimeout(r, 300));
  return NextResponse.json({ sku, variants: product.variants });
}
