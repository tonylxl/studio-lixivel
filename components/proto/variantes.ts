export const VARIANTES_SERVICES = [
  { id: "actuel", label: "Actuel" },
  { id: "epure", label: "Onglets épurés" },
  { id: "liste", label: "Liste dépliable" },
  { id: "cartes", label: "Cartes" },
] as const;

export type VarianteServices = (typeof VARIANTES_SERVICES)[number]["id"];
