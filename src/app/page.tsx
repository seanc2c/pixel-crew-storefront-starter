import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { loadSiteContent, getContent } from "@/lib/site-content";
import { createPublicClient } from "@/lib/supabase";
import type { Product } from "@/lib/types";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const content = await loadSiteContent();
  const supabase = createPublicClient();
  const { data: featured } = await supabase
    .from("products")
    .select("*")
    .eq("visible", true)
    .order("sort_order", { ascending: true })
    .limit(6)
    .returns<Product[]>();

  const heroEyebrow = getContent(content, "hero_eyebrow", "New collection");
  const heroHeadline = getContent(content, "hero_headline", "Made by hand. Shipped today.");
  const heroSubhead = getContent(
    content,
    "hero_subhead",
    "A small line of objects we'd want in our own homes."
  );
  const heroCta = getContent(content, "hero_cta_label", "Shop the collection");
  const heroImg = getContent(content, "hero_image_url", "");

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-[color:var(--color-line)]">
        <div className="mx-auto max-w-6xl px-6 lg:px-10 pt-16 pb-20 lg:pt-24 lg:pb-28 grid grid-cols-12 gap-8 items-end">
          <div className="col-span-12 lg:col-span-7">
            <span className="eyebrow">{heroEyebrow}</span>
            <h1 className="font-display text-[length:var(--text-display)] mt-3">
              {heroHeadline}
            </h1>
            <p className="mt-6 max-w-lg text-lg text-[color:var(--color-ink-soft)]">
              {heroSubhead}
            </p>
            <Link href="/products" className="btn-primary mt-8 inline-flex">
              {heroCta}
              <ArrowRight size={16} />
            </Link>
          </div>
          {heroImg && (
            <div className="col-span-12 lg:col-span-5">
              <div
                className="aspect-[4/5] rounded-[var(--radius-card)] overflow-hidden bg-[color:var(--color-surface)]"
                style={{
                  backgroundImage: `url(${heroImg})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              />
            </div>
          )}
        </div>
      </section>

      {/* FEATURED */}
      {featured && featured.length > 0 && (
        <section className="py-[var(--space-section)]">
          <div className="mx-auto max-w-6xl px-6 lg:px-10">
            <div className="flex items-end justify-between gap-4 mb-10">
              <h2 className="font-display text-[length:var(--text-section)]">Featured</h2>
              <Link
                href="/products"
                className="text-sm font-mono uppercase tracking-wider hover:text-[color:var(--color-accent)] transition-colors"
              >
                See all →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ABOUT TEASE */}
      <section className="py-[var(--space-section)] border-t border-[color:var(--color-line)]">
        <div className="mx-auto max-w-3xl px-6 lg:px-10 text-center">
          <span className="eyebrow">About</span>
          <h2 className="font-display text-[length:var(--text-section)] mt-3">
            {getContent(content, "about_heading", "Small studio. Real work.")}
          </h2>
          <p className="mt-5 text-lg text-[color:var(--color-ink-soft)]">
            {getContent(content, "about_body", "We make a few things, well. Each piece is sweated over.")}
          </p>
          <Link href="/about" className="btn-ghost mt-8 inline-flex">
            Read the full story
          </Link>
        </div>
      </section>
    </>
  );
}
