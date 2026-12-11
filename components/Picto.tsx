import type { CSSProperties } from "react";

/**
 * Petite illustration au trait (tabouret, fauteuil, lampe), dessinée en masque CSS : elle prend la couleur du texte
 * (ou `couleur`). Demande de Tony du 11 déc. 2026 : les illustrations sont de petits éléments qu'on retrouve sur la page
 * (hero, en-têtes de section, footer), plus de grands visuels.
 */
export type Forme = "tabouret" | "fauteuil" | "lampe";

type Props = {
  forme: Forme;
  /** Taille (largeur = hauteur), en px ou toute unité CSS. 1em par défaut. */
  taille?: number | string;
  couleur?: string;
  /** Inclinaison en degrés. */
  rotation?: number;
  className?: string;
  style?: CSSProperties;
};

export default function Picto({ forme, taille = "1em", couleur, rotation = 0, className, style }: Props) {
  const url = `url("/images/${forme}.webp")`;
  return (
    <span
      aria-hidden
      className={className}
      style={{
        display: "inline-block",
        flex: "0 0 auto",
        width: taille,
        height: taille,
        background: couleur ?? "currentColor",
        rotate: rotation ? `${rotation}deg` : undefined,
        maskImage: url,
        WebkitMaskImage: url,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
        ...style,
      }}
    />
  );
}
