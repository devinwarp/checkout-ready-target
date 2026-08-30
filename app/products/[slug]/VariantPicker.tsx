"use client";

import { useEffect, useState } from "react";

export default function VariantPicker({ sku }: { sku: string }) {
  const [options, setOptions] = useState<string[] | null>(null);
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    fetch(`/api/variants?sku=${encodeURIComponent(sku)}`)
      .then((r) => r.json())
      .then((d) => setOptions(d.variants ?? []))
      .catch(() => setOptions([]));
  }, [sku]);

  if (options === null) {
    return (
      <div className="flex gap-2">
        <span className="h-9 w-24 animate-pulse rounded-full bg-sand-200" />
        <span className="h-9 w-24 animate-pulse rounded-full bg-sand-200" />
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt, i) => (
        <button
          key={opt}
          type="button"
          onClick={() => setSelected(i)}
          className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
            i === selected
              ? "border-charcoal-900 bg-charcoal-900 text-sand-50"
              : "border-sand-300 text-charcoal-700 hover:border-charcoal-500"
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}
