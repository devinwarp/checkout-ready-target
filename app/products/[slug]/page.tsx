import { notFound } from "next/navigation";
import { catalog, getProduct } from "@/lib/catalog";
import { CURRENCY, productJsonLd } from "@/lib/agent-commerce";
import VariantPicker from "./VariantPicker";

export function generateStaticParams() {
  return catalog.map((p) => ({ slug: p.slug }));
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
          __html: JSON.stringify(productJsonLd(product)),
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
          <span className="text-2xl">{`${CURRENCY} ${product.priceAED}`}</span>
        </div>

        <p className="mt-6 leading-relaxed text-charcoal-700">
          {product.description}
        </p>

        <div className="mt-8">
          <h2 className="text-lg font-medium mb-3">Options</h2>
          <VariantPicker variants={product.variants} />
        </div>

        <p className="mt-8 text-sm text-charcoal-500">
          {`Or pay in 4 interest-free instalments of ${CURRENCY} ${(
            product.priceAED / 4
          ).toFixed(2)}`}{" "}
          — simulated, nothing is charged.
        </p>

        <p className="mt-6 text-sm text-charcoal-500">
          SKU {product.sku} · machine-readable data at{" "}
          <a className="underline underline-offset-4" href="/api/catalog">
            /api/catalog
          </a>{" "}
          and{" "}
          <a
            className="underline underline-offset-4"
            href={`/api/checkout/quote?sku=${product.sku}&qty=1`}
          >
            /api/checkout/quote
          </a>
          .
        </p>

        <p className="mt-10 text-sm text-charcoal-500">
          To order, visit us at Warehouse 41, Al Quoz, or send us a message on
          Instagram.
        </p>
      </div>
    </div>
  );
}
