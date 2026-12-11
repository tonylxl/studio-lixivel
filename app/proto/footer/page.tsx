import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FooterLab from "@/components/proto/footer/FooterLab";
import { getVilles } from "@/lib/content";

/** Proto : labo du pied de page (hors menu, noindex). Plusieurs versions à comparer, l'actuelle comprise. */
export const metadata: Metadata = {
  title: "Proto · Footer",
  robots: { index: false, follow: false },
};

export default function Page() {
  const villes = getVilles().map((v) => ({ slug: v.slug, nom: v.nom }));
  return (
    <>
      <Header source="proto" />
      <FooterLab villes={villes} actuel={<Footer source="proto-footer" />} />
    </>
  );
}
