import type { Metadata } from "next";
import Shell from "./Shell";

export const metadata: Metadata = { title: { default: "Shop manager", template: "%s · Shop manager" }, robots: { index: false } };

export default function ManageLayout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
