import Link from "next/link";
import styles from "./formules.module.css";

/** Petit panneau fixe pour passer d'une variante à l'autre. */
export default function Panneau({
  titre,
  base,
  variantes,
  actif,
}: {
  titre: string;
  base: string;
  variantes: readonly { id: string; label: string }[];
  actif: string;
}) {
  return (
    <nav className={styles.panneau} aria-label={titre} data-sans-reveal>
      <p className={styles.panneauTitre}>{titre}</p>
      <div className={styles.panneauOptions}>
        {variantes.map((v) => (
          <Link key={v.id} href={`${base}/${v.id}`} aria-current={v.id === actif ? "page" : undefined}>
            {v.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
