# pizza-design

Une carte de pizzeria fictive où cinq pizzas 3D, faites dans Blender, roulent d'un écran à l'autre. La même carte existe en sept styles, à comparer.

**Voir le site : https://matngl.github.io/pizza-design/**

## Les sept styles

| Style | Lien direct | L'idée | Le texte pendant le glissement |
|---|---|---|---|
| Controra | [#controra](https://matngl.github.io/pizza-design/#controra) | La pizza est un soleil sur l'horizon, le verre est la mer | Les lettres coulent puis se relèvent |
| Ruzzola | [#ruzzola](https://matngl.github.io/pizza-design/#ruzzola) | Les courbes sont la trajectoire de points fixés à la pizza | Les lettres du nom roulent comme des roues |
| Lido | [#lido](https://matngl.github.io/pizza-design/#lido) | Un parasol vu du ciel, dont la toile tourne avec la pizza | Les lettres se plient comme de la toile |
| Lume | [#lume](https://matngl.github.io/pizza-design/#lume) | Une seule lampe dans une pièce noire | Les lettres se couchent dans leur ombre |
| Nebbia | [#nebbia](https://matngl.github.io/pizza-design/#nebbia) | Fond pâle, verre cannelé, lettres fines | Les lettres glissent derrière les cannelures |
| Tovaglia | [#tovaglia](https://matngl.github.io/pizza-design/#tovaglia) | La trattoria italienne : nappe à carreaux, store tricolore, assiettes en majolique | Les lettres sautent comme une pâte qu'on lance |
| Flipper | [#flipper](https://matngl.github.io/pizza-design/#flipper) | Le diner américain des années 80 : banquettes en vinyle, damier, chrome et néon | Les lettres tournent comme les pages d'un juke-box |

## La carte

| Pizza | Ingrédients | Prix |
|---|---|---|
| Margherita | sauce tomate, mozzarella fondue, basilic | 11,50 € |
| Quattro Formaggi | crème, gorgonzola, chèvre, parmesan râpé | 15 € |
| Regina | mozzarella, jambon cuit, champignons, olives noires | 14 € |
| Parma | mozzarella, jambon de Parme, roquette, tomates cerises, copeaux de parmesan | 17,50 € |
| Diavola | mozzarella, spianata, olives noires, piments entiers, basilic rôti | 14,50 € |

## Utilisation

- **Changer de pizza** : glisser au doigt ou à la souris, toucher ou cliquer une voisine, ou utiliser les flèches du clavier. La carte tourne en boucle.
- **Voir la pizza en entier** (sur téléphone) : toucher celle du centre. Un second toucher revient à la fiche.
- **Revenir au choix des styles** : toucher le nom du restaurant en haut de l'écran.
- Si le système demande moins d'animations, un fondu remplace le roulement. Sans 3D, des images fixes s'affichent.

## Développement

Site statique : Vite et three.js, avec un moteur écrit pour ce projet.

```sh
npm ci
npm run dev       # serveur de développement
npm run build     # version publiée, dans dist/
npm run preview   # relit dist/ en local
```

Chaque envoi sur `main` publie le site sur GitHub Pages (`.github/workflows/pages.yml`, avec nouvelles tentatives en cas d'échec).

| Dossier ou fichier | Contenu |
|---|---|
| `src/roue.js` | le ressort et le geste : une seule valeur, `p`, pilote l'image, le texte et les couleurs |
| `src/scene/` | le moteur three.js : pizzas, lumière fixe, fond |
| `src/styles/` | les sept univers, un fichier chacun |
| `src/style.css` | les lettres et le verre |
| `src/carte.js` | noms, ingrédients et prix |
| `blender/` | fabrication et pose des ingrédients (`recettes.json`, `assemble.py`, `champignons.py`) |
| `scripts/` | contrôles et captures |

Les scripts Blender attendent l'atelier installé dans `/home/user/bl` par `scripts/atelier/installer.sh` du dépôt [pizza-carte](https://github.com/MatNgl/pizza-carte), d'où viennent les pâtes et les ingrédients d'origine.

## Contrôles

Ils demandent Playwright avec Chromium, et un serveur sur le port 5191 (`npm run preview -- --port 5191`). Chacun prend le nom d'un style en argument.

| Commande | Ce qu'elle vérifie |
|---|---|
| `node scripts/epreuve.cjs lido gauche` | dix glissements (`gauche`, `droite` ou `interrompu`) : pas de patinage, texte accordé à la pizza |
| `node scripts/parcours.cjs <dossier> lido` | toucher les voisines, agrandir, ranger, console sans erreur |
| `node scripts/souris.cjs lido` | clic et glissement à la souris sur grand écran |
| `node scripts/largeurs.cjs lido` | aucun texte coupé ni superposé, de 320 à 1920 px |
| `node scripts/contraste.cjs lido 390x673` | contraste des lettres mesuré sur l'image rendue |

## État du prototype

Vérifié dans un navigateur de test, dans les sept styles : les contrôles ci-dessus passent, avec un contraste d'au moins 4,5:1. Les cinq pizzas occupent environ 59 Mo de mémoire graphique (estimation du moteur).

**Pas encore vérifié sur un vrai iPhone** : la fluidité, et la couleur de la bande de l'heure dans Brave.

**Limite connue** : le bord fondu du chèvre reste un peu dentelé.

**Idées pour la suite**, non réalisées :
1. Pincer pour zoomer sur les ingrédients, en vue entière.
2. Incliner légèrement la lumière quand on penche le téléphone.
3. Un lien direct par pizza, pour un QR code de table.
