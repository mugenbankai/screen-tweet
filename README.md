# Tweet Card API (X / Twitter → PNG fixe)

Transforme n'importe quel lien X/Twitter en une image PNG aux dimensions fixes (`1080×1350`, `1080×1920`, `1080×1080`, `1200×675`), prête pour un Raccourci Apple (iPhone).

## Démarrer en local

```bash
npm run dev
```

Puis ouvre `http://localhost:3000` dans ton navigateur.

## Déployer gratuitement sur Vercel (24h/24)

1. Crée un repo GitHub (ou utilise `npx vercel`) et pousse ce dossier.
2. Sur [vercel.com](https://vercel.com), clique sur **Add New… → Project**, importe le repo et clique sur **Deploy** (aucune variable d'environnement requise).
3. Ou directement en ligne de commande depuis ce dossier :
   ```bash
   npx vercel --prod
   ```

## Paramètres de l'API

`GET https://TON-PROJET.vercel.app/api/render?url=<LIEN_TWEET>&theme=midnight&format=portrait`

- `url` (obligatoire) : lien du tweet (`https://x.com/.../status/...` ou `https://twitter.com/.../status/...`)
- `theme` (optionnel) : `midnight` (défaut), `light`, `ocean`, `sunset`
- `format` (optionnel) : `portrait` (1080×1350, défaut), `story` (1080×1920), `square` (1080×1080), `landscape` (1200×675)

## Configuration du Raccourci iPhone (Apple Shortcuts)

1. Crée un nouveau raccourci nommé **Tweet en Image**.
2. Active **Afficher dans la feuille de partage** (Types reçus : **URL**).
3. Ajoute l'action **Encodage d'URL** (`URL Encode`) sur `Entrée du raccourci`.
4. Ajoute l'action **Texte** avec :
   `https://TON-PROJET.vercel.app/api/render?theme=midnight&format=portrait&url=[URL encodée]`
5. Ajoute l'action **Obtenir le contenu de l'URL** (`Get Contents of URL`) sur ce Texte (méthode `GET`).
6. Ajoute l'action **Enregistrer dans l'album photo** (ou **Aperçu rapide** / **Partager**).
