import Link from "next/link";
import TexteRoule from "@/components/TexteRoule";
import { rdvHref } from "@/lib/site";
import type { AvisItem } from "@/components/Avis";
import styles from "./AvisCartes.module.css";

const FONDS = ["var(--fond-rose)", "var(--sauge)", "var(--fond-lin)", "var(--moutarde)"];

/**
 * Avis de l'accueil : cartes de couleur arrondies qui défilent en continu (repris de la version test V2,
 * choix de Tony du 11 déc. 2026). La liste est doublée pour boucler sans saut ; le défilement s'arrête au survol.
 */
export default function AvisCartes({ items, source }: { items: AvisItem[]; source: string }) {
  const liste = [...items, ...items];
  return (
    <section className={styles.zone} aria-labelledby="titre-avis">
      <div className={styles.tete}>
        <h2 id="titre-avis">Ils en parlent mieux que nous</h2>
        <Link href={rdvHref(source)} className="btn">
          <TexteRoule>Prendre rendez-vous</TexteRoule>
        </Link>
      </div>
      <div className={styles.defile} data-sans-reveal>
        <ul>
          {liste.map((a, i) => (
            <li key={i} style={{ background: FONDS[i % FONDS.length] }} aria-hidden={i >= items.length || undefined}>
              <p className={styles.texte}>«&nbsp;{a.texte}&nbsp;»</p>
              <p className={styles.nom}>
                <strong>{a.nom}</strong> · {a.contexte}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
