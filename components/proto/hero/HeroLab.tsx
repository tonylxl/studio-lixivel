"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import { useReducedMotion } from "motion/react";
import Header from "@/components/Header";
import styles from "./HeroLab.module.css";

/**
 * Proto : labo du hero de l'accueil (hors menu, noindex).
 * On combine une mise en page, des couleurs, une illustration et la couleur du trait ;
 * le réglage est gardé dans l'adresse (#…) pour pouvoir l'envoyer tel quel.
 */

/* ---------- Réglages ---------- */

const MISES = [
  { id: "geant", nom: "Géant (actuel)", info: "La silhouette géante inclinée, comme aujourd’hui." },
  { id: "trace", nom: "Tracé", info: "L’objet se dessine de gauche à droite, puis laisse la place au suivant." },
  { id: "trio", nom: "Trio", info: "Les trois objets posés côte à côte, qui flottent doucement." },
  { id: "arches", nom: "Arches", info: "Trois arches de couleur qui montent du bas, un objet dans chacune ; les couleurs tournent." },
  { id: "split", nom: "Écran partagé", info: "Titre sur blanc à gauche, grand panneau de couleur arrondi à droite." },
  { id: "texte", nom: "Dans le titre", info: "Une pastille de couleur glissée dans la phrase, l’objet change dedans." },
  { id: "souris", nom: "Parallaxe", info: "Objets éparpillés qui suivent la souris en profondeur (dérive lente sur téléphone)." },
  { id: "tampons", nom: "Tampons", info: "Bougez la souris : elle laisse une traînée d’objets de couleur qui s’effacent." },
] as const;

type Mise = (typeof MISES)[number]["id"];

/** Fonds : `objet` = teinte ton sur ton (reprise de la maquette quand elle existe). */
const FONDS = {
  rose: { nom: "Rose", fond: "#f7dddf", objet: "#e0b8bb" },
  moutarde: { nom: "Moutarde", fond: "#fcc976", objet: "#d29e59" },
  sauge: { nom: "Sauge", fond: "#bcd4b4", objet: "#91ac9f" },
  lin: { nom: "Lin", fond: "#e0d9d2", objet: "#c4b8ac" },
  doux: { nom: "Doux", fond: "#f6f2ef", objet: "#e3d8d0" },
  blanc: { nom: "Blanc", fond: "#ffffff", objet: "#efe7e2" },
  inverse: { nom: "Rose clair", fond: "#ffe5e3", objet: "#f1c3c0" },
  ardoise: { nom: "Ardoise", fond: "#4f6c78", objet: "#3f5862", sombre: true },
  bordeaux: { nom: "Bordeaux", fond: "#8c373c", objet: "#732c31", sombre: true },
  sombre: { nom: "Brun", fond: "#494141", objet: "#3a3333", sombre: true },
} as const;

type FondId = keyof typeof FONDS;

const PALETTES: Record<string, { nom: string; fonds: FondId[] }> = {
  boucle: { nom: "Boucle actuelle", fonds: ["rose", "moutarde", "sauge"] },
  pastel: { nom: "Boucle pastel", fonds: ["rose", "lin", "inverse", "doux"] },
  chaude: { nom: "Boucle chaude", fonds: ["moutarde", "rose", "bordeaux"] },
  froide: { nom: "Boucle froide", fonds: ["sauge", "ardoise", "lin"] },
  toutes: { nom: "Toutes", fonds: ["rose", "moutarde", "sauge", "lin", "ardoise", "bordeaux"] },
  ...Object.fromEntries(Object.entries(FONDS).map(([id, f]) => [id, { nom: f.nom, fonds: [id as FondId] }])),
};

const ENCRES = [
  { id: "ton", nom: "Ton sur ton" },
  { id: "bordeaux", nom: "Bordeaux" },
  { id: "blanc", nom: "Blanc" },
  { id: "brun", nom: "Brun" },
  { id: "original", nom: "Dessin d’origine" },
] as const;

type Encre = (typeof ENCRES)[number]["id"];

const FORMES = ["tabouret", "fauteuil", "lampe"] as const;
type Forme = (typeof FORMES)[number];

const OBJETS = [
  { id: "alterne", nom: "Les trois" },
  { id: "tabouret", nom: "Tabouret" },
  { id: "fauteuil", nom: "Fauteuil" },
  { id: "lampe", nom: "Lampe" },
] as const;

type ObjetId = (typeof OBJETS)[number]["id"];

const VITESSES = [
  { id: "lente", nom: "Lente", ms: 5000 },
  { id: "normale", nom: "Normale", ms: 3000 },
  { id: "rapide", nom: "Rapide", ms: 1600 },
] as const;

type Reglages = { mise: Mise; palette: string; encre: Encre; objet: ObjetId; vitesse: string; incline: boolean };

