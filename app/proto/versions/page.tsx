import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";

export const metadata: Metadata = { title: "Proto home · versions", robots: { index: false, follow: false } };

/** Sommaire des versions test de la home (hors menu, noindex). Ordinateur uniquement pour le moment. */
const VERSIONS = [
  {
    href: "/proto/v1",
    nom: "V1 · Éditorial",
    inspi: "pda.archi",
    texte:
      "Grande phrase d’ouverture avec vignette animée dans le texte, photo plein écran qui se resserre en cadre, projets en quinconce sur une ligne de métadonnées, Services bordeaux, portrait qui grandit jusqu’au plein écran, avis en grand avec pagination.",
  },
  {
    href: "/proto/v2",
    nom: "V2 · Couleurs",
    inspi: "the1.amsterdam",
    texte:
      "Projets posés sur des blocs de couleur dès l’ouverture, phrase qui se colore au défilement, processus en panneaux de couleur qui s’empilent avec de très grands chiffres, bandeau de photos dont celle du centre s’ouvre sur le portrait, formules en colonnes de couleur, avis qui défilent.",
  },
  {
    href: "/proto/v3",
    nom: "V3 · Plein écran",
    inspi: "les deux, plus cinéma",
    texte:
      "On plonge dans une mosaïque de photos jusqu’à la photo centrale en plein écran, projets qui défilent à l’horizontale, formules en écran partagé avec panneau de couleur collant, cercle bordeaux qui s’ouvre sur les 4 étapes, avis en cartes qui s’empilent.",
  },
];

export default function Page() {
  return (
    <>
      <Header source="proto" />
      <main id="contenu" style={{ padding: "calc(var(--header-h) + 80px) var(--g) 160px" }}>
        <h1 className="t-hero" style={{ marginBottom: 64 }}>
          Versions test de la home
        </h1>
        <ol style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {VERSIONS.map((v, i) => (
            <li key={v.href} style={{ borderTop: i ? "1px solid var(--bordure-legere)" : undefined, padding: "32px 0" }}>
              <Link href={v.href} style={{ display: "grid", gridTemplateColumns: "var(--col) 1fr", gap: 24 }}>
                <span className="t-section">{v.nom}</span>
                <span>
                  <span className="t-petit c-2">Inspiration : {v.inspi}</span>
                  <br />
                  {v.texte}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </main>
    </>
  );
}
