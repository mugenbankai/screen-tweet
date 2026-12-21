# Tweet Card API (X / Twitter → PNG)

Transforme n'importe quel lien X/Twitter en une image PNG adaptative ou aux dimensions fixes (`card`, `1080×1350`, `1080×1920`, `1080×1080`, `1200×675`), prête pour un Raccourci Apple (iPhone).

## Démarrer en local

```bash
npm run dev
```

Puis ouvre `http://localhost:3000` dans ton navigateur.

## Déployer et sécuriser sur Vercel

1. Pousse ce dossier sur GitHub et importe le repo sur [vercel.com](https://vercel.com) (Framework Preset : `Other`).
2. Pour protéger l'API contre une utilisation publique, ajoute une variable d'environnement dans **Settings → Environment Variables** :
   - **Key** : `API_KEY`
   - **Value** : ta clé secrète
3. Clique sur **Save**, puis fais **Redeploy** dans **Deployments**.

## Paramètres de l'API

`GET https://screen-tweet.vercel.app/api/render?url=<LIEN_TWEET>&theme=dark&format=card`

- `url` (obligatoire) : lien du tweet (`https://x.com/.../status/...` ou `https://twitter.com/.../status/...`)
- `theme` (optionnel) : `dark` (noir pur, défaut), `midnight`, `light`, `ocean`, `sunset`
- `format` (optionnel) : `card` (hauteur adaptative sans bordure, défaut), `portrait` (1080×1350), `story` (1080×1920), `square` (1080×1080), `landscape` (1200×675)
- Authentification (si `API_KEY` est configurée sur Vercel) :
  - Header HTTP : `x-api-key: <TA_CLE_SECRETE>` *(recommandé)*
  - Ou paramètre URL : `&key=<TA_CLE_SECRETE>`

## Configuration du Raccourci iPhone (Apple Shortcuts)

1. Active **Afficher dans la feuille de partage** (Types reçus : **URL** et **Texte**).
2. Récupère l'URL depuis `Entrée du raccourci` (ou le presse-papiers si vide) et encode-la avec **Encodage d'URL**.
3. Propose un menu **Par défaut** (`theme=dark`, `format=card`) ou **Custom** (choix du thème et du format).
4. Appelle `https://screen-tweet.vercel.app/api/render?theme=[theme]&format=[format]&url=[url_encodee]` en `GET` avec le header `x-api-key: <TA_CLE_SECRETE>`.
5. Enregistre l'image renvoyée dans l'album photo (**Récents**).
