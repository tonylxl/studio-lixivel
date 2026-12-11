import Link from "next/link";
import { VARIANTES, type Variante } from "./services";
import styles from "./services.module.css";

/** Petit panneau fixe pour passer d'une variante à l'autre. */
export default function ProtoPanneau({ actif }: { actif: Variante }) {
  return (
    <nav className={styles.panneau} aria-label="Variantes de la section Services" data-sans-reveal>
      <p className={styles.panneauTitre}>Proto · Services</p>
      <div className={styles.panneauOptions}>
        {VARIANTES.map((v) => (
          <Link key={v.id} href={`/proto/${v.id}#titre-services`} aria-current={v.id === actif ? "page" : undefined}>
            {v.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
