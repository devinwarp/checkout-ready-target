import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dunes & Co — Home Goods, Dubai",
  description:
    "Ceramics, textiles and small furniture, made slowly and sold from Dubai.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Inter:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        <header className="border-b border-sand-200 bg-sand-50/90 backdrop-blur sticky top-0 z-10">
          <div className="mx-auto max-w-6xl px-6 py-5 flex items-baseline justify-between">
            <Link href="/" className="text-2xl font-heading font-semibold tracking-wide">
              Dunes &amp; Co
            </Link>
            <nav className="flex gap-6 text-sm text-charcoal-500">
              <Link href="/" className="hover:text-charcoal-900">Shop</Link>
              <span className="cursor-default">Our Story</span>
              <span className="cursor-default">Visit</span>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-sand-200 mt-16">
          <div className="mx-auto max-w-6xl px-6 py-10 text-sm text-charcoal-500 space-y-2">
            <p className="font-heading text-lg text-charcoal-700">Dunes &amp; Co</p>
            <p>Warehouse 41, Al Quoz, Dubai, UAE</p>
            <p>We accept all major cards.</p>
            <p className="text-xs text-charcoal-500/70 pt-2">
              © {new Date().getFullYear()} Dunes &amp; Co. All prices in AED.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
