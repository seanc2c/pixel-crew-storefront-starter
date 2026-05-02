import { CartView } from "@/components/CartView";

export default function CartPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 lg:px-10 py-12 lg:py-16">
      <header className="mb-10">
        <span className="eyebrow">/ Cart</span>
        <h1 className="font-display text-[length:var(--text-display)] mt-3">
          Your bag.
        </h1>
      </header>
      <CartView />
    </div>
  );
}
