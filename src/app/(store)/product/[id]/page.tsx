import { notFound } from "next/navigation";
import { getProduct, img, products } from "@/lib/data";
import ProductView from "./ProductView";

export const generateStaticParams = () => products.map((p) => ({ id: p.id }));

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const p = getProduct((await params).id);
  if (!p) return {};
  return {
    title: p.title,
    description: p.description,
    openGraph: { title: p.title, description: p.description, images: [img(p.image, 1200)] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const p = getProduct((await params).id);
  if (!p) notFound();
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.title,
    image: p.gallery.map((g) => img(g, 1200)),
    description: p.description,
    brand: { "@type": "Brand", name: p.brand },
    aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.reviewCount },
    offers: { "@type": "Offer", priceCurrency: "GHS", price: p.price, availability: p.stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <ProductView id={p.id} />
    </>
  );
}
