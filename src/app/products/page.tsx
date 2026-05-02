import { createPublicClient } from "@/lib/supabase";
import type { Product } from "@/lib/types";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const supabase = createPublicClient();
  const { data: products } = await supabase
    .from("products")
    .select("*")
    .eq("visible", true)
    .order("sort_order", { ascending: true })
    .returns<Product[]>();

  return (
    <div className="mx-auto max-w-6xl px-6 lg:px-10 py-16 lg:py-24">
      <header className="mb-12 max-w-2xl">
        <span className="eyebrow">/ Shop</span>
        <h1 className="font-display text-[length:var(--text-display)] mt-3">
          Every piece.
        </h1>
        <p className="mt-4 text-lg text-[color:var(--color-ink-soft)]">
          Hand-picked. Hand-shipped. New drops every few weeks.
        </p>
      </header>

      {products && products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="surface p-12 text-center">
          <h2 className="font-display text-3xl">No products yet.</h2>
          <p className="text-[color:var(--color-ink-soft)] mt-2">
            Check back soon — we're working on something good.
          </p>
        </div>
      )}
    </div>
  );
}
