"use client";

import Image from "next/image";
import { useState } from "react";
import AvantApres from "@/components/AvantApres";
import SectionHead from "@/components/SectionHead";
import type { AvisItem } from "@/components/Avis";
import { QUALITE_PHOTO } from "@/lib/site";
import styles from "./proto.module.css";

type Props = { items: AvisItem[] };

/** Nom, projet, citation et flèches, sous la photo. */
function Legende({ a, i, total, go }: { a: AvisItem; i: number; total: number; go: (d: number) => void }) {
  return (
    <div className={`split ${styles.legende}`} data-sans-reveal>
      <div className={styles.qui}>
        <p className="t-carte">{a.nom}</p>
        <p className="t-serre c-2">{a.contexte}</p>
        <div className={styles.fleches}>
          <button type="button" onClick={() => go(-1)} aria-label="Projet précédent">←</button>
          <span className="t-serre c-2" aria-live="polite">
            {i + 1} / {total}
          </span>
          <button type="button" onClick={() => go(1)} aria-label="Projet suivant">→</button>
        </div>
      </div>
      <blockquote key={i} className={`col-2 ${styles.citation}`}>
        « {a.texte} »
      </blockquote>
    </div>
  );
}

function useDefile(total: number) {
  const [i, setI] = useState(0);
  return [i, (d: number) => setI((n) => (n + d + total) % total)] as const;
}

/** Variante 1 : un seul grand comparateur, la légende dessous. */
export function AvantApresGrand({ items }: Props) {
  const [i, go] = useDefile(items.length);
  const a = items[i];
  return (
    <div className={styles.section}>
      <SectionHead id="titre-avis" title="Avant / après" plain>
        Faites glisser pour comparer.
      </SectionHead>
      <div className="wrap">
        <AvantApres key={i} avant={a.avant} apres={a.apres} className={styles.grand} sizes="100vw" />
        <Legende a={a} i={i} total={items.length} go={go} />
      </div>
    </div>
  );
}

/** Variante 2 : avant et après côte à côte, sans poignée à faire glisser. */
export function AvantApresDuo({ items }: Props) {
  const [i, go] = useDefile(items.length);
  const a = items[i];
  return (
    <div className={styles.section}>
      <SectionHead id="titre-avis" title="Avant / après" plain>
        Ce qu’ils en disent, et ce que ça donne.
      </SectionHead>
      <div className="wrap">
        <div key={i} className={styles.duo}>
          {[
            { src: a.avant, label: "Avant" },
            { src: a.apres, label: "Après" },
          ].map((p) => (
            <figure key={p.label} className={styles.duoPhoto}>
              <Image src={p.src} alt={`${a.projet}, ${p.label.toLowerCase()}`} fill sizes="50vw" quality={QUALITE_PHOTO} />
              <figcaption>{p.label}</figcaption>
            </figure>
          ))}
        </div>
        <Legende a={a} i={i} total={items.length} go={go} />
      </div>
    </div>
  );
}

/** Variante 3 : tous les projets visibles, sans navigation. */
export function AvantApresGrille({ items }: Props) {
  return (
    <div className={styles.section}>
      <SectionHead id="titre-avis" title="Avant / après" plain>
        Faites glisser chaque photo pour comparer.
      </SectionHead>
      <ul className={`wrap ${styles.grille}`}>
        {items.map((a) => (
          <li key={a.nom}>
            <AvantApres avant={a.avant} apres={a.apres} className={styles.grilleSlider} sizes="(max-width: 760px) 100vw, 50vw" />
            <p className={`t-carte ${styles.grilleNom}`}>
              {a.nom} <span className="c-2">· {a.projet}</span>
            </p>
            <p className="c-2">« {a.texte} »</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
