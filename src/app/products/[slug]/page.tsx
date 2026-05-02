import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ImageOff } from "lucide-react";
import { createPublicClient } from "@/lib/supabase";
import { loadSiteContent, getContent } from "@/lib/site-content";
import type { Product } from "@/lib/types";
import { AddToCartButton } from "@/components/AddToCartButton";

export const dynamic = "force-dynamic";

export default async function ProductDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = createPublicClient();
  const { data: product } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .eq("visible", true)
    .maybeSingle<Product>();
  if (!product) notFound();

  const content = await loadSiteContent();
  const shippingPolicy = getContent(content, "shipping_policy", "");

  return (
    <div className="mx-auto max-w-6xl px-6 lg:px-10 py-12 lg:py-16">
      <Link
        href="/products"
        className="inline-flex items-center gap-2 text-sm font-mono uppercase tracking-wider text-[color:var(--color-mute)] hover:text-[color:var(--color-ink)] transition-colors mb-8"
      >
        <ArrowLeft size={14} /> Shop
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        <div className="aspect-[4/5] rounded-[var(--radius-card)] overflow-hidden bg-[color:var(--color-surface)] flex items-center justify-center">
          {product.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <ImageOff size={40} className="text-[color:var(--color-mute)]" />
          )}
        </div>

        <div>
          <span className="eyebrow">Object</span>
          <h1 className="font-display text-5xl md:text-6xl mt-2">{product.name}</h1>
          <div className="mt-4 font-mono text-2xl">
            ${(product.price_cents / 100).toFixed(2)}
          </div>

          {product.description && (
            <p className="mt-6 text-lg text-[color:var(--color-ink-soft)] whitespace-pre-wrap leading-relaxed">
              {product.description}
            </p>
          )}

          <div className="mt-8">
            {product.inventory > 0 ? (
              <AddToCartButton product={product} />
            ) : (
              <div className="text-sm font-mono uppercase tracking-wider text-[color:var(--color-mute)]">
                Sold out — back soon
              </div>
            )}
          </div>

          {shippingPolicy && (
            <div className="mt-10 surface p-5 text-sm text-[color:var(--color-ink-soft)]">
              <span className="eyebrow block mb-2">Shipping + returns</span>
              <p className="whitespace-pre-wrap">{shippingPolicy}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
