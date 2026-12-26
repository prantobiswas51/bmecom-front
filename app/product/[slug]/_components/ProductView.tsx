"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { QtyStepper } from "../../../cart/_components/QtyStepper";
import { Button } from "../../../components/ui/Button";
import { Price } from "../../../components/Price";
import { TrackEcommerce } from "../../../components/Track";
import { useCurrencyCode } from "../../../components/Price";
import { addToCart } from "../../../lib/cart";
import { trackEcommerce, type GtmItem } from "../../../lib/gtm";
import type { Defaults } from "../../../lib/address";
import { imageUrl, type ProductDetail } from "../../../lib/catalog";
import { BuyNowModal } from "./BuyNowModal";

type Attributes = Record<string, string>;

const sameValue = (a: Attributes, b: Attributes) => Object.keys(a).every((k) => a[k] === b[k]);

// The up/down arrows beside the thumbnails (desktop only; phones scroll sideways).
// Brand and category links in the details box.
const chip =
  "inline-block rounded-[var(--radius-btn)] border border-line bg-white px-2.5 py-0.5 text-xs font-semibold text-brand transition hover:border-brand hover:bg-brand hover:text-white";
const arrowClass = "hidden h-6 shrink-0 items-center justify-center text-lg font-bold leading-none text-brand hover:text-accent-dark lg:flex";

