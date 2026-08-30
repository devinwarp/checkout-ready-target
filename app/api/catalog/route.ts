import { NextResponse } from "next/server";
import {
  CURRENCY,
  SITE_URL,
  catalogEntries,
  toCatalogEntry,
} from "@/lib/agent-commerce";
import { catalog, getProductBySku } from "@/lib/catalog";

export function GET(req: Request) {
  const sku = new URL(req.url).searchParams.get("sku");

  if (sku) {
    const product = getProductBySku(sku);
    if (!product) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }
    return NextResponse.json({
      merchant: "Dunes & Co",
      currency: CURRENCY,
      siteUrl: SITE_URL,
      products: [toCatalogEntry(product)],
      count: 1,
    });
  }

  return NextResponse.json({
    merchant: "Dunes & Co",
    currency: CURRENCY,
    siteUrl: SITE_URL,
    quoteEndpoint: "/api/checkout/quote?sku={sku}&qty={qty}",
    checkoutEndpoint: "/api/checkout/session",
    simulatedPaymentsOnly: true,
    products: catalogEntries(),
    count: catalog.length,
  });
}
