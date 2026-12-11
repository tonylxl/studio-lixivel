"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "motion/react";
import { NAV, SITE, rdvHref } from "@/lib/site";
import { useProgres } from "@/lib/useProgres";
import FooterStool from "@/components/FooterStool";
import TexteRoule from "@/components/TexteRoule";
import styles from "./FooterLab.module.css";
import GeantPlus, { FONDS, INTERACTIONS, type Fond, type Inter } from "./GeantPlus";

/**
 * Proto : labo du pied de page (hors menu, noindex). Une fausse fin de page, puis la version choisie
 * dans le panneau en bas à droite ; « Actuel » = le footer en ligne, pour comparer. Choix gardé dans l'adresse (#v=…).
 * Mêmes contenus partout : rendez-vous, navigation, contact, réseaux, villes, mentions.
 */

type Ville = { slug: string; nom: string };

const VERSIONS = [
  { id: "geantplus", nom: "Géant +", info: "" },
  { id: "actuel", nom: "Actuel", info: "Le footer en ligne : bandeau rose « Prenons rendez-vous », puis navigation, tabouret qui tourne au centre et mentions à droite." },
  { id: "rideau", nom: "Rideau", info: "La page remonte comme un rideau (coins arrondis) et découvre un footer bordeaux posé dessous, qui glisse légèrement. « Studio Lixivel » en très grand en bas." },
  { id: "geant", nom: "Nom géant", info: "Footer blanc et aéré, colonnes d’infos, et « Studio Lixivel » qui occupe toute la largeur : les lettres montent une à une, le tabouret tourne entre les deux mots." },
  { id: "arches", nom: "Arches", info: "Rappel du hero : les trois arches rose / moutarde / sauge montent du bas au fil du défilement, avec leur objet ton sur ton. Survol = l’arche s’élargit." },
  { id: "cercle", nom: "Cercle", info: "« Un projet en tête ? » puis un cercle bordeaux s’ouvre depuis le centre jusqu’à remplir l’écran, avec « Prenons rendez-vous » en grand. Infos sur bordeaux." },
  { id: "carte", nom: "Carte", info: "Le footer est une grande carte rose arrondie, posée avec une marge, qui grandit en arrivant. Un grand tabouret dépasse en bas à droite et tourne." },
  { id: "defilant", nom: "Défilant", info: "Bandeau « Prenons rendez-vous » qui défile en continu (plus vite quand on fait défiler la page, dans le sens du défilement). Tout le bandeau est cliquable, une pastille suit la souris." },
] as const;

type V = (typeof VERSIONS)[number]["id"];

