import type { Metadata, Viewport } from "next";
import { DM_Mono, Outfit } from "next/font/google";
import { Analytics } from "./components/Analytics";
import { Heartbeat } from "./components/Heartbeat";
import { CurrencyProvider } from "./components/Price";
import { getSettings } from "./lib/settings";
import { themeCss } from "./lib/theme";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin", "latin-ext"], variable: "--font-outfit" });
const dmMono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-dm-mono" });

export const viewport: Viewport = { themeColor: "#2a1458" };

export const metadata: Metadata = {
  title: "BongoMaker",
  description:
    "DIY electronics, microcontrollers, 3D printing, SMPS, lights and custom products, delivered fast across Bangladesh.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { theme, currency } = await getSettings();
  const css = themeCss(theme);

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${outfit.variable} ${dmMono.variable} h-full antialiased`}
    >
      <head>
        {css && <style dangerouslySetInnerHTML={{ __html: css }} />}</head>
      <body className="min-h-full flex flex-col">
        <Analytics />
        <Heartbeat />
        <CurrencyProvider currency={currency}>{children}</CurrencyProvider>
      </body>
    </html>
  );
}
