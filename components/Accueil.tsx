import { Fragment, type ReactNode } from "react";
import { preload } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroHome from "@/components/HeroHome";
import FloatingCta from "@/components/FloatingCta";
import SectionHead from "@/components/SectionHead";
import Reveal from "@/components/Reveal";
import ScrollFadeText from "@/components/ScrollFadeText";
import MaskReveal from "@/components/MaskReveal";
import ScrollZoom from "@/components/ScrollZoom";
import ProcessCards from "@/components/ProcessCards";
import Avis from "@/components/Avis";
import Accordion from "@/components/Accordion";
import { FORMULES } from "@/data/services";
import { FAQ_ACCUEIL } from "@/data/faq";
import { AVIS } from "@/data/avis";
import { JsonLd, faqJsonLd } from "@/lib/seo";
import { getProjets } from "@/lib/content";
import { ratio } from "@/lib/galerie";
import { QUALITE_PHOTO, SITE } from "@/lib/site";
import { INSTAGRAM } from "@/data/instagram";
import styles from "@/app/home.module.css";

/**
 * Logos presse (public/images/presse, recadrés au plus juste). `ratio` = largeur / hauteur du logo ;
 * la taille affichée en découle pour que chaque logo ait la même surface à l'œil (voir .presseLogo).
 * `poids` corrige les logos plus fins ou plus gras que la moyenne.
 */
const PRESSE = [
  { nom: "Marie Claire", logo: "/images/presse/marie-claire.svg", ratio: 6.89, poids: 1 },
  { nom: "Gala", logo: "/images/presse/gala.svg", ratio: 2.27, poids: 0.9 },
  { nom: "Forbes", logo: "/images/presse/forbes.svg", ratio: 3.99, poids: 1 },
  { nom: "actu.fr", logo: "/images/presse/actu.svg", ratio: 3.5, poids: 1 },
  { nom: "Maison & Jardin", logo: "/images/presse/maison-jardin.png", ratio: 2.31, poids: 1.1 },
];


