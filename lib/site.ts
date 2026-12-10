/**
 * Le site n'est indexable que sur le vrai domaine : build de production ET NEXT_PUBLIC_SITE_URL renseigné.
 * Production = branche main sur Cloudflare Pages (CF_PAGES_BRANCH), ou production sur Vercel (adresse de test,
 * en attendant la bascule). Tant que l'ancien site tourne sur le domaine, les adresses techniques restent
 * invisibles pour Google (pas de contenu en double). L'adresse .pages.dev reçoit en plus un noindex (public/_headers).
 */
const PRODUCTION = process.env.CF_PAGES_BRANCH ? process.env.CF_PAGES_BRANCH === "main" : process.env.VERCEL_ENV === "production";
export const INDEXABLE = PRODUCTION && Boolean(process.env.NEXT_PUBLIC_SITE_URL);

export const SITE = {
  name: "Studio Lixivel",
  baseline: "Architecte d’intérieur",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://studiolixivel.com",
  email: "assistante@studiolixivel.com",
  ville: "Rouen, Normandie",
  zone: "Partout en France",
  instagram: "https://www.instagram.com/studiolixivel/",
  tiktok: "https://www.tiktok.com/@studiolixivel",
  handle: "@studiolixivel",
  /** Appel de lancement sur Cal.com, au format « utilisateur/type-de-rdv ». Vide tant que le compte n'existe pas. */
  cal: "",
  /**
   * Adresse de l'application web Apps Script (« https://script.google.com/macros/s/…/exec ») qui ajoute chaque
   * téléchargement de guide au Google Sheet « Contacts guides » (voir docs/guides-contacts.md).
   * Vide : le formulaire s'affiche quand même, mais les contacts ne sont enregistrés nulle part.
   */
  guidesSheet: "",
  /**
   * Adresse du formulaire Brevo (« https://….sibforms.com/serve/… ») : liste « Ressources du studio ».
   * Seuls les visiteurs qui ont coché la case d'accord y sont inscrits. Vide : pas d'envoi à Brevo.
   */
  brevo: "",
};

/** Hub « Ressources » : deux pages, articles du blog et guides à télécharger (onglets en haut de chacune). */
export const RESSOURCES = [
  { href: "/blog", label: "Articles" },
  { href: "/guides", label: "Guides" },
];

export const NAV: { href: string; label: string; sous?: typeof RESSOURCES }[] = [
  { href: "/projets", label: "Projets" },
  { href: "/services", label: "Services" },
  { href: "/le-studio", label: "Le studio" },
  { href: "/blog", label: "Ressources", sous: RESSOURCES },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

/**
 * Titre de page SEO : « titre · Studio Lixivel » si ça tient dans les 60 caractères
 * qu'affiche Google, sinon le titre seul (le mot-clé reste en tête).
 */
export function titreSeo(titre: string) {
  const complet = `${titre} · ${SITE.name}`;
  return { absolute: complet.length <= 60 ? complet : titre };
}

/**
 * Description pour Google : coupée proprement à la fin d'un mot (avec « … ») si elle dépasse `max`,
 * au lieu d'être tronquée au milieu d'un mot.
 */
export function descriptionSeo(texte: string, max = 158) {
  const t = texte.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return t.slice(0, max - 1).replace(/[\s,;:.!?\u00a0]+\S*$/, "") + "…";
}

/** Lien vers la page de prise de rendez-vous, avec la source du clic (suivi). */
export function rdvHref(source: string, extra?: Record<string, string>) {
  const params = new URLSearchParams({ source, ...(extra ?? {}) });
  return `/contact?${params.toString()}`;
}

/** Couleurs d'ouverture de page (fond qui passe au blanc au scroll). */
export const TONES = {
  rose: "#f7dddf",
  lin: "#e0d9d2",
  doux: "#f6f2ef",
  sauge: "#bcd4b4",
  moutarde: "#fcc976",
  ardoise: "#4f6c78",
  blanc: "#ffffff",
} as const;

export type Tone = keyof typeof TONES;

/** Qualité des photos de projets (next/image compresse à 75 par défaut, trop visible sur les rendus et photos). */
export const QUALITE_PHOTO = 90;
