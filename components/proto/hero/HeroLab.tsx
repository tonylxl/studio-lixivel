"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MutableRefObject,
  type PointerEvent as RPointerEvent,
  type RefObject,
} from "react";
import { useReducedMotion } from "motion/react";
import Header from "@/components/Header";
import styles from "./HeroLab.module.css";

/**
 * Proto : labo du hero de l'accueil (hors menu, noindex), piste « interactif à la souris ».
 * On combine une mise en page, des couleurs, une illustration et la couleur du trait ;
 * le réglage est gardé dans l'adresse (#…) pour pouvoir l'envoyer tel quel.
 */

/* ---------- Réglages ---------- */

const MISES = [
  { id: "geant", nom: "Géant", info: "La silhouette géante s’oriente vers la souris, en relief. Un clic passe à l’objet et à la couleur suivants.", astuce: "Bougez la souris · cliquez pour changer" },
  { id: "arches", nom: "Arches", info: "L’arche survolée s’élargit et monte, son objet se redresse. Un clic change sa couleur.", astuce: "Survolez une arche · cliquez pour changer sa couleur" },
  { id: "tampons", nom: "Tampons", info: "La souris laisse une traînée d’objets de couleur qui s’effacent.", astuce: "Bougez la souris" },
  { id: "projecteur", nom: "Projecteur", info: "Page blanche où les objets sont à peine visibles ; un rond de couleur suit la souris et les révèle. Sans souris, il se promène seul. Un clic allume tout.", astuce: "Promenez la lumière · cliquez pour tout allumer" },
  { id: "aimant", nom: "Aimant", info: "Une grille de petits objets qui s’écartent et pivotent au passage de la souris, puis reviennent en place.", astuce: "Passez la souris sur les objets" },
  { id: "gomme", nom: "Gomme", info: "La couleur recouvre une photo de projet : on frotte pour la découvrir, puis la couleur revient doucement. Un clic change de photo.", astuce: "Frottez pour découvrir un projet · cliquez pour changer de photo" },
  { id: "jeter", nom: "Lancer", info: "Des pastilles d’objets tombent et s’entassent en bas ; on les pousse avec la souris, on les attrape et on les lance. Un clic dans le vide en ajoute une.", astuce: "Attrapez et lancez les objets · cliquez dans le vide pour en ajouter" },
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

const PHOTOS = ["/images/bureau.jpg", "/images/chambre.jpg", "/images/salon-cheminee-arche.webp", "/images/approche-salon.webp"];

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

/* ---------- Souris partagée : position lissée en variables CSS (--px, --py, --mx, --my) ---------- */

type Pointeur = { x: number; y: number; tx: number; ty: number; w: number; h: number; dernier: number; reel: boolean };

/**
 * Suit la souris sur `ref` et écrit sa position lissée en variables CSS.
 * `errance` : sans souris depuis 2,5 s (ou sur téléphone), le point se promène seul.
 */
function usePointeur(ref: RefObject<HTMLElement | null>, errance: boolean) {
  const etat = useRef<Pointeur>({ x: 0, y: 0, tx: 0, ty: 0, w: 1, h: 1, dernier: -1e9, reel: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const s = etat.current;
    const mesure = () => {
      const b = el.getBoundingClientRect();
      s.w = b.width;
      s.h = b.height;
    };
    mesure();
    s.x = s.tx = s.w * 0.62;
    s.y = s.ty = s.h * 0.6;
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      s.tx = e.clientX - b.left;
      s.ty = e.clientY - b.top;
      s.dernier = performance.now();
      s.reel = true;
    };
    const sort = () => {
      s.reel = false;
      s.dernier = -1e9;
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", move);
    el.addEventListener("pointerleave", sort);
    window.addEventListener("resize", mesure);
    let raf = 0;
    const tick = (t: number) => {
      if (errance && t - s.dernier > 2500) {
        s.reel = false;
        s.tx = s.w * (0.58 + 0.28 * Math.sin(t / 2300));
        s.ty = s.h * (0.6 + 0.24 * Math.sin(t / 1700 + 1));
      }
      s.x += (s.tx - s.x) * 0.12;
      s.y += (s.ty - s.y) * 0.12;
      el.style.setProperty("--px", `${s.x.toFixed(1)}px`);
      el.style.setProperty("--py", `${s.y.toFixed(1)}px`);
      el.style.setProperty("--mx", ((s.x / s.w) * 2 - 1).toFixed(3));
      el.style.setProperty("--my", ((s.y / s.h) * 2 - 1).toFixed(3));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointerleave", sort);
      window.removeEventListener("resize", mesure);
    };
  }, [ref, errance]);
  return etat;
}

/* ---------- Labo ---------- */

export default function HeroLab() {
  const reduce = useReducedMotion();
  const [r, setR] = useState<Reglages>(DEFAUT);
  const [pret, setPret] = useState(false);
  const [i, setI] = useState(0);
  const [panneau, setPanneau] = useState(true);
  const heroRef = useRef<HTMLElement>(null);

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

  const errance = r.mise === "geant" || r.mise === "projecteur" || r.mise === "aimant";
  const pointeur = usePointeur(heroRef, errance);

  const maj = <K extends keyof Reglages>(k: K, v: Reglages[K]) => {
    setR((x) => ({ ...x, [k]: v }));
    setI(0);
  };

  const fonds = PALETTES[r.palette].fonds;
  const fondId = fonds[i % fonds.length];
  const fond = FONDS[fondId];
  const formes = useMemo<Forme[]>(() => (r.objet === "alterne" ? [...FORMES] : [r.objet]), [r.objet]);
  const forme = formes[i % formes.length];
  const original = r.encre === "original";
  const encre = encreDe(r.encre, fondId);

  /** Mises en page posées sur blanc : le fond choisi colore les arches, la lumière, les pastilles. */
  const surBlanc = r.mise === "arches" || r.mise === "projecteur" || r.mise === "jeter";
  const fondHero = r.mise === "gomme" ? "#ffffff" : surBlanc ? "#ffffff" : fond.fond;
  const sombre = !surBlanc && r.mise !== "gomme" && "sombre" in fond;
  const mise = MISES.find((m) => m.id === r.mise)!;

  const hero = { ["--hero-fond" as string]: fondHero } as CSSProperties;

  return (
    <div className={styles.page} data-sombre={sombre ? "" : undefined}>
      <Header source="proto-hero" variant="overlay" />
      <main id="contenu" data-sans-reveal>
        <section
          ref={heroRef}
          className={styles.hero}
          style={hero}
          data-mise={r.mise}
          data-incline={r.incline ? "" : undefined}
          onClick={r.mise === "geant" ? () => setI((n) => n + 1) : undefined}
        >
          <div className={styles.inner}>
            <h1 className={`t-hero ${styles.titre}`}>
              Architecte d’intérieur,
              <br />
              des lieux qui vous racontent.
            </h1>
          </div>

          {r.mise === "geant" && (
            <div className={styles.geant}>
              <div className={styles.geantRelief}>
                {FORMES.map((f) => (
                  <Objet key={f} forme={f} couleur={encre} original={original} className={styles.fondu} style={{ opacity: f === forme ? 1 : 0 }} />
                ))}
              </div>
            </div>
          )}

          {r.mise === "arches" && <Arches fonds={fonds} i={i} encre={r.encre} original={original} />}

          {r.mise === "tampons" && <Tampons fonds={fonds} formes={formes} encre={r.encre} original={original} />}

          {r.mise === "projecteur" && <Projecteur fondId={fondId} formes={formes} encre={r.encre} original={original} />}

          {r.mise === "aimant" && <Aimant pointeur={pointeur} fonds={fonds} formes={formes} encre={r.encre} original={original} />}

          {r.mise === "gomme" && <Gomme fondId={fonds[0]} forme={formes[0]} encre={r.encre} original={original} />}

          {r.mise === "jeter" && <Lancer fonds={fonds} formes={formes} encre={r.encre} original={original} />}

          <p className={styles.astuce}>{mise.astuce}</p>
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
            <Groupe titre="Mise en page" info={mise.info}>
              {MISES.map((m) => (
                <Choix key={m.id} actif={r.mise === m.id} onClick={() => maj("mise", m.id)}>
                  {m.nom}
                </Choix>
              ))}
            </Groupe>
            <Groupe titre={surBlanc ? "Couleurs (arches, lumière, pastilles)" : r.mise === "gomme" ? "Couleur qui recouvre" : "Couleurs du fond"}>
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
            <Groupe titre="Rythme des couleurs">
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
              Revenir au réglage de départ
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

type PropsCommunes = { encre: Encre; original: boolean };

/* ---------- Arches : survol = l'arche s'élargit ; clic = couleur suivante ---------- */

function Arches({ fonds, i, encre, original }: PropsCommunes & { fonds: FondId[]; i: number }) {
  const [decal, setDecal] = useState([0, 0, 0]);
  return (
    <div className={styles.arches}>
      {FORMES.map((f, n) => {
        const fid = fonds[(i + n + decal[n]) % fonds.length];
        return (
          <button
            type="button"
            key={f}
            aria-label="Changer la couleur"
            className={styles.arche}
            style={{ ["--n" as string]: n, background: FONDS[fid].fond } as CSSProperties}
            onClick={() => setDecal((d) => d.map((v, k) => (k === n ? v + 1 : v)))}
          >
            <Objet forme={f} couleur={encreDe(encre, fid)} original={original} className={styles.archeObjet} />
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Projecteur : un rond de couleur révèle les objets ---------- */

const COMPO = [
  { x: 46, y: 26, t: 52, rot: 8 },
  { x: 8, y: 52, t: 30, rot: -8 },
  { x: 78, y: 44, t: 24, rot: 4 },
];

function Projecteur({ fondId, formes, encre, original }: PropsCommunes & { fondId: FondId; formes: Forme[] }) {
  const [allume, setAllume] = useState(false);
  const liste = COMPO.map((c, n) => ({ ...c, forme: formes.length === 1 ? formes[0] : FORMES[n] }));
  const scene = (couleur: string, orig: boolean) =>
    liste.map((c, n) => (
      <Objet
        key={n}
        forme={c.forme}
        couleur={couleur}
        original={orig}
        className={styles.projoObjet}
        style={{ left: `${c.x}%`, top: `${c.y}%`, width: `${c.t}vw`, ["--rot" as string]: `${c.rot}deg` } as CSSProperties}
      />
    ));
  return (
    <div className={styles.projo} onClick={() => setAllume((v) => !v)} data-allume={allume ? "" : undefined}>
      <div className={styles.projoFantome}>{scene("#f1ebe7", false)}</div>
      <div className={styles.projoLumiere} style={{ background: FONDS[fondId].fond }}>
        {scene(encreDe(encre, fondId), original)}
      </div>
    </div>
  );
}

/* ---------- Aimant : grille d'objets repoussés par la souris ---------- */

function Aimant({ pointeur, fonds, formes, encre, original }: PropsCommunes & { pointeur: MutableRefObject<Pointeur>; fonds: FondId[]; formes: Forme[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [grille, setGrille] = useState({ cols: 9, rows: 3 });

  useEffect(() => {
    const maj = () => setGrille(window.innerWidth < 640 ? { cols: 4, rows: 4 } : window.innerWidth < 1024 ? { cols: 6, rows: 3 } : { cols: 9, rows: 3 });
    maj();
    window.addEventListener("resize", maj);
    return () => window.removeEventListener("resize", maj);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const items = [...el.children] as HTMLElement[];
    const cur = items.map(() => ({ x: 0, y: 0, r: 0 }));
    let raf = 0;
    const tick = () => {
      const p = pointeur.current;
      const box = el.getBoundingClientRect();
      const hero = el.parentElement!.getBoundingClientRect();
      const ox = box.left - hero.left;
      const oy = box.top - hero.top;
      const R = Math.max(160, box.width / 7);
      items.forEach((it, k) => {
        const bx = ox + it.offsetLeft + it.offsetWidth / 2;
        const by = oy + it.offsetTop + it.offsetHeight / 2;
        const dx = bx - p.x;
        const dy = by - p.y;
        const d = Math.hypot(dx, dy) || 1;
        const f = d < R ? (1 - d / R) ** 2 * R * 0.55 : 0;
        const tx = (dx / d) * f;
        const ty = (dy / d) * f;
        const tr = (dx >= 0 ? 1 : -1) * f * 0.35;
        const c = cur[k];
        c.x += (tx - c.x) * 0.14;
        c.y += (ty - c.y) * 0.14;
        c.r += (tr - c.r) * 0.14;
        it.style.transform = `translate(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px) rotate(${c.r.toFixed(1)}deg) scale(${(1 + f / (R * 2.2)).toFixed(3)})`;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [pointeur, grille]);

  const n = grille.cols * grille.rows;
  return (
    <div ref={ref} className={styles.aimant} style={{ gridTemplateColumns: `repeat(${grille.cols}, 1fr)` }}>
      {Array.from({ length: n }, (_, k) => {
        const fid = fonds[k % fonds.length];
        return (
          <div key={k} className={styles.aimantCase}>
            <Objet forme={formes[(k + Math.floor(k / grille.cols)) % formes.length]} couleur={encre === "ton" ? FONDS[fid].objet : encreDe(encre, fid)} original={original} />
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Tampons : traînée d'objets derrière la souris ---------- */

type Tampon = { id: number; x: number; y: number; forme: Forme; couleur: string; fond: string; rot: number };

function Tampons({ fonds, formes, encre, original }: PropsCommunes & { fonds: FondId[]; formes: Forme[] }) {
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
      {liste.map((t) => (
        <span key={t.id} className={styles.tampon} style={{ left: t.x, top: t.y, background: t.fond, ["--rot" as string]: `${t.rot}deg` } as CSSProperties}>
          <Objet forme={t.forme} couleur={t.couleur} original={original} />
        </span>
      ))}
    </div>
  );
}

/* ---------- Gomme : on frotte la couleur pour découvrir une photo ---------- */

function chargeImage(src: string) {
  return new Promise<HTMLImageElement>((ok, ko) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = ko;
    img.src = src;
  });
}

function Gomme({ fondId, forme, encre, original }: PropsCommunes & { fondId: FondId; forme: Forme }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [photo, setPhoto] = useState(0);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const couverture = document.createElement("canvas");
    const masque = document.createElement("canvas");
    const mctx = masque.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    let dessin: HTMLImageElement | null = null;
    let actif = true;

    const peindreCouverture = () => {
      const c = couverture.getContext("2d")!;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = FONDS[fondId].fond;
      c.fillRect(0, 0, couverture.width, couverture.height);
      if (!dessin) return;
      const t = Math.min(h * 0.78, w * 0.5) * dpr;
      const tmp = document.createElement("canvas");
      tmp.width = tmp.height = t;
      const tc = tmp.getContext("2d")!;
      const ratio = dessin.width / dessin.height;
      const dw = ratio > 1 ? t : t * ratio;
      const dh = ratio > 1 ? t / ratio : t;
      tc.drawImage(dessin, (t - dw) / 2, (t - dh) / 2, dw, dh);
      if (!original) {
        tc.globalCompositeOperation = "source-in";
        tc.fillStyle = encreDe(encre, fondId);
        tc.fillRect(0, 0, t, t);
      }
      c.save();
      c.translate(w * dpr * 0.62, h * dpr * 0.6);
      c.rotate((8 * Math.PI) / 180);
      c.drawImage(tmp, -t / 2, -t / 2);
      c.restore();
    };

    const taille = () => {
      const b = canvas.getBoundingClientRect();
      w = b.width;
      h = b.height;
      for (const c of [canvas, couverture, masque]) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      peindreCouverture();
    };
    taille();
    chargeImage(IMAGES[forme]).then((img) => {
      if (!actif) return;
      dessin = img;
      peindreCouverture();
    });

    let dernier: { x: number; y: number } | null = null;
    const frotte = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      const x = (e.clientX - b.left) * dpr;
      const y = (e.clientY - b.top) * dpr;
      const ep = Math.max(90, w * 0.09) * dpr;
      mctx.globalCompositeOperation = "source-over";
      mctx.strokeStyle = "#000";
      mctx.lineCap = "round";
      mctx.lineJoin = "round";
      mctx.lineWidth = ep;
      mctx.shadowColor = "#000";
      mctx.shadowBlur = ep * 0.4;
      mctx.beginPath();
      mctx.moveTo(dernier?.x ?? x, dernier?.y ?? y);
      mctx.lineTo(x, y);
      mctx.stroke();
      dernier = { x, y };
    };
    const quitte = () => {
      dernier = null;
    };
    canvas.addEventListener("pointermove", frotte);
    canvas.addEventListener("pointerleave", quitte);
    window.addEventListener("resize", taille);

    let raf = 0;
    const tick = () => {
      // La couleur revient doucement
      mctx.globalCompositeOperation = "destination-out";
      mctx.shadowBlur = 0;
      mctx.fillStyle = "rgba(0,0,0,0.012)";
      mctx.fillRect(0, 0, masque.width, masque.height);
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(couverture, 0, 0);
      ctx.globalCompositeOperation = "destination-out";
      ctx.drawImage(masque, 0, 0);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      actif = false;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointermove", frotte);
      canvas.removeEventListener("pointerleave", quitte);
      window.removeEventListener("resize", taille);
    };
  }, [fondId, forme, encre, original]);

  return (
    <div className={styles.gomme}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={PHOTOS[photo]} alt="" className={styles.gommePhoto} />
      <canvas ref={ref} className={styles.gommeToile} onClick={() => setPhoto((p) => (p + 1) % PHOTOS.length)} />
    </div>
  );
}

/* ---------- Lancer : pastilles soumises à la gravité, qu'on pousse et qu'on lance ---------- */

type Corps = { id: number; x: number; y: number; vx: number; vy: number; r: number; a: number; forme: Forme; fid: FondId };

function Lancer({ fonds, formes, encre, original }: PropsCommunes & { fonds: FondId[]; formes: Forme[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const corps = useRef<Corps[]>([]);
  const elements = useRef(new Map<number, HTMLElement>());
  const [liste, setListe] = useState<Corps[]>([]);
  const prise = useRef<{ id: number; dx: number; dy: number } | null>(null);
  const souris = useRef({ x: -999, y: -999, vx: 0, vy: 0, dedans: false });
  const compteur = useRef(0);
  const lacheA = useRef(0);

  const creer = useCallback(
    (x: number, y: number, vy = 0): Corps => {
      const n = compteur.current++;
      const echelle = Math.min(1, Math.max(0.55, (ref.current?.clientWidth ?? 1440) / 1440));
      return {
        id: n,
        x,
        y,
        vx: ((n * 53) % 9) - 4,
        vy,
        r: (70 + ((n * 41) % 60)) * echelle,
        a: 0,
        forme: formes[n % formes.length],
        fid: fonds[n % fonds.length],
      };
    },
    [fonds, formes],
  );

  // Pluie de départ
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    compteur.current = 0;
    const w = el.clientWidth;
    const depart = Array.from({ length: w < 640 ? 6 : 10 }, (_, k) => creer(w * (0.2 + ((k * 0.37) % 0.75)), -150 - k * 140));
    corps.current = depart;
    setListe(depart);
  }, [creer]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const G = 0.55;
    const tick = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const L = corps.current;
      const s = souris.current;
      const p = prise.current;
      for (const b of L) {
        if (p && p.id === b.id) {
          b.vx = (s.x - p.dx - b.x) * 0.35;
          b.vy = (s.y - p.dy - b.y) * 0.35;
        } else {
          b.vy += G;
        }
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.996;
        if (b.y + b.r > h) {
          b.y = h - b.r;
          b.vy *= -0.42;
          b.vx *= 0.9;
          if (Math.abs(b.vy) < 1) b.vy = 0;
        }
        if (b.x - b.r < 0) {
          b.x = b.r;
          b.vx = Math.abs(b.vx) * 0.6;
        } else if (b.x + b.r > w) {
          b.x = w - b.r;
          b.vx = -Math.abs(b.vx) * 0.6;
        }
        if (b.y < -1500) b.y = -1500;
      }
      for (let it = 0; it < 3; it++) {
        for (let m = 0; m < L.length; m++) {
          for (let n = m + 1; n < L.length; n++) {
            const a = L[m];
            const b = L[n];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const d = Math.hypot(dx, dy) || 0.01;
            const o = a.r + b.r - d;
            if (o <= 0) continue;
            const nx = dx / d;
            const ny = dy / d;
            const aFixe = p?.id === a.id;
            const bFixe = p?.id === b.id;
            const ka = aFixe ? 0 : bFixe ? 1 : 0.5;
            const kb = bFixe ? 0 : aFixe ? 1 : 0.5;
            a.x -= nx * o * ka;
            a.y -= ny * o * ka;
            b.x += nx * o * kb;
            b.y += ny * o * kb;
            const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (vn < 0) {
              const j = -1.4 * vn;
              a.vx -= j * nx * ka;
              a.vy -= j * ny * ka;
              b.vx += j * nx * kb;
              b.vy += j * ny * kb;
            }
          }
        }
      }
      // La souris pousse les pastilles au passage
      if (s.dedans && !p) {
        for (const b of L) {
          const dx = b.x - s.x;
          const dy = b.y - s.y;
          const d = Math.hypot(dx, dy) || 0.01;
          const o = b.r + 30 - d;
          if (o > 0) {
            b.x += (dx / d) * o;
            b.y += (dy / d) * o;
            b.vx += (dx / d) * o * 0.25 + s.vx * 0.25;
            b.vy += (dy / d) * o * 0.25 + s.vy * 0.25;
          }
        }
      }
      s.vx *= 0.8;
      s.vy *= 0.8;
      for (const b of L) {
        b.a += b.vx / b.r;
        const node = elements.current.get(b.id);
        if (node) node.style.transform = `translate(${(b.x - b.r).toFixed(1)}px, ${(b.y - b.r).toFixed(1)}px) rotate(${b.a.toFixed(3)}rad)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const position = (e: RPointerEvent) => {
    const b = ref.current!.getBoundingClientRect();
    return { x: e.clientX - b.left, y: e.clientY - b.top };
  };

  const move = (e: RPointerEvent<HTMLDivElement>) => {
    const { x, y } = position(e);
    const s = souris.current;
    if (s.dedans) {
      s.vx = x - s.x;
      s.vy = y - s.y;
    }
    s.x = x;
    s.y = y;
    s.dedans = e.pointerType === "mouse" || prise.current !== null;
  };

  const attrape = (e: RPointerEvent<HTMLElement>, id: number) => {
    e.stopPropagation();
    const { x, y } = position(e);
    const b = corps.current.find((c) => c.id === id);
    if (!b) return;
    souris.current = { ...souris.current, x, y, dedans: true };
    prise.current = { id, dx: x - b.x, dy: y - b.y };
    ref.current?.setPointerCapture(e.pointerId);
  };

  const lache = () => {
    if (prise.current) lacheA.current = performance.now();
    prise.current = null;
  };

  const ajoute = (e: RPointerEvent<HTMLDivElement>) => {
    if (prise.current || performance.now() - lacheA.current < 300) return;
    const { x } = position(e);
    const c = creer(x, -120, 6);
    corps.current = [...corps.current.slice(-17), c];
    setListe(corps.current);
  };

  return (
    <div
      ref={ref}
      className={styles.lancer}
      onPointerMove={move}
      onPointerUp={lache}
      onPointerCancel={lache}
      onPointerLeave={() => {
        souris.current.dedans = false;
      }}
      onClick={(e) => ajoute(e as unknown as RPointerEvent<HTMLDivElement>)}
    >
      {liste.map((b) => (
        <span
          key={b.id}
          ref={(node) => {
            if (node) elements.current.set(b.id, node);
            else elements.current.delete(b.id);
          }}
          className={styles.balle}
          style={{ width: b.r * 2, height: b.r * 2, background: FONDS[b.fid].fond, transform: `translate(${b.x - b.r}px, ${b.y - b.r}px)` }}
          onPointerDown={(e) => attrape(e, b.id)}
          onClick={(e) => e.stopPropagation()}
        >
          <Objet forme={b.forme} couleur={encre === "ton" ? FONDS[b.fid].objet : encreDe(encre, b.fid)} original={original} />
        </span>
      ))}
    </div>
  );
}
