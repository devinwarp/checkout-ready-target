export type Product = {
  slug: string;
  sku: string;
  title: string;
  description: string;
  priceAED: number;
  imageUrl: string;
  availability: "In stock" | "Low stock";
  variants: string[];
  // true = price is rendered in server HTML (legacy pages)
  serverPrice: boolean;
  // true = variants rendered as plain <li> in server HTML
  serverVariants: boolean;
};

export const catalog: Product[] = [
  {
    slug: "mesa-dinner-plate",
    sku: "DNC-001",
    title: "Mesa Dinner Plate",
    description:
      "Hand-thrown stoneware dinner plate with a reactive sand glaze. Each plate is finished individually, so tone and speckle vary slightly from piece to piece.",
    priceAED: 95,
    imageUrl: "https://picsum.photos/seed/mesa-plate/800/800",
    availability: "In stock",
    variants: ["Sand", "Charcoal", "Olive"],
    serverPrice: true,
    serverVariants: true,
  },
  {
    slug: "dune-linen-throw",
    sku: "DNC-002",
    title: "Dune Linen Throw",
    description:
      "Stonewashed Belgian linen throw, woven loose for drape. Pre-shrunk and garment-dyed in small batches in our Al Quoz workshop.",
    priceAED: 320,
    imageUrl: "https://picsum.photos/seed/dune-throw/800/800",
    availability: "In stock",
    variants: ["130 × 170 cm", "170 × 230 cm"],
    serverPrice: false,
    serverVariants: true,
  },
  {
    slug: "wadi-carafe-set",
    sku: "DNC-003",
    title: "Wadi Carafe Set",
    description:
      "Mouth-blown glass carafe with two tumblers. A subtle amber tint recalls late-afternoon light on the dunes.",
    priceAED: 240,
    imageUrl: "https://picsum.photos/seed/wadi-carafe/800/800",
    availability: "Low stock",
    variants: ["Amber", "Clear"],
    serverPrice: true,
    serverVariants: false,
  },
  {
    slug: "ghaf-side-table",
    sku: "DNC-004",
    title: "Ghaf Side Table",
    description:
      "Solid oak side table with a hand-rubbed oil finish. Named after the ghaf tree; quietly sturdy, softly rounded edges.",
    priceAED: 1200,
    imageUrl: "https://picsum.photos/seed/ghaf-table/800/800",
    availability: "In stock",
    variants: ["Natural oak", "Smoked oak"],
    serverPrice: false,
    serverVariants: false,
  },
  {
    slug: "sabkha-serving-bowl",
    sku: "DNC-005",
    title: "Sabkha Serving Bowl",
    description:
      "Wide, shallow serving bowl in matte white stoneware with an unglazed rim. Generous enough for a family table.",
    priceAED: 185,
    imageUrl: "https://picsum.photos/seed/sabkha-bowl/800/800",
    availability: "In stock",
    variants: ["28 cm", "34 cm"],
    serverPrice: false,
    serverVariants: false,
  },
  {
    slug: "falaj-bath-towel",
    sku: "DNC-006",
    title: "Falaj Bath Towel",
    description:
      "Long-staple cotton towel, 600 GSM, woven with a flat border. Softens with every wash.",
    priceAED: 90,
    imageUrl: "https://picsum.photos/seed/falaj-towel/800/800",
    availability: "In stock",
    variants: ["Hand towel", "Bath towel", "Bath sheet"],
    serverPrice: true,
    serverVariants: false,
  },
  {
    slug: "barjeel-table-lamp",
    sku: "DNC-007",
    title: "Barjeel Table Lamp",
    description:
      "Ceramic table lamp with a pleated cotton shade. The base is dipped twice for a depth of glaze you can only see up close.",
    priceAED: 540,
    imageUrl: "https://picsum.photos/seed/barjeel-lamp/800/800",
    availability: "Low stock",
    variants: ["Sand base", "Charcoal base"],
    serverPrice: false,
    serverVariants: false,
  },
  {
    slug: "liwa-floor-cushion",
    sku: "DNC-008",
    title: "Liwa Floor Cushion",
    description:
      "Oversized floor cushion in heavyweight cotton canvas with a hidden zip and a removable, washable cover.",
    priceAED: 260,
    imageUrl: "https://picsum.photos/seed/liwa-cushion/800/800",
    availability: "In stock",
    variants: ["70 × 70 cm", "90 × 90 cm"],
    serverPrice: false,
    serverVariants: false,
  },
];

export function getProduct(slug: string): Product | undefined {
  return catalog.find((p) => p.slug === slug);
}

export function getProductBySku(sku: string): Product | undefined {
  return catalog.find((p) => p.sku === sku);
}
