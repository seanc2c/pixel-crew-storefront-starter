export interface SiteContentMap {
  [key: string]: string | undefined;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  price_cents: number;
  currency: string;
  image_url: string | null;
  inventory: number;
  visible: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  product_id: string;
  slug: string;
  name: string;
  unit_price_cents: number;
  image_url: string | null;
  quantity: number;
}
