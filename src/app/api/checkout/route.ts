import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase";
import { getStripe, isStripeConfigured, siteUrl } from "@/lib/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({
  items: z
    .array(
      z.object({
        product_id: z.string().uuid(),
        quantity: z.number().int().min(1).max(99),
      })
    )
    .min(1),
});

export async function POST(req: NextRequest) {
  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: "Stripe not configured (STRIPE_SECRET_KEY missing)." },
      { status: 503 }
    );
  }

  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid cart payload." }, { status: 400 });
  }

  // Server-authoritative pricing — refetch products from Supabase, never trust client prices.
  const supabase = createServiceClient();
  const ids = parsed.data.items.map((i) => i.product_id);
  const { data: products, error } = await supabase
    .from("products")
    .select("id, slug, name, price_cents, image_url, inventory, visible")
    .in("id", ids);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  const byId = new Map((products ?? []).map((p) => [p.id, p]));

  const lineItems = parsed.data.items.map((i) => {
    const p = byId.get(i.product_id);
    if (!p || !p.visible) {
      throw new Error(`Product unavailable: ${i.product_id}`);
    }
    if (p.inventory < i.quantity) {
      throw new Error(`Not enough stock for ${p.name}.`);
    }
    return {
      price_data: {
        currency: "usd",
        unit_amount: p.price_cents,
        product_data: {
          name: p.name,
          images: p.image_url ? [p.image_url] : undefined,
        },
      },
      quantity: i.quantity,
    };
  });

  const stripe = getStripe();
  const base = siteUrl();
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: lineItems,
    success_url: `${base}/order/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/cart`,
    automatic_tax: { enabled: false },
    shipping_address_collection: { allowed_countries: ["US", "CA"] },
    metadata: {
      cart: JSON.stringify(
        parsed.data.items.map((i) => ({ id: i.product_id, q: i.quantity }))
      ),
    },
  });

  return NextResponse.json({ url: session.url });
}
