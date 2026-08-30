import { Product } from "./catalog";

export const CURRENCY = "AED";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://dunesandco.example";

export type AgentVariant = {
  name: string;
  sku: string;
  availability: string;
  price: number;
};

export type AgentProduct = {
  sku: string;
  slug: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  availability: "InStock" | "LimitedAvailability" | "OutOfStock";
  availabilityText: string;
  variants: AgentVariant[];
  image: string;
  path: string;
};

export type Instalment = {
  number: number;
  amount: number;
  dueInDays: number;
};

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
  total: number;
  paymentOptions: [
    { type: "pay_in_full"; simulated: true; total: number },
    {
      type: "split_payment";
      simulated: true;
      provider: string;
      instalmentCount: 4;
      frequency: "every_2_weeks";
      interest: 0;
      fees: 0;
      instalments: Instalment[];
    },
  ];
};

export const SIMULATION_DISCLAIMER =
  "SIMULATED: this quote is generated for agent evaluation only. No payment " +
  "is taken, no order is created, and no funds move.";

export function availabilityCode(
  product: Product,
): AgentProduct["availability"] {
  return product.availability === "Low stock"
    ? "LimitedAvailability"
    : "InStock";
}

export function schemaAvailability(product: Product): string {
  return `https://schema.org/${availabilityCode(product)}`;
}

function variantSku(product: Product, variant: string): string {
  const suffix = variant
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${product.sku}-${suffix}`;
}

export function toAgentProduct(product: Product): AgentProduct {
  return {
    sku: product.sku,
    slug: product.slug,
    title: product.title,
    description: product.description,
    price: product.priceAED,
    currency: CURRENCY,
    availability: availabilityCode(product),
    availabilityText: product.availability,
    variants: product.variants.map((name) => ({
      name,
      sku: variantSku(product, name),
      availability: availabilityCode(product),
      price: product.priceAED,
    })),
    image: product.imageUrl,
    path: `/products/${product.slug}`,
  };
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Splits a total into 4 equal instalments in minor units, pushing any
 * remainder onto the first instalment so the parts sum exactly to the total.
 */
export function splitIntoInstalments(total: number, count = 4): Instalment[] {
  const minor = Math.round(total * 100);
  const base = Math.floor(minor / count);
  const remainder = minor - base * count;
  return Array.from({ length: count }, (_, i) => ({
    number: i + 1,
    amount: round2((base + (i === 0 ? remainder : 0)) / 100),
    dueInDays: i * 14,
  }));
}

export function buildQuote(product: Product, quantity: number): Quote {
  const subtotal = round2(product.priceAED * quantity);
  return {
    simulated: true,
    disclaimer: SIMULATION_DISCLAIMER,
    sku: product.sku,
    slug: product.slug,
    title: product.title,
    quantity,
    currency: CURRENCY,
    unitPrice: product.priceAED,
    subtotal,
    total: subtotal,
    paymentOptions: [
      { type: "pay_in_full", simulated: true, total: subtotal },
      {
        type: "split_payment",
        simulated: true,
        provider: "Dunes & Co Split (simulated)",
        instalmentCount: 4,
        frequency: "every_2_weeks",
        interest: 0,
        fees: 0,
        instalments: splitIntoInstalments(subtotal),
      },
    ],
  };
}

export function productJsonLd(product: Product, baseUrl: string) {
  const agent = toAgentProduct(product);
  const url = `${baseUrl}${agent.path}`;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: agent.title,
    description: agent.description,
    sku: agent.sku,
    image: [agent.image],
    url,
    brand: { "@type": "Brand", name: "Dunes & Co" },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: agent.currency,
      lowPrice: agent.price,
      highPrice: agent.price,
      offerCount: agent.variants.length,
      availability: schemaAvailability(product),
      offers: agent.variants.map((variant) => ({
        "@type": "Offer",
        name: variant.name,
        sku: variant.sku,
        price: variant.price,
        priceCurrency: agent.currency,
        availability: schemaAvailability(product),
        url: `${url}?variant=${encodeURIComponent(variant.name)}`,
        itemCondition: "https://schema.org/NewCondition",
      })),
    },
    hasVariant: agent.variants.map((variant) => ({
      "@type": "Product",
      name: `${agent.title} — ${variant.name}`,
      sku: variant.sku,
      offers: {
        "@type": "Offer",
        price: variant.price,
        priceCurrency: agent.currency,
        availability: schemaAvailability(product),
      },
    })),
  };
}
