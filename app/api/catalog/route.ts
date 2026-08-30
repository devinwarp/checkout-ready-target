import { NextResponse } from "next/server";
import { catalog } from "@/lib/catalog";
import {
  CURRENCY,
  SIMULATION_NOTICE,
  SITE_URL,
  toCatalogEntry,
} from "@/lib/agent-commerce";

export const dynamic = "force-static";

export function GET() {
  return NextResponse.json(
    {
      merchant: "Dunes & Co",
      currency: CURRENCY,
      site: SITE_URL,
      notice: SIMULATION_NOTICE,
      endpoints: {
        catalog: "/api/catalog",
        quote: "/api/checkout/quote?sku={sku}&qty={qty}",
        order: "POST /api/checkout/order",
      },
      count: catalog.length,
      products: catalog.map(toCatalogEntry),
    },
    { headers: { "Cache-Control": "public, max-age=300" } },
  );
}
