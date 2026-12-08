// Génère les images redimensionnées de l’export statique (Cloudflare Pages n’a pas d’optimiseur d’images).
// Pour chaque JPEG/PNG/WebP de public/ et chaque largeur de lib/image-tailles.mjs, écrit un WebP dans
// out/_img/<chemin>.<largeur>.webp, le nom que demande lib/image-loader.ts.
// Une image plus étroite que la largeur demandée n’est pas agrandie (même fichier, à sa taille d’origine).
// Les WebP déjà calculés sont gardés dans .next/cache/images-export/ (cache de build gardé par Cloudflare)
// pour ne recalculer que les photos nouvelles ou modifiées.
// Lancé automatiquement après « next build » (script « build » de package.json).
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import { LARGEURS } from "../lib/image-tailles.mjs";

const RACINE = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const PUBLIC = path.join(RACINE, "public");
const SORTIE = path.join(RACINE, "out/_img");
const CACHE = path.join(RACINE, ".next/cache/images-export");
const QUALITE = 85;

if (!fs.existsSync(path.join(RACINE, "out"))) {
  console.error("images-export : dossier out/ absent, lancer « next build » d’abord.");
  process.exit(1);
}

const fichiers = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? fichiers(p) : /\.(jpe?g|png|webp)$/i.test(e.name) ? [p] : [];
  });

fs.mkdirSync(CACHE, { recursive: true });
let calculees = 0;
let reprises = 0;

async function traiter(f) {
  const buf = fs.readFileSync(f);
  const empreinte = crypto.createHash("sha1").update(buf).digest("hex").slice(0, 16);
  const { width: largeurOrigine = Infinity } = await sharp(buf).metadata();
  const rel = path.relative(PUBLIC, f);
  // Largeurs utiles : celles inférieures à l’original, plus l’original lui-même pour toutes les plus grandes.
  for (const l of LARGEURS) {
    const effective = Math.min(l, largeurOrigine);
    const cache = path.join(CACHE, `${empreinte}-${effective}-q${QUALITE}.webp`);
    if (fs.existsSync(cache)) reprises++;
    else {
      await sharp(buf).rotate().resize({ width: effective, withoutEnlargement: true }).webp({ quality: QUALITE }).toFile(cache);
      calculees++;
    }
    const dest = path.join(SORTIE, `${rel}.${l}.webp`);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(cache, dest);
  }
}

const liste = fichiers(PUBLIC);
const debut = Date.now();
const file = [...liste];
await Promise.all(
  Array.from({ length: Math.max(1, os.cpus().length) }, async () => {
    while (file.length) await traiter(file.shift());
  }),
);
console.log(
  `images-export : ${liste.length} images × ${LARGEURS.length} largeurs, ${calculees} WebP calculés, ${reprises} repris du cache (${((Date.now() - debut) / 1000).toFixed(0)} s).`,
);
