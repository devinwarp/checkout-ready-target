import Link from "next/link";
import { catalog } from "@/lib/catalog";

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-6">
      <section className="py-16 max-w-2xl">
        <h1 className="text-5xl font-semibold leading-tight">
          Objects for slow living.
        </h1>
        <p className="mt-4 text-charcoal-500 text-lg">
          Ceramics, textiles and small furniture — made in small batches and
          sold from our workshop in Al Quoz, Dubai.
        </p>
      </section>
      <section className="grid grid-cols-2 md:grid-cols-4 gap-6 pb-8">
        {catalog.map((p) => (
          <Link
            key={p.slug}
            href={`/products/${p.slug}`}
            className="group block"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.imageUrl}
              alt={p.title}
              className="aspect-square w-full object-cover bg-sand-100"
            />
            <h2 className="mt-3 text-lg font-medium group-hover:underline underline-offset-4">
              {p.title}
            </h2>
            <p className="text-sm text-charcoal-500">{p.availability}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
