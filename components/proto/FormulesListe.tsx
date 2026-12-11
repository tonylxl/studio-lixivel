"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Formule } from "@/data/services";
import { rdvHref } from "@/lib/site";
import { nouveautes } from "@/lib/formules";
import { useFormuleAdresse } from "./useFormuleAdresse";
import styles from "./formules.module.css";

/**
 * Variante « Liste dépliable » : 4 lignes (titre + tarif), une seule ouverte à la fois.
 * Ouverte : photo, résumé, ce qui s'ajoute, délai, bouton.
 */
export default function FormulesListe({ formules, ratios }: { formules: Formule[]; ratios: Record<string, number> }) {
  const [ouvert, setOuvert] = useState<string | null>("decoration");
  const ajouts = nouveautes(formules);
  useFormuleAdresse(
    formules.map((f) => f.slug),
    setOuvert,
  );
  return (
    <ol data-sans-reveal className={`wrap ${styles.accordeon}`}>
      {formules.map((f, i) => {
        const estOuvert = ouvert === f.slug;
        return (
          <li key={f.slug} id={f.slug} className={styles.acc} data-ouvert={estOuvert || undefined}>
            <button
              type="button"
              className={styles.accTete}
              aria-expanded={estOuvert}
              onClick={() => setOuvert(estOuvert ? null : f.slug)}
            >
              <span className={`t-petit ${styles.numero}`}>{String(i + 1).padStart(2, "0")}</span>
              <span className="t-section">{f.titre}</span>
              <span className={styles.accTarif}>{f.tarif}</span>
              <span className={styles.accSigne} aria-hidden />
            </button>
            <div className={styles.accCorps} hidden={!estOuvert}>
              <div className={`media ${styles.visuel}`} data-plan={f.slug === "conseils" || undefined} style={{ aspectRatio: ratios[f.slug] }}>
                <Image src={f.image} alt={f.imageAlt} fill sizes="(max-width: 760px) 100vw, 45vw" />
              </div>
              <div className={styles.epureTexte}>
                <p className="t-intro">{f.resume}</p>
                <div>
                  <p className={styles.petitTitre}>{i === 0 ? "Inclus" : `En plus de la formule ${formules[i - 1].court}`}</p>
                  <ul className={styles.puces}>
                    {ajouts[i].map((x) => (
                      <li key={x.texte}>{x.texte}</li>
                    ))}
                  </ul>
                </div>
                <p className={styles.delai}>Délai : {f.delai}</p>
                <Link href={rdvHref(`services-${f.slug}`, { formule: f.slug })} className="btn">
                  Prendre rendez-vous
                </Link>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
