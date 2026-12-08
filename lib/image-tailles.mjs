// Largeurs (px) des images générées au build pour next/image (export statique, voir scripts/images-export.mjs).
// Partagé entre next.config.mjs et le script : toute largeur demandée par next/image doit exister en fichier.
export const DEVICE_SIZES = [640, 828, 1080, 1440, 1920, 2560, 3840];
export const IMAGE_SIZES = [96, 256, 384];
export const LARGEURS = [...IMAGE_SIZES, ...DEVICE_SIZES];
