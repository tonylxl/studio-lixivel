import type { ServiceAccueil } from "@/data/servicesAccueil";
import styles from "./ServicesListe.module.css";

/** Tarif mis en avant : « À partir de » en petit, le montant en grand. */
export default function ServicesPrix({ s }: { s: ServiceAccueil }) {
  return (
    <p className={styles.prix}>
      {s.prefixe && <span className={styles.prixPrefixe}>{s.prefixe}</span>}
      <span className={styles.prixMontant}>{s.prix}</span>
    </p>
  );
}
