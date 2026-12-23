// LIDO. La plage vue du ciel : la pizza est au centre d'un parasol dont la toile tourne avec elle, s'ouvre à l'arrivée et se replie au départ.
import { GESTES, estLarge, telephone } from './commun.js';
const TOILE = { // rayure, blanc, autour
  margherita: ['#E5352B', '#FFF8EC', '#7FD0E6'], quattro: ['#F7B500', '#FFF9E6', '#F27D8C'], regina: ['#EF5A9A', '#FFF6F2', '#FFCB3D'],
  parma: ['#1C8C62', '#FBFAEC', '#FFB9A0'], diavola: ['#1F2F8F', '#FFF7EC', '#FF7A3C'],
};
const ENCRE = { margherita: '#7A0F12', quattro: '#5C2A00', regina: '#7A0F45', parma: '#063D2A', diavola: '#141C5C' };

export default {
  id: 'lido', vitrine: 'diavola', nom: 'Lido', police: '400 40px Shrikhand', haut: (id) => TOILE[id][2],
  teintes: { '--encre': (id) => ENCRE[id], '--toile': (id) => TOILE[id][0] },
  lumiere: { env: 0.7, cle: 3.1, teinte: '#fffaf0', rebond: 0.5 },
  lettres: { nom: [GESTES.plie, 0, 0.9, 0.4], ing: [GESTES.monte, 0.08, 0.95, 0.45], prix: [GESTES.plie, 0.16, 1, 0.5] },
  composer(W, H) {
    const large = estLarge(W, H); const o = large ? { W, H, large, cx: W / 2, cy: H * 0.5, horizon: Math.min(Math.round(H * 0.62), H - 236), rayon: H * 0.41, marge: 0, haut: 28, bas: 14, k: 1.3 } : telephone(W, H);
    const carte = large ? Math.min(680, W * 0.6) : W - 20; const bord = large ? 40 : W < 350 ? 16 : 22; // carte de verre flottante
    o.haut = large ? Math.round(H * 0.025) : 22; o.marge = bord; o.bas = 14; o.carte = [carte, large ? Math.round(H * 0.035) : 10];
    const L = carte - 2 * bord; const mer = H - o.horizon - o.carte[1]; const prix = Math.round(Math.min(38 * o.k, mer * 0.17));
    o.texte = { largeur: L, nomL: L, nomMax: Math.min(76 * o.k, mer * 0.3), parNom: true, prix, ingL: L, lignes: 3, paliers: large ? [20, 18, 17, 16, 15, 14, 13] : [17, 16, 15, 14, 13].map((v) => (o.k > 1.1 ? Math.round(v * o.k) : v)),
      placer: ({ corps, hi }) => { const libre = mer - 14 - 26 - corps * 1.2 - hi - prix; const e = Math.max(2, libre / 4); return { '--prix-bas': Math.round(24 + e * 0.6), '--ing-bas': Math.round(24 + e * 1.5 + prix), '--nom-bas': Math.round(24 + e * 2.3 + prix + hi) }; } };
    return o;
  },
  tons: TOILE,
  glsl: /* glsl */`vec3 couleur(vec2 p){
    vec3 c = fondu(p, 2); vec2 lum = normalize(vec2(-.72, -.69));
    c *= 1. + .05 * dot((p - uTaille * .5) / uTaille.y, lum);
    for (int k = MAX - 1; k >= 0; k--) { // la plus proche par-dessus
      vec2 q = (p - uC[k].xy) / uRayon; float ouvert = 1. - smoothstep(.12, .52, uC[k].z); float bord = mix(1.20, 1.60, ouvert);
      float px = 1. / uRayon;
      vec2 o = q - vec2(.09, .12) * ouvert; c *= 1. - .30 * (1. - smoothstep(bord - .10, bord + .04, length(o)));
      float a = atan(q.y, q.x) + uC[k].w, sec = 6.2831853 / 16., s = a / sec, n = floor(s), f = s - n; // la toile tourne avec la pizza
      float r = length(q), ourlet = bord * cos(sec * .5) / cos((f - .5) * sec) * (1. - .018 * sin(f * 3.14159));
      float dedans = 1. - smoothstep(-px, px, r - ourlet);
      float raie = mod(n, 2.); float la = r * sec * uRayon; // largeur d'un panneau en px
      float t = smoothstep(0., 1.2 / la, f) * smoothstep(0., 1.2 / la, 1. - f);
      vec3 toile = mix(mix(ton(k, 0), ton(k, 1), .5), mix(ton(k, 0), ton(k, 1), raie), t);
      // chaque panneau bombe entre ses baleines ; la lumière, elle, ne tourne pas
      float milieu = (n + .5) * sec - uC[k].w; vec2 dir = vec2(cos(milieu), sin(milieu));
      toile *= 1. + .13 * dot(dir, lum) + .10 * (f - .5) * dot(vec2(-dir.y, dir.x), lum) * 2.;
      toile *= 1. - .10 * exp(-f * la / 2.2) - .05 * exp(-(1. - f) * la / 3.);
      float couture = abs(r - ourlet + .10); toile *= 1. - .10 * (1. - smoothstep(0., 1.6 * px, couture));
      toile *= 1. - .34 * (1. - smoothstep(.93, 1.16, length(q - vec2(.05, .06))));
      c = mix(c, toile, dedans);
    }
    return c;
  }`,
};
