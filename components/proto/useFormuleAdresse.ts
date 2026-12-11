"use client";

import { useEffect } from "react";

/** Les liens /services#conseils, #decoration… ouvrent la bonne formule (comme les onglets actuels). */
export function useFormuleAdresse(slugs: string[], ouvrir: (slug: string) => void) {
  useEffect(() => {
    const lire = () => {
      const slug = location.hash.slice(1);
      if (slugs.includes(slug)) ouvrir(slug);
    };
    lire();
    addEventListener("hashchange", lire);
    return () => removeEventListener("hashchange", lire);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
