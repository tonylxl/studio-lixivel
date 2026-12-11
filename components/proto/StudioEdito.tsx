"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useTransform } from "motion/react";
import { useProgres } from "./versions/progres";
import styles from "./StudioEdito.module.css";

/**
 * Proto · section « Le studio » de la version Éditorial (/proto/v1), adaptée pour la home (demande de Tony, 11 déc. 2026).
 * Le portrait part en vignette au centre et grandit jusqu'au plein écran. Les mots « Le » et « studio », en brun sur
 * blanc de chaque côté de la vignette, sont poussés vers les bords par la photo (ils ne passent jamais sur la photo,
 * pour rester lisibles). Une fois la photo ouverte, le titre, le texte et le lien apparaissent en clair directement
 * sur la photo, en bas à gauche, sur un dégradé sombre.
 */
export default function StudioEdito({ texte }: { texte: string }) {
  const ref = useRef<HTMLElement>(null);
  const p = useProgres(ref, ["start start", "end end"]);
  const t = useTransform(p, [0, 0.7], [0, 1]);
  // Vignette : 20 % de large × 40 % de haut au départ, plein écran à l'arrivée.
  const clipPath = useTransform(t, (v) => `inset(${(1 - v) * 30}% ${(1 - v) * 40}% ${(1 - v) * 30}% ${(1 - v) * 40}% round ${(1 - v) * 24}px)`);
  const scale = useTransform(t, [0, 1], [1.4, 1]);
  // Les mots suivent le bord de la photo (le bord avance de 40 vw sur la course).
  const xG = useTransform(t, [0, 1], ["0vw", "-40vw"]);
  const xD = useTransform(t, [0, 1], ["0vw", "40vw"]);
  const degrade = useTransform(p, [0.55, 0.8], [0, 1]);
  const texteOp = useTransform(p, [0.72, 0.9], [0, 1]);
  const texteY = useTransform(p, [0.72, 0.9], [40, 0]);

  return (
    <section ref={ref} className={styles.section} aria-labelledby="titre-studio" data-sans-reveal>
      <div className={styles.sticky}>
        <motion.div className={styles.cadre} style={{ clipPath }}>
          <motion.div className={styles.remplir} style={{ scale }}>
            <Image
              src="/images/cindy-portrait-beige.webp"
              alt="Portrait de Cindy Lixivel, architecte d’intérieur et fondatrice de Studio Lixivel"
              fill
              sizes="100vw"
            />
          </motion.div>
          <motion.div className={styles.degrade} style={{ opacity: degrade }} aria-hidden />
        </motion.div>
        <div className={styles.mots} aria-hidden>
          <motion.span className={styles.motG} style={{ x: xG }}>
            Le
          </motion.span>
          <motion.span className={styles.motD} style={{ x: xD }}>
            studio
          </motion.span>
        </div>
        <motion.div className={styles.texte} style={{ opacity: texteOp, y: texteY }}>
          <h2 id="titre-studio" className={styles.titre}>
            Le studio
          </h2>
          <p>{texte}</p>
          <Link href="/le-studio" className="link">
            Découvrir le studio
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
