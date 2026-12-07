import Footer from "@/components/Footer";
import { BackToTop, CustomCursor, SmoothScroll } from "@/components/fx";
import Nav from "@/components/Nav";
import Toasts from "@/components/Toasts";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScroll>
      <a href="#main" className="sr-only z-[100] rounded-full bg-flare px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <CustomCursor />
      <Nav />
      <main id="main">{children}</main>
      <Footer />
      <BackToTop />
      <Toasts />
    </SmoothScroll>
  );
}
