# Pixel Crew Labs · Storefront Starter

A real, payment-ready ecommerce starter you can ship in a weekend — Next.js 16, Tailwind 4, Supabase, Stripe Checkout, Resend for emails. No monthly subscription, no Shopify lock-in.

This is the official starter for the **Storefront** playbook in the [Pixel Crew Labs](https://pixelcrewlabs.com) portal.

## What you get

- Hero + featured products on the homepage, all editable from the Pixel Crew client portal
- `/products` catalogue + `/products/[slug]` detail with add-to-cart
- `/cart` with quantity controls + Stripe Checkout
- `/order/success` post-checkout confirmation
- `/about` page driven by `site_content` keys
- `/api/checkout` server-authoritative pricing (never trusts client cart)
- `/api/stripe/webhook` writes orders + inventory decrement + sends emails
- Brand tokens centralized in `globals.css` — change four colors, retheme the whole site
- Mobile-first, sub-1.5s LCP, real metadata + OG-friendly

## Setup (~15 minutes)

### 1. Use this template

Click **Use this template** → **Create a new repository** on GitHub. Or:
```bash
gh repo create your-name/<client-slug> --template seanc2c/pixel-crew-storefront-starter --private
```

### 2. Install + scaffold

```bash
git clone <your-new-repo-url>
cd <repo>
pnpm install
cp .env.example .env.local
```

### 3. Spin up Supabase

1. Create a fresh project at [supabase.com](https://supabase.com)
2. **Settings → API**: copy the URL + anon key + service-role key into `.env.local`
3. **SQL Editor**: paste in `supabase/migrations/0001_storefront.sql` and run it
4. The migration also seeds default site copy and creates a public `product-images` storage bucket

### 4. Wire Stripe

1. Get a test secret key at [dashboard.stripe.com/apikeys](https://dashboard.stripe.com/apikeys) → `STRIPE_SECRET_KEY` in `.env.local`
2. Create a webhook endpoint at [dashboard.stripe.com/webhooks](https://dashboard.stripe.com/webhooks) pointing at `https://your-domain.com/api/stripe/webhook`
3. Subscribe to event: `checkout.session.completed`
4. Copy the signing secret → `STRIPE_WEBHOOK_SECRET` in `.env.local`

For local dev: `stripe listen --forward-to localhost:3000/api/stripe/webhook` will print a `whsec_...` to use.

### 5. (Optional) Email

Get a free SendGrid key. Verify a sender email. Drop:
```
SENDGRID_API_KEY=SG....
STORE_FROM_EMAIL=orders@yourdomain.com
STORE_FROM_NAME=Your Store
STORE_OWNER_EMAIL=you@yourdomain.com
```
Without these, orders still process — they just won't email confirmations.

### 6. Run it

```bash
pnpm dev
```

Open `http://localhost:3000`. The homepage should load with seeded copy and an empty product list.

### 7. Add a product (for testing)

In the Supabase SQL Editor:
```sql
insert into public.products (slug, name, description, price_cents, image_url, inventory)
values (
  'test-mug',
  'Test Ceramic Mug',
  'Hand-thrown stoneware mug. Holds 12 oz of warm liquid.',
  3500,
  'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800',
  10
);
```

Refresh the homepage — the mug appears in **Featured**.

## Brand customization

Open `src/app/globals.css`. Change these four lines to retheme the site:
```css
--color-bg: oklch(98% 0.005 80);        /* page background */
--color-ink: oklch(18% 0.014 260);      /* primary text */
--color-accent: oklch(62% 0.24 25);     /* CTA + accent */
--color-accent-2: oklch(56% 0.22 258);  /* secondary accent */
```

Use [oklch.com](https://oklch.com) to pick colors that work in both light and dark contexts.

For typography, the starter uses **Bricolage Grotesque** (display) + **Geist** (body) + **Geist Mono** (UI labels). Swap in `src/app/layout.tsx` if needed.

## Deploy to Vercel

```bash
vercel
```

Add the same env vars in the Vercel project settings. Then push — Vercel auto-deploys on every push.

Don't forget to:
- Update Stripe webhook URL to your production domain
- Set `NEXT_PUBLIC_SITE_URL` to your production domain
- Add your custom domain in the Vercel project

## Connecting to the Pixel Crew portal

If this site is for a Pixel Crew client and they'll be self-managing through `pixelcrewlabs.com/clients`:

1. In the Pixel Crew portal: Project → **Credentials** (admin only)
2. Paste the client's Supabase URL + service-role key
3. Storefront schema is already set up if you ran step 3 above
4. The client can now manage products, orders, and content from `pixelcrewlabs.com/clients/[their-slug]/products` etc.

## Project structure

```
src/
├── app/
│   ├── api/
│   │   ├── checkout/route.ts        # Stripe Checkout session creation
│   │   └── stripe/webhook/route.ts  # Order persistence + emails
│   ├── about/page.tsx
│   ├── cart/page.tsx
│   ├── order/success/page.tsx
│   ├── products/
│   │   ├── page.tsx                 # Catalogue
│   │   └── [slug]/page.tsx          # Detail
│   ├── layout.tsx
│   ├── page.tsx                     # Homepage (hero + featured)
│   └── globals.css                  # Brand tokens
├── components/
│   ├── CartProvider.tsx             # localStorage-backed cart context
│   ├── CartView.tsx                 # Cart page UI
│   ├── ProductCard.tsx
│   ├── AddToCartButton.tsx
│   ├── SiteNav.tsx
│   └── SiteFooter.tsx
└── lib/
    ├── supabase.ts                  # Public + service clients
    ├── stripe.ts                    # Stripe client
    ├── site-content.ts              # site_content table reader (60s cache)
    ├── order-email.ts               # SendGrid order confirmations
    └── types.ts

supabase/
└── migrations/
    └── 0001_storefront.sql          # Schema + RLS + seed
```

## License

MIT — use it for client work, your own work, anything.

Built with care by [Pixel Crew Labs](https://pixelcrewlabs.com).
