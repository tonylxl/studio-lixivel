import type { Metadata } from "next";
import Image from "next/image";
import Accueil from "@/components/Accueil";
import ServicesSombre from "@/components/proto/ServicesSombre";
import { ProjetsZoom, StudioZoom } from "@/components/proto/Zooms";
import { servicesAccueil } from "@/data/servicesAccueil";
import { getProjets } from "@/lib/content";

/** Proto : la home avec les zooms photo et la section Services sur fond sombre (hors menu, hors sitemap, noindex). */
export const metadata: Metadata = {
  title: "Proto accueil · Zooms et Services sombre",
  robots: { index: false, follow: false },
};

export default function ProtoAccueil() {
  const projets = getProjets()
    .slice(0, 3)
    .map(({ slug, titre, sousTitre, ville, annee, cover, coverAlt }) => ({ slug, titre, sousTitre, ville, annee, cover, coverAlt }));
  return (
    <Accueil
      projetsListe={<ProjetsZoom projets={projets} />}
      services={<ServicesSombre services={servicesAccueil()} />}
      studioPortrait={
        <StudioZoom legende="Cindy, fondatrice">
          <Image
            src="/images/cindy-portrait-beige.webp"
            alt="Portrait de Cindy Lixivel, architecte d’intérieur et fondatrice de Studio Lixivel"
            fill
            sizes="100vw"
          />
        </StudioZoom>
      }
    />
  );
}
