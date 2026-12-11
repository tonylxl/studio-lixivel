import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FloatingCta from "@/components/FloatingCta";
import V2 from "@/components/proto/versions/V2";
import { donneesProto } from "@/components/proto/versions/donnees";

export const metadata: Metadata = { title: "Proto home · V2 Couleurs", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <>
      <Header source="proto-v2" variant="overlay" />
      <main id="contenu">
        <V2 d={donneesProto()} />
      </main>
      <FloatingCta source="proto-v2" />
      <Footer source="proto-v2" />
    </>
  );
}
