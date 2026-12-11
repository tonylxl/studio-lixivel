export const VARIANTES_AVANT_APRES = [
  { id: "actuel", label: "Actuel" },
  { id: "grand", label: "Grand comparateur" },
  { id: "duo", label: "Côte à côte" },
  { id: "grille", label: "Grille" },
] as const;

export type VarianteAvantApres = (typeof VARIANTES_AVANT_APRES)[number]["id"];
