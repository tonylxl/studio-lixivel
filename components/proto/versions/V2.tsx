"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useTransform, type MotionValue } from "motion/react";
import TexteRoule from "@/components/TexteRoule";
import { rdvHref } from "@/lib/site";
import type { DonneesProto } from "./donnees";
import { STUDIO } from "./textes";
import { useProgres } from "@/lib/useProgres";
import s from "./v2.module.css";

/**
 * Version 2 · « Couleurs » (inspiration the1.amsterdam) :
 * projets sur blocs de couleur dès l'ouverture, processus en panneaux de couleur qui s'empilent avec de très grands
 * chiffres, phrase qui se colore au défilement, bandeau de photos dont celle du centre s'ouvre en plein écran,
 * formules en colonnes de couleur qui s'élargissent, avis qui défilent.
 */
export default function V2({ d }: { d: DonneesProto }) {
  return (
    <div className={s.page}>
      <Ouverture projets={d.projets} />
      <Phrase texte="Plus de 300 projets imaginés pour des intérieurs élégants, chaleureux et fonctionnels, à Rouen, partout en France et au-delà." />
      <Panneaux etapes={d.etapes} />
      <Bandeau projets={d.projets} />
      <Colonnes services={d.services} />
      <Defile avis={d.avis} />
    </div>
  );
}

/* ------------------------------------------------- Ouverture : blocs de couleur */
function Ouverture({ projets }: { projets: DonneesProto["projets"] }) {
  const ref = useRef<HTMLElement>(null);
  const p = useProgres(ref, ["start start", "end start"]);
  return (
    <section ref={ref} className={s.ouverture} data-sans-reveal>
      <ul className={s.cartes}>
        {projets.map((pr, i) => (
          <Carte key={pr.slug} pr={pr} i={i} p={p} />
        ))}
      </ul>
      <h1 className={s.titre}>
        <span className={s.ligne}>
          <span style={{ animationDelay: "0.5s" }}>Architecte d’intérieur,</span>
        </span>
        <span className={s.ligne}>
          <span style={{ animationDelay: "0.6s" }}>des lieux qui vous racontent.</span>
        </span>
      </h1>
    </section>
  );
}

function Carte({ pr, i, p }: { pr: DonneesProto["projets"][number]; i: number; p: MotionValue<number> }) {
  // Chaque carte remonte à sa vitesse quand on quitte l'ouverture.
  const y = useTransform(p, [0, 1], [0, -120 - i * 70]);
  return (
    <motion.li className={s.carte} style={{ y, animationDelay: `${i * 0.08}s` }}>
      <Link href={`/projets/${pr.slug}`}>
        <span className={s.carteBloc} style={{ background: pr.couleur }}>
          <span className={s.cartePhoto}>
            <Image src={pr.cover} alt={pr.coverAlt} fill sizes="20vw" quality={85} />
          </span>
        </span>
        <span className={s.carteNom}>
          {pr.titre} <i style={{ background: pr.couleur }} />
        </span>
        <span className={s.carteLieu}>
          {pr.ville} · {pr.annee}
        </span>
      </Link>
    </motion.li>
  );
}

