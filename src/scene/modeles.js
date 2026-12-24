// Chargement des pâtes et des ingrédients. Chaque fichier n'est demandé qu'une fois et reste en mémoire :
// grâce aux textures compressées (KTX2), toutes les pizzas réunies tiennent largement dans le budget du téléphone.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { sorties } from '../../aliments.json'; // l'empreinte de chaque fichier pris dans la banque

const RACINE = new URL(import.meta.env.BASE_URL, location.href).href;
/** L'adresse change quand le fichier change : un navigateur ne peut pas garder l'ancien modèle avec la nouvelle pose. */
export const adresse = (f) => RACINE + f + (sorties[f] ? `?v=${sorties[f]}` : '');

export function creerModeles(renderer) {
  const ktx = new KTX2Loader().setTranscoderPath(adresse('basis/')).setWorkerLimit(3).detectSupport(renderer);
  const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(ktx);
  const cache = new Map();
  const finesse = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  // Le réseau d'un téléphone hoquette : deux nouveaux essais avant d'abandonner.
  const tenter = async (faire, essais = 3) => {
    for (let i = 1; ; i++) {
      try { return await faire(); } catch (e) { if (i >= essais) throw e; await new Promise((r) => setTimeout(r, 500 * i)); }
    }
  };
  const garder = (cle, faire) => {
    if (!cache.has(cle)) cache.set(cle, tenter(faire).catch((e) => { cache.delete(cle); throw e; }));
    return cache.get(cle);
  };

  const modele = (dossier, nom) => garder(`${dossier}/${nom}`, async () => {
    const { scene } = await gltf.loadAsync(adresse(`models/${dossier}/${nom}.glb`));
    scene.updateMatrixWorld(true);
    const pieces = new Map(); // variante -> { geometry, material, matrix }
    scene.traverse((o) => {
      if (!o.isMesh) return;
      const cle = o.name || o.parent.name;
      pieces.set(cle, { geometry: o.geometry, material: o.material, matrix: o.matrixWorld.clone() });
      for (const t of [o.material.map, o.material.normalMap, o.material.roughnessMap]) if (t) t.anisotropy = finesse;
    });
    return pieces;
  });
  const disposition = (id) => garder(`pose/${id}`, async () => {
    const r = await fetch(adresse(`models/layouts/${id}.json`));
    if (!r.ok) throw new Error(`disposition ${id} : ${r.status}`);
    return r.json();
  });
  const contact = (id) => garder(`contact/${id}`, async () => {
    const t = await new THREE.TextureLoader().loadAsync(adresse(`contact/${id}.webp`));
    t.flipY = false; t.anisotropy = 4;
    return t;
  });

  /** Mémoire graphique occupée par les textures et la géométrie, en Mo. */
  const poids = async () => {
    let n = 0; const vus = new Set();
    for (const p of cache.values()) {
      const v = await p.catch(() => null);
      const textures = v?.isTexture ? [v] : v instanceof Map ? [...v.values()].flatMap((x) => [x.material.map, x.material.normalMap, x.material.roughnessMap, x.material.aoMap]) : [];
      for (const t of textures) {
        if (!t || vus.has(t.source)) continue; vus.add(t.source);
        n += t.isCompressedTexture ? t.mipmaps.reduce((a, m) => a + m.data.byteLength, 0) : t.image.width * t.image.height * 5.33;
      }
      if (v instanceof Map) for (const x of v.values()) for (const a of [...Object.values(x.geometry.attributes), x.geometry.index]) {
        const b = a?.data?.array ?? a?.array; if (b && !vus.has(b)) { vus.add(b); n += b.byteLength; }
      }
    }
    return n / 1048576;
  };
  return { modele, disposition, contact, poids };
}
