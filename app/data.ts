// Static content for the landing page. Products, categories, brands and reviews come from the API.

export type ArtKind = "chip" | "bulb" | "printer" | "supply";

export type Tone = "kapton" | "tin" | "mask";

/** Illustration colours, all from the brand kit: `bg` behind, `fg` for the details. */
export const tones: Record<Tone, { bg: string; fg: string }> = {
  kapton: { bg: "#ffb51f", fg: "#2a1458" },
  tin: { bg: "#dedce8", fg: "#2a1458" },
  mask: { bg: "#44267f", fg: "#ffb51f" },
};

export const navChips = [
  { label: "Shop", icon: "bag", href: "/shop" },
  { label: "New Arrival", icon: "spark", href: "/shop?sort=newest" },
  { label: "Blog", icon: "paper", href: "/blog" },
] as const;

export const slides = [
  {
    eyebrow: "Build something",
    title: "Everything you need to build",
    body: "Microcontrollers, DIY electronics, SMPS, lights and more for your next project.",
    cta: "Shop now",
    href: "/shop",
    tone: "kapton" as Tone,
    kind: "chip" as ArtKind,
  },
  {
    eyebrow: "Just landed",
    title: "Fresh stock, every week",
    body: "See the newest boards, modules, 3D printing parts and custom products.",
    cta: "See new arrivals",
    href: "/shop?sort=newest",
    tone: "tin" as Tone,
    kind: "printer" as ArtKind,
  },
  {
    eyebrow: "Easy ordering",
    title: "Order now, pay on delivery",
    body: "No account needed. Check out as a guest and pay when it arrives.",
    cta: "Start shopping",
    href: "/shop",
    tone: "mask" as Tone,
    kind: "bulb" as ArtKind,
  },
];

export const usps = [
  { icon: "shield", title: "Genuine products", body: "Sourced from authorised brands" },
  { icon: "truck", title: "Fast delivery", body: "Inside Dhaka in 24 to 48 hours" },
  { icon: "refresh", title: "Easy returns", body: "7 days, no questions asked" },
  { icon: "chat", title: "Real support", body: "Chat with us every day, 10am to 10pm" },
] as const;
