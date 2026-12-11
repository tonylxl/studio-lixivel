import type { Formule } from "@/data/services";

const normaliser = (t: string) => t.trim().toLowerCase().replace(/’/g, "'");

/**
 * Pour chaque formule, les lignes de « Ce qui est inclus » (Pages CMS) absentes des formules précédentes :
 * on affiche « En plus de Conseils » au lieu de répéter toute la liste.
 */
export function nouveautes(formules: Formule[]) {
  const vus = new Set<string>();
  return formules.map((f) => {
    const nouveaux = f.inclus.filter((x) => !vus.has(normaliser(x.texte)));
    f.inclus.forEach((x) => vus.add(normaliser(x.texte)));
    return nouveaux;
  });
}
