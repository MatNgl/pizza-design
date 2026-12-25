// Une pizza garnie : la pâte, ses ingrédients en instances, l'ombre de contact, et l'inertie des herbes.
import * as THREE from 'three';

const HERBES = { basil: 1, arugula: 0.8 };
// Lumière qui diffuse dans la matière : force, teinte prise dans l'ombre.
const CHAIR = {
  pate: [0.3, '#ffdcb4'], mozzarella: [0.35, '#fff0dc'], gorgonzola: [0.3, '#fff0dc'], goat_cheese: [0.35, '#fff3e0'], parmesan: [0.4, '#ffdf9f'],
  basil: [0.4, '#c4e46a'], arugula: [0.45, '#c4e46a'], cherry_tomato: [0.35, '#ff6b40'], ham: [0.4, '#ffb8a4'], prosciutto: [0.4, '#ff9c86'],
  mushroom: [0.35, '#ffe4c0'], chili: [0.3, '#ff6a48'], salami: [0.25, '#ff8460'], olive: [0.08, '#c9a08c'],
  tuna: [0.35, '#ffd2b8'], red_onion: [0.45, '#f29cc0'], caper: [0.2, '#c8d08a'], zucchini: [0.4, '#dbe68a'], eggplant: [0.35, '#f0d8a8'], pepper: [0.45, '#ff8a4a'], truffle: [0.12, '#d8b48c'],
};

const ENTETE = 'uniform float uChair; uniform vec3 uTeinte;\n';
const DIFFUSION = /* glsl */`#include <lights_fragment_begin>
#if NUM_DIR_LIGHTS > 0
{ // la lumière déborde un peu dans l'ombre propre, teintée par la matière
  float nl = dot( geometryNormal, directionalLights[ 0 ].direction );
  float enroule = max( 0., ( nl + uChair ) / ( 1. + uChair ) ) - max( 0., nl );
  reflectedLight.directDiffuse += directionalLights[ 0 ].color * diffuseColor.rgb * uTeinte * enroule * .3;
}
#endif`;

