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
 * Variante « Onglets épurés » : mêmes onglets, mais dans le panneau seulement le titre, le résumé court,
 * ce qui s'ajoute (sans détails dépliables), le délai et le bouton. Plus de surtitre ni de tarif répété.
 */
export default function FormulesEpure({ formules, ratios }: { formules: Formule[]; ratios: Record<string, number> }) {
  const [actif, setActif] = useState("decoration");
  const ajouts = nouveautes(formules);
  useFormuleAdresse(
    formules.map((f) => f.slug),
    setActif,
  );
  return (
    <div data-sans-reveal className="wrap">
      <div className={styles.barre} role="tablist" aria-label="Formules">
        {formules.map((f) => (
          <button
            key={f.slug}
            type="button"
            role="tab"
            aria-selected={actif === f.slug}
            className={styles.onglet}
            onClick={() => setActif(f.slug)}
          >
            <span className={styles.ongletNom}>{f.court}</span>
            <span className={styles.ongletTarif}>{f.tarif}</span>
          </button>
        ))}
      </div>
      {formules.map((f, i) => (
        <div key={f.slug} id={f.slug} role="tabpanel" hidden={actif !== f.slug} className={styles.epure}>
          <div className={`media ${styles.visuel}`} data-plan={f.slug === "conseils" || undefined} style={{ aspectRatio: ratios[f.slug] }}>
            <Image src={f.image} alt={f.imageAlt} fill sizes="(max-width: 760px) 100vw, 50vw" />
          </div>
          <div className={styles.epureTexte}>
            <h2 className="t-projet">{f.titre}</h2>
            <p className="t-serre c-2">{f.resume}</p>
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
      ))}
    </div>
  );
}
