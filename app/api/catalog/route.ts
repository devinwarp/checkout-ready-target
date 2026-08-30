import { NextResponse } from "next/server";
import { CURRENCY, SITE_URL, catalogEntries } from "@/lib/agentCommerce";

export async function GET() {
  return NextResponse.json({
    store: "Dunes & Co",
    siteUrl: SITE_URL,
    currency: CURRENCY,
    quoteEndpoint: `${SITE_URL}/api/checkout/quote?sku={sku}&qty={qty}`,
    count: catalogEntries().length,
    products: catalogEntries(),
  });
}
