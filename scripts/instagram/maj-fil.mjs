// Met à jour le fil Instagram de l'accueil avec l'API officielle d'Instagram (« Instagram API with Instagram Login »).
// - Lit les dernières publications de @studiolixivel (légende, type, lien, couverture des réels comprise).
// - Copie chaque couverture dans public/images/instagram/<id>.jpg (1080 px) : les liens d'images d'Instagram
//   expirent au bout de quelques jours, le site garde donc sa propre copie.
// - Écrit content/donnees/instagram.json, lu par data/instagram.ts, seulement si le fil a changé
//   (pas de commit inutile chaque jour).
// Lancé chaque jour par .github/workflows/instagram.yml. À la main :
//   INSTAGRAM_TOKEN=… node scripts/instagram/maj-fil.mjs
// Avec --rafraichir : prolonge le jeton de 60 jours et écrit le nouveau jeton sur la sortie standard (rien d'autre).
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const RACINE = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const JSON_FIL = path.join(RACINE, "content/donnees/instagram.json");
const DOSSIER_IMAGES = path.join(RACINE, "public/images/instagram");
const API = process.env.INSTAGRAM_API ?? "https://graph.instagram.com";
const VERSION = "v23.0";
const NOMBRE = 5;
const TOKEN = process.env.INSTAGRAM_TOKEN;

if (!TOKEN) {
  console.error("INSTAGRAM_TOKEN manquant : rien à faire.");
  process.exit(1);
}

async function appel(chemin, params) {
  const url = new URL(`${API}/${chemin}`);
  for (const [k, v] of Object.entries({ ...params, access_token: TOKEN })) url.searchParams.set(k, v);
  const r = await fetch(url);
  const corps = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Instagram ${r.status} : ${corps?.error?.message ?? "réponse inattendue"}`);
  return corps;
}

if (process.argv.includes("--rafraichir")) {
  const r = await appel("refresh_access_token", { grant_type: "ig_refresh_token" });
  process.stdout.write(r.access_token);
  console.error(`Jeton prolongé (valable ${Math.round(r.expires_in / 86400)} jours).`);
  process.exit(0);
}

/** Première phrase utile de la légende : sans hashtags, mentions ni émojis, coupée proprement vers 90 caractères. */
function legendeCourte(caption = "") {
  const ligne =
    caption
      .split("\n")
      .map((l) =>
        l
          .replace(/[#@][\p{L}\p{N}_.]+/gu, "")
          .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "")
          .replace(/\s+/g, " ")
          .trim(),
      )
      .find((l) => l.length > 3) ?? "";
  // Première phrase si elle est assez longue pour avoir du sens (« Quelle couleur pour la table basse ? »).
  const phrase = ligne.match(/^.{15,90}?[.?!…](?=\s|$)/u)?.[0];
  if (phrase) return phrase.replace(/(\S)\s*([?!])$/u, "$1\u00a0$2");
  if (ligne.length <= 90) return ligne;
  const coupe = ligne.slice(0, 90);
  return `${coupe.slice(0, coupe.lastIndexOf(" ")).replace(/[\s,;:.–-]+$/, "")}…`;
}

const TYPES = { REELS: "Reel", CAROUSEL_ALBUM: "Carrousel" };

const { data = [] } = await appel(`${VERSION}/me/media`, {
  fields: "id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp",
  limit: String(NOMBRE + 5),
});

fs.mkdirSync(DOSSIER_IMAGES, { recursive: true });
const publications = [];
for (const m of data) {
  if (publications.length === NOMBRE) break;
  const source = m.media_type === "VIDEO" ? m.thumbnail_url : m.media_url;
  if (!source || !m.permalink) continue;
  const fichier = path.join(DOSSIER_IMAGES, `${m.id}.jpg`);
  if (!fs.existsSync(fichier)) {
    const r = await fetch(source);
    if (!r.ok) {
      console.error(`Couverture introuvable pour ${m.permalink} (${r.status}), publication ignorée.`);
      continue;
    }
    await sharp(Buffer.from(await r.arrayBuffer()))
      .rotate()
      .resize({ width: 1080, withoutEnlargement: true })
      .jpeg({ quality: 85, mozjpeg: true })
      .toFile(fichier);
  }
  const legende = legendeCourte(m.caption);
  const type = TYPES[m.media_product_type] ?? TYPES[m.media_type] ?? "Post";
  publications.push({
    id: m.id,
    type,
    legende: legende || "Voir la publication",
    lien: m.permalink,
    image: `/images/instagram/${m.id}.jpg`,
    alt: legende ? `${type === "Reel" ? "Réel" : "Publication"} Instagram du studio : ${legende}` : "Publication Instagram du studio",
    date: m.timestamp,
  });
}

if (!publications.length) throw new Error("Aucune publication récupérée : fil laissé tel quel.");

// Supprime les couvertures des publications sorties du fil.
const gardees = new Set(publications.map((p) => `${p.id}.jpg`));
for (const f of fs.readdirSync(DOSSIER_IMAGES)) if (!gardees.has(f)) fs.rmSync(path.join(DOSSIER_IMAGES, f));

const avant = JSON.parse(fs.readFileSync(JSON_FIL, "utf8"));
const signature = (liste) => JSON.stringify(liste.map(({ id, legende, type, lien }) => [id, legende, type, lien]));
if (signature(avant.publications) === signature(publications)) {
  console.log("Fil Instagram déjà à jour.");
} else {
  fs.writeFileSync(JSON_FIL, `${JSON.stringify({ maj: new Date().toISOString(), publications }, null, 2)}\n`);
  console.log(`Fil Instagram mis à jour : ${publications.map((p) => p.legende).join(" | ")}`);
}
