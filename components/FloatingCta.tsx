"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { rdvHref } from "@/lib/site";
import styles from "./FloatingCta.module.css";
import TexteRoule from "@/components/TexteRoule";

/**
 * CTA flottant « Prendre rendez-vous » : fixe en bas à droite, posé sur le hero
 * puis présent pendant toute la lecture, il se masque quand le footer est visible.
 */
export default function FloatingCta({ source = "cta-flottant" }: { source?: string }) {
  const [hidden, setHidden] = useState(false);
  const [clair, setClair] = useState(false);

  useEffect(() => {
    const footer = document.querySelector("[data-footer]");
    if (!footer) return;
    const io = new IntersectionObserver(([entry]) => setHidden(entry.isIntersecting), { threshold: 0 });
    io.observe(footer);
    return () => io.disconnect();
  }, []);

  // Au-dessus d'une section bordeaux (`data-cta-clair`), le bouton passe en rose pour rester visible.
  useEffect(() => {
    const zones = document.querySelectorAll("[data-cta-clair]");
    if (!zones.length) return;
    const dedans = new Set<Element>();
    // Bande des 100 px du bas de l'écran, là où se trouve le bouton.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.isIntersecting ? dedans.add(e.target) : dedans.delete(e.target);
        setClair(dedans.size > 0);
      },
      { rootMargin: `-${Math.max(0, window.innerHeight - 100)}px 0px 0px 0px` },
    );
    zones.forEach((z) => io.observe(z));
    return () => io.disconnect();
  }, []);

  return (
    <Link href={rdvHref(source)} className={styles.cta} data-hidden={hidden || undefined} data-clair={clair || undefined} tabIndex={hidden ? -1 : undefined} data-roule>
      <TexteRoule>Prendre rendez-vous</TexteRoule>
    </Link>
  );
}