function matiere(source, nom, contact, jour) {
  const m = source.clone();
  const [chair, teinte] = CHAIR[nom] ?? [0.2, '#ffe0c0'];
  m.onBeforeCompile = (s) => {
    s.uniforms.uChair = { value: chair }; s.uniforms.uTeinte = { value: new THREE.Color(teinte) };
    s.fragmentShader = s.fragmentShader.replace('void main() {', `${ENTETE}void main() {`).replace('#include <lights_fragment_begin>', DIFFUSION);
    s.uniforms.uJour = jour;
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float uJour;\nvoid main() {').replace('#include <opaque_fragment>', 'outgoingLight *= uJour;\n#include <opaque_fragment>');
    if (!contact) return;
    // fromage fondu : clair et peu coloré, donc plus lisse et plus brillant que la pâte
    s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
{ float h = max( diffuseColor.r, max( diffuseColor.g, diffuseColor.b ) ); float b = min( diffuseColor.r, min( diffuseColor.g, diffuseColor.b ) );
  roughnessFactor *= 1. - .38 * smoothstep( .50, .72, h ) * smoothstep( .42, .60, b / h ); }`);
    s.uniforms.uContact = { value: contact };
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform sampler2D uContact;\nvoid main() {')
      .replace('#include <aomap_fragment>', /* glsl */`#include <aomap_fragment>
{ // jamais de noir pur : la carte s'arrête à 0,30 et l'ombre garde la chaleur de la pâte
  float c = texture2D( uContact, vMapUv ).r;
  vec3 k = pow( vec3( c ), vec3( .8, 1.05, 1.15 ) );
  reflectedLight.indirectDiffuse *= k; reflectedLight.directDiffuse *= mix( vec3( 1. ), k, .45 );
  reflectedLight.indirectSpecular *= c; reflectedLight.directSpecular *= c;
}`);
  };
  m.customProgramCacheKey = () => (contact ? 'pate' : 'garniture');
  return m;
}

const _m = new THREE.Matrix4(); const _p = new THREE.Vector3(); const _q = new THREE.Quaternion(); const _s = new THREE.Vector3(); const _r = new THREE.Quaternion();
const _axe = new THREE.Vector3();

/** recette.version : la disposition tirée pour cette visite ; à défaut, la référence. */
export async function creerPizza(modeles, recette) {
  const version = recette.version ?? recette.pose;
  const [pate, pose, contact, ...garnitures] = await Promise.all([
    modeles.modele('base', recette.pate), modeles.disposition(version), modeles.contact(version),
    ...recette.garnitures.map((n) => modeles.modele('toppings', n)),
  ]);
  const groupe = new THREE.Group(); const jour = { value: 1 };
  const [croute] = pate.values();
  const base = new THREE.Mesh(croute.geometry, matiere(croute.material, 'pate', contact, jour));
  base.matrixAutoUpdate = false; base.matrix.copy(croute.matrix);
  groupe.add(base);

  const variantes = new Map();
  recette.garnitures.forEach((nom, i) => { for (const [v, piece] of garnitures[i]) variantes.set(v, { ...piece, nom }); });
  const lots = new Map();
  for (const it of pose.items) { if (!lots.has(it.n)) lots.set(it.n, []); lots.get(it.n).push(it); }
  const matieres = new Map(); const herbes = [];
  for (const [n, liste] of lots) {
    const v = variantes.get(n);
    if (!v) throw new Error(`variante inconnue : ${n}`);
    if (!matieres.has(v.material)) matieres.set(v.material, matiere(v.material, v.nom, null, jour));
    const mesh = new THREE.InstancedMesh(v.geometry, matieres.get(v.material), liste.length);
    liste.forEach((it, i) => {
      _m.compose(_p.fromArray(it.p), _q.fromArray(it.q).normalize(), _s.setScalar(it.s)).multiply(v.matrix);
      mesh.setMatrixAt(i, _m);
      if (HERBES[v.nom]) herbes.push({ mesh, i, p: new THREE.Vector3(...it.p), q: _q.clone(), s: it.s, matrice: v.matrix, force: HERBES[v.nom] * (0.7 + 0.6 * ((i * 0.618 + it.s) % 1)), voix: (i + herbes.length) % 3, rayon: Math.hypot(it.p[0], it.p[2]) });
    });
    groupe.add(mesh);
  }
  groupe.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });

  // Trois ressorts de souplesses différentes, entraînés par l'accélération de la roue.
  const voix = [[15, 7], [19, 8], [24, 9.5]].map(([w, c]) => ({ w, c, x: 0, v: 0 }));
  let pliee = false;
  return {
    id: recette.id, groupe, matieres, jour,
    /** Les fichiers dont elle a besoin, au nom que leur donne modeles.js. */
    cles: [`base/${recette.pate}`, `contact/${version}`, ...recette.garnitures.map((n) => `toppings/${n}`)],
    jeter() { groupe.removeFromParent(); groupe.traverse((o) => { if (o.isInstancedMesh) o.dispose(); if (o.isMesh) o.material.dispose(); }); },
    /** acc : accélération angulaire (rad/s²). Rend vrai tant que les herbes bougent. */
    herbes(acc, dt) {
      let vif = 0;
      for (const o of voix) {
        const n = Math.max(1, Math.ceil(dt / 0.008)); const h = dt / n;
        for (let k = 0; k < n; k++) { o.v += (-o.w * o.w * o.x - o.c * o.v - acc) * h; o.x += o.v * h; }
        o.x = Math.max(-0.5, Math.min(0.5, o.x));
        vif = Math.max(vif, Math.abs(o.x) + Math.abs(o.v) / o.w);
      }
      const bouge = vif > 0.004;
      if (!bouge && !pliee) return false;
      if (!bouge) voix.forEach((o) => { o.x = o.v = 0; });
      pliee = bouge;
      const touches = new Set();
      for (const f of herbes) {
        const x = voix[f.voix].x * f.force;
        _q.copy(f.q).multiply(_r.setFromAxisAngle(_axe.set(0, 1, 0), x * 0.5)).multiply(_r.setFromAxisAngle(_axe.set(0, 0, 1), x * 0.22));
        _p.copy(f.p); _p.y += Math.abs(x) * 0.035;
        f.mesh.setMatrixAt(f.i, _m.compose(_p, _q, _s.setScalar(f.s)).multiply(f.matrice)); touches.add(f.mesh);
      }
      for (const m of touches) m.instanceMatrix.needsUpdate = true;
      return bouge;
    },
  };
}
