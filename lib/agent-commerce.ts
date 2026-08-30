import { Product, catalog } from "@/lib/catalog";

export const CURRENCY = "AED";
export const VAT_RATE = 0.05;
export const FREE_SHIPPING_THRESHOLD_AED = 500;
export const SHIPPING_FLAT_AED = 25;
export const INSTALMENT_COUNT = 4;
export const INSTALMENT_INTERVAL_DAYS = 14;

export type CatalogEntry = {
  slug: string;
  sku: string;
  title: string;
  description: string;
  url: string;
  image: string;
  price: number;
  currency: string;
  availability: "InStock" | "LimitedAvailability";
  availabilityText: string;
  variants: { name: string; sku: string }[];
};

export type Instalment = {
  number: number;
  amount: number;
  dueInDays: number;
};

export type Quote = {
  quoteId: string;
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
  tax: number;
  total: number;
  availability: CatalogEntry["availability"];
  paymentOptions: (
    | { type: "pay_in_full"; simulated: true; currency: string; amount: number }
    | {
        type: "split_payment";
        simulated: true;
        currency: string;
        provider: "Dunes & Co Split (simulated)";
        instalmentCount: number;
        intervalDays: number;
        fees: number;
        interestRate: number;
        instalments: Instalment[];
      }
  )[];
};

const money = (value: number) => Math.round(value * 100) / 100;

export function variantSku(product: Product, variant: string): string {
  const suffix = variant
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${product.sku}-${suffix}`;
}

export function productUrl(product: Product): string {
  return `/products/${product.slug}`;
}

export function toCatalogEntry(product: Product): CatalogEntry {
  return {
    slug: product.slug,
    sku: product.sku,
    title: product.title,
    description: product.description,
    url: productUrl(product),
    image: product.imageUrl,
    price: product.priceAED,
    currency: CURRENCY,
    availability:
      product.availability === "In stock" ? "InStock" : "LimitedAvailability",
    availabilityText: product.availability,
    variants: product.variants.map((name) => ({
      name,
      sku: variantSku(product, name),
    })),
  };
}

export function catalogEntries(): CatalogEntry[] {
  return catalog.map(toCatalogEntry);
}

export function splitIntoInstalments(total: number): Instalment[] {
  const base = Math.floor((total * 100) / INSTALMENT_COUNT) / 100;
  const remainder = money(total - base * INSTALMENT_COUNT);
  return Array.from({ length: INSTALMENT_COUNT }, (_, i) => ({
    number: i + 1,
    amount: i === 0 ? money(base + remainder) : base,
    dueInDays: i * INSTALMENT_INTERVAL_DAYS,
  }));
}

export function buildQuote(product: Product, quantity: number): Quote {
  const entry = toCatalogEntry(product);
  const subtotal = money(entry.price * quantity);
  const shipping =
    subtotal >= FREE_SHIPPING_THRESHOLD_AED ? 0 : SHIPPING_FLAT_AED;
  const tax = money((subtotal + shipping) * VAT_RATE);
  const total = money(subtotal + shipping + tax);

  return {
    quoteId: `SIMQ-${entry.sku}-${quantity}`,
    simulated: true,
    disclaimer:
      "SIMULATED QUOTE — this is a demo storefront. No payment is processed, no order is created, and the split-payment plan is not a real credit offer.",
    sku: entry.sku,
    slug: entry.slug,
    title: entry.title,
    quantity,
    currency: CURRENCY,
    unitPrice: entry.price,
    subtotal,
    shipping,
    tax,
    total,
    availability: entry.availability,
    paymentOptions: [
      {
        type: "pay_in_full",
        simulated: true,
        currency: CURRENCY,
        amount: total,
      },
      {
        type: "split_payment",
        simulated: true,
        currency: CURRENCY,
        provider: "Dunes & Co Split (simulated)",
        instalmentCount: INSTALMENT_COUNT,
        intervalDays: INSTALMENT_INTERVAL_DAYS,
        fees: 0,
        interestRate: 0,
        instalments: splitIntoInstalments(total),
      },
    ],
  };
}

export function productJsonLd(product: Product, siteUrl?: string) {
  const entry = toCatalogEntry(product);
  const url = siteUrl ? new URL(entry.url, siteUrl).toString() : entry.url;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: entry.title,
    description: entry.description,
    sku: entry.sku,
    image: [entry.image],
    url,
    brand: { "@type": "Brand", name: "Dunes & Co" },
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: entry.currency,
      price: entry.price,
      availability: `https://schema.org/${entry.availability}`,
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: "Dunes & Co" },
    },
    hasVariant: entry.variants.map((v) => ({
      "@type": "Product",
      name: `${entry.title} — ${v.name}`,
      sku: v.sku,
      offers: {
        "@type": "Offer",
        priceCurrency: entry.currency,
        price: entry.price,
        availability: `https://schema.org/${entry.availability}`,
      },
    })),
  };
}
