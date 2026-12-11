/**
 * Correctif de Next.js pour l’export statique (lancé avant chaque build, voir « prebuild » dans package.json).
 *
 * Bug : quand le chargement d’une page échoue pendant un clic (coupure réseau, ou nouvelle version
 * du site mise en ligne pendant que la page est ouverte), Next.js repasse en navigation classique…
 * mais vers l’adresse technique « /contact.txt » au lieu de « /contact » : le visiteur voit un fichier texte.
 * Le correctif retire « .txt » de l’adresse de secours, comme Next.js le fait déjà dans les autres cas.
 *
 * Si Next.js est mis à jour et que le motif n’est plus trouvé, le script le signale sans bloquer le build :
 * vérifier alors que le bug est corrigé dans la nouvelle version (couper le réseau puis cliquer un lien).
 */
import { readFileSync, rmSync, writeFileSync } from "node:fs";

const base = "node_modules/next/dist";
const fichiers = [
  [`${base}/client/components/router-reducer/fetch-server-response.js`, "(0, _routeparams.urlToUrlWithoutFlightMarker)"],
  [`${base}/esm/client/components/router-reducer/fetch-server-response.js`, "urlToUrlWithoutFlightMarker"],
];
const MOTIF = "flightData: url.toString(),";
let modifie = false;

for (const [fichier, fonction] of fichiers) {
  const code = readFileSync(fichier, "utf8");
  const corrige = `flightData: ${fonction}(url).toString(),`;
  if (code.includes(corrige)) continue;
  if (!code.includes(MOTIF)) {
    console.warn(`corrige-next : motif introuvable dans ${fichier} (Next.js mis à jour ?)`);
    continue;
  }
  writeFileSync(fichier, code.replace(MOTIF, corrige));
  console.log(`corrige-next : ${fichier} corrigé`);
  modifie = true;
}

// Webpack considère node_modules comme figé : sans vider son cache, il garderait l’ancienne version.
if (modifie) rmSync(".next/cache/webpack", { recursive: true, force: true });
