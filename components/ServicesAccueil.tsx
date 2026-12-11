import SectionHead from "@/components/SectionHead";
import ServicesListe from "./ServicesListe";
import { servicesAccueil } from "@/data/servicesAccueil";
import styles from "./ServicesListe.module.css";

/** Section Services de l’accueil : une grande ligne par formule, tarif mis en avant. */
export default function ServicesAccueil() {
  return (
    <section className={styles.section} aria-labelledby="titre-services">
      <SectionHead id="titre-services" title="Services" plain>
        Des prestations d’architecture intérieure modulables, de la conception à l’accompagnement des travaux, avec une
        formule à distance à partir de 35 €/m².
      </SectionHead>
      <ServicesListe services={servicesAccueil()} />
    </section>
  );
}
