// Quelle ombre pour quel appareil ? L'ombre de fenêtre (scene/fenetre.js) demande plus de calcul que l'ombre simple : un téléphone modeste garde la simple,
// et un téléphone qui peine y passe tout seul, à l'arrêt, puis s'en souvient jusqu'à la fin de la visite. ?ombres=legere, telephone, ordinateur ou fine impose un choix, pour comparer.
const CLE = 'pizza-design/ombres', CHOIX = ['legere', 'telephone', 'ordinateur', 'fine'];
const lire = () => { try { return sessionStorage.getItem(CLE); } catch { return null; } }; // navigation privée

// À l'essai : tant que la nouvelle ombre n'est pas validée, tout le monde garde l'ombre simple ; ?ombres=telephone montre l'autre. Validée : mettre true.
const VALIDEE = false;

export function reglageOmbres(params) {
  const tactile = matchMedia('(pointer: coarse)').matches, voulu = params.get('ombres');
  const qualite = CHOIX.includes(voulu) ? voulu : !VALIDEE || lire() === 'legere' || (navigator.deviceMemory ?? 8) <= 3 ? 'legere' : tactile ? 'telephone' : 'ordinateur';
  return { qualite, ombre: qualite === 'fine' ? 4096 : tactile ? 1536 : 2048 };
}

/** Compte les images lentes. Rend 'ombres' quand il faut alléger l'ombre, 'finesse' quand elle l'est déjà et que ça ne suffit pas. */
export function creerChrono(params) {
  const impose = CHOIX.includes(params.get('ombres')); // on compare : l'ombre demandée reste, même si l'appareil peine
  let lents = 0, cadence = 1000, avant = 0, n = 0; // cadence de l'écran, mesurée sans rien dessiner : 30 images par seconde en économie d'énergie n'est pas une lenteur
  const battre = (t) => { if (avant) cadence = Math.min(cadence, t - avant); avant = t; if (++n < 24) requestAnimationFrame(battre); else cadence = Math.min(34, Math.max(16.7, cadence)); }; requestAnimationFrame(battre);
  return (ms, moteur) => {
    if (n < 24) return null;
    if (ms >= 1000) return null; // onglet quitté, pas une lenteur
    lents = ms > cadence * 1.45 ? lents + 1 : Math.max(0, lents - 0.5); if (lents <= 24) return null;
    lents = 0; return moteur?.lumiere.douce ? (impose ? null : 'ombres') : 'finesse';
  };
}
export async function alleger(moteur) {
  if (!moteur.lumiere.alleger()) return; try { sessionStorage.setItem(CLE, 'legere'); } catch { /* navigation privée */ }
  await moteur.renderer.compileAsync(moteur.scene, moteur.camera).catch(() => {}); // recompiler avant de redessiner, jamais pendant un geste
}
