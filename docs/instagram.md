# Fil Instagram de l’accueil

Les 5 dernières publications de @studiolixivel (couverture, légende, lien) s’affichent en bas de l’accueil.

## Fonctionnement

- `.github/workflows/instagram.yml` tourne chaque jour vers 6 h–7 h (et à la demande : onglet **Actions** → **Fil Instagram** → **Run workflow**).
- Il lance `scripts/instagram/maj-fil.mjs`, qui interroge l’**API officielle d’Instagram** (Instagram API with Instagram Login), copie les couvertures dans `public/images/instagram/` et écrit `content/donnees/instagram.json`.
- S’il y a du nouveau, il fait un commit sur `main`, ce qui remet le site en ligne. Sinon il ne fait rien.
- Légende = première phrase de la publication, sans hashtags ni émojis. Texte alternatif généré à partir de la légende.
- Le jeton Instagram dure 60 jours : le workflow le prolonge chaque lundi.
- Sans jeton, le workflow ne fait rien et l’accueil garde les cartes provisoires.

## Mise en place (Tony, une seule fois, ~20 min)

1. **Compte professionnel** : dans l’app Instagram de @studiolixivel → Paramètres → Type de compte et outils → compte professionnel (Créateur ou Entreprise). Probablement déjà le cas.
2. **Application Meta** : developers.facebook.com → Mes apps → **Créer une app** → cas d’usage « Gérer les messages et le contenu sur Instagram » → type **Business**.
3. Dans l’app : **Instagram** → **Configuration de l’API avec la connexion Instagram professionnelle** → « Générer des tokens d’accès » → **Ajouter un compte** → se connecter avec @studiolixivel → **Générer un token**. Copier le jeton (il ne sera plus affiché). L’app peut rester en mode Développement : on ne lit que notre propre compte.
4. **GitHub** : repo `tonylxl/studio-lixivel` → Settings → Secrets and variables → Actions → **New repository secret** : nom `INSTAGRAM_TOKEN`, valeur = le jeton. Ne jamais le coller ailleurs (chat, code, email).
5. **Facultatif mais conseillé** (prolongation automatique si Instagram change le jeton) : github.com/settings/personal-access-tokens → **Fine-grained token** → dépôt `studio-lixivel` seulement → permission **Secrets : Read and write** → copier, puis secret `GH_PAT` dans le repo (même écran qu’à l’étape 4).
6. **Premier lancement** : Actions → **Fil Instagram** → **Run workflow**. Un commit « Fil Instagram : dernières publications » doit apparaître.

## Si le fil ne se met plus à jour

- Onglet Actions → dernier « Fil Instagram » en rouge → lire l’erreur. « Error validating access token » = jeton expiré : refaire l’étape 3 puis remplacer le secret (étape 4).
