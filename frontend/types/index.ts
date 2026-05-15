export type Paginated<T> = {
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  parent: number | null;
  icon: string | null;
  image: string | null;
  is_active: boolean;
  sort_order: number;
  children?: Category[];
};

export type Brand = {
  id: number;
  name: string;
  slug: string;
  description: string;
  logo: string | null;
  country: string;
  is_featured: boolean;
};

export type Tag = { id: number; name: string; slug: string };

export type ProductImage = {
  id: number;
  image: string;
  alt: string;
  sort_order: number;
  is_primary: boolean;
};

export type AttributeValue = {
  id: number;
  attribute: number;
  attribute_code: string;
  attribute_name: string;
  attribute_kind: "text" | "color" | "number";
  value: string;
  extra: string;
};

export type ProductVariant = {
  id: number;
  sku: string;
  name: string;
  price: string;
  compare_at_price: string | null;
  stock: number;
  is_default: boolean;
  is_active: boolean;
  in_stock: boolean;
  discount_percent: number;
  attribute_values: AttributeValue[];
};

export type ProductListItem = {
  id: number;
  name: string;
  slug: string;
  short_description: string;
  brand: string;
  brand_slug: string;
  category: { id: number; name: string; slug: string };
  primary_image: string | null;
  price: string | null;
  compare_at_price: string | null;
  discount_percent: number;
  rating_avg: string;
  rating_count: number;
  in_stock: boolean;
  is_featured: boolean;
};

export type ProductDetail = {
  id: number;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  brand: Brand;
  category: { id: number; name: string; slug: string };
  tags: Tag[];
  status: "draft" | "active" | "archived";
  is_featured: boolean;
  rating_avg: string;
  rating_count: number;
  published_at: string | null;
  images: ProductImage[];
  variants: ProductVariant[];
  created_at: string;
};

export type CartItem = {
  id: number;
  variant: {
    id: number;
    sku: string;
    name: string;
    price: string;
    compare_at_price: string | null;
    stock: number;
    product_name: string;
    product_slug: string;
    image: string | null;
  };
  quantity: number;
  line_total: string;
};

export type Cart = {
  uuid: string;
  items: CartItem[];
  subtotal: string;
  total_items: number;
  updated_at: string;
};

export type User = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  avatar: string | null;
  is_staff: boolean;
  created_at: string;
};

export type Address = {
  id: number;
  kind: "home" | "work" | "other";
  recipient: string;
  phone: string;
  province: string;
  city: string;
  postal_code: string;
  line1: string;
  line2: string;
  is_default: boolean;
  created_at: string;
};

export type OrderItem = {
  id: number;
  product_name: string;
  product_slug: string;
  variant_name: string;
  sku: string;
  unit_price: string;
  quantity: number;
  line_total: string;
};

export type Order = {
  uuid: string;
  number: string;
  status: "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled" | "returned";
  payment_method: "cod";
  recipient: string;
  phone: string;
  province: string;
  city: string;
  postal_code: string;
  address_line1: string;
  address_line2: string;
  subtotal: string;
  shipping_cost: string;
  total: string;
  note: string;
  items: OrderItem[];
  history: { id: number; status: string; note: string; created_at: string }[];
  created_at: string;
};

export type Review = {
  id: number;
  product: number;
  product_slug: string;
  user_name: string;
  user_email: string;
  rating: number;
  title: string;
  body: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

export type StorySlide = {
  id: number;
  media_kind: "image" | "video";
  image: string | null;
  video: string | null;
  caption: string;
  cta_label: string;
  cta_url: string;
  linked_product: number | null;
  product_slug: string | null;
  product_name: string | null;
  duration_seconds: number;
  sort_order: number;
};

export type StoryListItem = {
  id: number;
  title: string;
  slug: string;
  cover: string;
  slides_count: number;
  sort_order: number;
};

export type StoryDetail = StoryListItem & {
  is_active: boolean;
  starts_at: string;
  ends_at: string | null;
  slides: StorySlide[];
};

export type Banner = {
  id: number;
  title: string;
  subtitle: string;
  image: string;
  mobile_image: string | null;
  placement: "hero" | "strip" | "sidebar" | "category";
  cta_label: string;
  cta_url: string;
  sort_order: number;
};
