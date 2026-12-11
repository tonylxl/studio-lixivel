"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import styles from "./Footer.module.css";

/**
 * Partie interactive du footer (version « Géant + traînée », choix de Tony du 11 déc. 2026, labo `/proto/footer`) :
 * en bougeant la souris sur le footer, on sème des tabourets, fauteuils et lampes ton sur ton qui tournent puis s'effacent.
 * Souris uniquement (rien au doigt), rien si « réduire les animations ». Le nom géant monte à son arrivée à l'écran.
 */
const FORMES = ["tabouret", "fauteuil", "lampe"];

export default function FooterInteractif({ children, nom }: { children: ReactNode; nom: ReactNode }) {
  const reduce = useReducedMotion();
  const pied = useRef<HTMLElement>(null);
  const semis = useRef<HTMLDivElement>(null);
  const dernier = useRef({ x: -999, y: -999, n: 0 });

  const bouger = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || reduce || !pied.current || !semis.current) return;
    const p = pied.current.getBoundingClientRect();
    const x = e.clientX - p.left;
    const y = e.clientY - p.top;
    const d = dernier.current;
    if (Math.hypot(x - d.x, y - d.y) < 90) return;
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
  };

  return (
    <footer ref={pied} className={styles.footer} data-footer onPointerMove={bouger}>
      <div ref={semis} className={styles.semis} aria-hidden />
      {children}
      {/* On observe le bloc (immobile) et on anime son contenu : sinon le décalage de départ peut le sortir de l'écran. */}
      <motion.div className={styles.nom} data-sans-reveal initial="cache" whileInView="vu" viewport={{ once: true, amount: 0.2 }}>
        <motion.div
          variants={{
            cache: reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 60 },
            vu: { opacity: 1, y: 0, transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] } },
          }}
        >
          {nom}
        </motion.div>
      </motion.div>
    </footer>
  );
}
