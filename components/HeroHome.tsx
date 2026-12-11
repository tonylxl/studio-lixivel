"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import Picto, { type Forme } from "./Picto";
import { SITE } from "@/lib/site";
import styles from "./HeroHome.module.css";

/**
 * Hero de l'accueil, version « Blocs » (demande de Tony du 11 déc. 2026 : jouer avec les espaces et les blocs de
 * couleur, illustrations en petits éléments). Quatre blocs de couleur et deux respirations blanches, alignés en bas :
 * toutes les 3,2 s la composition change (largeurs, hauteurs et espaces glissent). Chaque bloc porte une petite
 * illustration ton sur ton ; le bloc lin porte « +300 projets ». Au survol la composition se fige et l'objet se redresse.
 */
type Bloc = { fond: string; objet: string; forme?: Forme; rotation: number };

const BLOCS: Bloc[] = [
  { fond: "var(--fond-rose)", objet: "#d9a9ad", forme: "tabouret", rotation: 8 },
  { fond: "var(--sauge)", objet: "#8fab88", forme: "lampe", rotation: -6 },
  { fond: "var(--moutarde)", objet: "#d29e59", forme: "fauteuil", rotation: 6 },
  { fond: "var(--fond-lin)", objet: "", rotation: 0 },
];

/**
 * Compositions successives. Ordre des éléments : bloc 1, espace, bloc 2, bloc 3, espace, bloc 4.
 * Pour chaque élément : [croissance (largeur relative), hauteur en %] ; les espaces n'ont qu'une largeur.
 */
const COMPOS: [number, number][][] = [
  [[3, 58], [0.7, 0], [1, 34], [2.2, 88], [0, 0], [1.3, 46]],
  [[1.2, 40], [0, 0], [2.6, 80], [1, 30], [0.9, 0], [2, 62]],
  [[2.2, 82], [1.1, 0], [1.3, 50], [1.6, 58], [0, 0], [1, 36]],
];

/** Index de chaque bloc dans la rangée (les autres positions sont des espaces). */
const POSITIONS = [0, 2, 3, 5];

export default function HeroHome() {
  const [etape, setEtape] = useState(0);
  const [pause, setPause] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce || pause) return;
    const t = setInterval(() => setEtape((n) => n + 1), 3200);
    return () => clearInterval(t);
  }, [reduce, pause]);

  const compo = COMPOS[etape % COMPOS.length];

  return (
    <section className={styles.hero}>
      <div className={styles.haut}>
        {/* Apparition en CSS (pas en JS) : le titre s'affiche dès le premier rendu, sans attendre l'hydratation (LCP). */}
        <h1 className={`t-hero ${styles.titre}`}>
          Architecte d’intérieur,
          <br />
          des lieux qui vous racontent.
        </h1>
        <p className={`t-serre c-2 ${styles.lieu}`}>
          {SITE.ville}
          <br />
          {SITE.zone}
        </p>
      </div>

      <div
        className={styles.rangee}
        aria-hidden
        onPointerEnter={(e) => e.pointerType === "mouse" && setPause(true)}
        onPointerLeave={() => setPause(false)}
      >
        {compo.map(([grow, h], k) => {
          const b = POSITIONS.indexOf(k);
          if (b < 0) return <span key={k} className={styles.espace} style={{ flexGrow: grow }} />;
          const bloc = BLOCS[b];
          return (
            <div
              key={k}
              className={styles.bloc}
              style={{ flexGrow: grow, height: `${h}%`, background: bloc.fond, ["--n" as string]: b } as CSSProperties}
            >
              {bloc.forme ? (
                <Picto forme={bloc.forme} couleur={bloc.objet} rotation={bloc.rotation} className={styles.objet} />
              ) : (
                <p className={styles.chiffre}>
                  <span className="t-section">+300</span>
                  <span className="t-petit">projets imaginés</span>
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
