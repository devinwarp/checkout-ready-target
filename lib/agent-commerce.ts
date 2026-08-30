import { catalog, type Product } from "@/lib/catalog";

export const CURRENCY = "AED";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://checkout-ready-target.vercel.app";

export const INSTALMENT_COUNT = 4;

export const INSTALMENT_INTERVAL_DAYS = 14;

export type CatalogEntry = {
  sku: string;
  slug: string;
  path: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  availability: Product["availability"];
  variants: string[];
  image: string;
};

export function toCatalogEntry(product: Product): CatalogEntry {
  return {
    sku: product.sku,
    slug: product.slug,
    path: `/products/${product.slug}`,
    title: product.title,
    description: product.description,
    price: product.priceAED,
    currency: CURRENCY,
    availability: product.availability,
    variants: product.variants,
    image: product.imageUrl,
  };
}

export function catalogEntries(): CatalogEntry[] {
  return catalog.map(toCatalogEntry);
}

export function schemaAvailability(availability: Product["availability"]): string {
  return availability === "Low stock"
    ? "https://schema.org/LimitedAvailability"
    : "https://schema.org/InStock";
}

export type Instalment = {
  number: number;
  amount: number;
  dueInDays: number;
};

export type QuoteSchedule = {
  instalmentCount: number;
  intervalDays: number;
  instalments: Instalment[];
};

/**
 * Splits an amount into equal instalments in minor units, pushing any rounding
 * remainder onto the first instalment so the schedule sums to the total.
 */
export function splitIntoInstalments(
  total: number,
  count: number = INSTALMENT_COUNT,
  intervalDays: number = INSTALMENT_INTERVAL_DAYS,
): QuoteSchedule {
  const totalFils = Math.round(total * 100);
  const base = Math.floor(totalFils / count);
  const remainder = totalFils - base * count;

  const instalments = Array.from({ length: count }, (_, i) => ({
    number: i + 1,
    amount: (base + (i === 0 ? remainder : 0)) / 100,
    dueInDays: i * intervalDays,
  }));

  return { instalmentCount: count, intervalDays, instalments };
}

export function productJsonLd(product: Product, canonicalUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    sku: product.sku,
    image: product.imageUrl,
    url: canonicalUrl,
    brand: { "@type": "Brand", name: "Dunes & Co" },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: CURRENCY,
      lowPrice: product.priceAED,
      highPrice: product.priceAED,
      offerCount: product.variants.length,
      availability: schemaAvailability(product.availability),
      offers: product.variants.map((variant) => ({
        "@type": "Offer",
        name: `${product.title} — ${variant}`,
        sku: `${product.sku}-${slugifyVariant(variant)}`,
        price: product.priceAED,
        priceCurrency: CURRENCY,
        availability: schemaAvailability(product.availability),
        url: `${canonicalUrl}?variant=${encodeURIComponent(variant)}`,
        itemOffered: {
          "@type": "Product",
          name: product.title,
          additionalProperty: {
            "@type": "PropertyValue",
            name: "variant",
            value: variant,
          },
        },
      })),
    },
  };
}

export function slugifyVariant(variant: string): string {
  return variant
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
