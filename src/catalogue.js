// Le catalogue : les pizzas figées, vues de haut, toutes au même format. En toucher une l'ouvre en grand, en 3D, à faire tourner.
import './style.css';
import './boutique.css';
import { CARTE } from './carte.js';
import { STYLES } from './styles/index.js';
import { prixEcrit, listeEcrite } from './texte.js';
import { peindreHaut } from './haut.js';
import { assiette } from './assiettes.js';
import { creerSommaire, teindre, PAGE, IMG } from './sommaire.js';
import { creerPanier } from './panier.js';
import { creerAtelier } from './atelier.js';
import { tirer } from './versions.js';

const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);
const essai = params.has('essai'), reduit = params.has('calme') || matchMedia('(prefers-reduced-motion: reduce)').matches;
tirer(params);
const sommaire = $('#sommaire'), catalogue = $('#catalogue'), etal = $('.etal'), detail = $('#detail'), scene = $('.scene'), grand = $('.scene .plat'), canvas = $('.scene canvas');
const image = (src, classe) => { const im = new Image(); im.alt = ''; im.className = classe; im.decoding = 'async'; im.draggable = false; im.src = src; return im; };
const garnir = (plat, style, id) => { plat.replaceChildren(image(assiette(style, id), 'assiette'), image(`${IMG}ronde-${id}.webp`, 'pizza')); return plat; };
const nouveau = (nom, classe, texte = '') => { const e = document.createElement(nom); e.className = classe; e.textContent = texte; return e; };

creerSommaire(sommaire, (s) => garnir(nouveau('div', 'plat'), s, s.vitrine));

/* ---------- le mode commande ---------- */
const caisse = $('#caisse'); const panier = creerPanier({ hote: caisse, reduit, derriere: () => [catalogue, detail], changer: (oui) => { document.body.classList.toggle('vente', oui); atelier.activer(oui); if (ouverte) { mesurer(); dessiner(); } } });
document.body.classList.toggle('vente', panier.actif);
const depuisPlat = (plat) => () => { const b = plat.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, r: b.width / 2 }; };
const habillerCaisse = (id) => { caisse.dataset.style = style.id; teindre(caisse, style, id); caisse.hidden = false; };

/* ---------- l'étal ---------- */
let style = null, ouverte = null, dedans = false; // dedans : la vue détaillée a été ouverte depuis l'étal
function etaler(s) {
  style = s; catalogue.dataset.style = detail.dataset.style = s.id; teindre(catalogue, s, s.vitrine); $('.enseigne').textContent = s.nom;
  etal.replaceChildren(...CARTE.map((r) => {
    const a = nouveau('article', 'article'); a.dataset.id = r.id; teindre(a, s, r.id); const lien = nouveau('a', 'lien'); lien.href = `#${s.id}/${r.id}`; lien.setAttribute('aria-label', `${r.nom} : voir en grand`);
    const f = nouveau('div', 'fiche'); f.append(nouveau('h2', 'titre', r.nom), nouveau('p', 'cout chiffre', prixEcrit(r.prix)), nouveau('p', 'avec', listeEcrite(r)));
    const plat = garnir(nouveau('div', 'plat'), s, r.id), rangee = nouveau('div', 'rangee'); f.append(rangee); a.append(plat, f, lien); panier.brancher(rangee, r, depuisPlat(plat)); return a;
  }));
  catalogue.scrollTop = 0;
}
let haut = 0; catalogue.addEventListener('scroll', () => { const y = Math.max(0, catalogue.scrollTop); if (Math.abs(y - haut) < 8 && y > 8) return; $('.coin').classList.toggle('efface', y > haut && y > 40 && !ouverte); haut = y; }, { passive: true });

/* ---------- la vue détaillée ---------- */
let dprMax = 2, pannes = 0; const vues = [];
let moteur = null, plateau = null, pretMoteur = null, tour = 0;
const vue = { angle: 0, pente: 0, zoom: 1, va: 0, vp: 0, vz: 0, versPente: 0, versZoom: 1, versAngle: null }; let g = null, vive = false, tourne = false, dernier = 0;
const PENTE = 0.66, PENTE_MAX = 1.2, ZOOM_MAX = 2;