export function ProductView({ product: p, initialVariant, rating, defaults }: { product: ProductDetail; initialVariant?: string; rating?: ReactNode; defaults?: Defaults }) {
  const grouped = p.variants.length > 0;
  const [picked, setPicked] = useState<Attributes>(
    () => (p.variants.find((v) => v.slug === initialVariant) ?? p.variants[0])?.attributes ?? {},
  );
  // Which thumbnail was clicked, and for which variant: switching variant starts again from its first photo.
  const [thumb, setThumb] = useState<{ variantId: string | null; index: number }>({ variantId: null, index: 0 });

  const variant = grouped ? p.variants.find((v) => sameValue(v.attributes, picked) && sameValue(picked, v.attributes)) : undefined;
  const price = variant?.price ?? p.priceFrom;
  // The normal price it is marked down from, while the one on show is on sale.
  const compareAt = variant ? variant.compareAt : p.compareAt;
  const currency = useCurrencyCode();
  const trackItem = (quantity?: number): GtmItem => ({
    item_id: p.id,
    item_name: p.name,
    price,
    ...(quantity && { quantity }),
    ...(p.brand && { item_brand: p.brand.name }),
    ...(p.categories[0] && { item_category: p.categories[0].name }),
    ...(variant && { item_variant: Object.values(variant.attributes).join(" / ") }),
  });

  const strip = useRef<HTMLUListElement>(null);
  // One thumbnail at a time: the strip shows three, so a step is a third of its height.
  const scrollThumbs = (dir: 1 | -1) => {
    const el = strip.current;
    if (el) el.scrollBy({ top: dir * (el.clientHeight / 3 + 3), behavior: "smooth" });
  };

  const [buying, setBuying] = useState(false);
  const [quantity, setQuantityRaw] = useState(1);
  const [added, setAdded] = useState(false);
  const setQuantity = (q: number) => {
    setQuantityRaw(q);
    setAdded(false);
  };
  // A grouped product can only be bought once a full combination is picked.
  const orderable = !grouped || !!variant;
  // Stock of what is chosen. `left` is only known when few remain; then it also caps the quantity.
  const soldOut = (variant ? !variant.inStock : !grouped && !p.inStock) && orderable;
  const left = variant ? variant.left : grouped ? null : p.left;
  const qty = Math.min(quantity, left ?? 99);

  // The chosen variant's own photos lead, followed by the ones every variant shares.
  const own = p.images.filter((i) => variant && i.variantId === variant.id);
  const shared = p.images.filter((i) => !i.variantId);
  const gallery = own.length + shared.length > 0 ? [...own, ...shared] : p.images;
  const index = thumb.variantId === (variant?.id ?? null) ? Math.min(thumb.index, gallery.length - 1) : 0;
  const main = gallery[index];

  function choose(axis: string, value: string) {
    // Prefer a variant that keeps the other choices; otherwise the first one with this value.
    const next =
      p.variants.find((v) => v.attributes[axis] === value && sameValue({ ...picked, [axis]: value }, v.attributes)) ??
      p.variants.find((v) => v.attributes[axis] === value);
    if (!next) return;
    setPicked(next.attributes);
    window.history.replaceState(null, "", `?variant=${next.slug}`);
  }

  const available = (axis: string, value: string) =>
    p.variants.some((v) => v.attributes[axis] === value && sameValue({ ...picked, [axis]: value }, v.attributes));

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
      {!p.upcoming && <TrackEcommerce event="view_item" items={[{ item_id: p.id, item_name: p.name, price: p.priceFrom, ...(p.brand && { item_brand: p.brand.name }), ...(p.categories[0] && { item_category: p.categories[0].name }) }]} />}
      <div className="flex w-full max-w-[500px] flex-col gap-3 lg:max-w-[642px] lg:flex-row">
        {gallery.length > 1 && (
          // Desktop: three thumbnails stacked beside the photo, matching its height, with arrows to scroll for more.
          // Phones: a sideways-scrolling row under the photo.
          <div className="order-2 lg:relative lg:order-1 lg:w-[130px] lg:shrink-0">
            <div className="flex min-w-0 gap-2 lg:absolute lg:inset-0 lg:flex-col">
              {gallery.length > 3 && (
                <button type="button" aria-label="Previous photos" onClick={() => scrollThumbs(-1)} className={arrowClass}>
                  <span aria-hidden="true">⌃</span>
                </button>
              )}
              <ul
                ref={strip}
                className="flex min-w-0 flex-1 gap-2 overflow-x-auto [scrollbar-width:none] lg:grid lg:min-h-0 lg:auto-rows-[calc((100%-1rem)/3)] lg:overflow-y-auto lg:overflow-x-hidden"
              >
                {gallery.map((img, i) => (
                  <li key={img.id} className="shrink-0 lg:min-h-0">
                    <button
                      type="button"
                      aria-label={`Show photo ${i + 1}`}
                      aria-current={i === index ? "true" : undefined}
                      onClick={() => setThumb({ variantId: variant?.id ?? null, index: i })}
                      className={`block h-16 w-16 overflow-hidden rounded-[var(--radius-btn)] border-2 transition lg:h-full lg:w-full ${
                        i === index ? "border-brand" : "border-line hover:border-brand/40"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- photos come from the API host */}
                      <img src={imageUrl(img.url)} alt="" className="h-full w-full object-cover" />
                    </button>
                  </li>
                ))}
              </ul>
              {gallery.length > 3 && (
                <button type="button" aria-label="Next photos" onClick={() => scrollThumbs(1)} className={arrowClass}>
                  <span aria-hidden="true">⌄</span>
                </button>
              )}
            </div>
          </div>
        )}
        <div className="order-1 aspect-square min-w-0 flex-1 overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface lg:order-2">
          {main ? (
            // eslint-disable-next-line @next/next/no-img-element -- photos come from the API host, not a fixed domain
            <img src={imageUrl(main.url)} alt={main.altText ?? p.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-sm font-semibold text-faint">No photo</div>
          )}
        </div>
      </div>

      <div>
        {p.categories.length > 0 && (
          <div className="flex flex-wrap gap-x-3 text-xs font-bold uppercase tracking-[0.08em] text-faint">
            {p.categories.map((c) => (
              <Link key={c.slug} href={`/shop?category=${c.slug}`} className="hover:text-accent-dark">
                {c.name}
              </Link>
            ))}
          </div>
        )}
        <h1 className="mt-1 text-[1.5rem] font-bold leading-tight text-brand sm:text-[2rem]">{p.name}</h1>
        <div className="mt-2 trace" />
        {/* The rating and the Upcoming badge share a row, with a gap between them (they wrap on very narrow screens). */}
        {(rating || p.upcoming) && (
          <div className="flex flex-wrap items-center gap-x-4">
            {rating}
            {p.upcoming && (
              <span className="mt-3 inline-block rounded-full bg-accent px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand">
                Upcoming
              </span>
            )}
          </div>
        )}
        <p className="mt-4 text-3xl font-extrabold text-brand">
          {p.upcoming && price === 0 ? <span className="text-xl text-muted">Price to be announced</span> : <Price value={price} />}
          {compareAt != null && (
            <>
              <s className="ml-3 text-xl font-semibold text-faint">
                <Price value={compareAt} />
              </s>
              <span className="ml-3 rounded-full bg-accent px-2.5 py-1 align-middle text-xs font-bold uppercase tracking-wide text-brand">
                {Math.round(((compareAt - price) / compareAt) * 100)}% off
              </span>
            </>
          )}
        </p>
        {p.shortDescription && <p className="mt-4 text-muted">{p.shortDescription}</p>}

        {grouped &&
          p.axes.map((axis) => (
            <fieldset key={axis.name} className="mt-6">
              <legend className="text-sm font-semibold text-ink">
                {axis.name}: <span className="font-normal text-muted">{picked[axis.name]}</span>
              </legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {axis.values.map((value) => {
                  const selected = picked[axis.name] === value;
                  const reachable = available(axis.name, value);
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => choose(axis.name, value)}
                      className={`rounded-[var(--radius-btn)] border px-4 py-2 text-sm font-semibold transition ${
                        selected
                          ? "border-brand bg-brand text-white"
                          : reachable
                            ? "border-line bg-white text-brand hover:border-brand"
                            : "border-dashed border-line bg-white text-faint hover:border-brand/40"
                      }`}
                    >
                      {value}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}

        {p.upcoming ? (
          <div className="mt-7">
            <Button size="lg" className="w-full sm:w-auto sm:min-w-56" disabled>
              Coming soon
            </Button>
            <p className="mt-2 text-xs text-muted">This product is not available to order yet. Check back soon.</p>
          </div>
        ) : (
        <div className="mt-7">
          {soldOut && <p className="mb-4 text-sm font-bold text-danger">Out of stock</p>}
          {!soldOut && left !== null && <p className="mb-4 text-sm font-bold text-accent-dark">Only {left} left in stock</p>}
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-ink">Quantity</span>
            <QtyStepper value={qty} onChange={setQuantity} label="Quantity" max={left ?? 99} />
          </div>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Button
              variant="outline"
              size="lg"
              icon="cart"
              className="sm:min-w-48"
              disabled={!orderable || soldOut}
              onClick={() => {
                if (!orderable || soldOut) return;
                addToCart({ productId: p.id, variantId: variant?.id ?? null, quantity: qty });
                const item = trackItem(qty);
                trackEcommerce("add_to_cart", currency, [item], { value: item.price * qty });
                setAdded(true);
              }}
            >
              Add to cart
            </Button>
            <Button
              variant="accent"
              size="lg"
              className="sm:min-w-48"
              disabled={!orderable || soldOut}
              onClick={() => setBuying(true)}
            >
              Buy now
            </Button>
          </div>
          {grouped && !variant && <p className="mt-2 text-xs text-muted">Choose every option to continue.</p>}
          {buying && orderable && !soldOut && (
            <BuyNowModal
              item={{ productId: p.id, variantId: variant?.id ?? null, quantity: qty }}
              variantLabel={variant ? Object.values(variant.attributes).join(" / ") : null}
              defaults={defaults}
              onClose={() => setBuying(false)}
            />
          )}
          {added && (
            <p role="status" className="mt-3 text-sm font-semibold text-success">
              Added to your cart.{" "}
              <Link href="/cart" className="underline">
                View cart
              </Link>
            </p>
          )}
        </div>
        )}

        <dl className="mt-8 grid w-fit max-w-full grid-cols-[auto_1fr] items-center gap-x-5 gap-y-2 text-sm">
          {(variant?.sku ?? p.sku) && (
            <>
              <dt className="text-faint">SKU</dt>
              <dd className="font-mono text-ink">{variant?.sku ?? p.sku}</dd>
            </>
          )}
          {p.brand && (
            <>
              <dt className="text-faint">Brand</dt>
              <dd>
                <Link href={`/shop?brand=${p.brand.slug}`} className={chip}>
                  {p.brand.name}
                </Link>
              </dd>
            </>
          )}
          {p.categories.length > 0 && (
            <>
              <dt className="text-faint">{p.categories.length > 1 ? "Categories" : "Category"}</dt>
              <dd className="flex flex-wrap gap-2">
                {p.categories.map((c) => (
                  <Link key={c.slug} href={`/shop?category=${c.slug}`} className={chip}>
                    {c.name}
                  </Link>
                ))}
              </dd>
            </>
          )}
          {p.weight != null && (
            <>
              <dt className="text-faint">Weight</dt>
              {/* Weights are entered in grams in the admin; heavy ones read better in kg. */}
              <dd className="font-mono text-ink">{p.weight >= 1000 ? `${+(p.weight / 1000).toFixed(2)} kg` : `${p.weight} g`}</dd>
            </>
          )}
        </dl>
      </div>
    </div>
  );
}
