import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  CarteInclinee,
  CtaFleche,
  CtaMagnetique,
  CtaOnde,
  CtaPastille,
  CtaRemplissage,
  CtaRoule,
  LienTraverse,
  PhotoTorche,
} from "@/components/proto/Micro";
import styles from "@/components/proto/micro.module.css";
import type { ReactNode } from "react";

/** Proto : catalogue de micro-interactions à tester (hors menu, hors sitemap, noindex). */
export const metadata: Metadata = {
  title: "Proto · Micro-interactions",
  robots: { index: false, follow: false },
};

function Cas({ n, titre, texte, tactile, photo, children }: { n: number; titre: string; texte: string; tactile?: string; photo?: boolean; children: ReactNode }) {
  return (
    <article className={styles.cas}>
      <div className={`${styles.casScene} ${photo ? styles["casScene--photo"] : ""}`}>{children}</div>
      <div className={styles.casTexte}>
        <h3 className="t-carte">
          <span className={styles.casNum}>{String(n).padStart(2, "0")}</span>
          {titre}
        </h3>
        <p className="c-2">{texte}</p>
        {tactile && <p className={`c-2 ${styles.casTactile}`}>Sur téléphone : {tactile}</p>}
      </div>
    </article>
  );
}

export default function ProtoMicro() {
  return (
    <>
      <Header source="proto" />
      <main id="contenu" className={styles.page} data-sans-reveal>
        <h1 className="t-hero">Micro-interactions</h1>
        <p className={`t-serre c-2 ${styles.intro}`}>
          Neuf petites animations à tester à la souris (le n° 6 est fait pour le doigt). Dis-moi les numéros que tu gardes et
          où : je les applique sur tout le site et je supprime cette page.
        </p>

        <section className={styles.groupe}>
          <h2 className={`t-section ${styles.groupeTitre}`}>Boutons</h2>
          <div className={styles.grille}>
            <Cas n={1} titre="Lettres qui roulent" texte="Au survol, chaque lettre monte et sa copie arrive par-dessous, en vague. Discret, très « studio »." tactile="rien ne bouge, le bouton reste normal.">
              <CtaRoule>Prendre rendez-vous</CtaRoule>
            </Cas>
            <Cas n={2} titre="Bouton magnétique" texte="Le bouton est attiré par la souris quand elle approche, le texte un peu plus que le fond : ça donne de la profondeur. Idéal pour le CTA flottant et le bandeau « Prenons rendez-vous »." tactile="désactivé.">
              <CtaMagnetique>Prendre rendez-vous</CtaMagnetique>
            </Cas>
            <Cas n={3} titre="Remplissage depuis la souris" texte="La couleur entre par le côté où arrive la souris et ressort par où elle part. Pour les boutons secondaires (« Voir tous les projets »)." tactile="se remplit au toucher.">
              <CtaRemplissage>Voir tous les projets</CtaRemplissage>
            </Cas>
            <Cas n={4} titre="Flèche qui file" texte="La flèche part à droite et une nouvelle revient par la gauche : on comprend qu’on va ailleurs. Pour « Télécharger le guide », « Lire l’article »." tactile="rien ne bouge.">
              <CtaFleche>Prendre rendez-vous</CtaFleche>
              <CtaFleche sombre>Télécharger le guide</CtaFleche>
            </Cas>
            <Cas n={5} titre="Pastille qui s’étend" texte="Le petit point bordeaux (comme celui du bouton Menu) grossit jusqu’à remplir le bouton, puis une flèche apparaît." tactile="rien ne bouge.">
              <CtaPastille>Découvrir le studio</CtaPastille>
            </Cas>
            <Cas n={6} titre="Onde au clic" texte="Au clic, une onde part du doigt et le bouton s’enfonce légèrement (petite vibration sur Android). Le seul retour qui marche aussi sur téléphone." tactile="oui, c’est fait pour.">
              <CtaOnde>Envoyer</CtaOnde>
            </Cas>
          </div>
        </section>

        <section className={styles.groupe}>
          <h2 className={`t-section ${styles.groupeTitre}`}>Liens</h2>
          <div className={styles.grille}>
            <Cas n={7} titre="Soulignement qui traverse" texte="Le trait entre par la gauche et repart par la droite, au lieu de revenir en arrière comme aujourd’hui (à gauche, le lien actuel pour comparer).">
              <a href="#" className={`link ${styles.lienActuel}`}>
                Actuel
              </a>
              <LienTraverse>Voir toute la FAQ</LienTraverse>
            </Cas>
          </div>
        </section>

        <section className={styles.groupe}>
          <h2 className={`t-section ${styles.groupeTitre}`}>Photos</h2>
          <div className={`${styles.grille} ${styles["grille--large"]}`}>
            <Cas n={8} photo titre="Carte inclinée" texte="La photo pivote très légèrement vers la souris, avec un reflet de lumière. Pour les cartes projets et articles." tactile="désactivé.">
              <CarteInclinee src="/images/chambre.jpg" alt="Chambre aménagée par le studio" titre="Évasion japonaise" sousTitre="Paris · 2026" />
            </Cas>
            <Cas n={9} photo titre="Lampe torche" texte="Sous la souris, la photo noir et blanc révèle ses couleurs dans un rond. Pour un moment fort : un avant/après, une photo de la page Le studio." tactile="le rond apparaît là où on touche.">
              <PhotoTorche nb="/images/bureau-nb.jpg" couleur="/images/bureau.jpg" alt="Bureau sur mesure conçu par le studio" />
            </Cas>
          </div>
        </section>
      </main>
      <Footer source="proto" />
    </>
  );
}
