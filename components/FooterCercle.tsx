"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useTransform } from "motion/react";
import { rdvHref } from "@/lib/site";
import { useProgres } from "@/lib/useProgres";
import Picto from "./Picto";
import TexteRoule from "./TexteRoule";
import styles from "./Footer.module.css";

/**
 * Appel au rendez-vous du footer, version « Cercle » (choix de Tony du 11 déc. 2026, labo `/proto/footer`) :
 * « Un projet en tête ? » sur blanc, puis un cercle rose s'ouvre depuis le centre jusqu'à remplir l'écran,
 * avec « Prenons rendez-vous. » en grand et le bouton. Les infos du footer suivent sur le même rose.
 */
export default function FooterCercle({ source }: { source: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const p = useProgres(ref, ["start start", "end end"]);
  const rayon = useTransform(p, [0, 0.65], [0, 80]);
  const clip = useTransform(rayon, (r) => `circle(${r}% at 50% 55%)`);
  const scale = useTransform(p, [0.35, 0.85], [0.85, 1]);
  const opacite = useTransform(p, [0.35, 0.7], [0, 1]);
  const avant = useTransform(p, [0, 0.3], [1, 0]);

  return (
    <div ref={ref} className={styles.scene} data-sans-reveal>
      <div className={styles.colle}>
        <motion.p className={`t-hero ${styles.avant}`} style={{ opacity: avant }} aria-hidden>
          Un projet en tête ?
        </motion.p>
        <motion.div className={styles.disque} style={{ clipPath: clip }}>
          <motion.section className={styles.disqueTexte} style={{ scale, opacity: opacite }} aria-labelledby="rdv-titre">
            <Picto forme="tabouret" taille={56} rotation={8} className={styles.disquePicto} />
            <h2 id="rdv-titre" className={styles.disqueTitre}>
              <span className="sr-only">Un projet en tête ? </span>
              Prenons
              <br />
              rendez-vous.
            </h2>
            <p className="t-serre">Nous vous répondons sous 48 h.</p>
            <Link href={rdvHref(source)} className="btn">
              <TexteRoule>Prendre rendez-vous</TexteRoule>
            </Link>
          </motion.section>
        </motion.div>
      </div>
    </div>
  );
}
