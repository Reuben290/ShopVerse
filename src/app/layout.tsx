import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import Footer from "@/components/Footer";
import { BackToTop, CustomCursor, SmoothScroll } from "@/components/fx";
import Nav from "@/components/Nav";
import Toasts from "@/components/Toasts";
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

export const viewport: Viewport = { themeColor: "#0d0d0f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="font-sans">
        <a href="#main" className="sr-only z-[100] rounded-full bg-flare px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>
        <StoreProvider>
          <SmoothScroll>
            <CustomCursor />
            <Nav />
            <main id="main">{children}</main>
            <Footer />
            <BackToTop />
            <Toasts />
          </SmoothScroll>
        </StoreProvider>
      </body>
    </html>
  );
}
