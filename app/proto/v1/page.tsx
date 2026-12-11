import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FloatingCta from "@/components/FloatingCta";
import V1 from "@/components/proto/versions/V1";
import { donneesProto } from "@/components/proto/versions/donnees";

export const metadata: Metadata = { title: "Proto home · V1 Éditorial", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <>
      <Header source="proto" variant="overlay" />
      <main id="contenu">
        <V1 d={donneesProto()} />
      </main>
      <FloatingCta source="proto" />
      <Footer source="proto" />
    </>
  );
}
