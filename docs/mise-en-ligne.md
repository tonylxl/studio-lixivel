# Mise en ligne sur Cloudflare Pages

Décision : hébergement définitif sur **Cloudflare Pages** (gratuit, usage commercial autorisé). Le domaine et les emails restent chez **OVH** ; seuls les DNS passent chez Cloudflare. Vercel ne sert que d’adresse de test jusqu’à la bascule.

## Comment le site est construit (déc. 2026)

- **Export statique** (`output: "export"`, `next.config.mjs`) : `npm run build` produit le dossier `out/`, que Cloudflare sert tel quel. Pas de serveur Node.
- **Images** : pas d’optimiseur à la volée. Après `next build`, `scripts/images-export.mjs` crée un WebP de chaque image de `public/` à chaque largeur de `lib/image-tailles.mjs`, dans `out/_img/`. `lib/image-loader.ts` fait pointer `next/image` vers ces fichiers (en `npm run dev`, l’image d’origine est servie). Le cache `.next/cache/images-export/` évite de tout recalculer (premier build complet : ~1 min pour 112 images).
- **Redirections** : `public/_redirects` (ancien journal, ancien WordPress). Les anciennes URL avec et sans `/` final sont listées.
- **En-têtes** : `public/_headers` (noindex sur `*.pages.dev`, cache des fichiers statiques).
- **Indexation** : `INDEXABLE` (`lib/site.ts`) est vrai seulement sur la branche `main` de Cloudflare (`CF_PAGES_BRANCH`) **et** avec `NEXT_PUBLIC_SITE_URL` renseigné.
- Vérifié en local avec `wrangler pages dev out` : 43 pages, 404, `llms.txt`, `robots.txt`, `sitemap.xml`, toutes les redirections, aucune image manquante.

## 1. Créer le projet Cloudflare Pages (Tony, ~15 min)

1. dash.cloudflare.com → **Workers & Pages** → **Create** → onglet **Pages** → **Connect to Git** → repo `tonylxl/studio-lixivel`.
2. Réglages de build :
   - Production branch : `main`
   - Framework preset : **Next.js (Static HTML Export)**
   - Build command : `npm run build`
   - Build output directory : `out`
   - Node : lu dans `.node-version` (22), rien à saisir.
3. **Ne pas** ajouter `NEXT_PUBLIC_SITE_URL` maintenant (le site doit rester en noindex jusqu’à la bascule).
4. Settings → Builds → activer le **Build cache** (accélère les builds suivants).
5. Vérifier l’adresse `studio-lixivel.pages.dev`, puis une publication depuis Pages CMS (un build doit partir tout seul).

## 2. Avant la bascule

- [ ] Contenus validés par Cindy (voir « À faire » du `CLAUDE.md`).
- [ ] **Exporter la zone DNS chez OVH** (Web Cloud → Noms de domaine → studiolixivel.com → Zone DNS → « Modifier en mode textuel », tout copier dans un fichier).
- [ ] Repérer les enregistrements **emails** : `MX`, `TXT` SPF (`v=spf1 …`), DKIM (`…._domainkey`), DMARC (`_dmarc`), `autodiscover`. Ce sont eux qu’il ne faut surtout pas perdre.

## 3. Jour J (ensemble)

1. Cloudflare → **Add a domain** → `studiolixivel.com` → offre Free. Cloudflare importe la zone : **comparer ligne à ligne avec l’export OVH**, surtout les emails.
2. Les enregistrements emails (`MX`, `autodiscover`, etc.) restent en **DNS only** (nuage gris), jamais en proxy.
3. Chez OVH : remplacer les serveurs DNS par les deux serveurs donnés par Cloudflare. La propagation prend de quelques minutes à quelques heures.
4. Projet Pages → **Custom domains** → ajouter `studiolixivel.com` et `www.studiolixivel.com` (www redirigé vers le domaine nu : règle de redirection Cloudflare).
5. Projet Pages → Settings → Variables → **Production** : `NEXT_PUBLIC_SITE_URL = https://studiolixivel.com`, puis relancer un déploiement.
6. Vérifier :
   - [ ] Un email envoyé à `assistante@studiolixivel.com` arrive, et une réponse part.
   - [ ] Quelques anciennes URL WordPress redirigent (`/a-propos/`, `/portfolio_new/salon/`, `/debuter-votre-projet/`).
   - [ ] `https://studiolixivel.com/robots.txt` autorise l’indexation ; plus de `noindex` dans le code source des pages.
   - [ ] Le formulaire Tally fonctionne et la source arrive bien.
7. Mettre à jour l’adresse de l’aperçu dans `.pages.yml` (champ Brouillon).

## 4. Après

- Google Search Console (propriété « Domaine », vérification DNS dans Cloudflare) → envoyer `sitemap.xml`. Idem Bing Webmaster Tools.
- Supprimer le projet Vercel `studio-lixivel` (le doublon `tonylxl-studio-lixivel` est déjà supprimé).
- Surveiller les 404 dans la Search Console pendant 2–3 semaines et ajouter les redirections manquantes dans `public/_redirects`.

## Points d’attention

- L’adresse de test Vercel ne lit pas `_redirects` : les anciennes URL n’y redirigent plus. Sans importance, elle disparaît à la bascule.
- Limites Cloudflare Pages (offre gratuite) : 500 builds/mois, 20 000 fichiers, 25 Mo par fichier. L’export fait ~1 400 fichiers et 220 Mo ; une vidéo de plus de 25 Mo dans `public/` ferait échouer le déploiement.
