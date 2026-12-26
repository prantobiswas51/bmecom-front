/**
 * A "where to go after signing in" value, only if it stays on this site. It is resolved the way a browser
 * would, because "/\\other.site" and a slash followed by a tab both lead elsewhere.
 */
export function safeNext(value: string, fallback = "/account") {
  if (!value.startsWith("/")) return fallback;
  const base = "http://shop.invalid";
  const url = new URL(value, base);
  // Dot segments can leave a path that starts with two slashes, which means another host.
  return url.origin === base && !url.pathname.startsWith("//") ? url.pathname + url.search + url.hash : fallback;
}
