"use client";

import { useEffect, useState, type CSSProperties } from "react";
import styles from "./LoaderLab.module.css";

/**
 * Proto : labo du loader (hors menu, noindex). Chaque version se joue par-dessus la vraie page d'accueil ;
 * « Rejouer » la relance. Le choix est gardé dans l'adresse (#v=…).
 */

const VERSIONS = [
  { id: "arches", nom: "Arches", info: "Trois arches de couleur montent et couvrent l’écran, puis repartent vers le haut et laissent place au hero (qui reprend les arches).", duree: 2300 },
  { id: "compteur", nom: "Compteur", info: "Grand pourcentage qui défile en bas à gauche, le fond passe rose → moutarde → sauge, puis le panneau remonte avec des coins arrondis.", duree: 2500 },
  { id: "dessin", nom: "Dessin", info: "Le tabouret se dessine en bordeaux sur fond rose, puis un cercle s’ouvre au centre sur la page.", duree: 2400 },
  { id: "nom", nom: "Nom", info: "« Studio Lixivel » arrive ligne par ligne en masque, puis l’écran s’ouvre en deux (haut et bas).", duree: 2300 },
  { id: "pastilles", nom: "Pastilles", info: "Trois pastilles de couleur sautillent, celle du milieu (bordeaux) grandit jusqu’à remplir l’écran, qui s’efface sur la page.", duree: 2400 },
  { id: "photos", nom: "Photos", info: "Les photos de projets défilent très vite dans un petit cadre, la dernière s’ouvre en plein écran puis s’efface.", duree: 2600 },
] as const;

type V = (typeof VERSIONS)[number]["id"];

const PHOTOS = ["/images/bureau.jpg", "/images/chambre.jpg", "/images/salon-cheminee-arche.webp", "/images/approche-chambre.webp", "/images/approche-salon.webp"];

export default function LoaderLab() {
  const [v, setV] = useState<V>("arches");
  const [tour, setTour] = useState(0);
  const [visible, setVisible] = useState(true);
  const [panneau, setPanneau] = useState(true);

  useEffect(() => {
    const h = new URLSearchParams(window.location.hash.slice(1)).get("v");
    if (h && VERSIONS.some((x) => x.id === h)) setV(h as V);
  }, []);

  const version = VERSIONS.find((x) => x.id === v)!;

  useEffect(() => {
    history.replaceState(null, "", `#v=${v}`);
    setVisible(true);
    window.scrollTo(0, 0);
    document.documentElement.style.overflow = "hidden";
    // L'entrée du hero (titre, arches) attend la fin du loader : remise à zéro puis pause, relancée juste avant la fin.
    const hero = document.querySelector("main > section");
    const anims = hero ? hero.getAnimations({ subtree: true }) : [];
    anims.forEach((a) => {
      a.cancel();
      a.pause();
    });
    const t1 = setTimeout(() => anims.forEach((a) => a.play()), Math.max(0, version.duree - 600));
    const t2 = setTimeout(() => {
      setVisible(false);
      document.documentElement.style.overflow = "";
    }, version.duree);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      anims.forEach((a) => a.play());
      document.documentElement.style.overflow = "";
    };
  }, [v, tour, version.duree]);

  const jouer = (x: V) => {
    setV(x);
    setTour((n) => n + 1);
  };

  return (
    <>
      {visible && (
        <div key={`${v}-${tour}`} className={styles.loader} data-v={v} data-sans-reveal aria-hidden>
          {v === "arches" && <Arches />}
          {v === "compteur" && <Compteur />}
          {v === "dessin" && <Dessin />}
          {v === "nom" && <Nom />}
          {v === "pastilles" && <Pastilles />}
          {v === "photos" && <Photos />}
        </div>
      )}

      <aside className={styles.panneau} aria-label="Réglages du loader">
        <button type="button" className={styles.panneauBtn} onClick={() => setPanneau((p) => !p)}>
          {panneau ? "Masquer" : "Loader"}
        </button>
        {panneau && (
          <div className={styles.panneauCorps}>
            <div className={styles.choix}>
              {VERSIONS.map((x) => (
                <button key={x.id} type="button" className={styles.choixBtn} data-actif={x.id === v ? "" : undefined} onClick={() => jouer(x.id)}>
                  {x.nom}
                </button>
              ))}
            </div>
            <p className={styles.info}>{version.info}</p>
            <button type="button" className={styles.rejouer} onClick={() => setTour((n) => n + 1)}>
              ↻ Rejouer
            </button>
          </div>
        )}
      </aside>
    </>
  );
}

