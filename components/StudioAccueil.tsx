"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useTransform } from "motion/react";
import { useProgres } from "@/lib/useProgres";
import styles from "./StudioAccueil.module.css";

/**
 * Section « Le studio » de l'accueil (choix de Tony du 11 déc. 2026, d'après la version Éditorial et la page Studio de pda.archi).
 * Le portrait de Cindy part en vignette (cadrée sur le visage) et grandit jusqu'au plein écran. « Cindy » et « Lixivel »
 * (deux mots de longueur proche, pour l'équilibre ; « Le » / « studio » était bancal, retour de Tony du 11 déc. 2026),
 * en brun sur blanc de chaque côté de la vignette, sont poussés vers les bords par la photo (jamais posés dessus).
 * Une fois la photo ouverte, le texte apparaît en blanc directement sur la photo, sans voile : « Le studio » et la
 * présentation en haut à gauche, la légende et le lien en bas à gauche.
 */
const TEXTE =
  "Cindy, fondatrice de Studio Lixivel : architecte d’intérieur passionnée, créatrice de contenus déco et animée par l’envie d’imaginer des intérieurs élégants, chaleureux et accessibles au plus grand nombre.";

/** Centre de la vignette de départ, en % de la hauteur de l'écran (plus haut que le milieu : sur le visage). */
const HAUTEUR = 36;

export default function StudioAccueil() {
  const ref = useRef<HTMLElement>(null);
  const p = useProgres(ref, ["start start", "end end"]);
  const t = useTransform(p, [0, 0.7], [0, 1]);
  // Vignette : 20 % de large × 40 % de haut au départ, plein écran à l'arrivée.
  const clipPath = useTransform(
    t,
    (v) => `inset(${(1 - v) * (HAUTEUR - 20)}% ${(1 - v) * 40}% ${(1 - v) * (80 - HAUTEUR)}% ${(1 - v) * 40}% round ${(1 - v) * 24}px)`,
  );
  const scale = useTransform(t, [0, 1], [1.4, 1]);
  // Les mots suivent le bord de la photo (le bord avance de 40 vw sur la course).
  const xG = useTransform(t, [0, 1], ["0vw", "-40vw"]);
  const xD = useTransform(t, [0, 1], ["0vw", "40vw"]);
  const texteOp = useTransform(p, [0.72, 0.9], [0, 1]);
  const texteY = useTransform(p, [0.72, 0.9], [40, 0]);

  return (
    <section ref={ref} className={styles.section} aria-labelledby="titre-studio" data-sans-reveal>
      <div className={styles.sticky}>
        <motion.div className={styles.cadre} style={{ clipPath }}>
          <motion.div className={styles.remplir} style={{ scale, transformOrigin: `50% ${HAUTEUR}%` }}>
            <Image
              src="/images/cindy-portrait-beige.webp"
              alt="Portrait de Cindy Lixivel, architecte d’intérieur et fondatrice de Studio Lixivel"
              fill
              sizes="100vw"
              quality={90}
            />
          </motion.div>
        </motion.div>
        <div className={styles.mots} style={{ translate: `0 ${HAUTEUR - 50}%` }} aria-hidden>
          <motion.span className={styles.motG} style={{ x: xG }}>
            Cindy
          </motion.span>
          <motion.span className={styles.motD} style={{ x: xD }}>
            Lixivel
          </motion.span>
        </div>
        <motion.div className={styles.texte} style={{ opacity: texteOp, y: texteY }}>
          <h2 id="titre-studio" className={styles.titre}>
            Le studio
          </h2>
          <p className={styles.para}>{TEXTE}</p>
          <div className={styles.pied}>
            <span className={styles.legende}>Cindy, fondatrice</span>
            <Link href="/le-studio" className="link">
              Découvrir le studio
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
