import type { Metadata } from "next";
import Accueil from "@/components/Accueil";
import StudioEdito from "@/components/proto/StudioEdito";

/** Proto : la home avec la section « Le studio » de la version Éditorial (hors menu, hors sitemap, noindex). */
export const metadata: Metadata = {
  title: "Proto accueil · Le studio éditorial",
  robots: { index: false, follow: false },
};

export default function ProtoAccueil() {
  return (
    <Accueil
      studio={
        <StudioEdito
          src="/images/portrait.jpg"
          alt="Portrait de Cindy dans son bureau"
          cadrage="58% 40%"
          decalage="-10vw"
          phrase="Des intérieurs élégants, chaleureux et accessibles au plus grand nombre."
          signature="Cindy Lixivel, architecte d’intérieur et fondatrice du studio"
        />
      }
    />
  );
}
