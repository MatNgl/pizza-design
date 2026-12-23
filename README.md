# pizza-design

Une carte de pizzeria fictive où cinq pizzas 3D roulent d'un écran à l'autre, déclinée en cinq styles.

- `src/roue.js` : le ressort et le geste. Une seule valeur, `p`, pilote l'image, le texte et les couleurs.
- `src/scene/` : le moteur three.js (pizzas, lumière fixe, fond).
- `src/styles/` : les cinq univers, un fichier chacun. `src/style.css` : lettres et verre.
- `blender/` : fabrication et pose des ingrédients (`recettes.json`, `assemble.py`, `champignons.py`).
- `scripts/` : contrôles (`epreuve`, `largeurs`, `contraste`, `parcours`) et captures.

`npm ci`, puis `npm run dev`. Chaque envoi sur `main` publie le site sur GitHub Pages.
