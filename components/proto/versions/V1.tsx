"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useTransform } from "motion/react";
import ServicesSombre from "@/components/ServicesBordeaux";
import type { DonneesProto } from "./donnees";
import { INTRO, PRESSE, STUDIO } from "./textes";
import { useProgres } from "@/lib/useProgres";
import s from "./v1.module.css";

/**
 * Version 1 · « Éditorial » (inspiration pda.archi) :
 * grande phrase d'ouverture avec vignette animée dans le texte, photo plein écran qui se resserre en cadre,
 * projets en quinconce sur une ligne de métadonnées, Services bordeaux, portrait qui grandit jusqu'au plein écran,
 * avis en grand avec pagination.
 */
export default function V1({ d }: { d: DonneesProto }) {
  return (
    <div className={s.page}>
      <Ouverture d={d} />
      <PhotoQuiSeResserre src={d.projets[0].cover} />
      <Presse />
      <Projets projets={d.projets} />
      <ServicesSombre services={d.services} />
      <Portrait />
      <Avis avis={d.avis} />
    </div>
  );
}

/* ------------------------------------------------------------------ Ouverture */
function Ouverture({ d }: { d: DonneesProto }) {
  const [i, setI] = useState(0);
  const covers = d.projets.map((p) => p.cover);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % covers.length), 1600);
    return () => clearInterval(t);
  }, [covers.length]);

  return (
    <section className={s.ouverture} data-sans-reveal>
      <h1 className={s.phrase}>
        <span className={s.vignette} aria-hidden>
          {covers.map((c, n) => (
            <Image key={c} src={c} alt="" fill sizes="160px" style={{ opacity: n === i ? 1 : 0 }} />
          ))}
        </span>
        {["Studio Lixivel, architecte d’intérieur :", "des lieux qui vous racontent, imaginés", "par Cindy à Rouen et partout en France."].map(
          (l, n) => (
            <span key={n} className={s.ligneMasque}>
              <span style={{ animationDelay: `${0.1 + n * 0.09}s` }}>{l}</span>
            </span>
          ),
        )}
      </h1>
      <div className={s.meta}>
        <span>Architecture intérieure &amp; décoration</span>
        <span>Rouen · France · international</span>
        <p className={s.metaTexte}>{INTRO}</p>
      </div>
    </section>
  );
}

