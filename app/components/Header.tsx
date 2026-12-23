import Link from "next/link";
import { Suspense } from "react";
import { navChips } from "../data";
import { logoutAction } from "../auth/actions";
import { fetchNavCategories } from "../lib/catalog";
import { getCurrentUser } from "../lib/session";
import { CartLink } from "./CartLink";
import { Icon, categoryIcon } from "./icons";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";

const accountLinkClass =
  "flex items-center gap-2 rounded-full border border-white/25 px-3 py-2 text-sm sm:px-5 font-semibold text-white hover:border-accent hover:text-accent";

function LoginLink() {
  return (
    <Link href="/auth/login" className={accountLinkClass}>
      Login
    </Link>
  );
}

/** Shows the visitor's name when signed in. Reads cookies, so it renders at request time. */
async function AccountLink() {
  const user = await getCurrentUser();
  if (!user) return <LoginLink />;
  const label = user.name?.split(" ")[0] ?? "Account";
  return (
    <>
      <Link href="/account" className={accountLinkClass}>
        <Icon name="user" width={16} height={16} />
        <span className="max-w-24 truncate">{label}</span>
      </Link>
      <form action={logoutAction}>
        <button type="submit" aria-label="Sign out" title="Sign out" className="rounded-full p-2.5 text-white hover:bg-white/10">
          <Icon name="logout" />
        </button>
      </form>
    </>
  );
}

/** The phone menu button. Reads cookies to know who is signed in, so it renders at request time. */
async function PhoneMenu() {
  const user = await getCurrentUser();
  return <MobileMenu name={user ? (user.name ?? "there") : null} />;
}

/** The store's top-level categories, managed in the admin. Fetched at request time. */
async function CategoryLinks() {
  const categories = (await fetchNavCategories()) ?? [];
  return categories.map((c) => (
    <Link
      key={c.slug}
      href={`/shop?category=${encodeURIComponent(c.slug)}`}
      className="flex shrink-0 items-center gap-1.5 px-3 py-1.5 text-sm font-semibold text-brand hover:text-accent-dark"
    >
      <Icon name={categoryIcon(c.name)} width={16} height={16} className="text-accent-dark" />
      {c.name}
    </Link>
  ));
}

export function Header() {
  return (
    <header className="sticky top-0 z-40 bg-brand shadow-card">
      <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 py-3 sm:gap-6 sm:px-6">
        <Link href="/" aria-label="BongoMaker home" className="shrink-0">
          <Logo onDark className="h-8 sm:h-10" />
        </Link>

        <form role="search" action="/shop" className="relative hidden flex-1 md:block">
          <input
            type="search"
            name="q"
            placeholder="Search products and blog posts..."
            className="h-11 w-full rounded-full border border-transparent bg-white pl-5 pr-14 text-sm text-ink outline-none transition focus:border-accent"
          />
          <button type="submit" aria-label="Search" className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-accent text-brand hover:bg-accent-hover">
            <Icon name="search" width={18} height={18} />
          </button>
        </form>

        <div className="ml-auto flex items-center gap-1 sm:gap-2 md:ml-0">
          <CartLink />
          {/* Wide screens: the account button. Phones get the three-bar menu instead. */}
          <div className="hidden items-center gap-1 sm:gap-2 md:flex">
            <Suspense fallback={<LoginLink />}>
              <AccountLink />
            </Suspense>
          </div>
          <Suspense
            fallback={
              <span className="p-2.5 text-white md:hidden" aria-hidden="true">
                <Icon name="menu" />
              </span>
            }
          >
            <PhoneMenu />
          </Suspense>
        </div>
      </div>

      <nav aria-label="Categories" className="border-b border-line bg-white">
        <div className="no-scrollbar mx-auto flex max-w-[1440px] items-center gap-2 overflow-x-auto px-4 py-2.5 sm:px-6">
          {navChips.map((c) => (
            <Link key={c.label} href={c.href} className="flex shrink-0 items-center gap-2 rounded-full border border-line bg-white px-4 py-1.5 text-sm font-semibold text-brand hover:border-accent hover:text-accent-dark">
              <Icon name={c.icon} width={16} height={16} className="text-accent-dark" />
              {c.label}
            </Link>
          ))}
          <Suspense fallback={null}>
            <CategoryLinks />
          </Suspense>
        </div>
      </nav>
    </header>
  );
}