function reveillerMoteur() {
  pretMoteur ??= (async () => {
    if (params.has('fixe') || !document.createElement('canvas').getContext('webgl2')) return null;
    const [{ creerMoteur }, { creerPlateau }] = await Promise.all([import('./scene/moteur.js'), import('./scene/plateau.js')]);
    const tactile = matchMedia('(pointer: coarse)').matches;
    const m = creerMoteur(canvas, { transparent: true, ombre: tactile ? 1536 : 2048,
      surPerte() { plateau?.oublier(); pannes++; dprMax = 1.5; vive = false; detail.classList.remove('vive'); }, // carte graphique réinitialisée : l'image reprend sa place, le temps de tout relire
      surRetour() { if (ouverte && pannes < 3) montrer(CARTE.find((x) => x.id === ouverte), ++tour); } }); plateau = creerPlateau(m.scene); return m;
  })().catch((e) => { console.warn('3D indisponible', e); return null; });
  return pretMoteur;
}
/* La pizza à la carte : l'atelier dit ce qu'on veut, la 3D suit, le panier compte. */
const atelier = creerAtelier({ detail,
  changer: async (choix) => { panier.repeindre($('#detail .rangee')); await recomposer(choix); },
  ouvrirFermer: (oui) => { panier.repeindre($('#detail .rangee')); mesurer(); $('#detail .fiche').scrollTop = 0; if (oui && vive) { vue.va = 0; vue.versPente = 0.42; vue.versZoom = 1; } dessiner(); reveiller(); } }); // elle se redresse un peu : on voit tous les ingrédients
async function recomposer(choix, dUnCoup = false) {
  const p = vive || dUnCoup ? moteur?.pretes.get(ouverte) : null; if (!p) return;
  try { await p.composer(choix); } catch (e) { console.warn('à la carte', e); return; }
  if (reduit || dUnCoup) { p.finir(); dessiner(); } else reveiller();
}
const composee = { cle: () => atelier.cle(), compte: (n) => atelier.compte(n), photo() { // la vraie photo de la pizza telle qu'on l'a composée
  const p = vive && moteur.pretes.get(ouverte); if (!p) return null; p.finir(); plateau.montrer(false); const image = moteur.photo(ouverte, 176); plateau.montrer(true); dessiner(); return image; } };
function mesurer() {
  const s = scene.getBoundingClientRect(); const rayon = Math.min(s.width * 0.41, s.height * 0.43);
  g = { L: s.width, H: s.height, cx: s.width / 2, cy: s.height / 2, rayon }; detail.style.setProperty('--d', `${2 * rayon}px`);
  moteur?.taille(s.width, s.height, Math.min(devicePixelRatio || 1, dprMax));
}
function dessiner() {
  if (!vive || !g) return;
  moteur.cadrer({ rayon: g.rayon * vue.zoom, cx: g.cx, cy: g.cy - g.rayon * 0.05 * vue.pente, pente: vue.pente });
  plateau.tourner(vue.angle); moteur.dessiner([{ id: ouverte, x: 0, angle: vue.angle }]);
}
function avancer(dt) {
  let bouge = false; const avant = vue.va;
  if (!doigts.size) {
    vue.va *= Math.exp(-2.6 * dt); vue.angle += vue.va * dt; if (Math.abs(vue.va) < 0.02) vue.va = 0; else bouge = true;
    for (const [k, v, c, f] of [['pente', 'vp', 'versPente', 46], ['zoom', 'vz', 'versZoom', 120]]) {
      for (let i = 0; i < 4; i++) { vue[v] += (-f * (vue[k] - vue[c]) - 1.7 * Math.sqrt(f) * vue[v]) * dt / 4; vue[k] += vue[v] * dt / 4; }
      if (Math.abs(vue[k] - vue[c]) < 0.0006 && Math.abs(vue[v]) < 0.006) { vue[k] = vue[c]; vue[v] = 0; } else bouge = true;
    }
  }
  const p = moteur.pretes.get(ouverte); if (p?.herbes(Math.max(-60, Math.min(60, (vue.va - avant) / dt)), dt)) bouge = true; if (p?.bouger(dt)) bouge = true;
  dessiner(); return bouge || doigts.size > 0;
}
function boucle(t) { if (!vive) { tourne = false; return; } const dt = dernier ? Math.min(50, t - dernier) / 1000 : 0.0167; dernier = t; if (avancer(Math.max(dt, 0.001))) requestAnimationFrame(boucle); else tourne = false; }
function reveiller() { if (tourne || essai || !vive) return; tourne = true; dernier = 0; requestAnimationFrame(boucle); }

