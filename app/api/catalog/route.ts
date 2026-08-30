import { NextResponse } from "next/server";
import { catalog } from "@/lib/catalog";
import {
  CURRENCY,
  SIMULATION_NOTICE,
  SITE_URL,
  toCatalogItem,
} from "@/lib/agent-commerce";

export const dynamic = "force-static";

export function GET() {
  return NextResponse.json(
    {
      merchant: "Dunes & Co",
      siteUrl: SITE_URL,
      currency: CURRENCY,
      count: catalog.length,
      checkout: {
        quoteEndpoint: "/api/checkout/quote",
        quoteExample: "/api/checkout/quote?sku=DNC-001&qty=1",
        simulated: true,
        notice: SIMULATION_NOTICE,
      },
      products: catalog.map(toCatalogItem),
    },
    { headers: { "Cache-Control": "public, max-age=300" } },
  );
}
