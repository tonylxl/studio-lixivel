import Link from "next/link";
import { Fragment } from "react";
import { NAV, SITE } from "@/lib/site";
import { getVilles } from "@/lib/content";
import FooterCercle from "./FooterCercle";
import styles from "./Footer.module.css";

/**
 * Pied de page, version « Cercle » sur fond rose (choix de Tony du 11 déc. 2026, labo `/proto/footer`) :
 * un cercle rose s'ouvre au défilement avec « Prenons rendez-vous. » et le bouton (`FooterCercle`), puis
 * les infos sur le même rose, d'après une référence de Tony (11 déc. 2026) : navigation en grand à gauche,
 * petit tabouret bordeaux à droite, coordonnées et villes en bas à gauche, liens secondaires et © en bas à droite.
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

      {/* Infos (layout de référence de Tony) : grands liens de navigation à gauche, petit tabouret à droite,
          coordonnées en bas à gauche, liens secondaires et © en bas à droite, villes tout en bas à gauche. */}
      <div className={styles.infosBloc}>
        <div className={styles.gauche}>
          <p className={styles.marque}>Studio Lixivel. Rouen</p>
          <nav aria-label="Navigation du pied de page">
            <ul className={styles.grandsLiens}>
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={styles.lien}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <address className={styles.contact}>
            <span>{SITE.ville}</span>
            <span>{SITE.zone}</span>
            <a href={`mailto:${SITE.email}`} className={styles.lien}>
              {SITE.email}
            </a>
          </address>
          {/* Maillage vers les pages villes (toutes les pages du site) */}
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
        </div>

        <div className={styles.droite}>
          <span className={styles.tabouret} aria-hidden />
          <div className={styles.secondaires}>
            <ul>
              <li>
                <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className={styles.lien}>
                  Instagram
                </a>
              </li>
              <li>
                <a href={SITE.tiktok} target="_blank" rel="noopener noreferrer" className={styles.lien}>
                  TikTok
                </a>
              </li>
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
            <p>© Studio Lixivel {new Date().getFullYear()}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
