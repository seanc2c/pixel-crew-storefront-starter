"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "./CartProvider";

export function SiteNav({ siteName }: { siteName: string }) {
  const { count } = useCart();
  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-[color:var(--color-bg)]/85 border-b border-[color:var(--color-line)]">
      <nav className="mx-auto max-w-6xl px-6 lg:px-10 h-16 flex items-center justify-between">
        <Link href="/" className="font-display text-2xl tracking-tight">
          {siteName}
        </Link>
        <ul className="hidden sm:flex items-center gap-8 text-sm font-mono uppercase tracking-wider">
          <li>
            <Link href="/products" className="hover:text-[color:var(--color-accent)] transition-colors">
              Shop
            </Link>
          </li>
          <li>
            <Link href="/about" className="hover:text-[color:var(--color-accent)] transition-colors">
              About
            </Link>
          </li>
        </ul>
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[color:var(--color-ink)] text-[color:var(--color-bg)] text-xs font-mono uppercase tracking-wider"
        >
          <ShoppingBag size={14} />
          Cart
          {count > 0 && (
            <span className="bg-[color:var(--color-accent)] text-[color:var(--color-bg)] rounded-full min-w-[20px] h-5 px-1.5 flex items-center justify-center text-[11px]">
              {count}
            </span>
          )}
        </Link>
      </nav>
    </header>
  );
}
