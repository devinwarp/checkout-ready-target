import { NextResponse } from "next/server";
import { catalog } from "@/lib/catalog";
import { brand, productUrl, siteUrl } from "@/lib/site";

export async function GET() {
  return NextResponse.json({
    store: brand.name,
    currency: brand.currency,
    url: siteUrl,
    quoteEndpoint: `${siteUrl}/api/checkout/quote?sku={sku}&qty={qty}`,
    count: catalog.length,
    products: catalog.map((p) => ({
      slug: p.slug,
      sku: p.sku,
      title: p.title,
      description: p.description,
      price: p.priceAED,
      currency: brand.currency,
      availability: p.availability,
      variants: p.variants,
      imageUrl: p.imageUrl,
      url: productUrl(p.slug),
    })),
  });
}
