import { notFound } from "next/navigation";
import { catalog, getProduct, type Product } from "@/lib/catalog";
import { brand, productUrl } from "@/lib/site";
import VariantPicker from "./VariantPicker";

export function generateStaticParams() {
  return catalog.map((p) => ({ slug: p.slug }));
}

function productSchema(product: Product) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    sku: product.sku,
    image: product.imageUrl,
    url: productUrl(product.slug),
    brand: { "@type": "Brand", name: brand.name },
    additionalProperty: product.variants.map((v) => ({
      "@type": "PropertyValue",
      name: "Option",
      value: v,
    })),
    offers: {
      "@type": "Offer",
      url: productUrl(product.slug),
      price: product.priceAED,
      priceCurrency: brand.currency,
      availability:
        product.availability === "Low stock"
          ? "https://schema.org/LimitedAvailability"
          : "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: brand.name },
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  return (
    <div className="mx-auto max-w-6xl px-6 py-12 grid gap-12 md:grid-cols-2">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productSchema(product)),
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={product.imageUrl}
        alt={product.title}
        className="aspect-square w-full object-cover bg-sand-100"
      />
      <div>
        <h1 className="text-4xl font-semibold">{product.title}</h1>
        <p className="mt-2 text-sm uppercase tracking-widest text-charcoal-500">
          {product.availability}
        </p>

        <div className="mt-6 font-medium">
          <span className="text-2xl">{`${brand.currency} ${product.priceAED}`}</span>
        </div>

        <p className="mt-6 leading-relaxed text-charcoal-700">
          {product.description}
        </p>

        <div className="mt-8">
          <h2 className="text-lg font-medium mb-3">Options</h2>
          {product.serverVariants ? (
            <ul className="list-disc pl-5 space-y-1 text-charcoal-700">
              {product.variants.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          ) : (
            <VariantPicker sku={product.sku} />
          )}
        </div>

        <p className="mt-10 text-sm text-charcoal-500">
          To order, visit us at Warehouse 41, Al Quoz, or send us a message on
          Instagram.
        </p>
      </div>
    </div>
  );
}
