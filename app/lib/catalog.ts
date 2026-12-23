// Public product catalog from the NestJS backend. Server-side only.
import { cache } from "react";
import { API_URL } from "./api-url";

export type CatalogCard = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string | null;
  image: string | null;
  imageAlt: string | null;
  brand: { name: string; slug: string } | null;
  category: { name: string; slug: string } | null;
  /** Has variants, so the price is a "from" price. */
  grouped: boolean;
  /** Shown but not orderable yet. */
  upcoming: boolean;
  /** False when every unit is sold. Products that don't track stock are always in stock. */
  inStock: boolean;
  priceFrom: number;
  priceTo: number;
  /** The normal price of the cheapest option, when that option is on sale. */
  compareAt: number | null;
};

export type CatalogPage = {
  items: CatalogCard[];
  total: number;
  page: number;
  limit: number;
  pages: number;
};

/** parentSlug is set on sub categories; a category's count includes its sub categories' products. */
export type FilterOption = { name: string; slug: string; count: number; parentSlug?: string | null };
/** maxPrice is the dearest "from" price in the shop, the top end of the price slider. */
export type CatalogFilters = { categories: FilterOption[]; brands: FilterOption[]; maxPrice: number };

export const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name" },
] as const;

export type CatalogQuery = {
  q?: string;
  category?: string;
  brand?: string;
  maxPrice?: string;
  /** "1" leaves out sold-out products. */
  hideStockOut?: string;
  sort?: string;
  page?: string;
};

/** Uploaded photos are served by the API; the browser needs a public address for them. */
const PUBLIC_API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3034").replace(/\/$/, "");
export const imageUrl = (url: string) => (/^https?:\/\//.test(url) ? url : `${PUBLIC_API_URL}${url}`);

async function get<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null; // API down: the page shows a friendly message instead of crashing
  }
}

export function fetchProducts(query: CatalogQuery, limit = 12) {
  const params = new URLSearchParams({ limit: String(limit) });
  for (const [key, value] of Object.entries(query)) if (value) params.set(key, value);
  return get<CatalogPage>(`/catalog/products?${params}`);
}

export const fetchNavCategories = () => get<Ref[]>("/catalog/nav-categories");

export const fetchFilters = () => get<CatalogFilters>("/catalog/filters");

export type Ref = { name: string; slug: string };

export type ProductDetail = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string | null;
  description: string | null;
  sku: string | null;
  weight: number | null;
  /** Shown but not orderable yet. */
  upcoming: boolean;
  /** False when every unit (of every variant) is sold. */
  inStock: boolean;
  /** Units left when only a few remain (single products only; variants carry their own), otherwise null. */
  left: number | null;
  brand: Ref | null;
  category: Ref | null;
  axes: { name: string; values: string[] }[];
  variants: {
    id: string;
    slug: string;
    sku: string | null;
    attributes: Record<string, string>;
    price: number;
    /** The normal price this one is marked down from; null when not on sale. */
    compareAt: number | null;
    inStock: boolean;
    left: number | null;
  }[];
  images: { id: string; url: string; altText: string | null; variantId: string | null }[];
  priceFrom: number;
  priceTo: number;
  /** The normal price of a single (non-grouped) product on sale; variants carry their own. */
  compareAt: number | null;
  seoTitle: string | null;
  metaDescription: string | null;
  metaKeywords: string | null;
};

/** "missing" is a real 404 (unknown or not live); null means the API could not be reached. Deduped per request. */
export const fetchProduct = cache(async (slug: string): Promise<ProductDetail | "missing" | null> => {
  try {
    const res = await fetch(`${API_URL}/catalog/products/${encodeURIComponent(slug)}`, { cache: "no-store" });
    if (res.status === 404) return "missing";
    return res.ok ? ((await res.json()) as ProductDetail) : null;
  } catch {
    return null;
  }
});
