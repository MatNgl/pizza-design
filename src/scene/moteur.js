// Moteur d'image : dessine les pizzas là où la roue dit qu'elles sont. Ne connaît ni le doigt, ni le texte.
import * as THREE from 'three';
import { creerModeles } from './modeles.js';
import { creerLumiere } from './lumiere.js';
import { creerPizza } from './pizza.js';

const CHAMP = 20; // degrés
export const INCLINAISON = 7 * Math.PI / 180;

export function creerMoteur(canvas, { transparent = false, ombre = 2048 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: transparent, powerPreference: 'high-performance' });
  renderer.setClearColor(0, transparent ? 0 : 1);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.info.autoReset = false;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(CHAMP, 1, 1, 100);
  const lumiere = creerLumiere(renderer, scene, { ombre });
  const modeles = creerModeles(renderer);
  let fond = null;
  /** Change d'univers : le fond et la lumière ; les pizzas restent en mémoire. */
  const habiller = (f, reglage) => { fond?.jeter(); fond = f; if (f) scene.add(f.mesh); if (reglage) lumiere.regler(reglage); };

  const pizzas = new Map(); // id -> promesse
  const pretes = new Map();
  const charger = (recette) => {
    if (!pizzas.has(recette.id)) {
      pizzas.set(recette.id, (async () => {
        const p = await creerPizza(modeles, recette).catch((e) => { // une alternative illisible ne doit pas priver de pizza : on revient à la référence
          if (!recette.version || recette.version === recette.pose) throw e; recette.version = recette.pose; return creerPizza(modeles, recette);
        });
        // Envoi des textures et compilation tout de suite : rien ne doit rester à faire pendant un glissement.
        p.groupe.visible = false; scene.add(p.groupe);
        p.groupe.traverse((o) => { if (o.isMesh) for (const t of [o.material.map, o.material.normalMap, o.material.roughnessMap, o.material.aoMap]) if (t) renderer.initTexture(t); });
        p.groupe.visible = true;
        await renderer.compileAsync(p.groupe, camera, scene).catch(() => {});
        p.groupe.visible = false;
        pretes.set(recette.id, p);
        return p;
      })().catch((e) => { pizzas.delete(recette.id); throw e; }));
    }
    return pizzas.get(recette.id);
  };

  let L = 1, H = 1;
  const taille = (l, h, dpr) => { L = l; H = h; renderer.setPixelRatio(dpr); renderer.setSize(l, h, false); };

  /** vue : { rayon, cx, cy } en px CSS. visibles : [{ id, x (en rayons), angle }]. */
  const cadrer = ({ rayon, cx, cy, pente = INCLINAISON }) => {
    const d = H / 2 / (Math.tan(CHAMP * Math.PI / 360) * rayon);
    camera.position.set(0, d * Math.cos(pente), d * Math.sin(pente));
    camera.up.set(0, Math.sin(pente), -Math.cos(pente)); camera.lookAt(0, 0, 0);
    camera.near = d - 2.5; camera.far = d + 2.5; camera.aspect = L / H;
    camera.setViewOffset(L, H, L / 2 - cx, H / 2 - cy, L, H);
    const bord = Math.max(cx, L - cx) / rayon;
    lumiere.couvrir(Math.min(3.4, bord + 0.35));
  };
  const dessiner = (visibles) => {
    for (const p of pretes.values()) p.groupe.visible = false;
    for (const v of visibles) {
      const p = pretes.get(v.id); if (!p) continue;
      p.groupe.visible = true; p.groupe.position.set(v.x, 0, 0); p.groupe.rotation.y = v.angle; p.jour.value = v.jour ?? 1;
    }
    renderer.info.reset();
    renderer.render(scene, camera);
  };
  return { renderer, scene, camera, lumiere, modeles, charger, pretes, taille, cadrer, dessiner, habiller };
}
