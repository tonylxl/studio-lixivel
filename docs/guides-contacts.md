# Guides : récupérer les contacts

Sur `/guides`, pour télécharger un guide, le visiteur remplit **prénom, email et ville** (obligatoires), et peut cocher une case facultative : « J’accepte que le studio me recontacte au sujet de mon projet ». Le bouton de téléchargement apparaît tout de suite après. Une fois le formulaire rempli, les autres guides se téléchargent sans le redemander (mémorisé dans son navigateur).

Où vont les contacts :

- **Google Sheet « Contacts guides »** : tout le monde, une ligne par téléchargement, avec une colonne « Accord pour être recontacté » (Oui / Non) et une colonne « Statut » à remplir à la main.
- **Brevo** (facultatif, pour les envois groupés plus tard) : seulement ceux qui ont coché la case. Installation : `docs/brevo.md`.

**Règle RGPD** : ne recontacter pour un projet ou une newsletter **que les lignes « Oui »**. Les « Non » ont seulement téléchargé le guide.

Tant que l’adresse du Google Sheet n’est pas renseignée dans `lib/site.ts` (`guidesSheet`), le formulaire s’affiche mais **les contacts ne sont enregistrés nulle part**.

## Installer le Google Sheet (environ 10 minutes)

1. Sur drive.google.com, créer un Google Sheet nommé **Contacts guides** (avec le compte Google du studio, ou celui qui a déjà le suivi des demandes).
2. Menu **Extensions → Apps Script**. Effacer le contenu, coller tout le fichier `scripts/google-sheet/contacts-guides.gs`, enregistrer (icône disquette).
3. Choisir la fonction **installer** dans la liste en haut, cliquer **Exécuter**, accepter les autorisations (« Paramètres avancés → Accéder à… » si Google affiche un avertissement). Un onglet « Contacts » apparaît dans le Sheet.
4. **Déployer → Nouveau déploiement** → roue dentée → **Application web** :
   - Exécuter en tant que : **Moi** ;
   - Qui a accès : **Tout le monde** ;
   - Déployer, puis copier l’**URL de l’application web** (elle finit par `/exec`).
5. Envoyer cette adresse à Claude, qui la met dans `SITE.guidesSheet` (`lib/site.ts`).

## Vérifier

Sur le site, ouvrir `/guides` en navigation privée, remplir le formulaire avec son propre email : une ligne doit apparaître dans l’onglet « Contacts » en quelques secondes.

## Modifier le script plus tard

Après chaque modification du script : **Déployer → Gérer les déploiements → crayon → Version : Nouvelle version → Déployer**. L’adresse ne change pas.