const DEFAUT: Reglages = { mise: "geant", palette: "boucle", encre: "ton", objet: "alterne", vitesse: "normale", incline: true };

const IMAGES: Record<Forme, string> = {
  tabouret: "/images/tabouret.webp",
  fauteuil: "/images/fauteuil.webp",
  lampe: "/images/lampe.png",
};

function lireAdresse(): Reglages {
  if (typeof window === "undefined") return DEFAUT;
  const p = new URLSearchParams(window.location.hash.slice(1));
  const r = { ...DEFAUT };
  const mise = p.get("mise");
  if (mise && MISES.some((m) => m.id === mise)) r.mise = mise as Mise;
  const palette = p.get("couleurs");
  if (palette && PALETTES[palette]) r.palette = palette;
  const encre = p.get("trait");
  if (encre && ENCRES.some((e) => e.id === encre)) r.encre = encre as Encre;
  const objet = p.get("objet");
  if (objet && OBJETS.some((o) => o.id === objet)) r.objet = objet as ObjetId;
  const vitesse = p.get("vitesse");
  if (vitesse && VITESSES.some((v) => v.id === vitesse)) r.vitesse = vitesse;
  if (p.get("incline") === "non") r.incline = false;
  return r;
}

function ecrireAdresse(r: Reglages) {
  const p = new URLSearchParams({ mise: r.mise, couleurs: r.palette, trait: r.encre, objet: r.objet, vitesse: r.vitesse });
  if (!r.incline) p.set("incline", "non");
  history.replaceState(null, "", `#${p.toString()}`);
}

/* ---------- Couleurs ---------- */

function encreDe(encre: Encre, fond: FondId): string {
  switch (encre) {
    case "bordeaux":
      return FONDS[fond].fond === "#8c373c" ? "#ffe5e3" : "#8c373c";
    case "blanc":
      return "#ffffff";
    case "brun":
      return "sombre" in FONDS[fond] ? "#ffe5e3" : "#494141";
    default:
      return FONDS[fond].objet;
  }
}

/* ---------- Objet (silhouette en masque, ou dessin d'origine) ---------- */

function Objet({ forme, couleur, original, className, style }: { forme: Forme; couleur: string; original: boolean; className?: string; style?: CSSProperties }) {
  const css = { ...style, ["--img" as string]: `url(${IMAGES[forme]})`, ["--encre" as string]: couleur } as CSSProperties;
  return <span className={`${styles.objet} ${original ? styles["objet--original"] : ""} ${className ?? ""}`} data-forme={forme} style={css} aria-hidden />;
}

/* ---------- Labo ---------- */

