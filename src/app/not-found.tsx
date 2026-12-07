import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-6 pb-32 pt-48 text-center">
      <p className="font-display text-[8rem] leading-none text-flare">404</p>
      <h1 className="mt-4 font-display text-4xl">This corner of the verse is empty.</h1>
      <Link href="/shop" className="btn btn-dark mt-8">Back to shopping</Link>
    </div>
  );
}
