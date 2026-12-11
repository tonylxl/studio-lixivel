"use client";

import { useScroll, useTransform } from "motion/react";
import type { RefObject } from "react";

type Offset = NonNullable<Parameters<typeof useScroll>[0]>["offset"];

/**
 * Progression du défilement sur un élément (0 → 1), calculée en JavaScript.
 * motion « accélère » sinon l'opacité avec une ViewTimeline native du navigateur, qui se trompe sur les sections
 * collantes (le titre restait visible) : passer par une fonction coupe cette accélération.
 */
export function useProgres(target: RefObject<HTMLElement | null>, offset: Offset) {
  const { scrollYProgress } = useScroll({ target, offset });
  return useTransform(scrollYProgress, (v) => v);
}
