import SectionHead from "@/components/SectionHead";
import ServicesListe from "./ServicesListe";
import ServicesCartes from "./ServicesCartes";
import ServicesEcran from "./ServicesEcran";
import ProtoPanneau from "./ProtoPanneau";
import { servicesProto, type Variante } from "./services";
import styles from "./services.module.css";

/** Section Services de la home, en test (proto /proto/<variante>). */
export default function ServicesProto({ variante }: { variante: Variante }) {
  const services = servicesProto();
  return (
    <section className={styles.section} aria-labelledby="titre-services">
      <SectionHead id="titre-services" title="Services" plain>
        Des prestations d’architecture intérieure modulables, de la conception à l’accompagnement des travaux, avec une
        formule à distance à partir de 35 €/m².
      </SectionHead>
      {variante === "liste" && <ServicesListe services={services} />}
      {variante === "cartes" && <ServicesCartes services={services} />}
      {variante === "ecran" && <ServicesEcran services={services} />}
      <ProtoPanneau actif={variante} />
    </section>
  );
}
