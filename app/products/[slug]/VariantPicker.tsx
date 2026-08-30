"use client";

import { useState } from "react";

export default function VariantPicker({ variants }: { variants: string[] }) {
  const [selected, setSelected] = useState(0);

  return (
    <div className="flex flex-wrap gap-2">
      {variants.map((opt, i) => (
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