/* ----------------------------------------------- Phrase qui se colore (the1) */
function Phrase({ texte }: { texte: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const p = useProgres(ref, ["start 0.85", "end 0.45"]);
  const mots = texte.split(" ");
  return (
    <section className={s.phraseZone} data-sans-reveal>
      <p ref={ref} className={s.phrase}>
        {mots.map((m, i) => (
          <Mot key={i} p={p} debut={i / mots.length} fin={(i + 1) / mots.length}>
            {m}
          </Mot>
        ))}
      </p>
    </section>
  );
}

function Mot({ p, debut, fin, children }: { p: MotionValue<number>; debut: number; fin: number; children: string }) {
  const opacity = useTransform(p, [debut, fin], [0.18, 1]);
  return (
    <>
      <motion.span style={{ opacity }}>{children}</motion.span>{" "}
    </>
  );
}

/* --------------------------- Processus : panneaux de couleur empilés (the1) */
function Panneaux({ etapes }: { etapes: DonneesProto["etapes"] }) {
  const ref = useRef<HTMLElement>(null);
  const p = useProgres(ref, ["start start", "end end"]);
  const question = "Comment ça se passe ?";
  const lettres = question.split("");
  return (
    <section ref={ref} className={s.panneaux} aria-labelledby="v2-process" data-sans-reveal>
      <div className={s.panneauxSticky}>
        <h2 id="v2-process" className={s.question} aria-label={question}>
          {lettres.map((l, i) => (
            <Lettre key={i} p={p} a={(i / lettres.length) * 0.12}>
              {l}
            </Lettre>
          ))}
        </h2>
        {etapes.map((e, i) => (
          <Panneau key={e.titre} e={e} i={i} n={etapes.length} p={p} />
        ))}
      </div>
    </section>
  );
}

function Lettre({ p, a, children }: { p: MotionValue<number>; a: number; children: string }) {
  const opacity = useTransform(p, [a, a + 0.01], [0, 1]);
  return (
    <motion.span style={{ opacity }} aria-hidden>
      {children}
    </motion.span>
  );
}

const BANDE = 3.2; // largeur (vw) de la bande laissée par chaque panneau

function Panneau({ e, i, n, p }: { e: DonneesProto["etapes"][number]; i: number; n: number; p: MotionValue<number> }) {
  // Le 1er panneau monte du bas, les suivants arrivent de la droite et laissent une bande du précédent.
  const debut = 0.15 + (i * 0.75) / n;
  const fin = debut + 0.7 / n;
  const x = useTransform(p, [debut, fin], i === 0 ? ["0vw", "0vw"] : ["100vw", `${i * BANDE}vw`]);
  const y = useTransform(p, [debut, fin], i === 0 ? ["100%", "0%"] : ["0%", "0%"]);
  const numY = useTransform(p, [debut, fin], ["30%", "0%"]);
  const fonce = e.couleur === "ardoise";
  return (
    <motion.div className={s.panneau} style={{ x, y, background: e.fond, zIndex: i + 1 }} data-fonce={fonce || undefined}>
      <motion.span className={s.panneauNum} style={{ y: numY }} aria-hidden>
        {i + 1}
      </motion.span>
      <div className={s.panneauTexte}>
        <h3>{e.titre}</h3>
        <p>{e.texte}</p>
      </div>
    </motion.div>
  );
}

/* ------------------- Bandeau de photos : celle du centre s'ouvre en plein écran */
function Bandeau({ projets }: { projets: DonneesProto["projets"] }) {
  const ref = useRef<HTMLElement>(null);
  const p = useProgres(ref, ["start start", "end end"]);
  const t = useTransform(p, [0.1, 0.65], [0, 1]);
  const clipPath = useTransform(t, (v) => `inset(${(1 - v) * 34}% ${(1 - v) * 41}% ${(1 - v) * 34}% ${(1 - v) * 41}% round ${(1 - v) * 12}px)`);
  const scale = useTransform(t, [0, 1], [1.5, 1]);
  const texte = useTransform(p, [0.7, 0.85], [0, 1]);
  const photos = projets.flatMap((pr) => pr.photos.filter((x) => x !== pr.cover).slice(0, 1)).slice(0, 4);
  const cotes = [photos[0], photos[1], null, photos[2], photos[3]];

  return (
    <section ref={ref} className={s.bandeau} aria-labelledby="v2-studio">
      <div className={s.bandeauSticky}>
        {cotes.map((src, i) =>
          src ? <PhotoCote key={i} src={src} i={i} t={t} /> : null,
        )}
        <motion.div className={s.bandeauCentre} style={{ clipPath }}>
          <motion.div className={s.remplir} style={{ scale }}>
            <Image
              src="/images/cindy-portrait-beige.webp"
              alt="Portrait de Cindy Lixivel, architecte d’intérieur et fondatrice de Studio Lixivel"
              fill
              sizes="100vw"
            />
          </motion.div>
        </motion.div>
        <motion.div className={s.bandeauTexte} style={{ opacity: texte }}>
          <h2 id="v2-studio">Le studio</h2>
          <p>{STUDIO}</p>
          <Link href="/le-studio" className="link">
            Découvrir le studio
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

function PhotoCote({ src, i, t }: { src: string; i: number; t: MotionValue<number> }) {
  const sens = i - 2;
  const x = useTransform(t, [0, 1], ["0vw", `${sens * 70}vw`]);
  return (
    <motion.div className={s.bandeauPhoto} style={{ left: `calc(50% + ${sens * 19.5}vw - 9vw)`, x }}>
      <Image src={src} alt="" fill sizes="18vw" />
    </motion.div>
  );
}

/* --------------------------------- Formules : colonnes de couleur (the1) */
const FONDS_FORMULES = ["var(--sauge)", "var(--fond-rose)", "var(--moutarde)", "var(--fond-lin)"];

function Colonnes({ services }: { services: DonneesProto["services"] }) {
  const [actif, setActif] = useState(0);
  return (
    <section className={s.colonnesZone} aria-labelledby="v2-services" data-sans-reveal>
      <div className={s.colonnesTete}>
        <h2 id="v2-services">Services</h2>
        <p>Quatre formules, de la plus légère à la plus complète. Survolez pour comparer.</p>
      </div>
      <div className={s.colonnes}>
        {services.map((f, i) => (
          <Link
            key={f.slug}
            href={f.href}
            className={s.colonne}
            data-actif={actif === i || undefined}
            onMouseEnter={() => setActif(i)}
            onFocus={() => setActif(i)}
            style={{ background: FONDS_FORMULES[i % FONDS_FORMULES.length] }}
          >
            <span className={s.colonneNum}>{i + 1}</span>
            <span className={s.colonneTitreVertical}>{f.titre}</span>
            <span className={s.colonneContenu}>
              <span className={s.colonnePhoto} data-plan={f.plan || undefined}>
                <Image src={f.image} alt="" fill sizes="40vw" />
              </span>
              <span className={s.colonneTitre}>{f.titre}</span>
              <span className={s.colonneResume}>{f.resume}</span>
              <span className={s.colonnePrix}>
                {f.prefixe && <small>{f.prefixe} </small>}
                {f.prix}
                <small> · {f.modalite}</small>
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ----------------------------------------------------- Avis qui défilent */
function Defile({ avis }: { avis: DonneesProto["avis"] }) {
  const fonds = ["var(--fond-rose)", "var(--sauge)", "var(--fond-lin)", "var(--moutarde)"];
  const liste = [...avis, ...avis];
  return (
    <section className={s.defileZone} aria-labelledby="v2-avis">
      <div className={s.defileTete}>
        <h2 id="v2-avis">Ils en parlent mieux que nous</h2>
        <Link href={rdvHref("proto-v2")} className="btn">
          <TexteRoule>Prendre rendez-vous</TexteRoule>
        </Link>
      </div>
      <div className={s.defile} data-sans-reveal>
        <ul>
          {liste.map((a, i) => (
            <li key={i} style={{ background: fonds[i % fonds.length] }} aria-hidden={i >= avis.length || undefined}>
              <span className={s.defileTexte}>«&nbsp;{a.texte}&nbsp;»</span>
              <span className={s.defileNom}>
                <strong>{a.nom}</strong> · {a.contexte}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
