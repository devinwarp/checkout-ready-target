export const siteUrl = "https://checkout-ready-target.vercel.app";

export const brand = {
  name: "Dunes & Co",
  currency: "AED",
} as const;

export function productUrl(slug: string): string {
  return `${siteUrl}/products/${slug}`;
}
