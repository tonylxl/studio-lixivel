"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import type { ServiceAccueil } from "@/data/servicesAccueil";
import styles from "./zooms.module.css";

/**
 * Proto · Services sur fond sombre (inspiré de la section « Expertise » de pda.archi, demande de Tony du 11 déc. 2026).
 * - Le fond sombre s'ouvre en cercle depuis le centre quand la section arrive (transition depuis le blanc).
 * - Grande phrase d'intro, puis la liste des formules en grand : la formule active est claire, les autres estompées.
 * - La formule active suit le défilement (ligne au milieu de l'écran) et le survol ; elle déplie son résumé et son tarif.
 * - À gauche, une petite photo collante change avec un zoom (1,2 → 1) et un volet qui monte.
 */
/** Fonds à tester (palette du site) ; `clair` = texte clair sur fond foncé. */
const TONS = [
  { id: "ardoise", nom: "Ardoise", fond: "#4f6c78", clair: true },
  { id: "sauge", nom: "Sauge", fond: "#bcd4b4", clair: false },
  { id: "lin", nom: "Lin", fond: "#e0d9d2", clair: false },
  { id: "rose", nom: "Rose", fond: "#f7dddf", clair: false },
  { id: "moutarde", nom: "Moutarde", fond: "#fcc976", clair: false },
  { id: "doux", nom: "Crème", fond: "#f6f2ef", clair: false },
  { id: "bordeaux", nom: "Bordeaux", fond: "#8c373c", clair: true },
  { id: "sombre", nom: "Brun", fond: "#494141", clair: true },
  { id: "nuit", nom: "Noir (avant)", fond: "#2a2424", clair: true },
] as const;

/** Variantes du descriptif déplié (test). */
const DETAILS = [
  { id: "a", nom: "A · Actuel" },
  { id: "b", nom: "B · Épuré" },
  { id: "c", nom: "C · Prix sur la ligne" },
  { id: "d", nom: "D · Minimal" },
] as const;

/** Première phrase du résumé (variantes épurées). */
const premierePhrase = (t: string) => t.split(/(?<=[.!?])\s+/)[0];

