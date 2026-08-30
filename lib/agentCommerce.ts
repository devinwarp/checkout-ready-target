import { Product, catalog } from "@/lib/catalog";

export const SITE_URL = "https://checkout-ready-target.vercel.app";
export const CURRENCY = "AED";
export const INSTALMENT_COUNT = 4;

export type CatalogEntry = {
  slug: string;
  sku: string;
  title: string;
  description: string;
  url: string;
  price: number;
  currency: string;
  availability: Product["availability"];
  variants: string[];
  imageUrl: string;
};

export function schemaAvailability(availability: Product["availability"]): string {
  return availability === "Low stock"
    ? "https://schema.org/LimitedAvailability"
    : "https://schema.org/InStock";
}

export function toCatalogEntry(product: Product): CatalogEntry {
  return {
    slug: product.slug,
    sku: product.sku,
    title: product.title,
    description: product.description,
    url: `${SITE_URL}/products/${product.slug}`,
    price: product.priceAED,
    currency: CURRENCY,
    availability: product.availability,
    variants: product.variants,
    imageUrl: product.imageUrl,
  };
}

export function catalogEntries(): CatalogEntry[] {
  return catalog.map(toCatalogEntry);
}

export function productJsonLd(product: Product): Record<string, unknown> {
  const url = `${SITE_URL}/products/${product.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    sku: product.sku,
    image: product.imageUrl,
    url,
    brand: { "@type": "Brand", name: "Dunes & Co" },
    additionalProperty: product.variants.map((value) => ({
      "@type": "PropertyValue",
      name: "variant",
      value,
    })),
    offers: {
      "@type": "Offer",
      url,
      price: product.priceAED,
      priceCurrency: CURRENCY,
      availability: schemaAvailability(product.availability),
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: "Dunes & Co" },
    },
  };
}

export type Quote = {
  simulated: true;
  disclaimer: string;
  sku: string;
  slug: string;
  title: string;
  quantity: number;
  currency: string;
  unitPrice: number;
  subtotal: number;
  shipping: number;
  total: number;
  availability: Product["availability"];
  variants: string[];
  paymentOptions: PaymentOption[];
  expiresAt: string;
};

export type PaymentOption = {
  id: string;
  type: "pay_in_full" | "split_payment";
  label: string;
  simulated: true;
  currency: string;
  total: number;
  instalments?: Instalment[];
};

export type Instalment = {
  number: number;
  amount: number;
  dueAt: string;
};

const SHIPPING_FLAT_AED = 25;
const SHIPPING_FREE_THRESHOLD_AED = 500;
const QUOTE_TTL_MS = 15 * 60 * 1000;
const INSTALMENT_INTERVAL_DAYS = 14;

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function splitInstalments(total: number, from: Date): Instalment[] {
  const base = Math.floor((total * 100) / INSTALMENT_COUNT) / 100;
  const instalments: Instalment[] = [];
  for (let i = 0; i < INSTALMENT_COUNT; i++) {
    const isLast = i === INSTALMENT_COUNT - 1;
    const amount = isLast ? round2(total - base * (INSTALMENT_COUNT - 1)) : base;
    const dueAt = new Date(
      from.getTime() + i * INSTALMENT_INTERVAL_DAYS * 24 * 60 * 60 * 1000,
    );
    instalments.push({ number: i + 1, amount, dueAt: dueAt.toISOString() });
  }
  return instalments;
}

export function buildQuote(product: Product, quantity: number, now = new Date()): Quote {
  const subtotal = round2(product.priceAED * quantity);
  const shipping = subtotal >= SHIPPING_FREE_THRESHOLD_AED ? 0 : SHIPPING_FLAT_AED;
  const total = round2(subtotal + shipping);

  return {
    simulated: true,
    disclaimer:
      "SIMULATED QUOTE — this endpoint performs no real payment processing, reserves no stock, and creates no order. The split-payment plan is illustrative only.",
    sku: product.sku,
    slug: product.slug,
    title: product.title,
    quantity,
    currency: CURRENCY,
    unitPrice: product.priceAED,
    subtotal,
    shipping,
    total,
    availability: product.availability,
    variants: product.variants,
    paymentOptions: [
      {
        id: "pay-in-full",
        type: "pay_in_full",
        label: `Pay ${CURRENCY} ${total} today (simulated)`,
        simulated: true,
        currency: CURRENCY,
        total,
      },
      {
        id: "split-4",
        type: "split_payment",
        label: `4 interest-free instalments (simulated, every ${INSTALMENT_INTERVAL_DAYS} days)`,
        simulated: true,
        currency: CURRENCY,
        total,
        instalments: splitInstalments(total, now),
      },
    ],
    expiresAt: new Date(now.getTime() + QUOTE_TTL_MS).toISOString(),
  };
}
