"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Prix from "./Prix";
import type { ServiceProto } from "./services";
import styles from "./services.module.css";

/**
 * Variante « Écran partagé » : à gauche les 4 formules en grand, à droite la photo de la formule survolée
 * (fixe pendant qu'on défile la liste). Sur téléphone : la photo au-dessus de chaque formule.
 */
export default function ServicesEcran({ services }: { services: ServiceProto[] }) {
  const [actif, setActif] = useState(0);
  return (
    <div className={styles.ecran}>
      <ol className={styles.ecranListe}>
        {services.map((s, i) => (
          <li key={s.slug}>
            <Link
              href={s.href}
              className={styles.ecranItem}
              data-actif={actif === i || undefined}
              onMouseEnter={() => setActif(i)}
              onFocus={() => setActif(i)}
            >
              <div className={`media ${styles.ecranMediaMobile}`} data-plan={s.plan || undefined} style={{ aspectRatio: s.ratio }}>
                <Image src={s.image} alt={s.alt} fill sizes="100vw" />
              </div>
              <div className={styles.ecranTete}>
                <span className={`t-petit ${styles.numero}`}>{s.numero}</span>
                <h3 className="t-section">{s.titre}</h3>
              </div>
              <div className={styles.ecranCorps}>
                <p className="t-serre c-2">{s.resume}</p>
                <Prix s={s} taille="m" />
              </div>
            </Link>
          </li>
        ))}
      </ol>
      <div className={styles.ecranVisuel} aria-hidden style={{ aspectRatio: Math.min(...services.map((s) => s.ratio)) }}>
        {services.map((s, i) => (
          <div
            key={s.slug}
            className={`media ${styles.ecranImg}`}
            data-visible={actif === i || undefined}
            data-plan={s.plan || undefined}
            style={{ aspectRatio: s.ratio }}
          >
            <Image src={s.image} alt="" fill sizes="45vw" />
          </div>
        ))}
      </div>
    </div>
  );
}
