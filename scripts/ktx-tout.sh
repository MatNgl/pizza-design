#!/usr/bin/env bash
# Convertit les modèles du clone de pizza-carte utilisés ici. bash scripts/ktx-tout.sh <clone> [nom...]
cd "$(dirname "$0")/.."; M=$1/public/models; shift
N=${*:-margherita rosso bianco mozzarella basil gorgonzola goat_cheese parmesan ham mushroom olive prosciutto cherry_tomato arugula salami chili}
for n in $N; do case $n in margherita|rosso|bianco) echo base $n 2048 1024;; *) echo toppings $n 1024 512;; esac; done |
  xargs -P 4 -L1 sh -c 'node scripts/ktx.mjs '"$M"'/$0/$1.glb public/models/$0/$1.glb $2 $3 2>&1 | grep -E "Ko|rror"'
