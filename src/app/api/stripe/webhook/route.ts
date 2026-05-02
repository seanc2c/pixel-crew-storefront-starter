import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { createServiceClient } from "@/lib/supabase";
import { sendOrderEmails } from "@/lib/order-email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!isStripeConfigured()) {
    return NextResponse.json({ error: "Stripe not configured" }, { status: 503 });
  }
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "STRIPE_WEBHOOK_SECRET missing" }, { status: 503 });
  }

  const sig = req.headers.get("stripe-signature");
  if (!sig) return NextResponse.json({ error: "missing-signature" }, { status: 400 });

  const body = await req.text();
  const stripe = getStripe();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, secret);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "verification failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    await persistOrder(stripe, session);
  }

  return NextResponse.json({ ok: true });
}

async function persistOrder(stripe: Stripe, session: Stripe.Checkout.Session) {
  const supabase = createServiceClient();
  const cartRaw = session.metadata?.cart;
  let cart: { id: string; q: number }[] = [];
  try {
    cart = cartRaw ? JSON.parse(cartRaw) : [];
  } catch {
    cart = [];
  }

  // Pull product details so we can record the line items with names + prices
  const ids = cart.map((c) => c.id);
  const { data: products } = ids.length
    ? await supabase.from("products").select("id, name, price_cents").in("id", ids)
    : { data: [] };
  const byId = new Map((products ?? []).map((p) => [p.id, p]));

  const customer_email =
    session.customer_details?.email ?? session.customer_email ?? "";
  const customer_name = session.customer_details?.name ?? null;
  const customer_phone = session.customer_details?.phone ?? null;
  const shipping_address =
    (session.collected_information?.shipping_details?.address as unknown) ??
    null;

  const { data: order, error: orderErr } = await supabase
    .from("orders")
    .insert({
      customer_email,
      customer_name,
      customer_phone,
      shipping_address,
      status: "paid",
      total_cents: session.amount_total ?? 0,
      currency: session.currency ?? "usd",
      stripe_payment_intent_id:
        typeof session.payment_intent === "string"
          ? session.payment_intent
          : session.payment_intent?.id ?? null,
      stripe_checkout_session_id: session.id,
    })
    .select("id")
    .single();
  if (orderErr || !order) return;

  const items = cart.map((c) => {
    const p = byId.get(c.id);
    return {
      order_id: order.id,
      product_id: c.id,
      product_name: p?.name ?? "Item",
      unit_price_cents: p?.price_cents ?? 0,
      quantity: c.q,
    };
  });
  if (items.length > 0) {
    await supabase.from("order_items").insert(items);
  }

  // Decrement inventory
  for (const item of items) {
    if (item.product_id) {
      const p = byId.get(item.product_id);
      if (p) {
        const newInventory = Math.max(
          0,
          ((p as { inventory?: number }).inventory ?? 0) - item.quantity
        );
        await supabase
          .from("products")
          .update({ inventory: newInventory })
          .eq("id", item.product_id);
      }
    }
  }

  // Best-effort email
  await sendOrderEmails({
    to: customer_email,
    customerName: customer_name,
    orderId: order.id,
    totalCents: session.amount_total ?? 0,
    currency: session.currency ?? "usd",
    items: items.map((i) => ({
      name: i.product_name,
      quantity: i.quantity,
      lineTotalCents: i.unit_price_cents * i.quantity,
    })),
  }).catch(() => {});
}
