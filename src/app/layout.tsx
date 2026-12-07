import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import { StoreProvider } from "@/lib/store";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", style: ["normal", "italic"], axes: ["opsz"] });

export const metadata: Metadata = {
  title: { default: "ShopVerse — Shop the whole verse", template: "%s · ShopVerse" },
  description: "A multi-vendor marketplace that makes buying fast, trustworthy and a little bit fun. Pay with MoMo, card or cash on delivery.",
  manifest: "/manifest.webmanifest",
  openGraph: { title: "ShopVerse", description: "Shop the whole verse.", type: "website" },
};

export const viewport: Viewport = { themeColor: "#121733" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="font-sans">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