/* ------------------------------------------- Photo plein écran → cadre (pda) */
function PhotoQuiSeResserre({ src }: { src: string }) {
  const ref = useRef<HTMLElement>(null);
  const p = useProgres(ref, ["start start", "end end"]);
  const t = useTransform(p, [0, 0.75], [0, 1]);
  const clipPath = useTransform(t, (v) => `inset(${v * 16}% ${v * 27}% ${v * 16}% ${v * 27}% round ${v * 40}px)`);
  const scale = useTransform(t, [0, 1], [1.12, 1]);
  const xG = useTransform(p, [0.15, 0.75], ["-70vw", "0vw"]);
  const xD = useTransform(p, [0.15, 0.75], ["70vw", "0vw"]);
  const op = useTransform(p, [0.15, 0.45], [0, 1]);

  return (
    <section ref={ref} className={s.resserre} aria-hidden>
      <div className={s.resserreSticky}>
        <motion.div className={s.resserreCadre} style={{ clipPath }}>
          <motion.div className={s.remplir} style={{ scale }}>
            <Image src={src} alt="" fill sizes="100vw" quality={90} />
          </motion.div>
        </motion.div>
        <motion.span className={`${s.resserreMot} ${s.motG}`} style={{ x: xG, opacity: op }}>
          imaginer
        </motion.span>
        <motion.span className={`${s.resserreMot} ${s.motD}`} style={{ x: xD, opacity: op }}>
          habiter
        </motion.span>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------- Presse */
function Presse() {
  return (
    <section className={s.presse} aria-label="Ils parlent du studio">
      <span>Vu dans</span>
      <ul>
        {PRESSE.map((p) => (
          <li key={p.nom}>
            <span
              role="img"
              aria-label={p.nom}
              className={s.logo}
              style={{ "--ratio": p.ratio, maskImage: `url("${p.logo}")`, WebkitMaskImage: `url("${p.logo}")` } as React.CSSProperties}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------- Projets en quinconce (pda) */
/** Position de la grande photo (gauche/droite, largeur) et de la petite, projet par projet. */
const PLACEMENTS = [
  { grande: { left: "30%", width: "40%" }, petite: { left: "76%", width: "18%" } },
  { grande: { left: "46%", width: "46%" }, petite: { left: "27%", width: "16%" } },
  { grande: { left: "32%", width: "34%" }, petite: { left: "72%", width: "20%" } },
  { grande: { left: "42%", width: "50%" }, petite: { left: "26%", width: "14%" } },
  { grande: { left: "30%", width: "38%" }, petite: { left: "74%", width: "19%" } },
];

function Projets({ projets }: { projets: DonneesProto["projets"] }) {
  return (
    <section className={s.projets} aria-labelledby="v1-projets">
      <div className={s.projetsTete}>
        <h2 id="v1-projets" className={s.projetsTitre}>
          Projets sélectionnés
        </h2>
        <span className={s.compteur}>({String(projets.length).padStart(2, "0")})</span>
        <Link href="/projets" className={`link ${s.projetsTout}`}>
          Voir tous les projets
        </Link>
      </div>
      {projets.map((p, i) => (
        <ProjetLigne key={p.slug} p={p} i={i} />
      ))}
    </section>
  );
}

function ProjetLigne({ p, i }: { p: DonneesProto["projets"][number]; i: number }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const sp = useProgres(ref, ["start end", "end start"]);
  const yG = useTransform(sp, [0, 1], [90, -90]);
  const yP = useTransform(sp, [0, 1], [140, -140]);
  const entree = useTransform(sp, [0.05, 0.4], [1, 0]);
  const clipG = useTransform(entree, (v) => `inset(${v * 100}% 0 0 0 round 24px)`);
  const scaleG = useTransform(entree, [1, 0], [1.3, 1]);
  const pl = PLACEMENTS[i % PLACEMENTS.length];
  const petite = p.photos.find((x) => x !== p.cover) ?? p.cover;

  return (
    <Link ref={ref} href={`/projets/${p.slug}`} className={s.projet}>
      <motion.div className={s.projetGrande} style={{ ...pl.grande, y: yG, clipPath: clipG }}>
        <motion.div className={s.remplir} style={{ scale: scaleG }}>
          <Image src={p.cover} alt={p.coverAlt} fill sizes="45vw" quality={90} className={s.zoomSurvol} />
        </motion.div>
      </motion.div>
      <motion.div className={s.projetPetite} style={{ ...pl.petite, y: yP }}>
        <Image src={petite} alt="" fill sizes="22vw" className={s.zoomSurvol} />
      </motion.div>
      <div className={s.projetLigne}>
        <span className={s.projetNum}>{String(i + 1).padStart(2, "0")}</span>
        <h3 className={s.projetNom}>{p.titre}</h3>
        <span className={s.projetType}>{p.sousTitre}</span>
        <span className={s.projetLieu}>
          {p.ville} · {p.annee}
        </span>
      </div>
    </Link>
  );
}

/* --------------------------------------- Portrait qui grandit (the1.amsterdam) */
function Portrait() {
  const ref = useRef<HTMLElement>(null);
  const p = useProgres(ref, ["start start", "end end"]);
  const t = useTransform(p, [0, 0.7], [0, 1]);
  const clipPath = useTransform(t, (v) => `inset(${(1 - v) * 30}% ${(1 - v) * 40}% ${(1 - v) * 30}% ${(1 - v) * 40}% round ${(1 - v) * 24}px)`);
  const scale = useTransform(t, [0, 1], [1.4, 1]);
  const xG = useTransform(t, [0, 1], ["0vw", "-22vw"]);
  const xD = useTransform(t, [0, 1], ["0vw", "22vw"]);
  const nomOp = useTransform(p, [0.55, 0.72], [1, 0]);
  const texte = useTransform(p, [0.72, 0.9], [0, 1]);
  const texteY = useTransform(p, [0.72, 0.9], [40, 0]);

  return (
    <section ref={ref} className={s.portrait} aria-labelledby="v1-studio">
      <div className={s.portraitSticky}>
        <motion.div className={s.portraitCadre} style={{ clipPath }}>
          <motion.div className={s.remplir} style={{ scale }}>
            <Image
              src="/images/cindy-portrait-beige.webp"
              alt="Portrait de Cindy Lixivel, architecte d’intérieur et fondatrice de Studio Lixivel"
              fill
              sizes="100vw"
            />
          </motion.div>
        </motion.div>
        <motion.h2 id="v1-studio" className={s.portraitNom} style={{ opacity: nomOp }}>
          <motion.span style={{ x: xG }}>Le</motion.span>
          <motion.span style={{ x: xD }}>studio</motion.span>
        </motion.h2>
        <motion.div className={s.portraitTexte} style={{ opacity: texte, y: texteY }}>
          <span>{STUDIO}</span>
          <Link href="/le-studio" className="link">
            Découvrir le studio
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- Avis (pda) */
function Avis({ avis }: { avis: DonneesProto["avis"] }) {
  const [i, setI] = useState(0);
  const a = avis[i];
  const aller = (n: number) => setI((n + avis.length) % avis.length);

  return (
    <section className={s.avis} aria-labelledby="v1-avis" data-sans-reveal>
      <div className={s.avisGauche}>
        <h2 id="v1-avis" className={s.avisLabel}>
          Ils nous ont confié leur intérieur
        </h2>
        <div className={s.avisPhoto}>
          <AnimatePresence initial={false}>
            <motion.div
              key={a.apres}
              className={s.remplir}
              initial={{ clipPath: "inset(100% 0 0 0)", scale: 1.2 }}
              animate={{ clipPath: "inset(0% 0 0 0)", scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            >
              <Image src={a.apres} alt="" fill sizes="300px" />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <div className={s.avisDroite}>
        <div className={s.avisNav}>
          <span className={s.avisCompteur}>
            {String(i + 1).padStart(2, "0")} — {String(avis.length).padStart(2, "0")}
          </span>
          <button type="button" onClick={() => aller(i - 1)}>
            Précédent
          </button>
          <button type="button" onClick={() => aller(i + 1)}>
            Suivant
          </button>
        </div>
        <AnimatePresence mode="wait">
          <motion.blockquote
            key={i}
            className={s.citation}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <p>{a.texte}</p>
            <footer>
              <strong>{a.nom}</strong>
              <span>{a.contexte}</span>
            </footer>
          </motion.blockquote>
        </AnimatePresence>
      </div>
    </section>
  );
}