export default function ServicesSombre({ services }: { services: ServiceAccueil[] }) {
  const section = useRef<HTMLElement>(null);
  const [ton, setTon] = useState<(typeof TONS)[number]>(TONS[0]);
  const [detail, setDetail] = useState<(typeof DETAILS)[number]["id"]>("b");
  const lignes = useRef<(HTMLLIElement | null)[]>([]);
  const [actif, setActif] = useState(0);
  const survol = useRef(false);
  const reduce = useReducedMotion();

  // Ouverture en cercle : de 6 % à 80 % du rayon pendant que le haut de la section monte jusqu'au haut de l'écran.
  const { scrollYProgress } = useScroll({ target: section, offset: ["start end", "start 0.15"] });
  const rayon = useTransform(scrollYProgress, [0, 1], [6, 80]);
  const clipPath = useTransform(rayon, (r) => `circle(${r}% at 50% 50%)`);

  // Formule active = la ligne qui croise le milieu de l'écran (sauf pendant un survol à la souris).
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        if (survol.current) return;
        for (const e of entries) {
          if (e.isIntersecting) setActif(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    lignes.current.forEach((l) => l && io.observe(l));
    return () => io.disconnect();
  }, []);

  return (
    <>
    <motion.section
      ref={section}
      className={styles.sombre}
      style={{ clipPath: reduce ? undefined : clipPath, "--fond": ton.fond } as unknown as React.CSSProperties}
      data-clair={ton.clair || undefined}
      data-detail={detail}
      aria-labelledby="titre-services"
      data-sans-reveal
    >
      <div className={styles.sombreHaut}>
        <h2 id="titre-services" className={`t-carte ${styles.sombreLabel}`}>
          Services
        </h2>
        <p className={styles.sombreIntro}>
          Des prestations d’architecture intérieure modulables, de la conception à l’accompagnement des travaux, avec
          une formule à distance à partir de 35&nbsp;€/m².
        </p>
      </div>

      <div className={styles.sombreCorps}>
        <div className={styles.sombreVisuel} aria-hidden>
          <div className={styles.sombreCadre} style={{ aspectRatio: services[actif]?.ratio }}>
            {services.map((s, i) => (
              <div key={s.slug} className={styles.sombreImg} data-actif={actif === i || undefined} data-plan={s.plan || undefined}>
                <Image src={s.image} alt="" fill sizes="(max-width: 760px) 1px, 480px" />
              </div>
            ))}
          </div>
          <span className={`t-petit ${styles.sombreCompteur}`}>
            {services[actif]?.numero} — {String(services.length).padStart(2, "0")}
          </span>
        </div>

        <ol
          className={styles.sombreListe}
          onMouseLeave={() => {
            survol.current = false;
          }}
        >
          {services.map((s, i) => (
            <li
              key={s.slug}
              ref={(el) => {
                lignes.current[i] = el;
              }}
              data-index={i}
              data-actif={actif === i || undefined}
              className={styles.sombreLigne}
              onMouseEnter={() => {
                survol.current = true;
                setActif(i);
              }}
            >
              <Link href={s.href} className={styles.sombreLien} onFocus={() => setActif(i)}>
                <span className={styles.sombreTitre}>
                  <span className={`t-petit ${styles.sombreNum}`}>{s.numero}</span>
                  <span className="t-section">{s.titre}</span>
                </span>
                <span className={styles.prixLigne}>
                  {s.prefixe && <span className={styles.prixLignePrefixe}>{s.prefixe} </span>}
                  {s.prix}
                </span>
                <span className={styles.sombrePlus} aria-hidden>
                  →
                </span>
              </Link>
              <div className={styles.sombreDetail}>
                <div>
                  <div className={styles.sombreDetailIn}>
                    <div className={styles.sombreDetailMedia} style={{ aspectRatio: s.ratio }} data-plan={s.plan || undefined}>
                      <Image src={s.image} alt="" fill sizes="(max-width: 760px) 90vw, 1px" />
                    </div>
                    <p className={`t-serre ${styles.resumeLong}`}>{s.resume}</p>
                    <p className={`t-serre ${styles.resumeCourt}`}>{premierePhrase(s.resume)}</p>
                    <p className={styles.metaLigne}>
                      {[s.prefixe ? `${s.prefixe} ${s.prix}` : s.prix, s.modalite].filter(Boolean).join(" · ")}
                    </p>
                    <p className={styles.modaliteSeule}>{s.modalite}</p>
                    <p className={styles.sombrePrix}>
                      {s.prefixe && <span className="t-petit">{s.prefixe} </span>}
                      <span className={styles.sombrePrixMontant}>{s.prix}</span>
                      <span className={`t-petit ${styles.sombreModalite}`}>{s.modalite}</span>
                    </p>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className={styles.sombreBas}>
        <Link href="/services" className={styles.sombreTout}>
          Voir le détail des formules et le simulateur
        </Link>
      </div>
    </motion.section>
      {/* Panneau de test (proto seulement) : couleur de fond de la section */}
    <div className={styles.tons} role="group" aria-label="Fond de la section Services">
      <span className="t-petit">Fond Services</span>
      {TONS.map((t) => (
        <button
          key={t.id}
          type="button"
          className={styles.ton}
          aria-pressed={ton.id === t.id}
          onClick={() => setTon(t)}
          title={t.nom}
        >
          <span className={styles.tonPastille} style={{ background: t.fond }} />
          {t.nom}
        </button>
      ))}
      <span className="t-petit">Descriptif</span>
      {DETAILS.map((d) => (
        <button key={d.id} type="button" className={styles.ton} aria-pressed={detail === d.id} onClick={() => setDetail(d.id)}>
          {d.nom}
        </button>
      ))}
    </div>
    </>
  );
}