async function ouvrir(id, depuis) {
  const moi = ++tour; const r = CARTE.find((x) => x.id === id); ouverte = id; vive = false;
  teindre(detail, style, id); garnir(grand, style, id); $('#detail .titre').textContent = r.nom; $('#detail .cout').textContent = prixEcrit(r.prix); $('#detail .avec').textContent = listeEcrite(r);
  $('#detail dl').replaceChildren(...Object.entries(r.details).map(([k, v]) => { const d = document.createElement('div'); d.append(nouveau('dt', '', k), nouveau('dd', '', v)); return d; }));
  atelier.recevoir(r); atelier.activer(panier.actif); panier.brancher($('#detail .rangee'), r, depuisPlat(grand), composee); panier.repeindre($('#detail .rangee')); habillerCaisse(id); caisse.classList.add('grand'); $('.coin').classList.remove('efface');
  detail.hidden = false; detail.classList.remove('vive'); $('#detail .fiche').scrollTop = 0; catalogue.inert = true; mesurer(); peindreHaut(style.haut(id)); document.title = `${r.nom}, ${style.nom}`;
  let pose = Promise.resolve();
  if (!reduit) {
    const but = grand.getBoundingClientRect(); const d = depuis?.getBoundingClientRect();
    if (d?.width) { // la pizza de l'étal grandit jusqu'à sa place
      pose = grand.animate([{ transform: `translate(${d.left + d.width / 2 - but.left - but.width / 2}px, ${d.top + d.height / 2 - but.top - but.height / 2}px) scale(${d.width / but.width})` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2, .9, .25, 1)' }).finished;
    }
    $('#detail .fiche').animate([{ transform: 'translateY(60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: d?.width ? 120 : 0, easing: 'cubic-bezier(.2, .9, .25, 1)', fill: 'backwards' });
  }
  $('.retour').focus({ preventScroll: true });
  await montrer(r, moi, pose);
}
/** La 3D prend la place de l'image. */
async function montrer(r, moi, pose = Promise.resolve()) {
  const { id } = r; moteur = await reveillerMoteur(); if (!moteur || moi !== tour) return;
  try { await Promise.all([moteur.charger(r), plateau.vetir(assiette(style, id)), pose.catch(() => {})]); } catch (e) { console.warn('3D indisponible', e); return; }
  if (moi !== tour) return;
  vues.splice(0, vues.length, id, ...vues.filter((x) => x !== id).slice(0, 1)); moteur.garder(vues); // les deux dernières vues restent en mémoire
  await recomposer(atelier.choix, true); if (moi !== tour) return; // telle quelle, ou ce qu'on composait si la carte graphique vient d'être réinitialisée
  moteur.habiller(null, style.lumiere); mesurer();
  const autre = r.version !== r.pose && !reduit; detail.classList.toggle('autre', autre); // l'image montre la référence : si la 3D en montre une autre, l'une se fond dans l'autre avant de bouger
  Object.assign(vue, { angle: r.angle * Math.PI / 180, pente: 0, zoom: 1, va: reduit || autre ? 0 : -1.1, vp: 0, vz: 0, versPente: autre ? 0 : PENTE, versZoom: 1 }); if (reduit) vue.pente = PENTE;
  vive = true; dessiner(); detail.classList.add('vive');
  if (autre) { await new Promise((f) => setTimeout(f, 380)); if (moi !== tour || doigts.size || vue.versPente) return; vue.va = -1.1; vue.versPente = PENTE; }
  reveiller(); // elle se penche et tourne un peu : on comprend qu'on peut la prendre
}
function fermer() {
  tour++; vive = false; const id = ouverte; ouverte = null; detail.hidden = true; catalogue.inert = false; dedans = false; caisse.classList.remove('grand');
  if (style) { habillerCaisse(style.vitrine); peindreHaut(style.haut(style.vitrine)); document.title = style.nom; }
  const a = id && etal.querySelector(`[data-id=${id}]`); if (a) { a.scrollIntoView({ block: 'nearest' }); a.querySelector('a').focus({ preventScroll: true }); }
}

/* ---------- la prendre en main ---------- */
const doigts = new Map(); let ecart = 0, zoom0 = 1;
const distance = () => { const [a, b] = [...doigts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
scene.addEventListener('pointerdown', (e) => {
  if (!vive || e.button > 0 || (e.pointerType === 'touch' && e.clientX < 24)) return; // le bord gauche reste au geste « retour »
  doigts.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp }); vue.va = vue.vp = vue.vz = 0; vue.versPente = vue.pente; try { scene.setPointerCapture(e.pointerId); } catch { /* pointeur déjà parti */ }
  if (doigts.size === 2) { ecart = distance(); zoom0 = vue.zoom; } reveiller();
});
scene.addEventListener('pointermove', (e) => {
  const d = doigts.get(e.pointerId); if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y, dt = Math.max(4, e.timeStamp - d.t) / 1000; Object.assign(d, { x: e.clientX, y: e.clientY, t: e.timeStamp });
  if (doigts.size === 1) { // le bord proche suit le doigt
    const da = dx / (g.rayon * vue.zoom); vue.angle += da; vue.va = vue.va * 0.5 + (da / dt) * 0.5; vue.pente = vue.versPente = Math.min(PENTE_MAX, Math.max(0, vue.pente - dy / g.rayon * 0.75));
  } else if (doigts.size === 2) { vue.zoom = vue.versZoom = Math.min(ZOOM_MAX, Math.max(0.9, zoom0 * distance() / ecart)); }
  reveiller();
});
const lacher = (e) => { const d = doigts.get(e.pointerId); if (!d) return; doigts.delete(e.pointerId); if (e.timeStamp - d.t > 80) vue.va = 0; vue.va = Math.max(-9, Math.min(9, reduit ? 0 : vue.va)); if (vue.versZoom < 1) vue.versZoom = 1; if (doigts.size) vue.va = 0; reveiller(); };
addEventListener('pointerup', lacher); addEventListener('pointercancel', lacher);
scene.addEventListener('wheel', (e) => { e.preventDefault(); if (!vive) return; vue.versZoom = Math.min(ZOOM_MAX, Math.max(1, vue.versZoom * Math.exp(-e.deltaY * 0.0015))); reveiller(); }, { passive: false });
addEventListener('keydown', (e) => {
  if (panier.ouvert) return;
  if (!ouverte) { if (e.key === 'Escape' && style) location.hash = ''; return; }
  if (e.key === 'Escape') return atelier.fermer() || revenir(); if (!vive) return;
  if (e.key === 'ArrowLeft') vue.va = -2.4; else if (e.key === 'ArrowRight') vue.va = 2.4; else if (e.key === 'ArrowUp') vue.versPente = Math.min(PENTE_MAX, vue.versPente + 0.2); else if (e.key === 'ArrowDown') vue.versPente = Math.max(0, vue.versPente - 0.2); else return;
  e.preventDefault(); reveiller();
});
document.addEventListener('gesturestart', (e) => e.preventDefault()); addEventListener('dragstart', (e) => e.preventDefault());

/* ---------- d'une vue à l'autre ---------- */
const revenir = () => { if (dedans) history.back(); else location.hash = `#${style.id}`; };
$('.retour').onclick = revenir;
etal.addEventListener('click', (e) => { if (e.target.closest('a')) dedans = true; });
async function router() {
  const [s, id] = location.hash.slice(1).split('/'); const voulu = STYLES.find((x) => x.id === s);
  panier.fermer();
  if (!voulu) { if (ouverte) fermer(); style = null; caisse.hidden = true; catalogue.hidden = true; sommaire.hidden = false; document.title = PAGE.titre; peindreHaut('#000000'); return; }
  sommaire.hidden = true; catalogue.hidden = false; if (style !== voulu) { etaler(voulu); habillerCaisse(voulu.vitrine); }
  if (CARTE.some((r) => r.id === id)) return ouvrir(id, dedans ? etal.querySelector(`[data-id=${id}] .plat`) : null);
  if (ouverte) fermer(); else { peindreHaut(voulu.haut(voulu.vitrine)); document.title = voulu.nom; }
}
let attente = 0; addEventListener('resize', () => { cancelAnimationFrame(attente); attente = requestAnimationFrame(() => { if (!ouverte) return; mesurer(); dessiner(); }); });
addEventListener('hashchange', router);
window.__catalogue = { STYLES, CARTE, vue, avancer, dessiner, get etat() { return { style: style?.id, ouverte, vive, tourne, g }; }, get moteur() { return moteur; } };
router();
