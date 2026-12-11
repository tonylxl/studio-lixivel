import Image from "next/image";
import Link from "next/link";
import type { Formule } from "@/data/services";
import { rdvHref } from "@/lib/site";
import { nouveautes } from "@/lib/formules";
import styles from "./formules.module.css";

/** Nombre de lignes « inclus » montrées par carte (le détail complet reste dans le comparatif dessous). */
const MAX = 4;

/**
 * Variante « Cartes » : les 4 formules côte à côte, tout visible d'un coup d'œil :
 * nom, tarif en grand, résumé, 4 points clés, bouton.
 */
export default function FormulesCartes({ formules, ratios }: { formules: Formule[]; ratios: Record<string, number> }) {
  const ajouts = nouveautes(formules);
  return (
    <ul className={`wrap ${styles.cartes}`}>
      {formules.map((f, i) => {
        const m = f.tarif.match(/^(à partir de)\s+(.*)$/i);
        return (
          <li key={f.slug} id={f.slug} className={styles.carte} data-vedette={f.slug === "decoration" || undefined}>
            <div className={`media ${styles.carteVisuel}`} data-plan={f.slug === "conseils" || undefined} style={{ aspectRatio: ratios[f.slug] }}>
              <Image src={f.image} alt={f.imageAlt} fill sizes="(max-width: 760px) 100vw, 25vw" />
            </div>
            <h2 className="t-accordeon">{f.titre}</h2>
            <p className={styles.carteTarif}>
              {m && <span className="t-petit">À partir de</span>}
              <span>{m ? m[2] : f.tarif}</span>
            </p>
            <p className="t-serre c-2">{f.resume}</p>
            <ul className={styles.puces} data-serre>
              {i > 0 && <li>Tout {formules[i - 1].court}</li>}
              {ajouts[i].slice(0, i > 0 ? MAX - 1 : MAX).map((x) => (
                <li key={x.texte}>{x.texte}</li>
              ))}
            </ul>
            <Link href={rdvHref(`services-${f.slug}`, { formule: f.slug })} className={`btn ${styles.carteBtn}`}>
              Prendre rendez-vous
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