/* ---------- 1. Arches ---------- */

function Arches() {
  return (
    <div className={styles.arches}>
      {["#f7dddf", "#fcc976", "#bcd4b4"].map((c, n) => (
        <span key={c} className={styles.archeCol} style={{ background: c, ["--n" as string]: n } as CSSProperties} />
      ))}
      <p className={styles.archesNom}>Studio Lixivel</p>
    </div>
  );
}

/* ---------- 2. Compteur ---------- */

function Compteur() {
  const [n, setN] = useState(0);
  useEffect(() => {
    const debut = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - debut) / 1600);
      setN(Math.round((1 - (1 - p) ** 3) * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const etape = n < 34 ? 0 : n < 67 ? 1 : 2;
  const fonds = ["#f7dddf", "#fcc976", "#bcd4b4"];
  const objets = ["#e0b8bb", "#d29e59", "#91ac9f"];
  return (
    <div className={styles.compteur} style={{ background: fonds[etape] }}>
      <span className={styles.compteurObjet} style={{ background: objets[etape] }} />
      <p className={styles.compteurNom}>Studio Lixivel</p>
      <p className={`t-xxl ${styles.compteurNb}`}>{n}</p>
    </div>
  );
}

/* ---------- 3. Dessin ---------- */

function Dessin() {
  return (
    <div className={styles.dessin}>
      <span className={styles.dessinObjet} />
    </div>
  );
}

/* ---------- 4. Nom ---------- */

function Nom() {
  return (
    <div className={styles.nom}>
      <div className={styles.nomHaut} />
      <div className={styles.nomBas} />
      <p className={styles.nomTexte}>
        <span className={styles.ligne}>
          <span style={{ animationDelay: "0.1s" }}>Studio</span>
        </span>
        <span className={styles.ligne}>
          <span style={{ animationDelay: "0.22s" }}>Lixivel</span>
        </span>
        <span className={`${styles.ligne} ${styles.nomSous}`}>
          <span style={{ animationDelay: "0.5s" }}>architecte d’intérieur</span>
        </span>
      </p>
    </div>
  );
}

/* ---------- 5. Pastilles ---------- */

function Pastilles() {
  return (
    <div className={styles.pastilles}>
      <span style={{ background: "#f7dddf", ["--n" as string]: 0 } as CSSProperties} />
      <span className={styles.pastilleCentre} style={{ background: "#8c373c", ["--n" as string]: 1 } as CSSProperties} />
      <span style={{ background: "#bcd4b4", ["--n" as string]: 2 } as CSSProperties} />
    </div>
  );
}

/* ---------- 6. Photos ---------- */

function Photos() {
  const [k, setK] = useState(0);
  useEffect(() => {
    const t = setInterval(() => {
      setK((x) => {
        if (x >= PHOTOS.length - 1) {
          clearInterval(t);
          return x;
        }
        return x + 1;
      });
    }, 220);
    return () => clearInterval(t);
  }, []);
  return (
    <div className={styles.photos}>
      <div className={styles.cadre}>
        {PHOTOS.map((src, n) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={src} src={src} alt="" style={{ opacity: n <= k ? 1 : 0 }} />
        ))}
      </div>
      <p className={styles.photosNb}>
        {String(k + 1).padStart(2, "0")} / {String(PHOTOS.length).padStart(2, "0")}
      </p>
    </div>
  );
}
