// RUZZOLA. Le jeu de village où l'on fait rouler une meule de fromage. Tout est la trace du roulement : des points solidaires
// de la pizza dessinent leur trochoïde exacte, et les lettres roulent elles aussi sans patiner.
import * as THREE from 'three';
import { GESTES, estLarge, telephone } from './commun.js';
const DUO = {
  margherita: ['#1B2BFF', '#E6FF3D'], quattro: ['#C72605', '#FFEAFB'], regina: ['#005C42', '#FFB4EC'], parma: ['#6A1BE0', '#86FFC0'], diavola: ['#0B0B12', '#FF8355'],
};
const SOMBRE = { margherita: '#0A1199', quattro: '#6E1002', regina: '#003826', parma: '#36088A', diavola: '#050509' };
const BRAS = [[1.14, 0.4], [1.24, 2.5], [1.34, 4.6], [1.45, 0.9], [1.56, 3.2], [1.68, 5.3], [1.8, 1.9], [1.14, 3.6], [1.34, 1.4], [1.56, 0.1], [1.8, 4.9]];
const COTE = /* glsl */`
  // frontière franche, penchée comme les lettres, qui avance avec les pizzas
  vec3 partage(vec2 p, int k){ float a = 1e9, b = 1e9; int ia = 0, ib = 0;
    for (int i = 0; i < MAX; i++) { float d = abs(p.x - uC[i].x + (p.y - uC[i].y) * .2) + uC[i].z * uRayon * .95; if (d < a) { b = a; ib = ia; a = d; ia = i; } else if (d < b) { b = d; ib = i; } }
    return mix(ton(ia, k), ton(ib, k), .5 - .5 * smoothstep(0., 1.4, b - a)); }`;

