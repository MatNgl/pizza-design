# pizza-design

La carte d'une pizzeria fictive, avec cinq pizzas 3D faites dans Blender. Trois présentations, chacune en sept styles, à comparer.

| Page | Lien | Ce qu'on y fait |
|---|---|---|
| La roue | https://matngl.github.io/pizza-design/ | On glisse le doigt : les pizzas roulent d'un écran à l'autre |
| Le catalogue | https://matngl.github.io/pizza-design/catalogue.html | On fait défiler les cinq pizzas vues de haut ; en toucher une l'ouvre en 3D, avec ses détails |
| La commande | https://matngl.github.io/pizza-design/commande.html | La roue, avec panier, retrait ou livraison, et l'heure prévue |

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

Ajouter le nom du style à l'adresse ouvre aussi le catalogue et la commande, par exemple [catalogue.html#lido](https://matngl.github.io/pizza-design/catalogue.html#lido) ou [commande.html#flipper](https://matngl.github.io/pizza-design/commande.html#flipper).

## La carte

| Pizza | Ingrédients | Prix |
|---|---|---|
| Margherita | sauce tomate, mozzarella fondue, basilic | 11,50 € |
| Quattro Formaggi | crème, gorgonzola, chèvre, parmesan râpé | 15 € |
| Regina | mozzarella, jambon cuit, champignons, olives noires | 14 € |
| Parma | mozzarella, jambon de Parme, roquette, tomates cerises, copeaux de parmesan | 17,50 € |
| Diavola | mozzarella, spianata, olives noires, piments entiers, basilic rôti | 14,50 € |

## Utilisation

**La roue**

- **Changer de pizza** : glisser au doigt ou à la souris, toucher ou cliquer une voisine, ou utiliser les flèches du clavier. La carte tourne en boucle.
- **Voir la pizza en entier** (sur téléphone) : toucher celle du centre. Un second toucher revient à la fiche.
- **Revenir au choix des styles** : toucher le nom du restaurant en haut de l'écran.

**Le catalogue**

- Les pizzas sont des images fixes, toutes au même format. Toucher l'une d'elles l'ouvre en grand.
- En grand : glisser sur le côté pour la faire tourner, vers le haut ou le bas pour la pencher, deux doigts (ou la molette) pour zoomer. La flèche ou le geste « retour » ramène au catalogue.

**La commande**

- « Ajouter » met la pizza affichée au panier. Le sac, en haut à droite, ouvre le récapitulatif : quantités, retrait ou livraison, nom, adresse, total.
- L'heure annoncée est toujours celle de la validation plus 30 minutes.
- C'est un prototype : rien n'est envoyé ni payé. Le panier reste dans le navigateur de l'appareil.

**Partout**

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
| `src/carte.js` | noms, ingrédients, prix et détails |
| `src/sommaire.js` | l'accueil commun aux trois pages |
| `src/catalogue.js`, `src/assiettes.js` | le catalogue, sa vue 3D et les assiettes de chaque style |
| `src/panier.js` | la commande |
| `src/boutique.css` | ce que le catalogue et la commande ajoutent aux styles |
| `blender/` | fabrication et pose des ingrédients (`recettes.json`, `assemble.py`, `champignons.py`, `spianata.py`) |
| `scripts/` | contrôles et captures |

Les scripts Blender attendent l'atelier installé dans `/home/user/bl` par `scripts/atelier/installer.sh` du dépôt [pizza-carte](https://github.com/MatNgl/pizza-carte), d'où viennent les pâtes et les ingrédients d'origine.

## Contrôles

Ils demandent Playwright avec Chromium, et un serveur sur le port 5191 (`npm run preview -- --port 5191`). Chacun prend le nom d'un style en argument.

| Commande | Ce qu'elle vérifie |
|---|---|
| `node scripts/epreuve.cjs lido gauche` | dix glissements (`gauche`, `droite` ou `interrompu`) : pas de patinage, texte accordé à la pizza |
| `node scripts/parcours.cjs <dossier> lido` | toucher les voisines, agrandir, ranger, console sans erreur |
| `node scripts/souris.cjs lido` | clic et glissement à la souris sur grand écran |
| `node scripts/largeurs.cjs lido` | aucun texte coupé ni superposé, de 320 à 1920 px (`lido commande.html` pour la commande) |
| `node scripts/catalogue.cjs <dossier> lido` | même format partout, ouvrir, tourner, pencher, zoomer, revenir, toutes les largeurs |
| `node scripts/commande.cjs <dossier> lido` | ajouter, totaux, champs oubliés, valider, heure à + 30 min, rechargement, toutes les largeurs |
| `node scripts/contraste.cjs lido 390x673` | contraste des lettres mesuré sur l'image rendue |

## État du prototype

Vérifié dans un navigateur de test, dans les sept styles : les contrôles ci-dessus passent, avec un contraste d'au moins 4,5:1. Les cinq pizzas occupent environ 59 Mo de mémoire graphique (estimation du moteur).

**Pas encore vérifié sur un vrai iPhone** : la fluidité, et la couleur de la bande de l'heure dans Brave.

**Limite connue** : le bord fondu du chèvre reste un peu dentelé.

**Idées pour la suite**, non réalisées :
1. Pincer pour zoomer sur les ingrédients, en vue entière.
2. Incliner légèrement la lumière quand on penche le téléphone.
3. Un lien direct par pizza, pour un QR code de table.
