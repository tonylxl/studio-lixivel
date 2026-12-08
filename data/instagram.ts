import donnees from "@/content/donnees/instagram.json";
import { typo } from "@/lib/typo";

export type PublicationInsta = {
  id: string;
  /** « Reel », « Post » ou « Carrousel ». */
  type: string;
  legende: string;
  /** Lien vers la publication sur Instagram. */
  lien: string;
  /** Couverture copiée dans public/images/instagram/ (null : illustration à la place). */
  image: string | null;
  alt: string;
};

/**
 * Fil Instagram de l'accueil : les 5 dernières publications de @studiolixivel.
 * Fichier mis à jour automatiquement chaque jour par scripts/instagram/maj-fil.mjs
 * (GitHub Action « Fil Instagram », API officielle d'Instagram) : ne pas le modifier à la main.
 */
export const INSTAGRAM: PublicationInsta[] = (donnees.publications as PublicationInsta[]).map((p) => ({
  ...p,
  legende: typo(p.legende),
}));
