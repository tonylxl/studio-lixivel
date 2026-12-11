import Image from "next/image";
import Link from "next/link";
import Prix from "./Prix";
import type { ServiceProto } from "./services";
import styles from "./services.module.css";

/** Variante « Grandes cartes » : 2 × 2, grandes photos dans leur format, tarif en grand à côté du titre. */
export default function ServicesCartes({ services }: { services: ServiceProto[] }) {
  return (
    <ul className={styles.cartes}>
      {services.map((s) => (
        <li key={s.slug}>
          <Link href={s.href} className={styles.carte}>
            <div className={`media ${styles.carteMedia}`} data-plan={s.plan || undefined} style={{ aspectRatio: s.ratio }}>
              <Image src={s.image} alt={s.alt} fill sizes="(max-width: 760px) 100vw, 50vw" />
            </div>
            <div className={styles.carteHaut}>
              <h3 className="t-projet">{s.titre}</h3>
              <Prix s={s} taille="m" />
            </div>
            <p className="t-serre c-2">{s.resume}</p>
            <p className={`t-petit ${styles.modalite}`}>
              {s.modalite} · <span className="link">En savoir plus</span>
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
