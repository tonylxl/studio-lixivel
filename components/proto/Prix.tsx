import type { ServiceProto } from "./services";
import styles from "./services.module.css";

/** Tarif mis en avant : « À partir de » en petit, le montant en grand. */
export default function Prix({ s, taille = "l" }: { s: ServiceProto; taille?: "l" | "m" }) {
  return (
    <p className={styles.prix} data-taille={taille}>
      {s.prefixe && <span className={styles.prixPrefixe}>{s.prefixe}</span>}
      <span className={styles.prixMontant}>{s.prix}</span>
    </p>
  );
}
