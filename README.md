# hairgrafts.co.uk

Site statique (Eleventy) qui remplace le site Wix. Hébergé sur Cloudflare Pages.

## Commandes
- `npm install` puis `npm run build` → génère `_site/`
- `npm start` → aperçu local
- `node scripts/seo-check.mjs` → vérifie que chaque URL Wix garde son title, sa meta description, son H1 et son canonical, et que les redirections 301 existent.

## Cloudflare Pages
- Commande de build : `npm run build`
- Dossier de sortie : `_site`
- Variable d'environnement : `NODE_VERSION=22`
- Domaine principal : `www.hairgrafts.co.uk` ; `hairgrafts.co.uk` redirigé en 301 vers `www` (règle de redirection Cloudflare).

## Règles
- Les pages sont générées en `page.html` : Cloudflare les sert à l'adresse `/page`, sans slash final, comme Wix.
- Toute URL supprimée ou renommée doit avoir une ligne dans `src/_redirects`.
- Articles du blog : `src/post/<slug>.md` → URL `/post/<slug>`. Édition via https://app.pagescms.org (fichier `.pages.yml`).
- Formulaires : Tally, identifiants dans `src/_data/site.json` (`tally.contact`, `tally.health`).
