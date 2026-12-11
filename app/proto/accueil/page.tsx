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
          src="/images/cindy-portrait-beige.webp"
          alt="Portrait de Cindy Lixivel, architecte d’intérieur et fondatrice de Studio Lixivel"
          cadrage="50% 25%"
          hauteur={36}
          texte={
            "Cindy, fondatrice de Studio Lixivel\u00a0: architecte d’intérieur passionnée, créatrice de contenus déco et animée par l’envie d’imaginer des intérieurs élégants, chaleureux et accessibles au plus grand nombre."
          }
          legende="Cindy, fondatrice"
        />
      }
    />
  );
}
