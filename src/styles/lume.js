// LUME. Le clair-obscur : une seule lampe, une pièce noire, et la pizza comme une nature morte. Les lettres se couchent et deviennent leur ombre.
import { GESTES, estLarge, telephone } from './commun.js';
const MUR = { // noir du mur, halo de la lampe
  margherita: ['#0B0504', '#5A1C10'], quattro: ['#0B0803', '#5E3F12'], regina: ['#0A0506', '#4E1A22'], parma: ['#060805', '#2F3A17'], diavola: ['#090404', '#561308'],
};
export default {
  id: 'lume', vitrine: 'parma', nom: 'Lume', police: '400 40px Bodoni', haut: (id) => MUR[id][0],
  teintes: { '--noir': (id) => MUR[id][0], '--halo': (id) => MUR[id][1] },
  lumiere: { env: 0.17, cle: 3.5, teinte: '#ffe2b8', rebond: 0.12 },
  lettres: { nom: [GESTES.ombre, 0, 0.88, 0.42], ing: [GESTES.ombre, 0.08, 0.95, 0.5], prix: [GESTES.ombre, 0.14, 1, 0.55] },
  composer(W, H) {
    if (!estLarge(W, H)) {
      const o = telephone(W, H); const L = W - 2 * o.marge; const prix = Math.round(30 * o.k); o.haut = 22;
      o.texte = { largeur: L, nomL: L, nomMax: 96 * o.k, parNom: true, prix, gouttiere: 30, lignes: 4, paliers: [17, 16, 15, 14, 13].map((v) => (o.k > 1.1 ? Math.round(v * o.k) : v)),
        placer: ({ hi }) => { const y = H / 2 - 16 - 30; return { '--ing-bas': y - hi, '--prix-bas': y - prix * 1.02, '--nom-bas': 20 }; } };
      return o;
    }
    // grand écran : la lampe à droite, le nom à gauche dans la pénombre
    const horizon = Math.round(H * 0.5), marge = Math.round(Math.max(28, W * 0.045)), bas = Math.round(H * 0.05), rayon = Math.min(H * 0.42, W * 0.27); const L = W - 2 * marge; const mer = H - horizon; const cx = W - marge - rayon;
    const nomL = cx - rayon - 2 * marge > 300 ? Math.max(cx - rayon * 0.2 - marge, 360) : L * 0.6; const prix = Math.round(mer * 0.11);
    return { W, H, large: true, cx, cy: H * 0.5, rayon, horizon, marge, haut: Math.round(H * 0.03), bas,
      texte: { largeur: L, nomL, nomMax: mer * 0.5, parNom: true, prix, ingL: Math.min(400, L * 0.36), lignes: 3, paliers: [22, 20, 18, 17, 16, 15, 14, 13].filter((v) => v <= Math.max(13, mer * 0.055)),
        placer: ({ hi }) => { const y = mer - bas - mer * 0.11; return { '--ing-bas': y - hi, '--prix-bas': y - prix * 1.02, '--nom-bas': Math.round(mer * 0.05) }; } } };
  },
  tons: MUR,
  glsl: /* glsl */`vec3 couleur(vec2 p){
    vec3 noir = fondu(p, 0), halo = fondu(p, 1);
    float l = 0.; for (int i = 0; i < MAX; i++) { vec2 q = (p - uC[i].xy) / uRayon - vec2(-.42, -.72); l += exp(-dot(q, q) * 1.05) * (1. - smoothstep(.35, 1., uC[i].z) * .75); }
    vec2 b = p / uRayon; float enduit = bruit(b * vec2(3., 9.) + bruit(b * 4.) * 2.) * .5 + bruit(b * vec2(16., 38.)) * .3 + bruit(b * 90.) * .2; // brosse du peintre
    vec3 c = mix(noir, halo, clamp(l, 0., 1.) * (.62 + .62 * enduit));
    float o = ombre(p, vec2(.17, .20), .84, 1.24); return c * (1. - .88 * o);
  }`,
};