export default {
  id: 'ruzzola', vitrine: 'margherita', nom: 'Ruzzola', police: 'italic 900 40px Mona', haut: (id) => DUO[id][0],
  teintes: { '--fond': (id) => SOMBRE[id], '--trait': (id) => DUO[id][1] },
  lumiere: { env: 0.66, cle: 2.7, teinte: '#fffaf2', rebond: 0.35 },
  lettres: { nom: ['roule'], ing: [GESTES.monte, 0.06, 0.94, 0.45], prix: [GESTES.monte, 0.12, 1, 0.5] },
  composer(W, H) {
    if (!estLarge(W, H)) {
      const o = telephone(W, H); const L = W - 2 * o.marge; const prix = Math.round(62 * o.k); o.haut = 22;
      o.texte = { largeur: L, nomL: L, nomMax: 92 * o.k, etirement: 125, etroit: 75, prix, gouttiere: 18, lignes: 4, paliers: [17, 16, 15, 14, 13].map((v) => (o.k > 1.1 ? Math.round(v * o.k) : v)),
        placer: ({ corps, hi }) => ({ '--ing-bas': 30, '--prix-bas': 30 - prix * 0.12, '--nom-bas': Math.round((H / 2 - 16 + 30 + Math.max(hi, prix * 0.8)) / 2 - corps * 0.62) }) };
      return o;
    }
    // grand écran : la pizza roule sur le bord du verre, le nom barre toute la largeur dessous
    const horizon = Math.round(H * 0.62), bas = Math.round(H * 0.045), mer = H - horizon, marge = Math.round(Math.max(24, W * 0.03)), L = W - 2 * marge, ingL = Math.round(Math.min(L * 0.24, 380));
    return { W, H, large: true, cx: W * 0.5, cy: H * 0.505, rayon: H * 0.41, horizon, marge, haut: Math.round(H * 0.03), bas,
      texte: { largeur: L, nomL: L - ingL - 60, nomMax: mer * 0.66, etirement: 125, etroit: 75, prix: Math.round(Math.min(mer * 0.34, W * 0.075)), ingL, lignes: 3, paliers: [22, 20, 18, 16, 15, 14, 13].filter((v) => v <= Math.max(13, mer * 0.07)),
        placer: ({ corps, hi }) => ({ '--nom-bas': Math.round((mer - bas - corps * 1.2) * 0.42), '--ing-bas': Math.round(mer * 0.1), '--prix-bas': Math.round(mer * 0.12 + hi) }) } };
  },
  tons: DUO,
  glsl: `${COTE}\nvec3 couleur(vec2 p){ vec3 c = partage(p, 0); return c * (1. - ombre(p, vec2(.05, .06), .95, 1.10) * .42); }`,
  COTE,
  monter(fond) {
    const u = { ...fond.u, uNom: { value: new THREE.Vector4() } };
    const encre = (vertexShader, forme) => new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthTest: true, depthFunc: THREE.LessEqualDepth, depthWrite: false, toneMapped: false, side: THREE.DoubleSide,
      vertexShader: `uniform float uRayon; uniform vec2 uTaille; attribute vec2 cote; varying vec2 vC; varying float vE;\n${vertexShader}`,
      fragmentShader: `${fond.COMMUN}\n${COTE}\nuniform vec4 uNom; varying vec2 vC; varying float vE; void main(){ float a = 1.; ${forme} { vec2 e = max(abs(ici() - uNom.xy) - uNom.zw, 0.); a *= smoothstep(2., 16., length(e)); } // les traits s'écartent autour de l'enseigne\n gl_FragColor = vec4(partage(ici(), 1), a);\n#include <colorspace_fragment>\n}` });
    const traits = new THREE.Mesh(new THREE.BufferGeometry(), encre('void main(){ vC = cote; vE = position.z; vec2 q = position.xy + 0. * uRayon; gl_Position = vec4(q.x / uTaille.x * 2. - 1., 1. - q.y / uTaille.y * 2., 1., 1.); }',
      'float d = abs(vC.x) * (vE + 1.); a = 1. - smoothstep(vE - .5, vE + .5, d);'));
    const points = new THREE.Mesh(new THREE.BufferGeometry(), encre('void main(){ vC = cote; vE = position.z; vec2 q = position.xy + cote * position.z; gl_Position = vec4(q.x / uTaille.x * 2. - 1., 1. - q.y / uTaille.y * 2., 1., 1.); }',
      'float d = length(vC) * vE; a = 1. - smoothstep(vE - 1.4, vE - .4, d);'));
    traits.renderOrder = -90; points.renderOrder = -89; traits.frustumCulled = points.frustumCulled = false; fond.mesh.add(traits, points);
    const NB = BRAS.length * 3; const pos = new Float32Array(NB * 4 * 3), cote = new Float32Array(NB * 4 * 2), idx = [];
    for (let i = 0; i < NB; i++) { [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach((c, k) => cote.set(c, (i * 4 + k) * 2)); const b = i * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    points.geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3)); points.geometry.setAttribute('cote', new THREE.BufferAttribute(cote, 2)); points.geometry.setIndex(idx);
    let g = null; const point = (x, [r, c]) => [g.cx + g.rayon * (x + r * Math.sin(c + x)), g.cy - g.rayon * r * Math.cos(c + x)]; // rouler vers la droite tourne en horaire
    return {
      cadrer(n) {
        g = n; const e = document.querySelector('.enseigne').getBoundingClientRect(); u.uNom.value.set(e.left + e.width / 2, e.top + e.height / 2, e.width / 2, e.height / 2);
        const P = [], C = [], I = []; const bord = g.W / 2 / g.rayon + 2;
        BRAS.forEach((b, j) => {
          const e = (j % 4 === 0 ? 1.6 : 0.7) * Math.max(1, g.rayon / 240); const pas = 0.03; const debut = P.length / 3; let n = 0;
          for (let x = -bord; x <= bord; x += pas, n++) {
            const [px, py] = point(x, b); const [qx, qy] = point(x + 0.002, b); let nx = -(qy - py), ny = qx - px; const l = Math.hypot(nx, ny) || 1; nx *= (e + 1) / l; ny *= (e + 1) / l;
            P.push(px + nx, py + ny, e, px - nx, py - ny, e); C.push(1, 0, -1, 0); if (n) { const k = debut + n * 2; I.push(k - 2, k - 1, k, k - 1, k + 1, k); }
          }
        });
        traits.geometry.dispose(); traits.geometry = new THREE.BufferGeometry(); traits.geometry.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); traits.geometry.setAttribute('cote', new THREE.Float32BufferAttribute(C, 2)); traits.geometry.setIndex(I);
      },
      poser(vus) {
        const t = Math.max(4.5, g.rayon * 0.028);
        for (let v = 0; v < 3; v++) BRAS.forEach((b, j) => { const s = vus[v]; const [x, y] = s ? point((s.x - g.cx) / g.rayon, b) : [-1e4, 0]; for (let k = 0; k < 4; k++) pos.set([x, y, j % 4 === 0 ? t * 1.5 : t], ((v * BRAS.length + j) * 4 + k) * 3); });
        points.geometry.attributes.position.needsUpdate = true;
      },
    };
  },
};
