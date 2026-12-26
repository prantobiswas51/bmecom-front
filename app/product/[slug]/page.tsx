import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { fetchProduct, fetchProducts, imageUrl } from "../../lib/catalog";
import { fetchReviews } from "../../lib/reviews";
import { toDefaults } from "../../lib/address";
import { fetchAddresses } from "../../lib/addresses";
import { getCurrentUser } from "../../lib/session";
import { CardActions } from "../../shop/_components/CardActions";
import { ShopCard } from "../../shop/_components/ShopCard";
import { Collapsible } from "./_components/Collapsible";
import { CountView } from "./_components/CountView";
import { ProductView } from "./_components/ProductView";
import { RatingLink, Reviews } from "./_components/Reviews";

type Params = Promise<{ slug: string }>;
type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchProduct(slug); // shared with the page body within this request
  if (!product || product === "missing") return { title: "Product | BongoMaker Store" };

  const photo = product.images.find((i) => !i.variantId) ?? product.images[0];
  return {
    title: product.seoTitle || `${product.name} | BongoMaker Store`,
    description: product.metaDescription || product.shortDescription || undefined,
    keywords: product.metaKeywords || undefined,
    openGraph: photo ? { images: [imageUrl(photo.url)] } : undefined,
  };
}

async function Related({ categorySlug, exceptId }: { categorySlug: string; exceptId: string }) {
  const [result, user, addresses] = await Promise.all([fetchProducts({ category: categorySlug }, 5), getCurrentUser(), fetchAddresses()]);
  const items = result?.items.filter((p) => p.id !== exceptId).slice(0, 4) ?? [];
  if (items.length === 0) return null;
  const defaults = toDefaults(addresses[0], user?.name);
  return (
    <section className="mt-14">
      <h2 className="text-[1.375rem] font-bold text-brand sm:text-2xl">You may also like</h2>
      <div className="mt-1.5 trace" />
      <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4">
        {items.map((p, i) => (
          <li key={p.id}>
            <ShopCard p={p} list="Related products" index={i} actions={<CardActions p={p} defaults={defaults} />} />
          </li>
        ))}
      </ul>
    </section>
  );
}

async function Product({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const { slug } = await params;
  const { variant, reviews: reviewsPage } = await searchParams;
  const [user, addresses] = await Promise.all([getCurrentUser(), fetchAddresses()]);
  const defaults = toDefaults(addresses[0], user?.name);
  const [product, reviews] = await Promise.all([fetchProduct(slug), fetchReviews(slug, Math.max(1, Number(Array.isArray(reviewsPage) ? reviewsPage[0] : reviewsPage) || 1))]);

  if (product === "missing") notFound();
  if (!product) {
    return (
      <p className="rounded-[var(--radius-card)] border border-line bg-white p-8 text-center text-muted">
        This product could not be loaded right now. Please try again in a moment.
      </p>
    );
  }

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-muted">
        <Link href="/" className="hover:text-brand">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/shop" className="hover:text-brand">
          Shop
        </Link>
        {product.categories[0] && (
          <>
            <span aria-hidden="true">/</span>
            <Link href={`/shop?category=${product.categories[0].slug}`} className="hover:text-brand">
              {product.categories[0].name}
            </Link>
          </>
        )}
        <span aria-hidden="true">/</span>
        <span className="text-ink" aria-current="page">
          {product.name}
        </span>
      </nav>

      <CountView slug={product.slug} />

      {/* Re-mounts per product so one product's variant choice never leaks into the next. */}
      <ProductView key={product.id} product={product} initialVariant={Array.isArray(variant) ? variant[0] : variant}
        rating={reviews && <RatingLink summary={reviews.summary} />}
        defaults={defaults}
      />

      {/* Description and reviews sit side by side on large screens, each one can be folded away. */}
      <div className={`mt-14 grid items-start gap-10 ${product.description && reviews ? "lg:grid-cols-2" : "max-w-3xl"}`}>
        {product.description && (
          <Collapsible title="Description">
            {/* The backend strips the HTML down to a safe set of tags when the product is saved. */}
            <div
              className={`product-description mt-5 leading-relaxed text-ink ${/<\/?[a-z][\s\S]*>/i.test(product.description) ? "" : "whitespace-pre-line"}`}
              dangerouslySetInnerHTML={{ __html: product.description }}
            />
          </Collapsible>
        )}

        {reviews && <Reviews slug={product.slug} data={reviews} searchPath={`/product/${product.slug}?reviews=`} />}
      </div>

      {product.categories.length > 0 && (
        <Suspense fallback={null}>
          <Related categorySlug={product.categories.map((c) => c.slug).join(",")} exceptId={product.id} />
        </Suspense>
      )}
    </>
  );
}

export default function ProductPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  return (
    <Suspense fallback={<div className="h-96" aria-hidden="true" />}>
      <Product params={params} searchParams={searchParams} />
    </Suspense>
  );
}
