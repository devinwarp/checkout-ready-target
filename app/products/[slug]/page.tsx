import { notFound } from "next/navigation";
import { catalog, getProduct } from "@/lib/catalog";
import {
  CURRENCY,
  INSTALMENT_COUNT,
  SITE_URL,
  productJsonLd,
} from "@/lib/agent-commerce";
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

  const canonicalUrl = `${SITE_URL}/products/${product.slug}`;
  const jsonLd = productJsonLd(product, canonicalUrl);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12 grid gap-12 md:grid-cols-2">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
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
          <span
            className="text-2xl"
            data-price={product.priceAED}
            data-currency={CURRENCY}
          >
            {`${CURRENCY} ${product.priceAED}`}
          </span>
        </div>

        <p className="mt-6 leading-relaxed text-charcoal-700">
          {product.description}
        </p>

        <div className="mt-8">
          <h2 className="text-lg font-medium mb-3">Options</h2>
          <VariantPicker variants={product.variants} />
        </div>

        <p className="mt-6 text-sm text-charcoal-500">
          Pay in full or in {INSTALMENT_COUNT} interest-free instalments
          (simulated — see{" "}
          <a className="underline" href="/llms.txt">
            /llms.txt
          </a>
          ).
        </p>

        <p className="mt-10 text-sm text-charcoal-500">
          To order, visit us at Warehouse 41, Al Quoz, or send us a message on
          Instagram.
        </p>
      </div>
    </div>
  );
}
