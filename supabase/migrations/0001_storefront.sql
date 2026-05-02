-- Pixel Crew Labs · Storefront starter · v1
-- Run this in your Supabase SQL Editor to set up the storefront schema.

create extension if not exists "uuid-ossp";

create table if not exists public.site_content (
  key text primary key,
  value text,
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  name text not null,
  description text,
  price_cents integer not null default 0,
  currency text not null default 'usd',
  image_url text,
  inventory integer not null default 0,
  visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_visible_idx on public.products(visible) where visible = true;
create index if not exists products_sort_idx on public.products(sort_order);

create type if not exists public.order_status as enum (
  'pending', 'paid', 'fulfilled', 'shipped', 'delivered', 'refunded', 'cancelled'
);

create table if not exists public.orders (
  id uuid primary key default uuid_generate_v4(),
  customer_email text not null,
  customer_name text,
  customer_phone text,
  shipping_address jsonb,
  status public.order_status not null default 'pending',
  total_cents integer not null default 0,
  currency text not null default 'usd',
  stripe_payment_intent_id text,
  stripe_checkout_session_id text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_status_idx on public.orders(status);
create index if not exists orders_created_idx on public.orders(created_at desc);

create table if not exists public.order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  unit_price_cents integer not null,
  quantity integer not null default 1
);

create index if not exists order_items_order_idx on public.order_items(order_id);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists site_content_touch on public.site_content;
create trigger site_content_touch
  before update on public.site_content
  for each row execute function public.touch_updated_at();

drop trigger if exists products_touch on public.products;
create trigger products_touch
  before update on public.products
  for each row execute function public.touch_updated_at();

drop trigger if exists orders_touch on public.orders;
create trigger orders_touch
  before update on public.orders
  for each row execute function public.touch_updated_at();

-- RLS — public reads on products + site_content, writes only via service role
alter table public.site_content enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy "site_content public read" on public.site_content for select using (true);
create policy "products public read" on public.products for select using (visible = true);
-- Orders + order_items are server-only (no public policy = no public access).

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- Seed default site_content
insert into public.site_content (key, value) values
  ('site_name', 'Storefront'),
  ('hero_eyebrow', 'New collection'),
  ('hero_headline', 'Made by hand. Shipped today.'),
  ('hero_subhead', 'A small line of objects we''d want in our own homes.'),
  ('hero_cta_label', 'Shop the collection'),
  ('about_heading', 'Small studio. Real work.'),
  ('about_body', 'We make a few things, well. Each piece is sweated over.'),
  ('footer_tagline', 'Built with care'),
  ('shipping_policy', 'Ships within 3 business days. Free shipping over $75.')
on conflict (key) do nothing;
