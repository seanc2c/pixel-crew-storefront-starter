import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { CartClearOnLoad } from "@/components/CartClearOnLoad";

export default async function OrderSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;
  return (
    <div className="mx-auto max-w-xl px-6 lg:px-10 py-24 text-center">
      <CartClearOnLoad />
      <CheckCircle2 size={48} className="mx-auto text-[color:var(--color-accent-2)]" />
      <h1 className="font-display text-5xl mt-6">Thanks. Order received.</h1>
      <p className="mt-4 text-lg text-[color:var(--color-ink-soft)]">
        We sent a confirmation to your email. We'll let you know the moment it ships.
      </p>
      {session_id && (
        <p className="mt-6 text-xs font-mono text-[color:var(--color-mute)]">
          Order ref: {session_id}
        </p>
      )}
      <div className="mt-10 flex justify-center gap-3">
        <Link href="/products" className="btn-primary">Keep shopping</Link>
        <Link href="/" className="btn-ghost">Home</Link>
      </div>
    </div>
  );
}
