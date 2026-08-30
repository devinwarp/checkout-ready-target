import { NextResponse } from "next/server";
import { CURRENCY, catalogEntries } from "@/lib/agent-commerce";

export async function GET() {
  const products = catalogEntries();
  return NextResponse.json(
    {
      store: "Dunes & Co",
      currency: CURRENCY,
      productPathTemplate: "/products/{slug}",
      quoteEndpoint: "/api/checkout/quote?sku={sku}&qty={qty}",
      count: products.length,
      products,
    },
    { headers: { "Cache-Control": "public, max-age=300" } },
  );
}
