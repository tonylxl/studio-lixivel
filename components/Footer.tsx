import Link from "next/link";
import { Fragment } from "react";
import { NAV, SITE } from "@/lib/site";
import { getVilles } from "@/lib/content";
import FooterCercle from "./FooterCercle";
import Picto from "./Picto";
import styles from "./Footer.module.css";

/**
 * Pied de page, version « Cercle » sur fond rose (choix de Tony du 11 déc. 2026, labo `/proto/footer`) :
 * un cercle rose s'ouvre au défilement avec « Prenons rendez-vous. » et le bouton (`FooterCercle`), puis
 * les infos sur le même rose : nom du studio à gauche, trois groupes de liens à droite, villes et © en bas.
 */
type Props = {
  /** Affiche l'appel au rendez-vous (cercle) en haut du footer. */
  band?: boolean;
  source?: string;
};

export default function Footer({ band = true, source = "footer" }: Props) {
  const villes = getVilles();

  return (
    <footer className={styles.footer} data-footer>
      {band && <FooterCercle source={source} />}

      <div className={styles.infosBloc}>
        <div className={styles.haut}>
          <p className={styles.marque}>
            Studio Lixivel
            <Picto forme="tabouret" taille="0.9em" rotation={8} className={styles.marquePicto} />
          </p>

          {/* Infos : trois groupes de liens, tous à la même taille, sans titres */}
          <div className={styles.infos}>
            <nav aria-label="Navigation du pied de page">
              <ul className={styles.liste}>
                {NAV.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className={styles.lien}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <address className={`${styles.liste} ${styles.contact}`}>
              <a href={`mailto:${SITE.email}`} className={styles.lien}>
                {SITE.email}
              </a>
              <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className={styles.lien}>
                Instagram
              </a>
              <a href={SITE.tiktok} target="_blank" rel="noopener noreferrer" className={styles.lien}>
                TikTok
              </a>
              <span className={styles.discret}>
                {SITE.ville}
                <br />
                {SITE.zone}
              </span>
            </address>
            <ul className={styles.liste}>
              <li>
                <Link href="/architecte-interieur" className={styles.lien}>
                  Zones d’intervention
                </Link>
              </li>
              <li>
                <Link href="/mentions-legales" className={styles.lien}>
                  Mentions légales
                </Link>
              </li>
              <li>
                <Link href="/cgv" className={styles.lien}>
                  CGV
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Ligne du bas, sur toute la largeur : maillage vers les pages villes (toutes les pages du site) et © */}
        <div className={styles.bas}>
          <nav aria-label="Architecte d’intérieur par ville" className={styles.villes}>
            <span>Architecte d’intérieur à</span>{" "}
            {villes.map((v, i) => (
              <Fragment key={v.slug}>
                {i > 0 && ", "}
                <Link href={`/architecte-interieur/${v.slug}`} className={styles.lien}>
                  {v.nom}
                </Link>
              </Fragment>
            ))}
          </nav>
          <p className={styles.copy}>© Studio Lixivel {new Date().getFullYear()}</p>
        </div>
      </div>
    </footer>
  );
}
