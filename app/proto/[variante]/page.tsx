import type { Metadata } from "next";
import Accueil from "@/components/Accueil";
import ServicesProto from "@/components/proto/ServicesProto";
import { VARIANTES, type Variante } from "@/components/proto/services";

/** Proto de la section Services sur la base de la home (hors menu, hors sitemap, noindex). */
export const metadata: Metadata = {
  title: "Proto services",
  robots: { index: false, follow: false },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return VARIANTES.map((v) => ({ variante: v.id }));
}

export default async function ProtoServices({ params }: { params: Promise<{ variante: string }> }) {
  const { variante } = await params;
  return <Accueil services={<ServicesProto variante={variante as Variante} />} />;
}
