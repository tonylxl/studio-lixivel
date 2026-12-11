"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import ServicesPrix from "./ServicesPrix";
import type { ServiceAccueil } from "@/data/servicesAccueil";
import styles from "./ServicesListe.module.css";

/**
 * Section Services de l’accueil (choix de Tony du 11 déc. 2026) : une grande ligne par formule (numéro, titre, résumé, tarif en grand).
 * Au survol, la ligne passe en rose pâle et la photo apparaît sous le curseur (ordinateur) ;
 * sur téléphone, la photo est affichée dans chaque ligne.
 */
export default function ServicesListe({ services }: { services: ServiceAccueil[] }) {
  const liste = useRef<HTMLDivElement>(null);
  const vignette = useRef<HTMLDivElement>(null);
  const [actif, setActif] = useState<number | null>(null);

  function suivre(e: React.MouseEvent) {
    const r = liste.current?.getBoundingClientRect();
    if (!r || !vignette.current) return;
    vignette.current.style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px)`;
  }

  return (
    <div ref={liste} className={styles.listeRacine} onMouseMove={suivre} onMouseLeave={() => setActif(null)}>
      <ol className={styles.liste}>
        {services.map((s, i) => (
          <li key={s.slug}>
            <Link href={s.href} className={styles.ligne} onMouseEnter={() => setActif(i)} onFocus={() => setActif(i)}>
              <div className={`media ${styles.ligneMedia}`} data-plan={s.plan || undefined} style={{ aspectRatio: s.ratio }}>
                <Image src={s.image} alt={s.alt} fill sizes="100vw" />
              </div>
              <div className={styles.ligneTitre}>
                <span className={`t-petit ${styles.numero}`}>{s.numero}</span>
                <h3 className="t-section">{s.titre}</h3>
              </div>
              <div className={styles.ligneTexte}>
                <p className="t-serre c-2">{s.resume}</p>
                <p className={`t-petit ${styles.modalite}`}>{s.modalite}</p>
              </div>
              <div className={styles.lignePrix}>
                <ServicesPrix s={s} />
                <span className={styles.fleche} aria-hidden>
                  →
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ol>
      <div ref={vignette} className={styles.vignette} aria-hidden>
        {services.map((s, i) => (
          <div
            key={s.slug}
            className={`media ${styles.vignetteImg}`}
            data-visible={actif === i || undefined}
            data-plan={s.plan || undefined}
            style={{ aspectRatio: s.ratio }}
          >
            <Image src={s.image} alt="" fill sizes="360px" />
          </div>
        ))}
      </div>
    </div>
  );
}
