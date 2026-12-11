"use client";

import { useEffect, useState, type ReactNode } from "react";
import Lenis from "lenis";
import styles from "./ProtoAnimations.module.css";

/**
 * Proto (page /proto) : la home avec des réglages d'animation à comparer.
 * - Défilement : natif, doux ou très doux (Lenis).
 * - Apparition du texte : actuel, fondu flou par bloc, mot à mot, lignes en masque.
 * Les réglages sont dans l'adresse (?scroll=…&texte=…) pour pouvoir partager une combinaison.
 * Les éléments déjà animés par la home (Reveal, MaskReveal, ScrollFadeText) et le hero ne sont pas touchés.
 */

const SCROLLS = [
  { id: "natif", label: "Natif" },
  { id: "doux", label: "Doux" },
  { id: "tres-doux", label: "Très doux" },
] as const;

const TEXTES = [
  { id: "actuel", label: "Actuel" },
  { id: "fondu", label: "Fondu flou" },
  { id: "mots", label: "Mot à mot" },
  { id: "lignes", label: "Lignes en masque" },
] as const;

type Scroll = (typeof SCROLLS)[number]["id"];
type Texte = (typeof TEXTES)[number]["id"];

const CIBLES = "h2, h3, .section-head .col-2, p";

export default function ProtoAnimations({ children }: { children: ReactNode }) {
  const [reglages, setReglages] = useState<{ scroll: Scroll; texte: Texte } | null>(null);
  const [replie, setReplie] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const scroll = (SCROLLS.find((s) => s.id === q.get("scroll"))?.id ?? "doux") as Scroll;
    const texte = (TEXTES.find((t) => t.id === q.get("texte"))?.id ?? "fondu") as Texte;
    setReglages({ scroll, texte });
    if (matchMedia("(max-width: 640px)").matches) setReplie(true); // panneau replié sur téléphone
  }, []);

  // Défilement doux
  useEffect(() => {
    if (!reglages || reglages.scroll === "natif") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const html = document.documentElement;
    const avant = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto"; // le scroll-behavior: smooth du site gênerait Lenis
    const lenis = new Lenis({ lerp: reglages.scroll === "doux" ? 0.1 : 0.06, anchors: true, autoRaf: true });
    return () => {
      lenis.destroy();
      html.style.scrollBehavior = avant;
    };
  }, [reglages]);

  // Apparition du texte
  useEffect(() => {
    if (!reglages || reglages.texte === "actuel") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const main = document.querySelector<HTMLElement>("main#contenu");
    if (!main) return;
    const hero = main.firstElementChild;

    const dejaAnime = (el: Element) => {
      for (let n: Element | null = el; n && n !== main; n = n.parentElement) {
        const s = n.getAttribute("style") ?? "";
        if (/opacity|transform/.test(s)) return true;
      }
      return false;
    };
    const candidats = Array.from(main.querySelectorAll<HTMLElement>(CIBLES)).filter(
      (el) => !hero?.contains(el) && !dejaAnime(el) && !el.closest("[aria-hidden='true']") && el.textContent?.trim(),
    );
    const ensemble = new Set(candidats);
    // Pas de cible imbriquée dans une autre (ex. un <p> dans l'en-tête de section).
    const cibles = candidats.filter((el) => {
      for (let n = el.parentElement; n && n !== main; n = n.parentElement) if (ensemble.has(n)) return false;
      return true;
    });

    const mode = reglages.texte;
    for (const el of cibles) {
      if (mode === "fondu") el.classList.add("pa-bloc");
      else decouper(el, mode);
    }

    const io = new IntersectionObserver(
      (entrees) => {
        let rang = 0;
        for (const e of entrees) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          io.unobserve(el);
          if (mode === "fondu") el.style.setProperty("--d", `${Math.min(rang, 5) * 0.08}s`);
          if (mode === "lignes") numeroterLignes(el);
          rang++;
          requestAnimationFrame(() => el.classList.add("pa-vu"));
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    cibles.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [reglages]);

  function choisir(cle: "scroll" | "texte", valeur: string) {
    const q = new URLSearchParams(location.search);
    q.set(cle, valeur);
    // Les textes découpés ne se « recollent » pas : on recharge, en haut de page.
    location.href = `${location.pathname}?${q.toString()}`;
  }

  return (
    <div className={styles.racine} data-texte={reglages?.texte}>
      {children}
      {reglages && (
        <aside className={styles.panneau} data-replie={replie || undefined} aria-label="Réglages du proto">
          <button type="button" className={styles.titre} onClick={() => setReplie((r) => !r)}>
            Proto animations <span aria-hidden>{replie ? "+" : "–"}</span>
          </button>
          {!replie && (
            <>
              <p className={styles.groupe}>Défilement</p>
              <div className={styles.options}>
                {SCROLLS.map((s) => (
                  <button key={s.id} type="button" aria-pressed={reglages.scroll === s.id} onClick={() => choisir("scroll", s.id)}>
                    {s.label}
                  </button>
                ))}
              </div>
              <p className={styles.groupe}>Apparition du texte</p>
              <div className={styles.options}>
                {TEXTES.map((t) => (
                  <button key={t.id} type="button" aria-pressed={reglages.texte === t.id} onClick={() => choisir("texte", t.id)}>
                    {t.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </aside>
      )}
    </div>
  );
}

/** Découpe le texte en mots (les liens, <br>, <em>… sont gardés), sans couper aux espaces insécables. */
function decouper(el: HTMLElement, mode: "mots" | "lignes") {
  const marcheur = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const noeuds: Text[] = [];
  while (marcheur.nextNode()) noeuds.push(marcheur.currentNode as Text);
  let i = 0;
  for (const t of noeuds) {
    const morceaux = (t.textContent ?? "").split(/([ \t\n]+)/);
    if (morceaux.every((m) => !m.trim())) continue;
    const frag = document.createDocumentFragment();
    for (const m of morceaux) {
      if (!m) continue;
      if (!m.trim()) {
        frag.append(" ");
        continue;
      }
      const mot = document.createElement("span");
      if (mode === "mots") {
        mot.className = "pa-mot";
        mot.style.setProperty("--d", `${Math.min(i * 0.025, 0.7)}s`);
        mot.textContent = m;
      } else {
        mot.className = "pa-l";
        const dedans = document.createElement("span");
        dedans.className = "pa-li";
        dedans.textContent = m;
        mot.append(dedans);
      }
      frag.append(mot);
      i++;
    }
    // Dans une grille ou un flex, chaque mot deviendrait une case : on garde les mots ensemble dans un <span>.
    const parent = t.parentElement;
    if (parent && /flex|grid/.test(getComputedStyle(parent).display)) {
      const groupe = document.createElement("span");
      groupe.append(frag);
      t.replaceWith(groupe);
    } else t.replaceWith(frag);
  }
}

/** Mode « lignes » : les mots d'une même ligne montent ensemble (même délai). */
function numeroterLignes(el: HTMLElement) {
  let ligne = -1;
  let haut = -Infinity;
  el.querySelectorAll<HTMLElement>(".pa-l").forEach((mot) => {
    const y = mot.offsetTop;
    if (Math.abs(y - haut) > 4) {
      ligne++;
      haut = y;
    }
    (mot.firstElementChild as HTMLElement).style.setProperty("--d", `${Math.min(ligne, 8) * 0.08}s`);
  });
}
