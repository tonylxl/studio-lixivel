import type { Metadata } from "next";
import Home from "../page";
import ProtoAnimations from "@/components/proto/ProtoAnimations";

/** Proto des animations sur la base de la home (hors menu, hors sitemap, noindex). */
export const metadata: Metadata = {
  title: "Proto animations",
  robots: { index: false, follow: false },
};

export default function Proto() {
  return (
    <ProtoAnimations>
      <Home />
    </ProtoAnimations>
  );
}
