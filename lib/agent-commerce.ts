import { Product } from "@/lib/catalog";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://checkout-ready-target.vercel.app";

export const CURRENCY = "AED";

export const SIMULATION_NOTICE =
  "SIMULATED — this is a demo storefront. No payment is taken, no card is charged and no order is fulfilled.";

export type CatalogEntry = {
  sku: string;
  slug: string;
  title: string;
  description: string;
  url: string;
  image: string;
  price: number;
  currency: string;
  availability: string;
  variants: string[];
};

export function toCatalogEntry(product: Product): CatalogEntry {
  return {
    sku: product.sku,
    slug: product.slug,
    title: product.title,
    description: product.description,
    url: `${SITE_URL}/products/${product.slug}`,
    image: product.imageUrl,
    price: product.priceAED,
    currency: CURRENCY,
    availability: product.availability,
    variants: product.variants,
  };
}

export type Instalment = {
  number: number;
  amount: number;
  dueDate: string;
  dueInDays: number;
};

export type SplitPaymentOption = {
  id: "split-4";
  label: string;
  provider: string;
  simulated: true;
  instalmentCount: 4;
  intervalDays: number;
  currency: string;
  total: number;
  fees: number;
  interest: number;
  instalments: Instalment[];
};

const INSTALMENT_COUNT = 4;
const INTERVAL_DAYS = 14;

/**
 * Splits an amount into four equal instalments, pushing any rounding remainder
 * onto the first instalment so the instalments always sum to the total.
 */
export function buildSplitPaymentOption(
  total: number,
  from: Date = new Date(),
): SplitPaymentOption {
  const totalFils = Math.round(total * 100);
  const baseFils = Math.floor(totalFils / INSTALMENT_COUNT);
  const remainderFils = totalFils - baseFils * INSTALMENT_COUNT;

  const instalments: Instalment[] = Array.from(
    { length: INSTALMENT_COUNT },
    (_, i) => {
      const fils = i === 0 ? baseFils + remainderFils : baseFils;
      const dueInDays = i * INTERVAL_DAYS;
      const due = new Date(from.getTime() + dueInDays * 86_400_000);
      return {
        number: i + 1,
        amount: fils / 100,
        dueDate: due.toISOString().slice(0, 10),
        dueInDays,
      };
    },
  );

  return {
    id: "split-4",
    label: `4 interest-free instalments of AED ${(baseFils / 100).toFixed(2)}`,
    provider: "Dunes & Co Split (simulated)",
    simulated: true,
    instalmentCount: INSTALMENT_COUNT,
    intervalDays: INTERVAL_DAYS,
    currency: CURRENCY,
    total: totalFils / 100,
    fees: 0,
    interest: 0,
    instalments,
  };
}

export function parseQty(raw: string | null): number | null {
  if (raw === null || raw.trim() === "") return 1;
  const qty = Number(raw);
  if (!Number.isInteger(qty) || qty < 1 || qty > 99) return null;
  return qty;
}

export function productJsonLd(product: Product) {
  const url = `${SITE_URL}/products/${product.slug}`;
  const availability =
    product.availability === "Low stock"
      ? "https://schema.org/LimitedAvailability"
      : "https://schema.org/InStock";

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    sku: product.sku,
    url,
    image: product.imageUrl,
    brand: { "@type": "Brand", name: "Dunes & Co" },
    offers: {
      "@type": "AggregateOffer",
      offerCount: product.variants.length,
      priceCurrency: CURRENCY,
      lowPrice: product.priceAED,
      highPrice: product.priceAED,
      availability,
      url,
      offers: product.variants.map((variant) => ({
        "@type": "Offer",
        name: `${product.title} — ${variant}`,
        sku: `${product.sku}-${slugifyVariant(variant)}`,
        price: product.priceAED,
        priceCurrency: CURRENCY,
        availability,
        url: `${url}?variant=${encodeURIComponent(variant)}`,
        itemOffered: {
          "@type": "Product",
          name: product.title,
          additionalProperty: [
            {
              "@type": "PropertyValue",
              name: "variant",
              value: variant,
            },
          ],
        },
      })),
    },
    potentialAction: {
      "@type": "BuyAction",
      target: `${SITE_URL}/api/checkout/quote?sku=${product.sku}&qty=1`,
      description: SIMULATION_NOTICE,
    },
  };
}

function slugifyVariant(variant: string): string {
  return variant
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
