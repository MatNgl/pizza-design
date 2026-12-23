// NEBBIA. La brume : presque rien. Un fond pâle, une ombre longue, un verre cannelé, et des lettres fines qui passent derrière les cannelures.
import { GESTES, estLarge, telephone } from './commun.js';
const AIR = { margherita: ['#F1E3E1', '#C99A97'], quattro: ['#EFEBDA', '#C0B282'], regina: ['#ECE4EE', '#AD9ABB'], parma: ['#E0EBE3', '#8FAF9B'], diavola: ['#E1E5EC', '#8E9AB0'] };
export default {
  id: 'nebbia', vitrine: 'quattro', nom: 'Nebbia', police: '250 40px Hanken', haut: (id) => AIR[id][0],
  teintes: { '--air': (id) => AIR[id][0], '--fonce': (id) => AIR[id][1] },
  lumiere: { env: 0.86, cle: 2.3, teinte: '#fffdf8', rebond: 0.45 },
  liste: true, // un ingrédient par ligne
  lettres: { nom: [GESTES.lamelle, 0, 0.9, 0.42], ing: [GESTES.lamelle, 0.06, 0.95, 0.5], prix: [GESTES.lamelle, 0.14, 1, 0.55] },
  composer(W, H) {
    if (!estLarge(W, H)) {
      const o = telephone(W, H); const L = W - 2 * o.marge; const prix = Math.round(34 * o.k); o.haut = 22;
      o.texte = { largeur: L, nomL: L, nomMax: 74 * o.k, parNom: true, prix, gouttiere: 24, lignes: 5, paliers: [17, 16, 15, 14, 13].map((v) => (o.k > 1.1 ? Math.round(v * o.k) : v)).filter((v) => H > 620 || v < 16),
        placer: ({ corps, hi }) => ({ '--ing-bas': 24, '--prix-bas': 24 - prix * 0.06, '--nom-bas': Math.round((H / 2 - 16 + 24 + hi) / 2 - corps * 0.6) }) };
      return o;
    }
    // grand écran : trois colonnes sous la pizza, beaucoup d'air
    const horizon = Math.round(H * 0.56), marge = Math.round(Math.max(28, W * 0.05)), bas = Math.round(H * 0.06), mer = H - horizon, L = W - 2 * marge, ingL = Math.min(260, L * 0.22);
    return { W, H, large: true, cx: W / 2, cy: H * 0.5, rayon: H * 0.4, horizon, marge, haut: Math.round(H * 0.035), bas,
      texte: { largeur: L, nomL: L - ingL - 60, nomMax: mer * 0.46, parNom: true, prix: Math.round(mer * 0.15), ingL, lignes: 5, paliers: [22, 20, 18, 17, 16, 15, 14, 13].filter((v) => v <= Math.max(13, mer * 0.052)),
        placer: ({ hi }) => ({ '--nom-bas': Math.round(mer * 0.06), '--ing-bas': Math.round(mer * 0.06), '--prix-bas': Math.round(mer * 0.1 + hi) }) } };
  },
  tons: AIR,
  glsl: /* glsl */`vec3 couleur(vec2 p){
    vec3 a = fondu(p, 0), f = fondu(p, 1); vec2 q = p / uTaille;
    vec3 c = mix(a, vec3(1.), .55 * smoothstep(1.1, .0, length(q - vec2(.12, .05))));
    c = mix(c, f, .30 * smoothstep(.2, 1.5, length(q - vec2(.0, .0))));
    float o = 0.; for (int s = 1; s <= 9; s++) { float k = float(s) / 9.; o += ombre(p, vec2(.36, .42) * k * k, .98 - .20 * k, 1.03 + .30 * k) * (1. - .75 * k); } // ombre longue qui se dissout
    c = mix(c, f * f * .55, min(o * .30, .72)); return c;
  }`,
};
