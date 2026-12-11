"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useTransform } from "motion/react";
import { useProgres } from "./versions/progres";
import styles from "./StudioEdito.module.css";

/**
 * Proto · section « Le studio » de la version Éditorial (/proto/v1), adaptée pour la home (demande de Tony, 11 déc. 2026).
 * Le portrait part en vignette au centre et grandit jusqu'au plein écran. Les mots « Le » et « studio », en brun sur
 * blanc de chaque côté de la vignette, sont poussés vers les bords par la photo (ils ne passent jamais sur la photo,
 * pour rester lisibles). Une fois la photo ouverte (photo de la page Le studio), la photo s'assombrit légèrement et
 * une grande phrase apparaît en blanc, en bas à gauche, avec la signature de Cindy et le lien vers Le studio.
 */
/** Mises en page du texte blanc sur la photo (test, panneau en bas à gauche). */
const VARIANTES = [
  { id: "a", nom: "A · Titre + texte à droite" },
  { id: "b", nom: "B · Texte en grand" },
  { id: "c", nom: "C · Coin droit" },
  { id: "d", nom: "D · Centré" },
  { id: "e", nom: "E · « Cindy » en grand" },
  { id: "f", nom: "F · pda : texte réparti" },
  { id: "g", nom: "G · pda : paragraphe en haut" },
] as const;
type Variante = (typeof VARIANTES)[number]["id"];

type Props = {
  /** Texte de présentation (texte d'origine de la section Le studio). */
  texte: string;
  /** Légende de la photo. */
  legende: string;
  src: string;
  alt: string;
  /** Cadrage de la photo (object-position), pour garder Cindy dans la vignette. */
  cadrage?: string;
  /** Décalage de la photo dans la vignette au départ (ex. « -10vw » si la personne n'est pas au centre), ramené à 0 en plein écran. */
  decalage?: string;
  /** Hauteur (en % de l'écran) du centre de la vignette de départ : plus petit = vignette plus haute, sur le visage. */
  hauteur?: number;
};

export default function StudioEdito({ texte, legende, src, alt, cadrage = "50% 25%", decalage = "0vw", hauteur = 50 }: Props) {
  const ref = useRef<HTMLElement>(null);
  const p = useProgres(ref, ["start start", "end end"]);
  const t = useTransform(p, [0, 0.7], [0, 1]);
  // Vignette : 20 % de large × 40 % de haut au départ, plein écran à l'arrivée.
  const haut = hauteur - 20;
  const bas = 100 - hauteur - 20;
  const clipPath = useTransform(
    t,
    (v) => `inset(${(1 - v) * haut}% ${(1 - v) * 40}% ${(1 - v) * bas}% ${(1 - v) * 40}% round ${(1 - v) * 24}px)`,
  );
  const scale = useTransform(t, [0, 1], [1.4, 1]);
  // Sur téléphone (photo recadrée en hauteur), le cadrage suffit : pas de décalage.
  const [v, setV] = useState<Variante>("a");
  const [depart, setDepart] = useState(decalage);
  useEffect(() => {
    if (matchMedia("(max-width: 760px)").matches) setDepart("0vw");
  }, []);
  const x = useTransform(t, [0, 1], [depart, "0vw"]);
  // Les mots suivent le bord de la photo (le bord avance de 40 vw sur la course).
  const xG = useTransform(t, [0, 1], ["0vw", "-40vw"]);
  const xD = useTransform(t, [0, 1], ["0vw", "40vw"]);
  const degrade = useTransform(p, [0.55, 0.8], [0, 1]);
  const texteOp = useTransform(p, [0.72, 0.9], [0, 1]);
  const texteY = useTransform(p, [0.72, 0.9], [40, 0]);

  return (
    <section ref={ref} className={styles.section} aria-labelledby="titre-studio" data-sans-reveal data-v={v}>
      <div className={styles.sticky}>
        <motion.div className={styles.cadre} style={{ clipPath }}>
          <motion.div className={styles.remplir} style={{ scale, x, transformOrigin: `50% ${hauteur}%` }}>
            <Image src={src} alt={alt} fill sizes="100vw" quality={90} style={{ objectPosition: cadrage }} />
          </motion.div>
          <motion.div className={styles.degrade} style={{ opacity: degrade }} aria-hidden />
        </motion.div>
        <div className={styles.mots} style={{ translate: `0 ${hauteur - 50}%` }} aria-hidden>
          <motion.span className={styles.motG} style={{ x: xG }}>
            Le
          </motion.span>
          <motion.span className={styles.motD} style={{ x: xD }}>
            studio
          </motion.span>
        </div>
        <motion.div className={styles.texte} style={{ opacity: texteOp, y: texteY }}>
          <span className={styles.grandNom} aria-hidden>
            Cindy
          </span>
          <h2 id="titre-studio" className={styles.titre}>
            Le studio
          </h2>
          <p className={styles.para}>{texte}</p>
          <div className={styles.pied}>
            <span className={styles.legende}>{legende}</span>
            <Link href="/le-studio" className="link">
              Découvrir le studio
            </Link>
          </div>
        </motion.div>
      </div>
      {/* Panneau de test (proto seulement) */}
      <div className={styles.tests} role="group" aria-label="Mise en page du texte">
        <span>Texte « Le studio »</span>
        {VARIANTES.map((x) => (
          <button key={x.id} type="button" aria-pressed={v === x.id} onClick={() => setV(x.id)}>
            {x.nom}
          </button>
        ))}
      </div>
    </section>
  );
}
