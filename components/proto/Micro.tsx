"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import styles from "./micro.module.css";

/* --------------------------------------------------------------------------
   Proto micro-interactions (page /proto/micro, hors menu, noindex).
   Chaque démo est autonome : on garde celles que Tony choisit, puis on les
   déplace dans globals.css / les vrais composants.
   -------------------------------------------------------------------------- */

const Fleche = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
    <path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** 1. Lettres qui roulent : chaque lettre monte et sa copie arrive par-dessous, en décalé. */
export function CtaRoule({ children }: { children: string }) {
  return (
    <a href="#" className={`btn ${styles.roule}`} onClick={(e) => e.preventDefault()} aria-label={children}>
      <span className={styles.rouleMasque} aria-hidden>
        {[...children].map((c, i) => (
          <span key={i} className={styles.rouleLettre} style={{ "--i": i } as CSSProperties}>
            {c === " " ? " " : c}
          </span>
        ))}
      </span>
    </a>
  );
}

/** 2. Bouton magnétique : il est attiré par la souris, le texte un peu plus que le fond (profondeur). */
export function CtaMagnetique({ children }: { children: ReactNode }) {
  const zone = useRef<HTMLDivElement>(null);
  const [t, setT] = useState({ x: 0, y: 0, actif: false });
  const move = (e: RPointerEvent) => {
    if (e.pointerType !== "mouse" || !zone.current) return;
    const r = zone.current.getBoundingClientRect();
    setT({ x: e.clientX - (r.left + r.width / 2), y: e.clientY - (r.top + r.height / 2), actif: true });
  };
  return (
    <div ref={zone} className={styles.aimantZone} onPointerMove={move} onPointerLeave={() => setT({ x: 0, y: 0, actif: false })}>
      <a
        href="#"
        onClick={(e) => e.preventDefault()}
        className={`btn ${styles.aimant}`}
        data-actif={t.actif || undefined}
        style={{ transform: `translate(${t.x * 0.35}px, ${t.y * 0.45}px)` }}
      >
        <span style={{ transform: `translate(${t.x * 0.15}px, ${t.y * 0.2}px)`, display: "inline-block" }} className={styles.aimantTexte}>
          {children}
        </span>
      </a>
    </div>
  );
}

/** 3. Remplissage depuis le curseur : la couleur entre par où arrive la souris et ressort par où elle part. */
export function CtaRemplissage({ children }: { children: ReactNode }) {
  const [p, setP] = useState({ x: 0, y: 0, dedans: false });
  const pos = (e: RPointerEvent<HTMLAnchorElement>, dedans: boolean) => {
    const r = e.currentTarget.getBoundingClientRect();
    setP({ x: e.clientX - r.left, y: e.clientY - r.top, dedans });
  };
  return (
    <a
      href="#"
      onClick={(e) => e.preventDefault()}
      className={`btn btn--ghost ${styles.remplir}`}
      data-dedans={p.dedans || undefined}
      onPointerEnter={(e) => pos(e, true)}
      onPointerLeave={(e) => pos(e, false)}
    >
      <span className={styles.remplirTache} style={{ left: p.x, top: p.y }} aria-hidden />
      <span className={styles.remplirTexte}>{children}</span>
    </a>
  );
}

/** 4. Flèche qui file : elle sort à droite et une nouvelle revient par la gauche. */
export function CtaFleche({ children, sombre }: { children: ReactNode; sombre?: boolean }) {
  return (
    <a href="#" onClick={(e) => e.preventDefault()} className={`btn ${sombre ? "btn--sombre" : ""} ${styles.fleche}`}>
      {children}
      <span className={styles.flecheBoite} aria-hidden>
        <span className={styles.flecheA}>
          <Fleche />
        </span>
        <span className={styles.flecheB}>
          <Fleche />
        </span>
      </span>
    </a>
  );
}