/** Contenu de la home. `services` remplace la section Services (tests du proto /proto). */
export default function Accueil({ services }: { services?: ReactNode }) {
  // Le tabouret du hero est un masque CSS : on le précharge pour qu’il ne soit pas découvert tard (LCP).
  preload("/images/tabouret.webp", { as: "image", fetchPriority: "high" });
  const projets = getProjets().slice(0, 3);

  return (
    <>
      <Header source="header-accueil" variant="overlay" />
      <main id="contenu">
        <HeroHome />

        {/* Presse */}
        <section className={styles.presse} aria-label="Ils parlent du studio">
          <p className="t-serre c-2">Vu dans</p>
          <ul className={styles.presseLogos}>
            {PRESSE.map((p) => (
              <li key={p.nom}>
                <span
                  role="img"
                  aria-label={p.nom}
                  className={styles.presseLogo}
                  style={
                    {
                      "--ratio": p.ratio,
                      "--poids": p.poids,
                      maskImage: `url("${p.logo}")`,
                      WebkitMaskImage: `url("${p.logo}")`,
                    } as React.CSSProperties
                  }
                />
              </li>
            ))}
          </ul>
        </section>

        {/* Intro */}
        <section className={`wrap ${styles.intro}`}>
          <ScrollFadeText
            className="t-projet"
            text="Studio Lixivel est un studio d’architecture intérieure et de décoration fondé par Cindy Lixivel à Rouen. Agencement, décoration et rénovation : plus de 300 projets imaginés pour créer des intérieurs élégants, chaleureux et fonctionnels. Un accompagnement personnalisé, à distance ou directement sur le lieu de votre projet, partout en France, en Europe et à l’international, en tenant compte de vos envies, de vos besoins et de votre budget."
          />
          <Link href="/le-studio" className="link">
            En savoir plus sur le studio
          </Link>
        </section>

        {/* Projets */}
        <section aria-labelledby="titre-projets">
          <SectionHead id="titre-projets" title="Projets sélectionnés">
            <Link href="/projets" className="link" style={{ color: "var(--texte)" }}>
              Voir tous les projets
            </Link>
          </SectionHead>
          <div className={styles.projets}>
            {projets.map((p, i) => (
              <Fragment key={p.slug}>
              <Link
                href={`/projets/${p.slug}`}
                className={styles.projet}
                style={{ zIndex: i + 1 }}
              >
                <span className={styles.projetFond}>
                  <Image
                    src={p.cover}
                    alt={p.coverAlt}
                    fill
                    sizes="100vw"
                    className={styles.projetImg}
                    quality={QUALITE_PHOTO}
                    priority={i === 0}
                  />
                </span>
                <div className={styles.projetVoile} aria-hidden />
                <div className={styles.projetTop}>
                  <span className="t-carte">{p.ville}</span>
                  <span className="t-carte">{p.annee}</span>
                </div>
                <MaskReveal
                  as="h3"
                  className={`t-hero ${styles.projetTitre}`}
                  lines={[p.titre, <span key="s" style={{ opacity: 0.55 }}>{p.sousTitre}</span>]}
                />
              </Link>
              {/* Pause : la photo reste en place le temps de lire le titre, avant que la suivante glisse dessus */}
              {i < projets.length - 1 && <div className={styles.projetPause} aria-hidden />}
              </Fragment>
            ))}
          </div>
        </section>

        {/* Services */}
        {services ?? (
        <section className={styles.services} aria-labelledby="titre-services">
          <SectionHead id="titre-services" title="Services" plain>
            Des prestations d’architecture intérieure modulables, de la conception à l’accompagnement des travaux, avec une
            formule à distance à partir de 35 €/m².
          </SectionHead>
          <ul className={styles.servicesGrid}>
            {FORMULES.map((f, i) => (
              <Reveal as="li" key={f.slug} delay={i * 0.06} className={styles.service}>
                <Link href={`/services#${f.slug}`} className={styles.serviceLink}>
                  <div
                    className={`media ${styles.serviceMedia}`}
                    data-illu={f.illustration || undefined}
                    data-plan={f.slug === "conseils" || undefined}
                    style={f.illustration || f.slug === "conseils" ? undefined : { aspectRatio: ratio(f.image) }}
                  >
                    {/* Photos affichées dans leur format, sans recadrage ; plan 2D en entier dans un cadre 16:9. */}
                    {f.illustration ? (
                      <Image src={f.image} alt={f.imageAlt} width={200} height={250} className={styles.serviceIllu} />
                    ) : (
                      <Image src={f.image} alt={f.imageAlt} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" />
                    )}
                  </div>
                  <p className="t-surtitre c-accent">
                    {f.surtitre} · {f.tarif.split(",")[0].toLowerCase()}
                  </p>
                  <h3 className="t-accordeon">{f.titre}</h3>
                  <p className="t-serre c-2">{f.resume}</p>
                  <span className="link">En savoir plus</span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </section>
        )}

        {/* Le studio */}
        <section className={styles.studio} aria-labelledby="titre-studio">
          <SectionHead id="titre-studio" title="Le studio">
            Cindy, fondatrice de Studio Lixivel : architecte d’intérieur passionnée, créatrice de contenus déco et animée
            par l’envie d’imaginer des intérieurs élégants, chaleureux et accessibles au plus grand nombre.
          </SectionHead>
          <div className={styles.studioImgs}>
            <figure>
              <ScrollZoom className={styles.studioImg}>
                <Image
                  src="/images/cindy-portrait-beige.webp"
                  alt="Portrait de Cindy Lixivel, architecte d’intérieur et fondatrice de Studio Lixivel"
                  fill
                  sizes="(max-width: 760px) 250vw, 95vw"
                />
              </ScrollZoom>
              <figcaption className="t-carte">Cindy, fondatrice</figcaption>
            </figure>
            <figure>
              <ScrollZoom className={styles.studioImg}>
                <Image
                  src="/images/salon-cheminee-arche.webp"
                  alt="Visuel 3D d’un salon conçu par le studio : cheminée sous une arche, niches éclairées et canapé arrondi en bouclette"
                  fill
                  sizes="(max-width: 760px) 250vw, 95vw"
                />
              </ScrollZoom>
              <figcaption className="t-carte">Plans &amp; visuels 3D</figcaption>
            </figure>
          </div>
          <div className={`split wrap ${styles.studioText}`}>
            <span />
            <div className="col-2 stack" style={{ gap: 24, alignItems: "flex-start" }}>
              <p className="t-serre c-2">
                Sur Instagram et TikTok, Cindy partage son expertise en architecture intérieure, ses conseils, ses inspirations
                et les coulisses de ses projets, tout en dévoilant avec naturel son quotidien de maman et de cheffe
                d’entreprise. Un univers à la fois professionnel, spontané et proche de sa communauté.
              </p>
              <Link href="/le-studio" className="link">
                Découvrir le studio
              </Link>
            </div>
          </div>
        </section>

        {/* Processus */}
        <section className={styles.processus} aria-labelledby="titre-processus">
          <SectionHead id="titre-processus" title="Processus">
            Quatre étapes, du questionnaire à la remise des clés. Nous vous répondons sous 48 h, et vous savez toujours
            où en est votre projet.
          </SectionHead>
          <ProcessCards />
        </section>

        {/* Avis */}
        <section className={styles.avis} aria-labelledby="titre-avis">
          <SectionHead id="titre-avis" title="Avant / après" plain>
            Ce qu’ils en disent, et ce que ça donne. Faites glisser pour comparer.
          </SectionHead>
          <Avis items={AVIS} />
        </section>

        {/* Questions fréquentes */}
        <section className={styles.faq} aria-labelledby="titre-faq">
          <SectionHead id="titre-faq" title="Questions fréquentes">
            <p>Tarifs, projets à distance, premier contact : l’essentiel avant de vous lancer.</p>
            <Link href="/faq" className="link" style={{ color: "var(--texte)" }}>
              Voir toute la FAQ
            </Link>
          </SectionHead>
          <Accordion items={FAQ_ACCUEIL} />
          <JsonLd data={faqJsonLd(FAQ_ACCUEIL)} />
        </section>

        {/* Instagram */}
        <section className={styles.insta} aria-labelledby="titre-insta">
          <SectionHead id="titre-insta" title="Sur Instagram" plain>
            <p>Astuces, avant/après et trouvailles déco à petit prix : rejoignez la communauté du studio.</p>
            <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="link" style={{ color: "var(--texte)" }}>
              Suivre {SITE.handle}
            </a>
          </SectionHead>
          <ul className={styles.instaList}>
            {INSTAGRAM.map((post) => (
              <li key={post.id}>
                <a href={post.lien} target="_blank" rel="noopener noreferrer" className={styles.instaCard}>
                  <div className={`media media--l ${styles.instaMedia}`} data-illu={!post.image || undefined}>
                    {post.image ? (
                      <Image src={post.image} alt={post.alt} fill sizes="(max-width: 640px) 240px, 20vw" />
                    ) : (
                      <Image src="/images/lampe.png" alt="" width={140} height={175} className={styles.instaIllu} />
                    )}
                    <span className={`tag ${styles.instaTag}`}>{post.type}</span>
                  </div>
                  <p className={`t-petit ${styles.instaLegende}`}>{post.legende}</p>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <FloatingCta source="hero" />
      <Footer source="footer-accueil" />
    </>
  );
}
