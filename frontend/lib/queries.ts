import { api } from "./api";
import type {
  Banner,
  Brand,
  Cart,
  Category,
  Order,
  Paginated,
  ProductDetail,
  ProductListItem,
  Review,
  StoryDetail,
  StoryListItem,
} from "@/types";

// ---- Catalog ----------------------------------------------------------------
export const fetchCategoryTree = () => api.get<Category[]>("/catalog/categories/tree/");
/** Top-level categories only (for the homepage icon grid). */
export const fetchTopCategories = () =>
  fetchCategoryTree().then((tree) => tree.slice(0, 8));
export const fetchBrands = () => api.get<Paginated<Brand>>("/catalog/brands/");

export const fetchProducts = (params: Record<string, string | number | undefined> = {}) =>
  api.get<Paginated<ProductListItem>>("/catalog/products/", { params });

export const fetchProduct = (slug: string) =>
  api.get<ProductDetail>(`/catalog/products/${slug}/`);

/** SEO variant — cached at the edge for `revalidate` seconds (used by SSR). */
export const fetchProductSEO = (slug: string, revalidate = 600) =>
  api.get<ProductDetail>(`/catalog/products/${slug}/`, { auth: false, revalidate });

/** Slugs only — used to pre-build static params for product pages. */
export const fetchProductSlugs = () =>
  api.get<Paginated<{ slug: string }>>("/catalog/products/", {
    params: { page_size: 100 },
    auth: false,
    revalidate: 3600,
  }).then((r) => r.results.map((p) => p.slug));

/**
 * The `featured` action paginates when there are many results, so DRF returns
 * either a `Paginated<ProductListItem>` envelope or a bare list. We normalise
 * to a bare list for simpler consumers.
 */
const unwrap = <T>(data: T[] | Paginated<T>): T[] =>
  Array.isArray(data) ? data : data.results;

export const fetchFeatured = () =>
  api.get<ProductListItem[] | Paginated<ProductListItem>>("/catalog/products/featured/")
     .then(unwrap);

export const fetchBestSellers = () =>
  api.get<ProductListItem[] | Paginated<ProductListItem>>("/catalog/products/best_sellers/")
     .then(unwrap);

export const fetchOnSale = () =>
  api.get<ProductListItem[] | Paginated<ProductListItem>>("/catalog/products/on_sale/")
     .then(unwrap);

// ---- Stories ----------------------------------------------------------------
export const fetchStories = () => api.get<Paginated<StoryListItem>>("/stories/");
export const fetchStory = (slug: string) => api.get<StoryDetail>(`/stories/${slug}/`);

// ---- Content ----------------------------------------------------------------
export const fetchBanners = (placement?: string) =>
  api.get<Paginated<Banner>>("/content/banners/", { params: { placement } });

// ---- Search -----------------------------------------------------------------
export type SearchResponse = {
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  results: ProductListItem[];
  facets: {
    brands: { key: string; doc_count: number }[];
    categories: { key: string; doc_count: number }[];
    price: { min?: number; max?: number; avg?: number };
  };
};

export const searchProducts = (params: Record<string, string | number | undefined>) =>
  api.get<SearchResponse>("/search/", { params });

export const suggestProducts = (q: string) =>
  api.get<{ suggestions: { name: string; slug: string }[] }>("/search/suggest/", { params: { q } });

// ---- Cart -------------------------------------------------------------------
export const fetchCart = () => api.get<Cart>("/cart/");
export const addToCart = (variant_id: number, quantity = 1) =>
  api.post<Cart["items"][number]>("/cart/items/", { variant_id, quantity });
export const incrementCartItem = (id: number) =>
  api.post(`/cart/items/${id}/increment/`);
export const decrementCartItem = (id: number) =>
  api.post(`/cart/items/${id}/decrement/`);
export const deleteCartItem = (id: number) => api.delete(`/cart/items/${id}/`);
export const clearCart = () => api.delete("/cart/");

// ---- Orders -----------------------------------------------------------------
export const fetchOrders = () => api.get<Paginated<Order>>("/orders/");
export const fetchOrder = (uuid: string) => api.get<Order>(`/orders/${uuid}/`);
export const checkout = (address_id: number, note = "") =>
  api.post<Order>("/orders/checkout/", { address_id, note });
export const cancelOrder = (uuid: string) => api.post(`/orders/${uuid}/cancel/`);

// ---- Reviews ----------------------------------------------------------------
export const fetchReviews = (productId: number) =>
  api.get<Paginated<Review>>("/reviews/", { params: { product: productId } });
export const submitReview = (product: number, rating: number, title: string, body: string) =>
  api.post<Review>("/reviews/", { product, rating, title, body });