export default function HeroLab() {
  const reduce = useReducedMotion();
  const [r, setR] = useState<Reglages>(DEFAUT);
  const [pret, setPret] = useState(false);
  const [i, setI] = useState(0);
  const [panneau, setPanneau] = useState(true);

  useEffect(() => {
    setR(lireAdresse());
    setPret(true);
  }, []);

  useEffect(() => {
    if (pret) ecrireAdresse(r);
  }, [r, pret]);

  const ms = VITESSES.find((v) => v.id === r.vitesse)?.ms ?? 3000;
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setI((n) => n + 1), ms);
    return () => clearInterval(t);
  }, [ms, reduce]);

  const maj = <K extends keyof Reglages>(k: K, v: Reglages[K]) => {
    setR((x) => ({ ...x, [k]: v }));
    setI(0);
  };

  const fonds = PALETTES[r.palette].fonds;
  const fondId = fonds[i % fonds.length];
  const fond = FONDS[fondId];
  const formes: Forme[] = r.objet === "alterne" ? [...FORMES] : [r.objet];
  const forme = formes[i % formes.length];
  const original = r.encre === "original";
  const encre = encreDe(r.encre, fondId);
  const sombre = "sombre" in fond;

  /** Mises en page posées sur blanc : le fond choisi colore les pastilles, arches, panneaux. */
  const surBlanc = r.mise === "arches" || r.mise === "split" || r.mise === "texte";

  const hero = {
    ["--hero-fond" as string]: surBlanc ? "#ffffff" : fond.fond,
    ["--duree" as string]: `${ms}ms`,
  } as CSSProperties;

  return (
    <div className={styles.page} data-sombre={!surBlanc && sombre ? "" : undefined}>
      <Header source="proto-hero" variant="overlay" />
      <main id="contenu" data-sans-reveal>
        <section className={styles.hero} style={hero} data-mise={r.mise} data-incline={r.incline ? "" : undefined}>
          {r.mise !== "texte" && (
            <div className={styles.inner}>
              <h1 className={`t-hero ${styles.titre}`}>
                Architecte d’intérieur,
                <br />
                des lieux qui vous racontent.
              </h1>
            </div>
          )}

          {r.mise === "geant" && (
            <div className={styles.geant}>
              {FORMES.map((f) => (
                <Objet key={f} forme={f} couleur={encre} original={original} className={styles.fondu} style={{ opacity: f === forme ? 1 : 0 }} />
              ))}
            </div>
          )}

          {r.mise === "trace" && (
            <div className={styles.trace}>
              <Objet key={i} forme={forme} couleur={encre} original={original} className={styles.traceObjet} />
            </div>
          )}

          {r.mise === "trio" && (
            <div className={styles.trio}>
              {FORMES.map((f, n) => {
                const fid = fonds[(i + n) % fonds.length];
                return (
                  <div key={f} className={styles.trioCase} style={{ ["--n" as string]: n } as CSSProperties}>
                    <Objet forme={f} couleur={r.encre === "ton" ? FONDS[fid].objet : encreDe(r.encre, fondId)} original={original} />
                  </div>
                );
              })}
            </div>
          )}

          {r.mise === "arches" && (
            <div className={styles.arches}>
              {FORMES.map((f, n) => {
                const fid = fonds[(i + n) % fonds.length];
                return (
                  <div key={f} className={styles.arche} style={{ ["--n" as string]: n, background: FONDS[fid].fond } as CSSProperties}>
                    <Objet forme={f} couleur={encreDe(r.encre, fid)} original={original} className={styles.archeObjet} />
                  </div>
                );
              })}
            </div>
          )}

          {r.mise === "split" && (
            <div className={styles.split} style={{ background: fond.fond }}>
              {FORMES.map((f) => (
                <Objet key={f} forme={f} couleur={encre} original={original} className={styles.fondu} style={{ opacity: f === forme ? 1 : 0 }} />
              ))}
            </div>
          )}

          {r.mise === "texte" && (
            <div className={styles.inner}>
              <h1 className={`t-hero ${styles.titre} ${styles.titreGrand}`}>
                Architecte d’intérieur, des lieux{" "}
                <span className={styles.pastille} style={{ background: fond.fond }}>
                  {FORMES.map((f) => (
                    <Objet key={f} forme={f} couleur={encre} original={original} className={styles.fondu} style={{ opacity: f === forme ? 1 : 0 }} />
                  ))}
                </span>{" "}
                qui vous racontent.
              </h1>
            </div>
          )}

          {r.mise === "souris" && <Parallaxe fonds={fonds} encre={r.encre} original={original} />}

          {r.mise === "tampons" && <Tampons fonds={fonds} formes={formes} encre={r.encre} original={original} />}
        </section>

        <section className={styles.suite}>
          <p className="t-petit c-2">Suite de la page (pour voir le passage de la nav au blanc en défilant).</p>
        </section>
      </main>

      <aside className={styles.panneau} data-ouvert={panneau ? "" : undefined} aria-label="Réglages du hero">
        <button type="button" className={styles.panneauBtn} onClick={() => setPanneau((v) => !v)}>
          {panneau ? "Masquer les réglages" : "Réglages"}
        </button>
        {panneau && (
          <div className={styles.panneauCorps}>
            <Groupe titre="Mise en page" info={MISES.find((m) => m.id === r.mise)?.info}>
              {MISES.map((m) => (
                <Choix key={m.id} actif={r.mise === m.id} onClick={() => maj("mise", m.id)}>
                  {m.nom}
                </Choix>
              ))}
            </Groupe>
            <Groupe titre={surBlanc ? "Couleurs (pastilles / panneaux)" : "Couleurs du fond"}>
              {Object.entries(PALETTES)
                .filter(([, p]) => p.fonds.length > 1)
                .map(([id, p]) => (
                  <Choix key={id} actif={r.palette === id} onClick={() => maj("palette", id)}>
                    <span className={styles.nuancier}>
                      {p.fonds.map((f) => (
                        <i key={f} style={{ background: FONDS[f].fond }} />
                      ))}
                    </span>
                    {p.nom}
                  </Choix>
                ))}
              <span className={styles.pastilles}>
                {(Object.keys(FONDS) as FondId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    title={FONDS[id].nom}
                    aria-label={FONDS[id].nom}
                    aria-pressed={r.palette === id}
                    data-actif={r.palette === id ? "" : undefined}
                    className={styles.pastilleBtn}
                    style={{ background: FONDS[id].fond }}
                    onClick={() => maj("palette", id)}
                  />
                ))}
              </span>
            </Groupe>
            <Groupe titre="Illustration">
              {OBJETS.map((o) => (
                <Choix key={o.id} actif={r.objet === o.id} onClick={() => maj("objet", o.id)}>
                  {o.nom}
                </Choix>
              ))}
            </Groupe>
            <Groupe titre="Couleur du dessin">
              {ENCRES.map((e) => (
                <Choix key={e.id} actif={r.encre === e.id} onClick={() => maj("encre", e.id)}>
                  {e.nom}
                </Choix>
              ))}
            </Groupe>
            <Groupe titre="Rythme">
              {VITESSES.map((v) => (
                <Choix key={v.id} actif={r.vitesse === v.id} onClick={() => maj("vitesse", v.id)}>
                  {v.nom}
                </Choix>
              ))}
              <Choix actif={r.incline} onClick={() => maj("incline", !r.incline)}>
                Incliné
              </Choix>
            </Groupe>
            <button type="button" className={styles.reinit} onClick={() => setR(DEFAUT)}>
              Revenir au hero actuel
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

function Groupe({ titre, info, children }: { titre: string; info?: string; children: React.ReactNode }) {
  return (
    <div className={styles.groupe}>
      <p className={styles.groupeTitre}>{titre}</p>
      <div className={styles.choix}>{children}</div>
      {info && <p className={styles.info}>{info}</p>}
    </div>
  );
}

function Choix({ actif, onClick, children }: { actif: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" className={styles.choixBtn} data-actif={actif ? "" : undefined} aria-pressed={actif} onClick={onClick}>
      {children}
    </button>
  );
}

/* ---------- Parallaxe : objets éparpillés, profondeur selon la souris ---------- */

const POSITIONS = [
  { x: 58, y: 18, t: 300, p: 1, rot: 8 },
  { x: 80, y: 44, t: 220, p: 0.6, rot: -10 },
  { x: 40, y: 54, t: 380, p: 1.4, rot: -4 },
  { x: 8, y: 60, t: 180, p: 0.4, rot: 12 },
  { x: 70, y: 70, t: 160, p: 0.3, rot: 18 },
  { x: 24, y: 30, t: 120, p: 0.2, rot: -16 },
];

function Parallaxe({ fonds, encre, original }: { fonds: FondId[]; encre: Encre; original: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current?.parentElement;
    if (!el) return;
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      ref.current?.style.setProperty("--mx", String(((e.clientX - b.left) / b.width) * 2 - 1));
      ref.current?.style.setProperty("--my", String(((e.clientY - b.top) / b.height) * 2 - 1));
    };
    el.addEventListener("pointermove", move);
    return () => el.removeEventListener("pointermove", move);
  }, []);
  return (
    <div ref={ref} className={styles.parallaxe}>
      {POSITIONS.map((p, n) => {
        const fid = fonds[n % fonds.length];
        const couleur = encre === "ton" ? FONDS[fid].objet : encreDe(encre, fonds[0]);
        return (
          <Objet
            key={n}
            forme={FORMES[n % 3]}
            couleur={couleur}
            original={original}
            className={styles.paraObjet}
            style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.t, ["--p" as string]: p.p, ["--rot" as string]: `${p.rot}deg`, ["--n" as string]: n } as CSSProperties}
          />
        );
      })}
    </div>
  );
}

