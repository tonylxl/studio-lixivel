import { DEVICE_SIZES, IMAGE_SIZES } from "./lib/image-tailles.mjs";

/**
 * Export statique (dossier out/) pour Cloudflare Pages : pas de serveur Node.
 * - Images : redimensionnées au build par scripts/images-export.mjs, servies par lib/image-loader.ts.
 * - Redirections (ancien journal, ancien site WordPress) : public/_redirects, lu par Cloudflare.
 * - En-têtes (cache, noindex de l’adresse .pages.dev) : public/_headers.
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  output: "export",
  images: {
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    deviceSizes: DEVICE_SIZES,
    imageSizes: IMAGE_SIZES,
    // 90 = photos de projets (QUALITE_PHOTO, lib/site.ts), 75 = défaut. Le WebP généré est en qualité 85 dans les deux cas.
    qualities: [75, 90],
  },
};

export default nextConfig;
