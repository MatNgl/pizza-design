// Ce que les cinq styles partagent : la place de la pizza et du verre. Le reste (couleurs, lettres, verre, lumière) leur appartient.
export const doux = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** Téléphone : le milieu de l'écran coupe la pizza en deux, la croûte tient dans la largeur. */
export function telephone(W, H) {
  return { W, H, large: false, cx: W / 2, cy: H / 2, horizon: H / 2, rayon: Math.min((W / 2 - 8) / 1.03, H / 2 - 62, 330),
    marge: W < 350 ? 18 : Math.max(22, (W - 560) / 2), haut: 24, bas: 16, k: Math.min(1.5, Math.max(0.8, (W - 44) / 346)) };
}
export const estLarge = (W, H) => W / H > 1.15;
export const paliers = (max, k = 1) => [17, 16, 15, 14, 13].filter((v) => v <= max).map((v) => (k > 1.1 ? Math.round(v * k) : v));

// Les gestes des lettres. t : 0 = en place, 1 = parti. d : +1 pour l'arrivante, -1 pour la sortante.
export const GESTES = {
  sombre: (t, d) => `translateY(${(t * 118).toFixed(2)}%) rotate(${(d * t * 16).toFixed(2)}deg)`,                 // coule sous l'horizon
  monte: (t, d) => `translateY(${(d * t * 112).toFixed(2)}%)`,                                                      // rouleau de compteur
  plie: (t, d) => `scaleX(${(1 - t).toFixed(4)}) skewY(${(d * t * 28).toFixed(2)}deg)`,                             // se replie comme une toile
  ombre: (t, d) => `skewX(${(-d * t * 64).toFixed(2)}deg) scaleY(${(1 - t).toFixed(4)})`,                           // se couche et devient son ombre
  lamelle: (t, d) => `translateX(${(d * t * 108).toFixed(2)}%)`,                                                    // glisse derrière une cannelure
};
