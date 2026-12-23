#!/usr/bin/env bash
# Pose les ingrédients et calcule les ombres de contact des cinq pizzas (quatre à la fois).
cd "$(dirname "$0")/.."
for i in ${*:-margherita quattro regina parma diavola}; do echo $i; done | xargs -P 4 -I{} sh -c '/home/user/bl/venv/bin/python blender/assemble.py {} 2>&1 | grep -E "^OK|enfoui|perc|rror" | sed "s/^/{} /"'
