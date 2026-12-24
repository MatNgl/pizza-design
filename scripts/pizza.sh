#!/usr/bin/env bash
# Fabrique une ou plusieurs pizzas de bout en bout, à partir de blender/recettes.json : pose, ombres de contact, image du catalogue, image de secours.
# bash scripts/pizza.sh [id...]   (toutes par défaut). Demande l'atelier Blender : voir docs/PIZZAS.md
set -euo pipefail; cd "$(dirname "$0")/.."; T=$(mktemp -d); trap 'rm -rf "$T"; [ -z "${V:-}" ] || kill $V 2>/dev/null || true' EXIT
IDS=${*:-$(node -p "require('./blender/recettes.json').map((p) => p.id).join(' ')")}
echo $IDS | xargs -n 1 | xargs -P 3 -I{} sh -c '/home/user/bl/venv/bin/python blender/assemble.py {} > '"$T"'/{}.log 2>&1; grep -E "^OK pose|enfoui|transperc|Error" '"$T"'/{}.log | cut -c1-140; grep -q "^OK {}" '"$T"'/{}.log'
export PORT=${PORT:-5190}; if ! curl -sf -o /dev/null localhost:$PORT/; then # le serveur de développement déjà ouvert sert, sinon on en ouvre un
  CI=true node_modules/.bin/vite --port $PORT --strictPort > "$T/vite.log" 2>&1 & V=$!; for _ in $(seq 40); do curl -sf -o /dev/null localhost:$PORT/ && break; sleep .5; done
fi
echo $IDS | xargs -n 3 | xargs -P 2 -I{} sh -c 'node scripts/rondes.cjs {}'
node scripts/labo.cjs "$T" 1000 $(for i in $IDS; do echo "$i:0:1:.5:.5"; done) | grep -v "GL_\|KHR"
for i in $IDS; do node -e "require('sharp')('$T/${i}_0_1_.5_.5.png').webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile('public/img/$i.webp')"; done; echo "Prêtes : $IDS"
