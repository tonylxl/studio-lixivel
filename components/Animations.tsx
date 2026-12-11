"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

/**
 * Animations communes à tout le site (choix de Tony du 11 déc. 2026, après le proto) :
 * - défilement « très doux » (Lenis) ;
 * - titres et textes qui montent « en masque », ligne par ligne, quand ils entrent à l'écran.
 * Pas touchés : ce qui est déjà visible au chargement (pas de clignotement), ce qui a déjà sa propre animation
 * (Reveal, MaskReveal, ScrollFadeText…), le corps des articles et des pages villes (`prose`), et tout ce qui est
 * dans un élément `data-sans-reveal` (composants dont le texte change : simulateur, onglets, compteurs…,
 * car le texte découpé ne serait plus mis à jour par React). Rien du tout si le visiteur a demandé à réduire les animations.
 */

const CIBLES = "h2, h3, .section-head .col-2, p";

export default function Animations() {
  const chemin = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const premier = useRef(true);
  const retour = useRef(false);

  // Bouton Précédent / Suivant du navigateur : on laisse le navigateur remettre la page où on l’avait laissée.
  useEffect(() => {
    const onPop = () => (retour.current = true);
    addEventListener("popstate", onPop);
    return () => removeEventListener("popstate", onPop);
  }, []);

  // Chaque nouvelle page s’ouvre en haut (sauf lien vers une ancre « #… » et retour arrière).
  // Sans ça, Lenis gardait parfois la position de la page précédente.
  useLayoutEffect(() => {
    if (premier.current) {
      premier.current = false;
      return;
    }
    if (retour.current) {
      retour.current = false;
      return;
    }
    if (location.hash) return;
    lenisRef.current?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  }, [chemin]);

  // Défilement très doux
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const html = document.documentElement;
    html.style.scrollBehavior = "auto"; // le scroll-behavior: smooth du site gênerait Lenis
    const enTete = () => (parseFloat(getComputedStyle(html).getPropertyValue("--header-h")) || 72) + 16;
    const lenis = new Lenis({ lerp: 0.06, autoRaf: true, allowNestedScroll: true, anchors: { offset: -enTete() } });
    lenisRef.current = lenis;
    // Menu plein écran ouvert (overflow: hidden sur <html>) : on bloque le défilement de la page derrière.
    const obs = new MutationObserver(() => (html.style.overflow === "hidden" ? lenis.stop() : lenis.start()));
    obs.observe(html, { attributes: true, attributeFilter: ["style"] });
    return () => {
      obs.disconnect();
      lenis.destroy();
      lenisRef.current = null;
      html.style.scrollBehavior = "";
    };
  }, []);

  // Lignes en masque (relancé à chaque changement de page)
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const main = document.querySelector<HTMLElement>("main#contenu");
    if (!main) return;

    const dejaAnime = (el: Element) => {
      for (let n: Element | null = el; n && n !== main; n = n.parentElement) {
        if (/opacity|transform/.test(n.getAttribute("style") ?? "")) return true;
      }
      return false;
    };
    const visible = (el: Element) => {
      const r = el.getBoundingClientRect();
      return r.height > 0 && r.bottom > 0 && r.top < innerHeight;
    };
    const candidats = Array.from(main.querySelectorAll<HTMLElement>(CIBLES)).filter(
      (el) =>
        el.textContent?.trim() &&
        !el.querySelector(".pa-l, [data-sans-reveal]") &&
        !el.closest("[aria-hidden='true'], [data-sans-reveal], [class*='prose'], form") &&
        !dejaAnime(el) &&
        !visible(el),
    );
    const ensemble = new Set(candidats);
    const cibles = candidats.filter((el) => {
      for (let n = el.parentElement; n && n !== main; n = n.parentElement) if (ensemble.has(n)) return false;
      return true;
    });
    cibles.forEach(decouper);

    const io = new IntersectionObserver(
      (entrees) => {
        for (const e of entrees) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          io.unobserve(el);
          numeroterLignes(el);
          requestAnimationFrame(() => el.classList.add("pa-vu"));
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    cibles.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [chemin]);

  return null;
}

/** Découpe le texte en mots masqués (liens, <br>, <em>… gardés), sans couper aux espaces insécables. */
function decouper(el: HTMLElement) {
  el.classList.add("pa-texte");
  const marcheur = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const noeuds: Text[] = [];
  while (marcheur.nextNode()) noeuds.push(marcheur.currentNode as Text);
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
      mot.className = "pa-l";
      const dedans = document.createElement("span");
      dedans.className = "pa-li";
      dedans.textContent = m;
      mot.append(dedans);
      frag.append(mot);
    }
    // Dans une grille ou un flex, chaque mot deviendrait une case : on garde les mots ensemble.
    const parent = t.parentElement;
    if (parent && /flex|grid/.test(getComputedStyle(parent).display)) {
      const groupe = document.createElement("span");
      groupe.append(frag);
      t.replaceWith(groupe);
    } else t.replaceWith(frag);
  }
}

/** Les mots d'une même ligne montent ensemble (même délai), une ligne après l'autre. */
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
