import { Product } from "./catalog";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://checkout-ready-target.vercel.app";

export const CURRENCY = "AED";

export const SIMULATION_NOTICE =
  "Simulated only — this is a demo fixture. No payment is taken, no order is created.";

const AVAILABILITY_SCHEMA: Record<Product["availability"], string> = {
  "In stock": "https://schema.org/InStock",
  "Low stock": "https://schema.org/LimitedAvailability",
};

export function productUrl(slug: string): string {
  return `${SITE_URL}/products/${slug}`;
}

export type CatalogItem = {
  sku: string;
  slug: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  availability: Product["availability"];
  variants: string[];
  image: string;
  url: string;
  path: string;
  quoteUrl: string;
};

export function toCatalogItem(product: Product): CatalogItem {
  return {
    sku: product.sku,
    slug: product.slug,
    title: product.title,
    description: product.description,
    price: product.priceAED,
    currency: CURRENCY,
    availability: product.availability,
    variants: product.variants,
    image: product.imageUrl,
    url: productUrl(product.slug),
    path: `/products/${product.slug}`,
    quoteUrl: `${SITE_URL}/api/checkout/quote?sku=${product.sku}&qty=1`,
  };
}

export type Instalment = {
  number: number;
  amount: number;
  dueInDays: number;
};

export const INSTALMENT_COUNT = 4;
const INSTALMENT_INTERVAL_DAYS = 14;

/**
 * Splits a total into equal instalments in minor units, pushing any remainder
 * onto the first instalment so the instalments always sum to the total.
 */
export function splitIntoInstalments(total: number): Instalment[] {
  const minorTotal = Math.round(total * 100);
  const base = Math.floor(minorTotal / INSTALMENT_COUNT);
  const remainder = minorTotal - base * INSTALMENT_COUNT;

  return Array.from({ length: INSTALMENT_COUNT }, (_, i) => ({
    number: i + 1,
    amount: (base + (i === 0 ? remainder : 0)) / 100,
    dueInDays: i * INSTALMENT_INTERVAL_DAYS,
  }));
}

export function productJsonLd(product: Product): Record<string, unknown> {
  const availability = AVAILABILITY_SCHEMA[product.availability];
  const url = productUrl(product.slug);

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    sku: product.sku,
    image: product.imageUrl,
    url,
    brand: { "@type": "Brand", name: "Dunes & Co" },
    offers: product.variants.map((variant) => ({
      "@type": "Offer",
      sku: `${product.sku}-${slugifyVariant(variant)}`,
      name: `${product.title} — ${variant}`,
      url: `${url}?variant=${encodeURIComponent(variant)}`,
      price: product.priceAED,
      priceCurrency: CURRENCY,
      availability,
      itemCondition: "https://schema.org/NewCondition",
      itemOffered: {
        "@type": "Product",
        name: `${product.title} — ${variant}`,
        additionalProperty: {
          "@type": "PropertyValue",
          name: "Variant",
          value: variant,
        },
      },
    })),
    additionalProperty: product.variants.map((variant) => ({
      "@type": "PropertyValue",
      name: "Variant",
      value: variant,
    })),
  };
}

export function slugifyVariant(variant: string): string {
  return variant
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
