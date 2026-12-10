/**
 * Studio Lixivel · contacts des guides
 *
 * Reçoit chaque téléchargement de guide envoyé par le site (formulaire de la page /guides)
 * et l'ajoute comme une ligne dans l'onglet « Contacts » de ce Google Sheet.
 *
 * Installation : voir docs/guides-contacts.md (coller ce fichier dans Extensions → Apps Script,
 * puis Déployer → Nouveau déploiement → Application web, accès « Tout le monde »).
 */

const ONGLET = "Contacts";
const COLONNES = ["Date", "Prénom", "Email", "Ville", "Guide", "Accord pour être recontacté", "Statut"];

function doPost(e) {
  const p = (e && e.parameter) || {};
  const email = String(p.email || "").trim().toLowerCase();
  // Garde-fou : on n'enregistre que des emails plausibles.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return ContentService.createTextOutput("ignoré");

  const verrou = LockService.getScriptLock();
  verrou.waitLock(10000);
  try {
    const feuille = onglet_();
    feuille.appendRow([
      new Date(),
      court_(p.prenom, 60),
      email,
      court_(p.ville, 80),
      court_(p.guide, 120),
      p.accord === "oui" ? "Oui" : "Non",
      "",
    ]);
  } finally {
    verrou.releaseLock();
  }
  return ContentService.createTextOutput("ok");
}

/** À lancer une fois à la main pour créer l'onglet et ses en-têtes (facultatif : fait aussi au premier contact). */
function installer() {
  onglet_();
}

function onglet_() {
  const classeur = SpreadsheetApp.getActiveSpreadsheet();
  let feuille = classeur.getSheetByName(ONGLET);
  if (!feuille) {
    feuille = classeur.insertSheet(ONGLET);
    feuille.appendRow(COLONNES);
    feuille.setFrozenRows(1);
    feuille.getRange(1, 1, 1, COLONNES.length).setFontWeight("bold");
    feuille.getRange("A:A").setNumberFormat("dd/mm/yyyy hh:mm");
    const statuts = SpreadsheetApp.newDataValidation()
      .requireValueInList(["À recontacter", "Recontacté", "Devenu client", "Pas intéressé"], true)
      .setAllowInvalid(false)
      .build();
    feuille.getRange(2, COLONNES.length, 1000, 1).setDataValidation(statuts);
  }
  return feuille;
}

/** Coupe le texte et neutralise les formules (une valeur commençant par = + - @ serait exécutée par Sheets). */
function court_(v, max) {
  let s = String(v || "").trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}
