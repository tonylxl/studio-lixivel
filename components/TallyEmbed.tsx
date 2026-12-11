"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./TallyEmbed.module.css";

/** Questionnaire « Débuter votre projet » (public : il apparaît dans la page). Une variable d'environnement peut le remplacer. */
const FORM_ID = process.env.NEXT_PUBLIC_TALLY_FORM_ID || "obr965";

const DEMO_CHOIX = [
  "Aménager ou décorer une pièce",
  "Aménager tout un appartement ou une maison",
  "Rénover avec des travaux",
  "Un local professionnel",
];

/**
 * Formulaire Tally intégré. Les paramètres de l'URL (source, formule, surface)
 * sont transmis au formulaire en champs cachés.
 * Si FORM_ID est vide, une maquette s'affiche.
 * Une fois le questionnaire envoyé, on passe à /contact/merci (réservation de l'appel de lancement) ;
 * prénom, nom et email y sont transmis par sessionStorage, jamais dans l'URL.
 */
export default function TallyEmbed() {
  const [query, setQuery] = useState("");
  // L’iframe n’apparaît qu’une fois la page prête : l’écoute des messages de Tally (hauteur) est alors en place.
  const [pret, setPret] = useState(false);
  // Repère « faites défiler » : visible tant que le bas du questionnaire (et son bouton Suivant) est sous l’écran.
  const [suite, setSuite] = useState(false);
  const [choice, setChoice] = useState<number | null>(null);

  const router = useRouter();
  const iframe = useRef<HTMLIFrameElement>(null);

  // Hauteur du questionnaire : Tally envoie la hauteur de chaque page, l’iframe prend toute cette hauteur
  // pour qu’on fasse défiler la page du site (et pas un petit cadre dans le cadre). On ne compte pas
  // sur le script de Tally pour ça : sans lui, les questions du bas restaient cachées dans l’iframe.
  // Au changement de page du questionnaire, on remonte en haut du formulaire s’il est sorti de l’écran.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== "https://tally.so" || !iframe.current) return;
      let msg: { event?: string; payload?: { height?: number } };
      try {
        msg = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
      } catch {
        return;
      }
      if (msg?.event === "Tally.FormResized" && typeof msg.payload?.height === "number") {
        iframe.current.style.height = `${Math.ceil(msg.payload.height)}px`;
      } else if (msg?.event === "Tally.FormPageView") {
        const haut = iframe.current.getBoundingClientRect().top;
        const enTete = (document.querySelector("header") as HTMLElement | null)?.offsetHeight ?? 0;
        if (haut < enTete) window.scrollTo({ top: window.scrollY + haut - enTete - 24 });
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    setQuery(window.location.search.replace(/^\?/, ""));
    setPret(true);
  }, []);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== "https://tally.so" || typeof e.data !== "string" || !e.data.includes("Tally.FormSubmitted")) return;
      try {
        type Champ = { title?: string; answer?: { value?: unknown } };
        const champs: Champ[] = JSON.parse(e.data)?.payload?.fields ?? [];
        const val = (titre: string) => {
          const v = champs.find((c) => c.title?.trim().toLowerCase() === titre)?.answer?.value;
          return typeof v === "string" ? v : "";
        };
        sessionStorage.setItem("demande", JSON.stringify({ prenom: val("prénom"), nom: val("nom"), email: val("email") }));
      } catch {}
      router.push("/contact/merci");
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [router]);

  useEffect(() => {
    if (!pret) return;
    const maj = () => {
      const el = iframe.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      setSuite(r.top < innerHeight - 160 && r.bottom > innerHeight + 40);
    };
    maj();
    addEventListener("scroll", maj, { passive: true });
    addEventListener("resize", maj);
    const ro = new ResizeObserver(maj);
    if (iframe.current) ro.observe(iframe.current);
    return () => {
      removeEventListener("scroll", maj);
      removeEventListener("resize", maj);
      ro.disconnect();
    };
  }, [pret]);

  if (!FORM_ID) {
    return (
      <div className={styles.mock}>
        <p className="t-petit c-2">Question 1 sur 4</p>
        <span className={styles.progress} aria-hidden>
          <span style={{ width: "25%" }} />
        </span>
        <p className={styles.question}>Quel est votre projet ?</p>
        <div className={styles.choices}>
          {DEMO_CHOIX.map((c, i) => (
            <button
              key={c}
              type="button"
              className={styles.choice}
              aria-pressed={choice === i}
              onClick={() => setChoice(i)}
            >
              <span className={styles.radio} aria-hidden />
              {c}
            </button>
          ))}
        </div>
        <div className={styles.mockFooter}>
          <span className="t-petit c-2">Environ 5 minutes</span>
          <button type="button" className="btn" disabled={choice === null}>
            Continuer
          </button>
        </div>
        <p className={styles.note}>Aperçu : le formulaire Tally s’affichera ici une fois relié.</p>
      </div>
    );
  }

  const params = new URLSearchParams(query);
  params.set("alignLeft", "1");
  params.set("hideTitle", "1");
  params.set("transparentBackground", "1");
  params.set("dynamicHeight", "1");

  return (
    <div className={styles.wrap}>
      {pret && (
        <iframe
          ref={iframe}
          data-tally-src={`https://tally.so/embed/${FORM_ID}?${params.toString()}`}
          src={`https://tally.so/embed/${FORM_ID}?${params.toString()}`}
          loading="lazy"
          width="100%"
          height="620"
          title="Questionnaire Studio Lixivel"
          className={styles.iframe}
        />
      )}
      {pret && (
        <div className={styles.suiteZone} data-sans-reveal>
          <button
            type="button"
            className={styles.suite}
            data-visible={suite || undefined}
            tabIndex={suite ? 0 : -1}
            aria-hidden={!suite}
            onClick={() => window.scrollBy({ top: innerHeight * 0.6, behavior: "smooth" })}
          >
            <span className={styles.suiteFleche} aria-hidden>
              ↓
            </span>
            Faites défiler pour voir la suite
          </button>
        </div>
      )}
      <Script
        src="https://tally.so/widgets/embed.js"
        strategy="lazyOnload"
        onLoad={() => {
          (window as unknown as { Tally?: { loadEmbeds: () => void } }).Tally?.loadEmbeds();
        }}
      />
    </div>
  );
}
