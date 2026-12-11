import type { CSSProperties } from "react";

/**
 * Texte de bouton « lettres qui roulent » (choisi par Tony le 11 déc. 2026, proto n° 1) :
 * au survol du bouton parent, chaque lettre monte et sa copie arrive par-dessous, en vague.
 * Le vrai texte reste lisible par les lecteurs d'écran ; les lettres animées sont masquées pour eux.
 * Styles `.roule` dans globals.css (déclenchés par `.btn`, `[data-roule]` au survol ou au focus clavier).
 */
export default function TexteRoule({ children }: { children: string }) {
  return (
    <>
      <span className="sr-only">{children}</span>
      <span className="roule" aria-hidden="true">
        {[...children].map((c, i) => (
          <span key={i} className="roule-l" style={{ "--i": i } as CSSProperties}>
            {c === " " ? " " : c}
          </span>
        ))}
      </span>
    </>
  );
}
