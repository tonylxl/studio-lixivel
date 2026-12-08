/**
 * Chargeur d’images de next/image pour l’export statique (Cloudflare Pages).
 * Il n’y a pas de serveur pour redimensionner les photos à la volée : scripts/images-export.mjs
 * génère au build une version WebP de chaque image de public/ à chaque largeur de lib/image-tailles.mjs,
 * dans out/_img/ (ex. /images/bureau.jpg en 1080 px → /_img/images/bureau.jpg.1080.webp).
 * En développement (npm run dev), l’image d’origine est servie telle quelle.
 */
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  const redimensionnable = src.startsWith("/") && !src.startsWith("/_img/") && /\.(jpe?g|png|webp)$/i.test(src);
  if (process.env.NODE_ENV === "development" || !redimensionnable) return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
  return `/_img${src}.${width}.webp`;
}
