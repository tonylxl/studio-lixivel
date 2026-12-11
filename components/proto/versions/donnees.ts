/** Données communes aux versions test de la home (/proto/v1, v2, v3) : mêmes contenus que la vraie home. */
import { getProjets } from "@/lib/content";
import { servicesAccueil } from "@/data/servicesAccueil";
import { ETAPES } from "@/data/services";
import { AVIS } from "@/data/avis";
import { FAQ_ACCUEIL } from "@/data/faq";
import { CHIFFRES } from "@/data/chiffres";
import { TONES } from "@/lib/site";

export function donneesProto() {
  const projets = getProjets().map((p) => ({
    slug: p.slug,
    titre: p.titre.trim(),
    sousTitre: (p.sousTitre || "").trim(),
    ville: p.ville,
    annee: p.annee,
    couleur: TONES[p.couleur] ?? TONES.lin,
    fonce: p.couleur === "ardoise",
    cover: p.cover,
    coverAlt: p.coverAlt,
    photos: p.galerie.map((g) => g.image).filter((src) => /\.(jpe?g|png|webp)$/i.test(src)).slice(0, 4),
  }));
  const etapes = ETAPES.map((e) => ({ ...e, fond: TONES[e.couleur as keyof typeof TONES] ?? TONES.lin }));
  return { projets, services: servicesAccueil(), etapes, avis: AVIS, faq: FAQ_ACCUEIL.slice(0, 5), chiffres: CHIFFRES };
}

export type DonneesProto = ReturnType<typeof donneesProto>;
