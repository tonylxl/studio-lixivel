import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FloatingCta from "@/components/FloatingCta";
import V3 from "@/components/proto/versions/V3";
import { donneesProto } from "@/components/proto/versions/donnees";

export const metadata: Metadata = { title: "Proto home · V3 Plein écran", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <>
      <Header source="proto-v3" variant="overlay" />
      <main id="contenu">
        <V3 d={donneesProto()} />
      </main>
      <FloatingCta source="proto-v3" />
      <Footer source="proto-v3" />
    </>
  );
}