/* ---------- Tampons : traînée d'objets derrière la souris ---------- */

type Tampon = { id: number; x: number; y: number; forme: Forme; couleur: string; fond: string; rot: number };

function Tampons({ fonds, formes, encre, original }: { fonds: FondId[]; formes: Forme[]; encre: Encre; original: boolean }) {
  const [liste, setListe] = useState<Tampon[]>([]);
  const dernier = useRef<{ x: number; y: number } | null>(null);
  const compteur = useRef(0);

  const poser = useCallback(
    (x: number, y: number) => {
      const n = compteur.current++;
      const fid = fonds[n % fonds.length];
      const t: Tampon = {
        id: n,
        x,
        y,
        forme: formes[n % formes.length],
        fond: FONDS[fid].fond,
        couleur: encre === "ton" ? FONDS[fid].objet : encreDe(encre, fid),
        rot: ((n * 37) % 30) - 15,
      };
      setListe((l) => [...l.slice(-14), t]);
      setTimeout(() => setListe((l) => l.filter((x) => x.id !== t.id)), 1400);
    },
    [fonds, formes, encre],
  );

  const move = (e: RPointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - b.left;
    const y = e.clientY - b.top;
    const d = dernier.current;
    if (!d || Math.hypot(x - d.x, y - d.y) > 110) {
      dernier.current = { x, y };
      poser(x, y);
    }
  };

  return (
    <div className={styles.tampons} onPointerMove={move}>
      {liste.length === 0 && <p className={styles.astuce}>Bougez la souris ici</p>}
      {liste.map((t) => (
        <span key={t.id} className={styles.tampon} style={{ left: t.x, top: t.y, background: t.fond, ["--rot" as string]: `${t.rot}deg` } as CSSProperties}>
          <Objet forme={t.forme} couleur={t.couleur} original={original} />
        </span>
      ))}
    </div>
  );
}
