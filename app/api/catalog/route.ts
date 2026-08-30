import { NextRequest, NextResponse } from "next/server";
import { catalog } from "@/lib/catalog";
import { CURRENCY, toAgentProduct } from "@/lib/agent-commerce";

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  return NextResponse.json({
    merchant: {
      name: "Dunes & Co",
      url: origin,
      address: "Warehouse 41, Al Quoz, Dubai, UAE",
    },
    currency: CURRENCY,
    updatedAt: new Date().toISOString(),
    quoteEndpoint: `${origin}/api/checkout/quote?sku={sku}&qty={qty}`,
    count: catalog.length,
    products: catalog.map((product) => {
      const agent = toAgentProduct(product);
      return { ...agent, url: `${origin}${agent.path}` };
    }),
  });
}
