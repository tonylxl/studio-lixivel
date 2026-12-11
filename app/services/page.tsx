import type { Metadata } from "next";
import PageServices from "@/components/PageServices";

export const metadata: Metadata = {
  title: "Tarifs et formules d’architecte d’intérieur",
  description:
    "Quatre formules d’architecte d’intérieur, de la conception à l’accompagnement des travaux, à partir de 35 €/m². Délais, tarifs et simulateur de budget.",
};

export default function ServicesPage() {
  return <PageServices />;
}
