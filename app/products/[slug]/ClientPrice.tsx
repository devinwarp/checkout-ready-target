"use client";

import { useEffect, useState } from "react";

export default function ClientPrice({ sku }: { sku: string }) {
  const [price, setPrice] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/price?sku=${encodeURIComponent(sku)}`)
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) setPrice(d.price);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [sku]);

  if (price === null) {
    return (
      <span
        className="inline-block h-7 w-28 animate-pulse rounded bg-sand-200 align-middle"
        aria-label="Loading price"
      />
    );
  }

  return <span className="text-2xl">AED {price}</span>;
}
