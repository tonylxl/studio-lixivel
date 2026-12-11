"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useMotionValueEvent, useTransform, type MotionValue } from "motion/react";
import type { DonneesProto } from "./donnees";
import { INTRO } from "./textes";
import { useProgres } from "@/lib/useProgres";
import s from "./v3.module.css";

/**
 * Version 3 · « Plein écran » (mélange pda.archi + the1.amsterdam, plus cinéma) :
 * mosaïque de photos dans laquelle on plonge jusqu'à la photo centrale en plein écran, projets qui défilent
 * à l'horizontale, formules en écran partagé (panneau de couleur collant), cercle de couleur qui s'ouvre sur le
 * processus, avis en cartes qui s'empilent.
 */
export default function V3({ d }: { d: DonneesProto }) {
  return (
    <div className={s.page}>
      <Plongee projets={d.projets} />
      <Horizontal projets={d.projets} />
      <Partage services={d.services} />
      <Cercle etapes={d.etapes} />
      <Pile avis={d.avis} />
    </div>
  );
}

/* --------------------------------------------- Plongée dans la mosaïque */
/** Mosaïque 5 × 3 (la case du milieu est la photo qui finira en plein écran). */
function Plongee({ projets }: { projets: DonneesProto["projets"] }) {
  const ref = useRef<HTMLElement>(null);
  const p = useProgres(ref, ["start start", "end end"]);
  const scale = useTransform(p, [0, 0.7], [1, 5.2]);
  const top = useTransform(p, [0, 0.5], ["42%", "50%"]);
  const titreOp = useTransform(p, [0, 0.25], [1, 0]);
  const titreY = useTransform(p, [0, 0.25], [0, -60]);
  const legendeOp = useTransform(p, [0.75, 0.9], [0, 1]);
  const toutes = projets.flatMap((pr) => [pr.cover, ...pr.photos.filter((x) => x !== pr.cover)]);
  const centre = projets[0];
  const cases = Array.from({ length: 15 }, (_, i) => (i === 7 ? centre.cover : toutes[(i * 3 + 1) % toutes.length]));

  return (
    <section ref={ref} className={s.plongee} data-sans-reveal>
      <div className={s.plongeeSticky}>
        <motion.div className={s.mosaique} style={{ scale, top }}>
          {cases.map((src, i) => (
            <div key={i} className={s.case} data-centre={i === 7 || undefined}>
              <Image src={src} alt="" fill sizes={i === 7 ? "100vw" : "20vw"} quality={i === 7 ? 90 : 70} priority={i === 7} />
            </div>
          ))}
        </motion.div>
        <motion.h1 className={s.plongeeTitre} style={{ opacity: titreOp, y: titreY }}>
          Architecte d’intérieur,
          <br />
          des lieux qui vous racontent.
        </motion.h1>
        <motion.div className={s.plongeeLegende} style={{ opacity: legendeOp }}>
          <p>{INTRO}</p>
          <Link href="/le-studio" className="link">
            En savoir plus sur le studio
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

/* --------------------------------------------- Projets à l'horizontale */
function Horizontal({ projets }: { projets: DonneesProto["projets"] }) {
  const ref = useRef<HTMLElement>(null);
  const piste = useRef<HTMLDivElement>(null);
  const [largeur, setLargeur] = useState(0);
  const p = useProgres(ref, ["start start", "end end"]);
  useEffect(() => {
    const maj = () => piste.current && setLargeur(piste.current.scrollWidth - window.innerWidth);
    maj();
    addEventListener("resize", maj);
    return () => removeEventListener("resize", maj);
  }, []);
  const x = useTransform(p, [0.05, 0.95], [0, -largeur]);
  const barre = useTransform(p, [0.05, 0.95], [0, 1]);
  const [n, setN] = useState(1);
  useMotionValueEvent(p, "change", (v) => setN(Math.min(projets.length, Math.max(1, Math.ceil(((v - 0.05) / 0.9) * projets.length + 0.01)))));

  return (
    <section ref={ref} className={s.horizontal} style={{ height: `${projets.length * 80 + 100}vh` }} aria-labelledby="v3-projets">
      <div className={s.horizontalSticky}>
        <div className={s.horizontalTete} data-sans-reveal>
          <h2 id="v3-projets">Projets sélectionnés</h2>
          <span className={s.horizontalCompteur}>
            {String(n).padStart(2, "0")} / {String(projets.length).padStart(2, "0")}
          </span>
          <Link href="/projets" className="link">
            Voir tous les projets
          </Link>
        </div>
        <motion.div ref={piste} className={s.piste} style={{ x }}>
          {projets.map((pr, i) => (
            <CarteH key={pr.slug} pr={pr} i={i} p={p} total={projets.length} />
          ))}
        </motion.div>
        <div className={s.barre}>
          <motion.span style={{ scaleX: barre }} />
        </div>
      </div>
    </section>
  );
}

function CarteH({ pr, i, p, total }: { pr: DonneesProto["projets"][number]; i: number; p: MotionValue<number>; total: number }) {
  // Parallaxe interne : la photo glisse moins vite que la carte.
  const centre = 0.05 + ((i + 0.5) / total) * 0.9;
  const xImg = useTransform(p, [centre - 0.4, centre + 0.4], ["-12%", "12%"]);
  return (
    <Link href={`/projets/${pr.slug}`} className={s.carteH} data-large={i % 2 === 0 || undefined}>
      <span className={s.carteHPhoto}>
        <motion.span className={s.carteHImg} style={{ x: xImg }}>
          <Image src={pr.cover} alt={pr.coverAlt} fill sizes="60vw" quality={90} />
        </motion.span>
      </span>
      <span className={s.carteHInfo} style={{ background: pr.couleur }} data-fonce={pr.fonce || undefined}>
        <span className={s.carteHNum}>{String(i + 1).padStart(2, "0")}</span>
        <span className={s.carteHTitre}>{pr.titre}</span>
        <span>{pr.sousTitre}</span>
        <span className={s.carteHLieu}>
          {pr.ville} · {pr.annee}
        </span>
      </span>
    </Link>
  );
}

/* ------------------------------------------ Formules en écran partagé */
const FONDS = ["var(--sauge)", "var(--fond-rose)", "var(--moutarde)", "var(--fond-lin)"];

function Partage({ services }: { services: DonneesProto["services"] }) {
  const [actif, setActif] = useState(0);
  const blocs = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActif(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    blocs.current.forEach((b) => b && io.observe(b));
    return () => io.disconnect();
  }, []);

  return (
    <section className={s.partage} aria-labelledby="v3-services">
      <div className={s.partageGauche} style={{ background: FONDS[actif % FONDS.length] }} aria-hidden>
        {services.map((f, i) => (
          <div key={f.slug} className={s.partagePhoto} data-actif={actif === i || undefined} data-plan={f.plan || undefined} style={{ aspectRatio: f.ratio }}>
            <Image src={f.image} alt="" fill sizes="40vw" />
          </div>
        ))}
        <span className={s.partageNumGeant} data-sans-reveal>
          {actif + 1}
        </span>
      </div>
      <div className={s.partageDroite}>
        <h2 id="v3-services" className={s.partageTitre}>
          Services
        </h2>
        {services.map((f, i) => (
          <div
            key={f.slug}
            ref={(el) => {
              blocs.current[i] = el;
            }}
            data-i={i}
            className={s.partageBloc}
            data-actif={actif === i || undefined}
          >
            <span className={s.partageNum}>{f.numero}</span>
            <h3>{f.titre}</h3>
            <p>{f.resume}</p>
            <span className={s.partagePrix}>
              {f.prefixe && <small>{f.prefixe} </small>}
              {f.prix}
            </span>
            <span className={s.partageModalite}>{f.modalite}</span>
            <Link href={f.href} className="link">
              Voir la formule
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------- Cercle qui s'ouvre (the1) */
function Cercle({ etapes }: { etapes: DonneesProto["etapes"] }) {
  const ref = useRef<HTMLElement>(null);
  const p = useProgres(ref, ["start start", "end end"]);
  const r = useTransform(p, [0, 0.35], [0, 75]);
  const clipPath = useTransform(r, (v) => `circle(${v}% at 50% 50%)`);
  const titreScale = useTransform(p, [0, 0.35], [0.6, 1]);
  return (
    <section ref={ref} className={s.cercle} aria-labelledby="v3-process">
      <div className={s.cercleSticky}>
        <motion.div className={s.cercleFond} style={{ clipPath }}>
          <motion.h2 id="v3-process" className={s.cercleTitre} style={{ scale: titreScale }}>
            Quatre étapes, du questionnaire à la remise des clés.
          </motion.h2>
          <ol className={s.etapes}>
            {etapes.map((e, i) => (
              <Etape key={e.titre} e={e} i={i} p={p} />
            ))}
          </ol>
        </motion.div>
      </div>
    </section>
  );
}

function Etape({ e, i, p }: { e: DonneesProto["etapes"][number]; i: number; p: MotionValue<number> }) {
  const a = 0.4 + i * 0.12;
  const y = useTransform(p, [a, a + 0.15], [120, 0]);
  const opacity = useTransform(p, [a, a + 0.1], [0, 1]);
  const rotate = useTransform(p, [a, a + 0.15], [i % 2 ? 6 : -6, 0]);
  return (
    <motion.li className={s.etape} style={{ y, opacity, rotate, background: e.fond }} data-fonce={e.couleur === "ardoise" || undefined}>
      <span className={s.etapeNum}>{i + 1}</span>
      <h3>{e.titre}</h3>
      <p>{e.texte}</p>
    </motion.li>
  );
}

/* ----------------------------------------- Avis en cartes empilées */
function Pile({ avis }: { avis: DonneesProto["avis"] }) {
  const fonds = ["var(--fond-rose)", "var(--sauge)", "var(--fond-lin)", "var(--moutarde)"];
  return (
    <section className={s.pile} aria-labelledby="v3-avis">
      <h2 id="v3-avis" className={s.pileTitre}>
        Ce qu’ils en disent
      </h2>
      {avis.map((a, i) => (
        <CartePile key={i} a={a} i={i} n={avis.length} fond={fonds[i % fonds.length]} />
      ))}
    </section>
  );
}

function CartePile({ a, i, n, fond }: { a: DonneesProto["avis"][number]; i: number; n: number; fond: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const p = useProgres(ref, ["start start", "end start"]);
  const scale = useTransform(p, [0, 1], [1, i === n - 1 ? 1 : 0.9]);
  const voile = useTransform(p, [0, 1], [0, i === n - 1 ? 0 : 0.25]);
  return (
    <div ref={ref} className={s.pileCase} style={{ paddingTop: `calc(12vh + ${i * 28}px)` }}>
      <motion.article className={s.pileCarte} style={{ background: fond, scale }}>
        <div className={s.pilePhoto}>
          <Image src={a.apres} alt="" fill sizes="40vw" />
        </div>
        <div className={s.pileTexte}>
          <p>«&nbsp;{a.texte}&nbsp;»</p>
          <span>
            <strong>{a.nom}</strong> · {a.contexte}
          </span>
        </div>
        <motion.span className={s.pileVoile} style={{ opacity: voile }} />
      </motion.article>
    </div>
  );
}
