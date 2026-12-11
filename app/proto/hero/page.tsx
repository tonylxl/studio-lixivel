import type { Metadata } from "next";
import HeroLab from "@/components/proto/hero/HeroLab";

/** Proto : labo du hero de l'accueil (couleurs, illustrations, mises en page). Hors menu, noindex. */
export const metadata: Metadata = {
  title: "Proto · Hero",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <HeroLab />;
}