export default function FooterLab({ villes, actuel }: { villes: Ville[]; actuel: ReactNode }) {
  const [v, setV] = useState<V>("geantplus");
  const [inter, setInter] = useState<Inter>("aimant");
  const [fond, setFond] = useState<Fond>("rose");
  const [panneau, setPanneau] = useState(true);
  const fin = useRef<HTMLDivElement>(null);
  const premier = useRef(true);

  useEffect(() => {
    const q = new URLSearchParams(window.location.hash.slice(1));
    const h = q.get("v");
    if (h && VERSIONS.some((x) => x.id === h)) setV(h as V);
    const i = q.get("i");
    if (i && INTERACTIONS.some((x) => x.id === i)) setInter(i as Inter);
    const c = q.get("c");
    if (c && c in FONDS) setFond(c as Fond);
  }, []);

  useEffect(() => {
    history.replaceState(null, "", v === "geantplus" ? `#v=${v}&i=${inter}&c=${fond}` : `#v=${v}`);
  }, [v, inter, fond]);

  useEffect(() => {
    if (premier.current) {
      premier.current = false;
      return;
    }
    // On se replace juste avant le footer pour voir son arrivée.
    const el = fin.current;
    if (el) window.scrollTo({ top: el.offsetTop + el.offsetHeight - window.innerHeight * 0.75, behavior: "instant" });
  }, [v]);

  const version = VERSIONS.find((x) => x.id === v)!;

  return (
    <div className={styles.lab} data-v={v} data-sans-reveal>
      {/* Fausse fin de page */}
      <main id="contenu" ref={fin} className={styles.page}>
        <div className={styles.pageHaut}>
          <h1 className="t-hero">Labo du footer</h1>
          <p className={`t-intro ${styles.pageTexte}`}>
            Une fausse fin de page pour voir arriver chaque version. Choisissez-en une dans le panneau en bas à droite, puis faites défiler.
          </p>
        </div>
        <div className={styles.pagePhoto}>
          <Image src="/images/bureau.jpg" alt="" fill sizes="100vw" style={{ objectFit: "cover" }} />
        </div>
        <div className={styles.pageBas}>
          <h2 className="t-section">Dernière section de la page</h2>
          <p className={`t-corps c-2 ${styles.pageTexte}`}>
            Ici se termine le contenu : FAQ, avis, fil Instagram… Le footer prend le relais avec la prise de rendez-vous et les infos du studio.
          </p>
        </div>
      </main>

      {v === "geantplus" && (
        <GeantPlus
          fond={fond}
          inter={inter}
          infos={<Infos villes={villes} className={styles.infosGeant} />}
          bouton={(clair) => <BoutonRdv clair={clair} source="footer" />}
        />
      )}
      {v === "actuel" && actuel}
      {v === "rideau" && <Rideau villes={villes} />}
      {v === "geant" && <Geant villes={villes} />}
      {v === "arches" && <Arches villes={villes} />}
      {v === "cercle" && <Cercle villes={villes} />}
      {v === "carte" && <Carte villes={villes} />}
      {v === "defilant" && <Defilant villes={villes} />}

      <aside className={styles.panneau} aria-label="Réglages du footer">
        <button type="button" className={styles.panneauBtn} onClick={() => setPanneau((p) => !p)}>
          {panneau ? "Masquer" : "Footer"}
        </button>
        {panneau && (
          <div className={styles.panneauCorps}>
            <div className={styles.choix}>
              {VERSIONS.map((x) => (
                <button key={x.id} type="button" className={styles.choixBtn} data-actif={x.id === v ? "" : undefined} onClick={() => setV(x.id)}>
                  {x.nom}
                </button>
              ))}
            </div>
            {v === "geantplus" ? (
              <>
                <p className={styles.sousTitre}>Interaction à la souris</p>
                <div className={styles.choix}>
                  {INTERACTIONS.map((x) => (
                    <button key={x.id} type="button" className={styles.choixBtn} data-actif={x.id === inter ? "" : undefined} onClick={() => setInter(x.id)}>
                      {x.nom}
                    </button>
                  ))}
                </div>
                <p className={styles.sousTitre}>Fond</p>
                <div className={styles.choix}>
                  {(Object.keys(FONDS) as Fond[]).map((k) => (
                    <button key={k} type="button" className={styles.choixBtn} data-actif={k === fond ? "" : undefined} onClick={() => setFond(k)}>
                      <span className={styles.pastille} style={{ background: FONDS[k].fond }} />
                      {FONDS[k].nom}
                    </button>
                  ))}
                </div>
                <p className={styles.info}>{INTERACTIONS.find((x) => x.id === inter)!.info}</p>
              </>
            ) : (
              <p className={styles.info}>{version.info}</p>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}

/* ---------- Contenus communs ---------- */

function BoutonRdv({ clair = false, source }: { clair?: boolean; source: string }) {
  return (
    <Link href={rdvHref(source)} className={`btn ${clair ? "btn--rose" : ""}`}>
      <TexteRoule>Prendre rendez-vous</TexteRoule>
    </Link>
  );
}

/** Colonnes d'infos : navigation, contact, réseaux, mentions ; puis villes et ©. */
function Infos({ villes, className = "" }: { villes: Ville[]; className?: string }) {
  return (
    <div className={`${styles.infos} ${className}`}>
      <nav aria-label="Navigation du pied de page" className={styles.col}>
        <p className={styles.colTitre}>Le site</p>
        <ul className={styles.nav}>
          {NAV.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className={styles.lien}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className={styles.col}>
        <p className={styles.colTitre}>Le studio</p>
        <address className={styles.liste}>
          <span>{SITE.ville}</span>
          <span>{SITE.zone}</span>
          <a href={`mailto:${SITE.email}`} className={styles.lien}>
            {SITE.email}
          </a>
        </address>
      </div>
      <div className={styles.col}>
        <p className={styles.colTitre}>Suivre</p>
        <ul className={styles.liste}>
          <li>
            <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className={styles.lien}>
              Instagram
            </a>
          </li>
          <li>
            <a href={SITE.tiktok} target="_blank" rel="noopener noreferrer" className={styles.lien}>
              TikTok
            </a>
          </li>
        </ul>
      </div>
      <div className={styles.col}>
        <p className={styles.colTitre}>Infos</p>
        <ul className={styles.liste}>
          <li>
            <Link href="/architecte-interieur" className={styles.lien}>
              Zones d’intervention
            </Link>
          </li>
          <li>
            <Link href="/mentions-legales" className={styles.lien}>
              Mentions légales
            </Link>
          </li>
          <li>
            <Link href="/cgv" className={styles.lien}>
              CGV
            </Link>
          </li>
        </ul>
      </div>
      <div className={styles.basInfos}>
        <nav aria-label="Architecte d’intérieur par ville" className={styles.villes}>
          <span>Architecte d’intérieur à</span>{" "}
          {villes.map((v, i) => (
            <Fragment key={v.slug}>
              {i > 0 && ", "}
              <Link href={`/architecte-interieur/${v.slug}`} className={styles.lien}>
                {v.nom}
              </Link>
            </Fragment>
          ))}
        </nav>
        <p className={styles.copy}>© Studio Lixivel {new Date().getFullYear()}</p>
      </div>
    </div>
  );
}

/** Mot dont les lettres montent une à une dans leur masque quand il entre à l'écran. */
function LettresQuiMontent({ texte, delai = 0 }: { texte: string; delai?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.span className={styles.mot} initial="cache" whileInView="vu" viewport={{ once: true, margin: "0px 0px -5% 0px" }} aria-label={texte}>
      {[...texte].map((c, i) => (
        <span key={i} className={styles.lettreMasque} aria-hidden>
          <motion.span
            style={{ display: "inline-block" }}
            variants={{
              cache: reduce ? { y: 0 } : { y: "110%" },
              vu: { y: 0, transition: { duration: 1, delay: delai + i * 0.045, ease: [0.22, 1, 0.36, 1] } },
            }}
          >
            {c}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

/* ---------- 1. Rideau ---------- */

function Rideau({ villes }: { villes: Ville[] }) {
  const espace = useRef<HTMLDivElement>(null);
  const p = useProgres(espace, ["start end", "end end"]);
  const y = useTransform(p, [0, 1], ["-30%", "0%"]);
  const voile = useTransform(p, [0, 0.8], [0.45, 0]);

  return (
    <>
      <div ref={espace} className={styles.rideauEspace} aria-hidden />
      <footer className={styles.rideau} data-footer data-cta-clair>
        <motion.div className={styles.rideauIn} style={{ y }}>
          <div className={styles.rideauHaut}>
            <h2 className={`t-hero ${styles.rideauTitre}`}>
              Un projet en tête ?
              <br />
              Prenons rendez-vous.
            </h2>
            <div className={styles.rideauAction}>
              <p className="t-serre">Questionnaire en 5 minutes, nous vous recontactons sous 48 h.</p>
              <BoutonRdv clair source="footer" />
            </div>
          </div>
          <Infos villes={villes} className={styles.infosClair} />
          <p className={styles.rideauNom} aria-hidden>
            Studio Lixivel
          </p>
        </motion.div>
        <motion.span className={styles.rideauVoile} style={{ opacity: voile }} aria-hidden />
      </footer>
    </>
  );
}

/* ---------- 2. Nom géant ---------- */

function Geant({ villes }: { villes: Ville[] }) {
  return (
    <footer className={styles.geant} data-footer>
      <div className={styles.geantHaut}>
        <div>
          <h2 className="t-hero">
            Un projet en tête ?
            <br />
            Prenons rendez-vous.
          </h2>
          <div className={styles.geantAction}>
            <BoutonRdv source="footer" />
          </div>
        </div>
        <Infos villes={villes} className={styles.infosGeant} />
      </div>
      <div className={styles.geantNom} role="img" aria-label="Studio Lixivel">
        <LettresQuiMontent texte="Studio" />
        <span className={styles.geantTabouret} aria-hidden>
          <FooterStool className={styles.geantStool} />
        </span>
        <LettresQuiMontent texte="Lixivel" delai={0.25} />
      </div>
    </footer>
  );
}

/* ---------- 3. Arches ---------- */

const ARCHES = [
  { fond: "#f7dddf", objet: "#e0b8bb", forme: "tabouret", h: "82%" },
  { fond: "#fcc976", objet: "#d29e59", forme: "fauteuil", h: "100%" },
  { fond: "#bcd4b4", objet: "#91ac9f", forme: "lampe", h: "70%" },
] as const;

function Arches({ villes }: { villes: Ville[] }) {
  const ref = useRef<HTMLElement>(null);
  const p = useProgres(ref, ["start end", "end end"]);

  return (
    <footer className={styles.archesFooter} data-footer>
      <section ref={ref} className={styles.archesScene}>
        <div className={styles.archesTexte}>
          <h2 className="t-hero">
            Un projet en tête ?
            <br />
            Prenons rendez-vous.
          </h2>
          <p className={`t-serre ${styles.archesSous}`}>
            Répondez au questionnaire en 5 minutes : vos envies, vos contraintes, votre budget. Nous vous recontactons sous 48 h.
          </p>
          <BoutonRdv source="footer" />
        </div>
        <div className={styles.archesRang} aria-hidden>
          {ARCHES.map((a, n) => (
            <Arche key={a.forme} p={p} n={n} {...a} />
          ))}
        </div>
      </section>
      <Infos villes={villes} className={styles.infosArches} />
    </footer>
  );
}

function Arche({ p, n, fond, objet, forme, h }: { p: MotionValue<number>; n: number; fond: string; objet: string; forme: string; h: string }) {
  const y = useTransform(p, [0.15 + n * 0.1, 0.75 + n * 0.08], ["100%", "0%"]);
  const rotate = useTransform(p, [0.3 + n * 0.1, 1], [-14, 8]);
  return (
    <motion.div className={styles.arche} style={{ y, background: fond, height: h }}>
      <motion.span className={styles.archeObjet} data-forme={forme} style={{ background: objet, rotate }} />
    </motion.div>
  );
}

/* ---------- 4. Cercle ---------- */

function Cercle({ villes }: { villes: Ville[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const p = useProgres(ref, ["start start", "end end"]);
  const rayon = useTransform(p, [0, 0.65], [0, 80]);
  const clip = useTransform(rayon, (r) => `circle(${r}% at 50% 55%)`);
  const scale = useTransform(p, [0.35, 0.85], [0.85, 1]);
  const opacite = useTransform(p, [0.35, 0.7], [0, 1]);
  const avantOpacite = useTransform(p, [0, 0.3], [1, 0]);

  return (
    <footer className={styles.cercleFooter} data-footer data-cta-clair>
      <div ref={ref} className={styles.cercleScene}>
        <div className={styles.cercleColle}>
          <motion.p className={`t-hero ${styles.cercleAvant}`} style={{ opacity: avantOpacite }}>
            Un projet en tête ?
          </motion.p>
          <motion.div className={styles.cercleDisque} style={{ clipPath: clip }}>
            <motion.div className={styles.cercleTexte} style={{ scale, opacity: opacite }}>
              <h2 className={styles.cercleTitre}>
                Prenons
                <br />
                rendez-vous.
              </h2>
              <p className="t-serre">Questionnaire en 5 minutes, nous vous recontactons sous 48 h.</p>
              <BoutonRdv clair source="footer" />
            </motion.div>
          </motion.div>
        </div>
      </div>
      <Infos villes={villes} className={`${styles.infosClair} ${styles.infosCercle}`} />
    </footer>
  );
}

/* ---------- 5. Carte ---------- */

function Carte({ villes }: { villes: Ville[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const p = useProgres(ref, ["start end", "start 0.15"]);
  const scale = useTransform(p, [0, 1], [0.88, 1]);
  const y = useTransform(p, [0, 1], [80, 0]);

  return (
    <footer className={styles.carteFooter} data-footer>
      <motion.div ref={ref} className={styles.carte} style={{ scale, y }}>
        <div className={styles.carteHaut}>
          <h2 className={styles.carteTitre}>
            Un projet en tête ?
            <br />
            Prenons <span style={{ whiteSpace: "nowrap" }}>rendez-vous.</span>
          </h2>
          <div className={styles.carteAction}>
            <p className="t-serre">
              Répondez au questionnaire en 5 minutes : vos envies, vos contraintes, votre budget. Nous vous recontactons sous 48 h.
            </p>
            <BoutonRdv source="footer" />
          </div>
        </div>
        <Infos villes={villes} className={styles.infosCarte} />
        <div className={styles.carteTabouret} aria-hidden>
          <FooterStool />
        </div>
      </motion.div>
    </footer>
  );
}

/* ---------- 6. Défilant ---------- */

const enroule = (min: number, max: number, v: number) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

function Defilant({ villes }: { villes: Ville[] }) {
  const reduce = useReducedMotion();
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const vitesse = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const facteur = useTransform(vitesse, [-1000, 0, 1000], [-5, 0, 5], { clamp: false });
  const sens = useRef(-1);
  const x = useTransform(base, (v) => `${enroule(-50, 0, v)}%`);

  useAnimationFrame((_, dt) => {
    if (reduce) return;
    const f = facteur.get();
    if (f < 0) sens.current = 1;
    else if (f > 0) sens.current = -1;
    let d = sens.current * 2.2 * (dt / 1000);
    d += d * Math.abs(f);
    base.set(base.get() + d);
  });

  // Pastille qui suit la souris dans le bandeau
  const bande = useRef<HTMLAnchorElement>(null);
  const px = useSpring(0, { stiffness: 300, damping: 30 });
  const py = useSpring(0, { stiffness: 300, damping: 30 });
  const [survol, setSurvol] = useState(false);

  const segment = (
    <span className={styles.defSegment}>
      Un projet en tête ?<span className={styles.defPoint} style={{ background: "#fcc976" } as CSSProperties} />
      Prenons rendez-vous
      <span className={styles.defPoint} style={{ background: "#bcd4b4" } as CSSProperties} />
    </span>
  );

  return (
    <footer className={styles.defFooter} data-footer>
      <Link
        ref={bande}
        href={rdvHref("footer")}
        className={styles.defBande}
        onMouseEnter={(e) => {
          // La pastille apparaît directement sous la souris (sinon elle part du coin du bandeau).
          const r = bande.current!.getBoundingClientRect();
          px.jump(e.clientX - r.left);
          py.jump(e.clientY - r.top);
          setSurvol(true);
        }}
        onMouseLeave={() => setSurvol(false)}
        onMouseMove={(e) => {
          const r = bande.current!.getBoundingClientRect();
          px.set(e.clientX - r.left);
          py.set(e.clientY - r.top);
        }}
      >
        <span className="sr-only">Un projet en tête ? Prendre rendez-vous</span>
        <motion.span className={styles.defPiste} style={{ x }} aria-hidden>
          {segment}
          {segment}
          {segment}
          {segment}
        </motion.span>
        <motion.span className={styles.defPastille} style={{ x: px, y: py }} data-visible={survol ? "" : undefined} aria-hidden>
          Prendre rendez-vous →
        </motion.span>
      </Link>
      <div className={styles.defMilieu}>
        <p className="t-intro">Plutôt écrire ?</p>
        <a href={`mailto:${SITE.email}`} className={styles.defMail}>
          {SITE.email}
        </a>
      </div>
      <Infos villes={villes} className={styles.infosDef} />
    </footer>
  );
}
