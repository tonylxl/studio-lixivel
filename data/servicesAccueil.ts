/** Formules affichées dans la liste Services de l’accueil (tarif mis en avant, photo dans son format). */
import { FORMULES } from "@/data/services";
import { ratio } from "@/lib/galerie";

export type ServiceAccueil = {
  slug: string;
  numero: string;
  titre: string;
  resume: string;
  /** Ancien surtitre (« 100 % à distance »…), affiché en texte simple. */
  modalite: string;
  /** « À partir de » (vide pour « Sur devis »). */
  prefixe: string;
  prix: string;
  image: string;
  alt: string;
  ratio: number;
  plan: boolean;
  href: string;
};

export function servicesAccueil(): ServiceAccueil[] {
  // Le plan 2D (affiché en entier, fond uni) prend le format de la première photo, pour aligner les cartes.
  const photo = FORMULES.find((f) => f.slug !== "conseils");
  const ratioPlan = photo ? ratio(photo.image) : 16 / 9;
  return FORMULES.map((f, i) => {
    const m = f.tarif.match(/^(à partir de)\s+(.*)$/i);
    const plan = f.slug === "conseils";
    return {
      slug: f.slug,
      numero: String(i + 1).padStart(2, "0"),
      titre: f.titre,
      resume: f.resume,
      modalite: f.surtitre,
      prefixe: m ? "À partir de" : "",
      prix: m ? m[2] : f.tarif,
      image: f.image,
      alt: f.imageAlt,
      ratio: plan ? ratioPlan : ratio(f.image),
      plan,
      href: `/services#${f.slug}`,
    };
  });
}
