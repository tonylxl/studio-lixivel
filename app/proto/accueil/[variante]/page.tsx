import type { Metadata } from "next";
import Accueil from "@/components/Accueil";
import Panneau from "@/components/proto/Panneau";
import { AvantApresDuo, AvantApresGrand, AvantApresGrille } from "@/components/proto/AvantApresVariantes";
import { VARIANTES_AVANT_APRES, type VarianteAvantApres } from "@/components/proto/variantes";
import { AVIS } from "@/data/avis";

/** Proto : l’accueil avec une section Avant / après simplifiée (hors menu, hors sitemap, noindex). */
export const metadata: Metadata = {
  title: "Proto accueil · Avant / après",
  robots: { index: false, follow: false },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return VARIANTES_AVANT_APRES.map((v) => ({ variante: v.id }));
}

export default async function ProtoAccueil({ params }: { params: Promise<{ variante: string }> }) {
  const variante = (await params).variante as VarianteAvantApres;
  const section =
    variante === "grand" ? (
      <AvantApresGrand items={AVIS} />
    ) : variante === "duo" ? (
      <AvantApresDuo items={AVIS} />
    ) : variante === "grille" ? (
      <AvantApresGrille items={AVIS} />
    ) : undefined;
  return (
    <>
      <Accueil avantApres={section} />
      <Panneau titre="Proto · Avant / après (accueil)" base="/proto/accueil" variantes={VARIANTES_AVANT_APRES} actif={variante} />
    </>
  );
}
