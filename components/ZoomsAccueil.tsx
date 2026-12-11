"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import MaskReveal from "@/components/MaskReveal";
import styles from "./ZoomsAccueil.module.css";

type ProjetZoom = {
  slug: string;
  titre: string;
  sousTitre: string;
  ville: string;
  annee: number;
  cover: string;
  coverAlt: string;
};

/**
 * Proto · Projets sélectionnés avec zoom (inspiré de the1.amsterdam / pda.archi) :
 * chaque photo arrive cadrée (marges + arrondi) et s'ouvre en plein écran pendant que l'image dézoome (1,3 → 1) ;
 * quand la suivante arrive, la précédente recule (0,9) et s'assombrit derrière son cadre : effet de profondeur.
 */
export function ProjetsZoom({ projets }: { projets: ProjetZoom[] }) {
  return (
    <div className={styles.projets}>
      {projets.map((p, i) => (
        <CarteZoom key={p.slug} p={p} i={i} derniere={i === projets.length - 1} />
      ))}
    </div>
  );
}

function CarteZoom({ p, i, derniere }: { p: ProjetZoom; i: number; derniere: boolean }) {
  const carte = useRef<HTMLDivElement>(null);
  const pause = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  // Entrée : du bas de l'écran jusqu'à ce que la carte touche le haut.
  const entree = useScroll({ target: carte, offset: ["start end", "start start"] }).scrollYProgress;
  const marge = useTransform(entree, [0, 1], [14, 0]);
  const rond = useTransform(entree, [0, 1], [40, 0]);
  const clipPath = useTransform([marge, rond], ([m, r]: number[]) => `inset(${m}% ${m * 0.8}% ${m}% ${m * 0.8}% round ${r}px)`);
  const zoom = useTransform(entree, [0, 1], [1.3, 1]);

  // Recul : pendant que la carte suivante arrive (elle suit la zone de pause).
  const sortie = useScroll({ target: pause, offset: ["end end", "end start"] }).scrollYProgress;
  const recul = useTransform(sortie, [0, 1], [1, 0.9]);
  const ombre = useTransform(sortie, [0, 1], [0, 0.55]);

  return (
    <>
      <motion.div
        ref={carte}
        className={styles.projet}
        style={{ zIndex: i + 1, clipPath: reduce ? undefined : clipPath }}
      >
        <motion.div className={styles.projetScene} style={{ scale: reduce || derniere ? 1 : recul }}>
          <motion.span className={styles.projetFond} style={{ scale: reduce ? 1 : zoom }}>
            <Image src={p.cover} alt={p.coverAlt} fill sizes="100vw" quality={90} priority={i === 0} />
          </motion.span>
          <div className={styles.projetVoile} aria-hidden />
          <motion.div className={styles.projetNuit} style={{ opacity: derniere ? 0 : ombre }} aria-hidden />
          <div className={styles.projetTexte}>
            <div className={styles.projetTop}>
              <span className="t-carte">{p.ville}</span>
              <span className="t-carte">{p.annee}</span>
            </div>
            <MaskReveal as="h3" className="t-hero" lines={[p.titre, <span key="s" style={{ opacity: 0.55 }}>{p.sousTitre}</span>]} />
          </div>
        </motion.div>
        <Link href={`/projets/${p.slug}`} className={styles.projetLien} aria-label={`${p.titre}, ${p.ville}`} />
      </motion.div>
      {/* La dernière carte garde une pause vide (hauteur 0) : la cible du défilement doit exister */}
      <div ref={pause} className={derniere ? undefined : styles.projetPause} aria-hidden />
    </>
  );
}

/**
 * Proto · Portrait du studio qui s'ouvre : il part en vignette au centre (cadre étroit, arrondi)
 * et s'élargit jusqu'à la pleine largeur pendant que la photo dézoome (1,15 → 1).
 */
export function StudioZoom({ children, legende }: { children: ReactNode; legende: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const cote = useTransform(scrollYProgress, [0, 1], [30, 0]);
  const rond = useTransform(scrollYProgress, [0, 1], [40, 0]);
  const clipPath = useTransform([cote, rond], ([c, r]: number[]) => `inset(0% ${c}% 0% ${c}% round ${r}px)`);
  const zoom = useTransform(scrollYProgress, [0, 1], [1.15, 1]);
  return (
    <figure className={styles.studio}>
      <motion.div ref={ref} className={styles.studioCadre} style={{ clipPath: reduce ? undefined : clipPath }}>
        <motion.div className={styles.studioImg} style={{ scale: reduce ? 1 : zoom }}>
          {children}
        </motion.div>
      </motion.div>
      <figcaption className="t-carte">{legende}</figcaption>
    </figure>
  );
}