/** 5. Pastille qui s’étend : le petit rond devant le texte grossit jusqu’à remplir le bouton. */
export function CtaPastille({ children }: { children: ReactNode }) {
  return (
    <a href="#" onClick={(e) => e.preventDefault()} className={styles.pastille}>
      <span className={styles.pastilleRond} aria-hidden />
      <span className={styles.pastilleTexte}>{children}</span>
      <span className={styles.pastilleFleche} aria-hidden>
        <Fleche />
      </span>
    </a>
  );
}

/** 6. Soulignement qui traverse : il entre par la gauche et repart par la droite (au lieu de revenir en arrière). */
export function LienTraverse({ children }: { children: ReactNode }) {
  return (
    <a href="#" onClick={(e) => e.preventDefault()} className={styles.traverse}>
      {children}
    </a>
  );
}

/** 7. Carte inclinée : la photo pivote légèrement vers la souris, avec un reflet de lumière. */
export function CarteInclinee({ src, alt, titre, sousTitre }: { src: string; alt: string; titre: string; sousTitre: string }) {
  const [v, setV] = useState({ rx: 0, ry: 0, lx: 50, ly: 50, actif: false });
  const move = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setV({ rx: (0.5 - py) * 7, ry: (px - 0.5) * 9, lx: px * 100, ly: py * 100, actif: true });
  };
  return (
    <div className={styles.carteScene} onPointerMove={move} onPointerLeave={() => setV({ rx: 0, ry: 0, lx: 50, ly: 50, actif: false })}>
      <div
        className={styles.carte}
        data-actif={v.actif || undefined}
        style={
          {
            transform: `rotateX(${v.rx}deg) rotateY(${v.ry}deg)`,
            "--lx": `${v.lx}%`,
            "--ly": `${v.ly}%`,
          } as CSSProperties
        }
      >
        <div className={styles.cartePhoto}>
          <Image src={src} alt={alt} fill sizes="(max-width: 760px) 90vw, 40vw" />
          <span className={styles.carteReflet} aria-hidden />
        </div>
        <div className={styles.carteLegende}>
          <span className="t-carte">{titre}</span>
          <span className="c-2">{sousTitre}</span>
        </div>
      </div>
    </div>
  );
}

/** 8. Lampe torche : sous la souris, la photo noir et blanc révèle sa couleur. */
export function PhotoTorche({ nb, couleur, alt }: { nb: string; couleur: string; alt: string }) {
  const [p, setP] = useState({ x: 50, y: 50, actif: false });
  const move = (e: RPointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setP({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100, actif: true });
  };
  return (
    <div
      className={styles.torche}
      onPointerMove={move}
      onPointerDown={move}
      onPointerLeave={() => setP((o) => ({ ...o, actif: false }))}
      style={{ "--x": `${p.x}%`, "--y": `${p.y}%` } as CSSProperties}
      data-actif={p.actif || undefined}
    >
      <Image src={nb} alt={alt} fill sizes="(max-width: 760px) 90vw, 45vw" />
      <div className={styles.torcheCouleur} aria-hidden>
        <Image src={couleur} alt="" fill sizes="(max-width: 760px) 90vw, 45vw" />
      </div>
    </div>
  );
}

/** 9. Onde au clic : retour visuel au toucher (téléphone compris), avec une petite vibration sur Android. */
export function CtaOnde({ children }: { children: ReactNode }) {
  const [ondes, setOndes] = useState<{ id: number; x: number; y: number }[]>([]);
  const down = (e: RPointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const id = Date.now() + Math.random();
    setOndes((o) => [...o, { id, x: e.clientX - r.left, y: e.clientY - r.top }]);
    if ("vibrate" in navigator) navigator.vibrate?.(8);
    setTimeout(() => setOndes((o) => o.filter((w) => w.id !== id)), 700);
  };
  return (
    <button type="button" className={`btn btn--sombre ${styles.onde}`} onPointerDown={down}>
      {ondes.map((w) => (
        <span key={w.id} className={styles.ondeRond} style={{ left: w.x, top: w.y }} aria-hidden />
      ))}
      <span className={styles.ondeTexte}>{children}</span>
    </button>
  );
}
