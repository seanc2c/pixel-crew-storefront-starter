import Link from "next/link";
import { ImageOff } from "lucide-react";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col gap-3"
    >
      <div className="aspect-[4/5] rounded-[var(--radius-card)] overflow-hidden bg-[color:var(--color-surface)] flex items-center justify-center relative">
        {product.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <ImageOff size={28} className="text-[color:var(--color-mute)]" />
        )}
        {product.inventory <= 0 && (
          <div className="absolute top-3 right-3 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-[color:var(--color-ink)] text-[color:var(--color-bg)]">
            Sold out
          </div>
        )}
      </div>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-xl">{product.name}</h3>
        <span className="font-mono text-sm">
          ${(product.price_cents / 100).toFixed(2)}
        </span>
      </div>
    </Link>
  );
}
