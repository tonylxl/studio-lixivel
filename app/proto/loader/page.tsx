import type { Metadata } from "next";
import Accueil from "@/components/Accueil";
import LoaderLab from "@/components/proto/loader/LoaderLab";

/** Proto : versions du loader, jouées par-dessus la vraie page d'accueil (hors menu, noindex). */
export const metadata: Metadata = {
  title: "Proto · Loader",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <>
      <Accueil loader={false} />
      <LoaderLab />
    </>
  );
}
