# Refaire, modifier ou ajouter une pizza

Une pizza tient en trois endroits : sa **recette** (ce qu'on pose et comment), sa ligne dans la **carte** (ce qu'on lit) et ses **couleurs** dans chaque style. Tout le reste se fabrique.

## Préparer l'atelier (une fois par machine)

```sh
git clone https://github.com/MatNgl/pizza-carte
cd pizza-carte && bash scripts/atelier/installer.sh   # Blender en module Python, pâtes, ingrédients : /home/user/bl, 2 à 5 min
cd ../pizza-design && npm ci
```

Deux ingrédients sont propres à `pizza-design` et remplacent ceux de l'atelier. À fabriquer une fois, avant toute pose :

```sh
P=/home/user/bl/venv/bin/python; mkdir -p /home/user/bl/deli/out /home/user/bl/veg/out
$P blender/champignons.py && node blender/veg_pack.mjs mushroom:1024,1024,512   # 20 coupes : Regina, Tartufo
$P blender/spianata.py                                                          # 14 tranches : Diavola
```

## Refaire une pizza

```sh
bash scripts/pizza.sh diavola            # une ou plusieurs ; toutes si on ne nomme rien
```

La commande produit la pose (`public/models/layouts/`), les ombres de contact (`public/contact/`), l'image ronde du catalogue et l'image de secours (`public/img/`). À recette égale, la pose ressort identique.

## Ajouter une pizza

1. **La recette**, dans `blender/recettes.json` :

   ```json
   {"id": "tonno", "base": "rosso", "seed": 5, "ing": [
     {"id": "olive", "model": "olive", "pose": [9, 0.72, 0.85, 1.0, 0.006, 0.12], "variantes": "whole"}
   ]}
   ```

   - `base` : `margherita` (tomate et mozzarella), `rosso` (idem, plus couvrante) ou `bianco` (crème).
   - `pose` : nombre de pièces, rayon maximal, échelle minimale, échelle maximale, enfoncement, inclinaison. 1 = le rayon de la pizza.
   - `variantes` : ne prendre que les modèles dont le nom contient ce mot. `sans` (sur la pizza) : retirer une pièce après la pose.
   - `seed` : le tirage de la disposition. Pour en comparer plusieurs :

   ```sh
   for s in 3 5 8; do /home/user/bl/venv/bin/python blender/assemble.py tonno --seed $s --no-contact --out /tmp/t$s; done
   npm run dev &   # puis
   node scripts/poses.cjs planche.png tonno /tmp/t3 /tmp/t5 /tmp/t8
   ```

2. **Un ingrédient nouveau** se convertit au format du site : `bash scripts/ktx-tout.sh ../pizza-carte tuna caper`.
3. **La carte**, dans `src/carte.js` : nom, prix, pâte, garnitures, ingrédients lus, détails.
4. **Les couleurs** : une ligne par style, dans les sept fichiers de `src/styles/`.
5. `bash scripts/pizza.sh tonno`, puis les contrôles du README.

L'ordre de `src/carte.js` est celui de la roue et du catalogue. Le nombre de pizzas n'est écrit nulle part ailleurs, sauf dans les titres des pages HTML.

## Ce qui diffère de pizza-carte

Les deux projets partagent les pâtes, les ingrédients d'origine, les conventions (1 unité = rayon, axe Y vers le haut) et le format des poses. Une pose passe de l'un à l'autre si la pâte et les modèles sont les mêmes.

| | pizza-design | pizza-carte |
|---|---|---|
| Recette | `blender/recettes.json`, seule source | quantités dans `assemble.py`, liste dans `src/data/pizzas.js` |
| Disposition | `seed` au choix | tirage fixé par le nom de la pizza |
| Textures | KTX2 : plus lourdes à télécharger, bien plus légères en mémoire graphique | webp : l'inverse |
| Ombres de contact | `public/contact/` | `public/textures/contact/`, chemin écrit dans la pose |
| Champignons | 20 coupes claires | les coupes d'origine |
| Olives de la Diavola, de la Regina et de la Tonno | entières | mélangées ou en rondelles |

Pour passer un modèle vers `pizza-carte`, prendre la version webp écrite dans `/home/user/bl/deli/out/` ou `/home/user/bl/veg/out/` : ses chargeurs ne lisent pas KTX2.
