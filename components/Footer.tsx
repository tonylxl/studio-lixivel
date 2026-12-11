import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { NAV, SITE, rdvHref } from "@/lib/site";
import { getVilles } from "@/lib/content";
import MaskReveal from "./MaskReveal";
import FooterInteractif from "./FooterInteractif";
import styles from "./Footer.module.css";
import TexteRoule from "@/components/TexteRoule";

/**
 * Pied de page, version « Géant + traînée » sur fond rose (choix de Tony du 11 déc. 2026, labo `/proto/footer`) :
 * appel au rendez-vous et colonnes d'infos, puis « Studio Lixivel » sur toute la largeur avec le tabouret entre les
 * deux mots ; la souris sème des objets ton sur ton (`FooterInteractif`).
 */
type Props = {
  /** Affiche l'appel « Un projet en tête ? » et le bouton rendez-vous en haut du footer. */
  band?: boolean;
  source?: string;
  /** Titre de l'appel, une ligne par élément. */
  bandTitle?: ReactNode[];
  bandText?: string;
};

const TITRE_DEFAUT: ReactNode[] = [
  "Un projet en tête ?",
  <Fragment key="l2">
    Prenons <span className={styles.nowrap}>rendez-vous.</span>
  </Fragment>,
];

export default function Footer({
  band = true,
  source = "footer",
  bandTitle = TITRE_DEFAUT,
  bandText = "Répondez au questionnaire en 5 minutes : vos envies, vos contraintes, votre budget. Nous vous recontactons sous 48 h.",
}: Props) {
  const villes = getVilles();

  const nom = (
    <p className={styles.nomLigne} aria-label="Studio Lixivel">
      <span aria-hidden>Studio</span>
      <span className={styles.tabouret} aria-hidden />
      <span aria-hidden>Lixivel</span>
    </p>
  );

  return (
    <FooterInteractif nom={nom}>
      <div className={styles.haut} data-band={band ? "" : undefined}>
        {band && (
          <section className={styles.rdv} aria-labelledby="rdv-titre">
            <MaskReveal as="h2" id="rdv-titre" className="t-hero" lines={bandTitle} />
            <p className={`t-serre ${styles.rdvTexte}`}>{bandText}</p>
            <Link href={rdvHref(source)} className="btn">
              <TexteRoule>Prendre rendez-vous</TexteRoule>
            </Link>
          </section>
        )}

        <div className={styles.infos}>
          <nav aria-label="Navigation du pied de page" className={`${styles.col} ${styles.colNav}`}>
            <p className={styles.colTitre}>Le site</p>
            <ul className={styles.nav}>
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={styles.lien}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className={styles.col}>
            <p className={styles.colTitre}>Le studio</p>
            <address className={styles.liste}>
              <span>{SITE.ville}</span>
              <span>{SITE.zone}</span>
              <a href={`mailto:${SITE.email}`} className={styles.lien}>
                {SITE.email}
              </a>
            </address>
          </div>
          <div className={styles.col}>
            <p className={styles.colTitre}>Suivre</p>
            <ul className={styles.liste}>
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
            </ul>
          </div>
          <div className={styles.col}>
            <p className={styles.colTitre}>Infos</p>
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
          <div className={styles.bas}>
            {/* Maillage vers les pages villes, sur toutes les pages du site */}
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
      </div>
    </FooterInteractif>
  );
}
