// Moteur d'image : dessine les pizzas là où la roue dit qu'elles sont. Ne connaît ni le doigt, ni le texte.
import * as THREE from 'three';
import { creerModeles } from './modeles.js';
import { creerLumiere } from './lumiere.js';
import { creerPizza } from './pizza.js';

const CHAMP = 20; // degrés
export const INCLINAISON = 7 * Math.PI / 180;

export function creerMoteur(canvas, { transparent = false, ombre = 2048, plafond, surPerte, surRetour } = {}) {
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
  const modeles = creerModeles(renderer, { plafond });
  let fond = null;
  /** Change d'univers : le fond et la lumière ; les pizzas restent en mémoire. */
  const habiller = (f, reglage) => { fond?.jeter(); fond = f; if (f) scene.add(f.mesh); if (reglage) lumiere.regler(reglage); };

  const pizzas = new Map(); // id -> promesse
  const pretes = new Map(), envoyees = new WeakSet();
  // iOS réinitialise la carte graphique quand la mémoire manque. Tout ce qui est chargé est alors jeté ; ce qui était en route est abandonné.
  let perdu = false, epoque = 0, rompre = null, rupture = null;
  const armer = () => { rupture = new Promise((_, non) => { rompre = non; }); rupture.catch(() => {}); }; armer();
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault(); perdu = true; epoque++; rompre(new Error('carte graphique réinitialisée')); armer();
    for (const p of pretes.values()) p.groupe.removeFromParent(); pizzas.clear(); pretes.clear(); modeles.oublier(); surPerte?.();
  });
  canvas.addEventListener('webglcontextrestored', () => { lumiere.renaitre(); perdu = false; surRetour?.(); });
  const image = () => new Promise((f) => { requestAnimationFrame(f); setTimeout(f, 60); });

  const charger = (recette) => {
    if (perdu) return Promise.reject(new Error('carte graphique réinitialisée'));
    if (!pizzas.has(recette.id)) {
      const moi = epoque, encore = () => { if (moi !== epoque) throw new Error('carte graphique réinitialisée'); };
      const p = Promise.race([rupture, (async () => {
        const p = await creerPizza(modeles, recette).catch((e) => { // une alternative illisible ne doit pas priver de pizza : on revient à la référence
          if (!recette.version || recette.version === recette.pose) throw e; recette.version = recette.pose; return creerPizza(modeles, recette);
        });
        // Envoi des textures et compilation tout de suite : rien ne doit rester à faire pendant un glissement. Une texture par image, pour ne pas saccader.
        encore(); p.groupe.visible = false; scene.add(p.groupe); const textures = new Set();
        p.groupe.traverse((o) => { if (o.isMesh) for (const t of [o.material.map, o.material.normalMap, o.material.roughnessMap, o.material.aoMap]) if (t && !envoyees.has(t)) textures.add(t); });
        for (const t of textures) { envoyees.add(t); renderer.initTexture(t); await image(); if (moi !== epoque) p.groupe.removeFromParent(); encore(); }
        p.groupe.visible = true; const compilee = renderer.compileAsync(p.groupe, camera, scene).catch(() => {}); p.groupe.visible = false; // jamais dessinée avant d'être prête
        await compilee; if (moi !== epoque) p.groupe.removeFromParent(); encore();
        pretes.set(recette.id, p);
        return p;
      })()]).catch((e) => { if (pizzas.get(recette.id) === p) pizzas.delete(recette.id); throw e; });
      pizzas.set(recette.id, p); p.catch(() => {});
    }
    return pizzas.get(recette.id);
  };

  /** Ne garde que ces pizzas ; la mémoire des autres est rendue. Sans effet tant qu'une pizza se charge. */
  const garder = (ids) => {
    if (perdu || pizzas.size !== pretes.size) return; let n = 0;
    for (const [id, p] of pretes) if (!ids.includes(id)) { p.jeter(); pretes.delete(id); pizzas.delete(id); n++; }
    if (n) modeles.trier(new Set([...pretes.values()].flatMap((p) => p.cles)));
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
    if (perdu) return;
    for (const p of pretes.values()) p.groupe.visible = false;
    for (const v of visibles) {
      const p = pretes.get(v.id); if (!p) continue;
      p.groupe.visible = true; p.groupe.position.set(v.x, 0, 0); p.groupe.rotation.y = v.angle; p.jour.value = v.jour ?? 1;
    }
    renderer.info.reset();
    renderer.render(scene, camera);
  };
  return { renderer, scene, camera, lumiere, modeles, charger, garder, get perdu() { return perdu; }, pretes, taille, cadrer, dessiner, habiller };
}
