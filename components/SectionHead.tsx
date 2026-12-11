import type { ReactNode } from "react";
import Picto, { type Forme } from "./Picto";

type Props = {
  title: ReactNode;
  children?: ReactNode;
  id?: string;
  /** Balise du titre (h2 par défaut). */
  as?: "h1" | "h2";
  plain?: boolean;
  className?: string;
  /** Petite illustration au trait bordeaux après le titre (accueil). */
  picto?: Forme;
};

/** En-tête de section : titre à gauche (avec une petite illustration en option), texte ou lien à partir du milieu. */
export default function SectionHead({ title, children, id, as = "h2", plain, className, picto }: Props) {
  const Title = as;
  return (
    <div className={`section-head split ${plain ? "section-head--plain" : ""} ${className ?? ""}`}>
      <Title id={id} className="t-section">
        {title}
        {picto && <Picto forme={picto} taille="0.8em" rotation={8} className="section-head__picto" />}
      </Title>
      {children && <div className="col-2 t-serre c-2">{children}</div>}
    </div>
  );
}
