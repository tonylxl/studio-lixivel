import type { Metadata } from "next";
import PageServices from "@/components/PageServices";
import FormulesEpure from "@/components/proto/FormulesEpure";
import FormulesListe from "@/components/proto/FormulesListe";
import FormulesCartes from "@/components/proto/FormulesCartes";
import Panneau from "@/components/proto/Panneau";
import { VARIANTES_SERVICES, type VarianteServices } from "@/components/proto/variantes";
import { FORMULES } from "@/data/services";
import { ratio } from "@/lib/galerie";

/** Proto : la page Services avec une section des formules simplifiée (hors menu, hors sitemap, noindex). */
export const metadata: Metadata = {
  title: "Proto page Services",
  robots: { index: false, follow: false },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return VARIANTES_SERVICES.map((v) => ({ variante: v.id }));
}

export default async function ProtoServices({ params }: { params: Promise<{ variante: string }> }) {
  const variante = (await params).variante as VarianteServices;
  // Le plan 2D (affiché en entier) prend le format de la photo suivante, pour garder des blocs alignés.
  const ratios = Object.fromEntries(FORMULES.map((f) => [f.slug, ratio(f.image)]));
  ratios.conseils = ratios[FORMULES[1]?.slug] ?? 16 / 9;
  const props = { formules: FORMULES, ratios };
  const panneau = <Panneau titre="Proto · page Services" base="/proto/services" variantes={VARIANTES_SERVICES} actif={variante} />;
  if (variante === "actuel") return <>{<PageServices />}{panneau}</>;
  return (
    <>
      <PageServices
        formules={
          variante === "epure" ? <FormulesEpure {...props} /> : variante === "liste" ? <FormulesListe {...props} /> : <FormulesCartes {...props} />
        }
      />
      {panneau}
    </>
  );
}
