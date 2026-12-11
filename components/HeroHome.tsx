"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import styles from "./HeroHome.module.css";

/**
 * Hero de l'accueil, version « Arches » (choix de Tony du 11 déc. 2026, labo `/proto/hero`).
 * Trois arches de couleur montent du bas, un objet ton sur ton dans chacune ; toutes les 3 s
 * les couleurs tournent. Au survol, l'arche s'élargit et son objet se redresse ; un clic change sa couleur.
 */
const COULEURS = [
  { fond: "#f7dddf", objet: "#e0b8bb" }, // rose
  { fond: "#fcc976", objet: "#d29e59" }, // moutarde
  { fond: "#bcd4b4", objet: "#91ac9f" }, // sauge
] as const;

const FORMES = ["tabouret", "fauteuil", "lampe"] as const;

export default function HeroHome() {
  const [i, setI] = useState(0);
  const [decal, setDecal] = useState([0, 0, 0]);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setI((n) => n + 1), 3000);
    return () => clearInterval(t);
  }, [reduce]);

  return (
    <section className={styles.hero}>
      <div className={styles.inner}>
        {/* Apparition en CSS (pas en JS) : le titre s'affiche dès le premier rendu, sans attendre l'hydratation (LCP). */}
        <h1 className={`t-hero ${styles.titre}`}>
          Architecte d’intérieur,
          <br />
          des lieux qui vous racontent.
        </h1>
      </div>

      <div className={styles.arches} aria-hidden>
        {FORMES.map((forme, n) => {
          const c = COULEURS[(i + n + decal[n]) % COULEURS.length];
          return (
            <div
              key={forme}
              className={styles.arche}
              style={{ ["--n" as string]: n, background: c.fond } as CSSProperties}
              onClick={() => setDecal((d) => d.map((v, k) => (k === n ? v + 1 : v)))}
            >
              <span className={styles.objet} data-forme={forme} style={{ background: c.objet }} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
