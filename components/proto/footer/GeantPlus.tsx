"use client";

import { Fragment, useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import styles from "./GeantPlus.module.css";

/**
 * Proto footer « Géant + » : le nom géant sur fond de couleur, avec un élément qui réagit à la souris.
 * Toutes les animations à la souris passent par une seule boucle requestAnimationFrame (styles posés à la main,
 * pas d'état React à chaque image). Rien ne bouge si « réduire les animations » est activé ou au doigt.
 */

export const FONDS = {
  rose: { nom: "Rose", fond: "#f7dddf", texte: "#494141", ton: "#e7bfc2", clair: false },
  moutarde: { nom: "Moutarde", fond: "#fcc976", texte: "#494141", ton: "#e3ab55", clair: false },
  sauge: { nom: "Sauge", fond: "#bcd4b4", texte: "#494141", ton: "#9cb995", clair: false },
  lin: { nom: "Lin", fond: "#e0d9d2", texte: "#494141", ton: "#c9bfb5", clair: false },
  bordeaux: { nom: "Bordeaux", fond: "#8c373c", texte: "#ffe5e3", ton: "#a5484e", clair: true },
  ardoise: { nom: "Ardoise", fond: "#4f6c78", texte: "#ffe5e3", ton: "#62808c", clair: true },
} as const;

export type Fond = keyof typeof FONDS;

export const INTERACTIONS = [
  { id: "aimant", nom: "Aimant", info: "Les lettres s’écartent de la souris comme repoussées par un aimant, puis reviennent en place." },
  { id: "vague", nom: "Vague", info: "Les lettres se soulèvent en vague sous la souris quand elle passe le long du nom." },
  { id: "projecteur", nom: "Projecteur", info: "Le nom est dessiné au trait ; un rond de lumière suit la souris et remplit les lettres sous lui." },
  { id: "tabouret", nom: "Tabouret", info: "Le tabouret entre les deux mots suit la souris du regard : il s’incline vers elle, s’approche et grossit quand on s’en rapproche." },
  { id: "traine", nom: "Traînée", info: "En bougeant la souris, on sème des tabourets, fauteuils et lampes ton sur ton qui tournent puis s’effacent." },
  { id: "relief", nom: "Relief 3D", info: "Le nom s’incline en 3D selon la position de la souris, avec une ombre de couleur qui part à l’opposé." },
] as const;

export type Inter = (typeof INTERACTIONS)[number]["id"];

const MOTS = ["Studio", "Lixivel"];
const FORMES = ["tabouret", "fauteuil", "lampe"];

type Props = { fond: Fond; inter: Inter; infos: ReactNode; bouton: (clair: boolean) => ReactNode };

export default function GeantPlus({ fond, inter, infos, bouton }: Props) {
  const f = FONDS[fond];
  const reduce = useReducedMotion();
  const pied = useRef<HTMLElement>(null);
  const nom = useRef<HTMLDivElement>(null);
  const plateau = useRef<HTMLDivElement>(null);
  const relief = useRef<HTMLDivElement>(null);
  const tabouret = useRef<HTMLSpanElement>(null);
  const semis = useRef<HTMLDivElement>(null);
  const lettres = useRef<(HTMLSpanElement | null)[]>([]);
  // Souris relative au nom (px) et au footer (-1 → 1)
  const souris = useRef({ x: 0, y: 0, nx: 0, ny: 0, actif: false });
  const dernier = useRef({ x: -999, y: -999, n: 0 });

  useEffect(() => {
    if (reduce) return;
    const n = lettres.current.length;
    const cur = Array.from({ length: n }, () => ({ x: 0, y: 0, r: 0, s: 1 }));
    const tab = { x: 0, y: 0, r: 8, s: 1 };
    const vue = { rx: 0, ry: 0, ox: 0, oy: 0, rayon: 0 };
    const amortir = (a: number, b: number, k = 0.12) => a + (b - a) * k;
    let raf = 0;

    const tick = () => {
      const m = souris.current;
      const conteneur = nom.current;
      const H = conteneur ? conteneur.offsetHeight : 200;

      if (inter === "aimant" || inter === "vague") {
        lettres.current.forEach((el, i) => {
          if (!el) return;
          const cx = el.offsetLeft + el.offsetWidth / 2;
          const cy = el.offsetTop + el.offsetHeight / 2;
          let tx = 0,
            ty = 0,
            tr = 0,
            ts = 1;
          if (m.actif) {
            const dx = cx - m.x;
            const dy = cy - m.y;
            if (inter === "aimant") {
              const d = Math.max(1, Math.hypot(dx, dy));
              const p = Math.max(0, 1 - d / (H * 1.5)) ** 2;
              tx = (dx / d) * p * H * 0.45;
              ty = (dy / d) * p * H * 0.45;
              tr = (dx / d) * p * 18;
            } else {
              const g = Math.exp(-(dx * dx) / (2 * (H * 0.55) ** 2)) * Math.exp(-(dy * dy) / (2 * (H * 1.4) ** 2));
              ty = -g * H * 0.28;
              ts = 1 + g * 0.06;
              tr = -Math.sign(dx) * g * 4;
            }
          }
          const c = cur[i];
          c.x = amortir(c.x, tx);
          c.y = amortir(c.y, ty);
          c.r = amortir(c.r, tr);
          c.s = amortir(c.s, ts);
          el.style.transform = `translate(${c.x.toFixed(2)}px, ${c.y.toFixed(2)}px) rotate(${c.r.toFixed(2)}deg) scale(${c.s.toFixed(3)})`;
        });
      }

      if (inter === "tabouret" && tabouret.current) {
        const el = tabouret.current;
        const cx = el.offsetLeft + el.offsetWidth / 2;
        const cy = el.offsetTop + el.offsetHeight / 2;
        let tx = 0,
          ty = 0,
          tr = 8,
          ts = 1;
        if (m.actif) {
          const dx = m.x - cx;
          const dy = m.y - cy;
          const d = Math.hypot(dx, dy);
          const proche = Math.max(0, 1 - d / (H * 3));
          tr = Math.max(-40, Math.min(40, (dx / H) * 14));
          tx = Math.max(-H * 0.4, Math.min(H * 0.4, dx * 0.12));
          ty = Math.max(-H * 0.4, Math.min(H * 0.25, dy * 0.12));
          ts = 1 + proche * 0.3;
        }
        tab.x = amortir(tab.x, tx, 0.08);
        tab.y = amortir(tab.y, ty, 0.08);
        tab.r = amortir(tab.r, tr, 0.08);
        tab.s = amortir(tab.s, ts, 0.08);
        el.style.transform = `translate(${tab.x.toFixed(2)}px, ${tab.y.toFixed(2)}px) rotate(${tab.r.toFixed(2)}deg) scale(${tab.s.toFixed(3)})`;
      }

      if (inter === "projecteur" && conteneur) {
        vue.rayon = amortir(vue.rayon, m.actif ? H * 0.75 : 0, 0.1);
        conteneur.style.setProperty("--mx", `${m.x.toFixed(1)}px`);
        conteneur.style.setProperty("--my", `${m.y.toFixed(1)}px`);
        conteneur.style.setProperty("--rayon", `${vue.rayon.toFixed(1)}px`);
      }

      if (inter === "relief" && plateau.current && relief.current) {
        vue.rx = amortir(vue.rx, m.actif ? -m.ny * 14 : 0, 0.08);
        vue.ry = amortir(vue.ry, m.actif ? m.nx * 18 : 0, 0.08);
        vue.ox = amortir(vue.ox, m.actif ? -m.nx * H * 0.12 : H * 0.04, 0.08);
        vue.oy = amortir(vue.oy, m.actif ? -m.ny * H * 0.12 : H * 0.04, 0.08);
        plateau.current.style.transform = `rotateX(${vue.rx.toFixed(2)}deg) rotateY(${vue.ry.toFixed(2)}deg)`;
        relief.current.style.transform = `translate(${vue.ox.toFixed(1)}px, ${vue.oy.toFixed(1)}px)`;
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      lettres.current.forEach((el) => el && (el.style.transform = ""));
      if (tabouret.current) tabouret.current.style.transform = "";
      if (plateau.current) plateau.current.style.transform = "";
    };
  }, [inter, reduce]);

  const bouger = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || reduce) return;
    const r = nom.current?.getBoundingClientRect();
    const p = pied.current?.getBoundingClientRect();
    if (!r || !p) return;
    const m = souris.current;
    m.x = e.clientX - r.left;
    m.y = e.clientY - r.top;
    m.nx = ((e.clientX - p.left) / p.width) * 2 - 1;
    m.ny = ((e.clientY - p.top) / p.height) * 2 - 1;
    m.actif = true;

    // Traînée : un objet ton sur ton tous les 90 px parcourus
    if (inter === "traine" && semis.current) {
      const x = e.clientX - p.left;
      const y = e.clientY - p.top;
      const d = dernier.current;
      if (Math.hypot(x - d.x, y - d.y) > 90) {
        d.x = x;
        d.y = y;
        d.n += 1;
        const s = document.createElement("span");
        s.className = styles.seme;
        s.dataset.forme = FORMES[d.n % FORMES.length];
        s.style.left = `${x}px`;
        s.style.top = `${y}px`;
        s.style.setProperty("--rot", `${Math.round(Math.random() * 60 - 30)}deg`);
        s.style.setProperty("--taille", `${Math.round(120 + Math.random() * 90)}px`);
        s.addEventListener("animationend", () => s.remove());
        semis.current.appendChild(s);
      }
    }
  };

  const quitter = () => {
    souris.current.actif = false;
  };

  /** Les deux mots et le tabouret ; `avecRefs` = la rangée principale (celle qui bouge lettre par lettre). */
  const rangee = (avecRefs: boolean) => {
    let i = 0;
    return (
      <>
        {MOTS.map((mot, k) => (
          <Fragment key={mot}>
            {k === 1 && <span ref={avecRefs ? tabouret : undefined} className={styles.tabouret} aria-hidden />}
            <span className={styles.mot}>
            {[...mot].map((c) => {
              const idx = i++;
              return (
                <span
                  key={idx}
                  className={styles.lettre}
                  ref={
                    avecRefs
                      ? (el) => {
                          lettres.current[idx] = el;
                        }
                      : undefined
                  }
                >
                  {c}
                </span>
              );
            })}
            </span>
          </Fragment>
        ))}
      </>
    );
  };

  return (
    <footer
      ref={pied}
      className={styles.pied}
      data-footer
      data-inter={inter}
      data-clair={f.clair ? "" : undefined}
      {...(f.clair ? { "data-cta-clair": "" } : {})}
      style={{ "--gp-fond": f.fond, "--gp-texte": f.texte, "--gp-ton": f.ton } as CSSProperties}
      onPointerMove={bouger}
      onPointerLeave={quitter}
    >
      <div ref={semis} className={styles.semis} aria-hidden />

      <div className={styles.haut}>
        <div>
          <h2 className="t-hero">
            Un projet en tête ?
            <br />
            Prenons rendez-vous.
          </h2>
          <div className={styles.action}>{bouton(f.clair)}</div>
        </div>
        {infos}
      </div>

      <motion.div
        className={styles.scene}
        initial={reduce ? false : { opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -5% 0px" }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        role="img"
        aria-label="Studio Lixivel"
      >
        <div ref={plateau} className={styles.plateau}>
          {inter === "relief" && (
            <div ref={relief} className={`${styles.nom} ${styles.coucheRelief}`} aria-hidden>
              {rangee(false)}
            </div>
          )}
          <div ref={nom} className={`${styles.nom} ${inter === "projecteur" ? styles.coucheContour : ""}`} aria-hidden>
            {rangee(true)}
            {inter === "projecteur" && (
              <>
                <span className={styles.halo} />
                <div className={`${styles.nom} ${styles.couchePleine}`}>{rangee(false)}</div>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </footer>
  );
}
