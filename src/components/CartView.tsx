"use client";

import Link from "next/link";
import { useState } from "react";
import { Minus, Plus, Trash2, ShoppingBag, ImageOff } from "lucide-react";
import { useCart } from "./CartProvider";

export function CartView() {
  const { items, totalCents, setQty, remove, clear } = useCart();
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function checkout() {
    setError(null);
    setCheckingOut(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error ?? "Could not start checkout.");
      }
      window.location.href = data.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Checkout failed.");
      setCheckingOut(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="surface p-12 text-center">
        <ShoppingBag size={28} className="mx-auto text-[color:var(--color-mute)]" />
        <h2 className="font-display text-3xl mt-3">Empty for now.</h2>
        <p className="text-[color:var(--color-ink-soft)] mt-2">
          Browse the shop and pick something out.
        </p>
        <Link href="/products" className="btn-primary mt-6 inline-flex">
          Open the shop
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <ul className="surface divide-y divide-[color:var(--color-line)]">
        {items.map((item) => (
          <li key={item.product_id} className="p-5 flex gap-4 items-start">
            <div className="w-20 h-20 rounded-lg overflow-hidden bg-[color:var(--color-bg)] flex items-center justify-center flex-shrink-0">
              {item.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
              ) : (
                <ImageOff size={20} className="text-[color:var(--color-mute)]" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <Link
                href={`/products/${item.slug}`}
                className="font-display text-lg hover:text-[color:var(--color-accent)]"
              >
                {item.name}
              </Link>
              <div className="text-sm font-mono text-[color:var(--color-mute)] mt-0.5">
                ${(item.unit_price_cents / 100).toFixed(2)} each
              </div>
              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center border border-[color:var(--color-line)] rounded-full">
                  <button
                    onClick={() => setQty(item.product_id, item.quantity - 1)}
                    className="px-3 py-1.5 hover:bg-[color:var(--color-bg)]"
                    aria-label="Decrease"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="px-3 text-sm font-mono">{item.quantity}</span>
                  <button
                    onClick={() => setQty(item.product_id, item.quantity + 1)}
                    className="px-3 py-1.5 hover:bg-[color:var(--color-bg)]"
                    aria-label="Increase"
                  >
                    <Plus size={12} />
                  </button>
                </div>
                <button
                  onClick={() => remove(item.product_id)}
                  className="text-[color:var(--color-mute)] hover:text-[color:var(--color-accent)]"
                  aria-label="Remove"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            <div className="font-mono text-base">
              ${((item.unit_price_cents * item.quantity) / 100).toFixed(2)}
            </div>
          </li>
        ))}
      </ul>

      <div className="surface p-6 flex items-center justify-between gap-4">
        <div>
          <div className="text-sm font-mono text-[color:var(--color-mute)] uppercase tracking-wider">
            Subtotal
          </div>
          <div className="font-display text-3xl mt-1">
            ${(totalCents / 100).toFixed(2)}
          </div>
          <div className="text-xs text-[color:var(--color-mute)] mt-1">
            Tax + shipping calculated at checkout.
          </div>
        </div>
        <button
          onClick={checkout}
          disabled={checkingOut}
          className="btn-primary"
        >
          {checkingOut ? "Starting..." : "Checkout"}
        </button>
      </div>

      {error && <p className="text-sm text-red-700">{error}</p>}

      <div className="text-right">
        <button
          onClick={clear}
          className="text-xs font-mono uppercase tracking-wider text-[color:var(--color-mute)] hover:text-[color:var(--color-ink)]"
        >
          Clear cart
        </button>
      </div>
    </div>
  );
}
