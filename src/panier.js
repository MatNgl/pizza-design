// La commande : ajouter la pizza qu'on regarde, choisir retrait ou livraison, valider, connaître l'heure. Rien ne quitte l'appareil : c'est un prototype.
import './boutique.css';
import { CARTE } from './carte.js';
import { prixEcrit } from './texte.js';

export const RANGEE = 58; // hauteur prise au bas de la fiche, en px
const DELAI = 30 * 60000, MAX = 20, CLE = 'pizza-design/commande';
const IMG = `${import.meta.env.BASE_URL}img/`;
const PICTO = { sac: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8.5h14l-1 12H6zM8.5 8.5V7a3.5 3.5 0 0 1 7 0v1.5"/></svg>', moins: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>', plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12M12 6v12"/></svg>', croix: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>' };
const heure = (t) => { const d = new Date(t); return `${d.getHours()}\u00A0h\u00A0${String(d.getMinutes()).padStart(2, '0')}`; };
const recette = (id) => CARTE.find((r) => r.id === id);
/** Petit fabricant d'éléments : el('p.classe', { attributs }, enfants…). */
function el(quoi, attributs = {}, ...enfants) {
  const [nom, ...classes] = quoi.split('.'); const e = document.createElement(nom); if (classes.length) e.className = classes.join(' ');
  for (const [k, v] of Object.entries(attributs)) if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e[k] = v; else if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) e.setAttribute(k, v);
  e.append(...enfants.filter((x) => x != null)); return e;
}

export function creerPanier({ site, centre, reduit }) {
  const vide = () => ({ lignes: {}, mode: 'emporter', nom: '', adresse: '', commande: null });
  let etat = vide();
  try { // un panier abîmé ou d'une ancienne version ne doit rien casser
    const lu = JSON.parse(localStorage.getItem(CLE)) ?? {}; const propres = (l) => Object.fromEntries(CARTE.filter((r) => l?.[r.id] > 0).map((r) => [r.id, Math.min(MAX, Math.floor(l[r.id]))]));
    etat = { ...vide(), lignes: propres(lu.lignes), mode: lu.mode === 'livraison' ? 'livraison' : 'emporter', nom: String(lu.nom ?? ''), adresse: String(lu.adresse ?? '') };
    if (lu.commande?.prete > Date.now() - 2 * 3600e3 && Object.keys(propres(lu.commande.lignes)).length) etat.commande = { ...lu.commande, lignes: propres(lu.commande.lignes) };
  } catch { /* on repart d'un panier vide */ }
  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch { /* navigation privée */ } };
  const compte = (l = etat.lignes) => Object.values(l).reduce((a, n) => a + n, 0);
  const total = (l = etat.lignes) => Object.entries(l).reduce((a, [id, n]) => a + recette(id).prix * n, 0);
  const rangee = site.querySelector('.rangee'), sac = site.querySelector('.sac'), comptoir = site.querySelector('#comptoir'), page = comptoir.querySelector('section');
  let ici = null, vue = null, minuterie = 0, retour = null;

  const changer = (id, d) => { const n = Math.min(MAX, Math.max(0, (etat.lignes[id] ?? 0) + d)); if (n) etat.lignes[id] = n; else delete etat.lignes[id]; garder(); peindreRangee(); peindreSac(); };
  const compteur = (r, faire) => { const n = etat.lignes[r.id] ?? 0;
    return el('div.compteur', { role: 'group', 'aria-label': `Quantité de ${r.nom}` }, el('button', { type: 'button', 'data-sens': -1, 'aria-label': `Retirer une ${r.nom}`, html: PICTO.moins, onclick: () => faire(-1) }), el('b', { 'aria-live': 'polite' }, String(n)), el('button', { type: 'button', 'data-sens': 1, 'aria-label': `Ajouter une ${r.nom}`, html: PICTO.plus, disabled: n >= MAX, onclick: () => faire(1) })); };

  /* ---------- dans la fiche : « Ajouter », puis la quantité ---------- */
  function peindreRangee() {
    if (!ici) return; const r = ici, n = etat.lignes[r.id]; const sens = rangee.contains(document.activeElement) ? document.activeElement.dataset.sens ?? 1 : null;
    const faire = (d) => { changer(r.id, d); if (d > 0) lancer(r); };
    rangee.replaceChildren(n ? compteur(r, faire) : el('button.bouton', { type: 'button', 'data-sens': 1, onclick: () => faire(1) }, 'Ajouter'));
    if (sens !== null) (rangee.querySelector(`[data-sens="${sens}"]:not(:disabled)`) ?? rangee.querySelector('button')).focus({ preventScroll: true });
  }
  /** La pizza ajoutée roule jusqu'au sac. */
  function lancer(r) {
    const c = centre(); if (reduit || !c || !sac.animate) return; const s = sac.getBoundingClientRect(); const x = s.left + s.width / 2, y = s.top + s.height / 2, t = Math.min(150, c.r), dx = x - c.x, dy = y - c.y;
    const im = el('img.volante', { src: `${IMG}ronde-${r.id}.webp`, alt: '' }); im.style.cssText = `width:${t}px;height:${t}px;left:${c.x - t / 2}px;top:${c.y - t / 2}px`; site.append(im);
    const etapes = Array.from({ length: 13 }, (_, i) => { const k = i / 12; return { transform: `translate(${dx * k}px, ${dy * k - Math.sin(Math.PI * k) * 40}px) rotate(${Math.sign(dx || 1) * k * 300}deg) scale(${1 - 0.82 * k})`, opacity: k > 0.9 ? (1 - k) * 10 : 1 }; });
    im.animate(etapes, { duration: 560, easing: 'cubic-bezier(.45, .05, .7, .7)' }).finished.catch(() => {}).then(() => { im.remove(); sac.animate([{ scale: 1 }, { scale: 1.14 }, { scale: 1 }], { duration: 260, easing: 'ease-out' }); });
  }
  function peindreSac() {
    const n = compte(), c = etat.commande; sac.hidden = !n && !c; sac.classList.toggle('prise', !n && !!c);
    sac.innerHTML = PICTO.sac; sac.append(el('b', {}, n ? String(n) : c ? heure(c.prete) : '')); sac.setAttribute('aria-label', n ? `Voir le panier, ${n} pizza${n > 1 ? 's' : ''}` : c ? `Voir la commande, prévue à ${heure(c.prete)}` : 'Panier');
  }

  /* ---------- le comptoir : panier, puis confirmation ---------- */
  const entete = (titre) => el('header', {}, el('h2.titre', { id: 'titre-comptoir', tabindex: -1 }, titre), el('button.fermer', { type: 'button', 'aria-label': 'Fermer', html: PICTO.croix, onclick: fermer }));
  const lignes = (l, vivantes) => el('ul.lignes', {}, ...CARTE.filter((r) => l[r.id]).map((r) => el('li', { 'data-id': r.id }, el('img', { src: `${IMG}ronde-${r.id}.webp`, alt: '' }), el('div', {}, el('h3.titre', {}, r.nom), vivantes ? compteur(r, (d) => { changer(r.id, d); dessinerPanier([r.id, d]); }) : el('p', {}, `${l[r.id]}\u00A0×\u00A0${prixEcrit(r.prix)}`)), el('p.chiffre', {}, prixEcrit(r.prix * l[r.id])))));
  const somme = (l) => el('p.total', {}, el('span', {}, 'Total'), el('span.chiffre', {}, prixEcrit(total(l))));
  const pluriel = (l) => (compte(l) > 1 ? 's' : '');

  function dessinerPanier(garderSur = null) {
    vue = 'panier'; const haut = page.scrollTop; clearInterval(minuterie);
    if (!compte()) { page.replaceChildren(entete('Panier'), el('p.rien', {}, 'Votre panier est vide.'), el('button.bouton.large', { type: 'button', onclick: fermer }, 'Choisir une pizza')); if (garderSur) page.querySelector('.bouton').focus(); return; }
    const livre = etat.mode === 'livraison';
    const champ = (cle, texte, plus) => { const id = `champ-${cle}`; return el('div.champ', {}, el('label', { for: id }, texte), el('input', { id, name: cle, value: etat[cle], required: true, oninput: (e) => { etat[cle] = e.target.value; e.target.removeAttribute('aria-invalid'); page.querySelector('.erreur').textContent = ''; garder(); }, ...plus })); };
    const choix = (v, texte) => el('label', {}, el('input', { type: 'radio', name: 'mode', value: v, checked: etat.mode === v, onchange: () => { etat.mode = v; garder(); dessinerPanier(['mode', v]); } }), el('span', {}, texte));
    const prevue = el('p.prevue'); const dater = () => { prevue.replaceChildren(livre ? 'Livraison prévue à ' : `Prête${pluriel(etat.lignes)} à `, el('b', {}, heure(Date.now() + DELAI))); }; dater(); minuterie = setInterval(dater, 10000);
    page.replaceChildren(entete('Panier'), lignes(etat.lignes, true), el('form', { onsubmit: valider, novalidate: true },
      el('fieldset.mode', {}, el('legend', {}, 'Comment ?'), choix('emporter', 'À emporter'), choix('livraison', 'Livraison')),
      champ('nom', 'Votre nom', { autocomplete: 'name', maxlength: 60, enterkeyhint: 'done' }), livre ? champ('adresse', 'Adresse de livraison', { autocomplete: 'street-address', maxlength: 160, enterkeyhint: 'done' }) : null,
      el('p.erreur', { role: 'alert' }), somme(etat.lignes), prevue, el('button.bouton.large', { type: 'submit' }, 'Valider la commande')));
    page.scrollTop = haut;
    if (garderSur) { const [a, b] = garderSur; (a === 'mode' ? page.querySelector(`input[value=${b}]`) : page.querySelector(`li[data-id=${a}] [data-sens="${b}"]:not(:disabled)`) ?? page.querySelector('.fermer')).focus({ preventScroll: true }); }
  }
  function valider(e) {
    e.preventDefault(); const f = e.target, erreur = f.querySelector('.erreur');
    for (const i of f.querySelectorAll('.champ input')) { const manque = !i.value.trim(); i.setAttribute('aria-invalid', manque); if (manque) { erreur.textContent = i.name === 'nom' ? 'Indiquez votre nom pour la commande.' : 'Indiquez l\u2019adresse de livraison.'; i.focus({ preventScroll: true }); i.scrollIntoView({ block: 'nearest' }); return; } }
    etat.commande = { lignes: etat.lignes, mode: etat.mode, nom: etat.nom.trim(), adresse: etat.adresse.trim(), prete: Date.now() + DELAI }; etat.lignes = {}; garder(); peindreRangee(); peindreSac(); dessinerCommande(true);
  }
  function dessinerCommande(arrivee = false) {
    vue = 'commande'; clearInterval(minuterie); const c = etat.commande, livre = c.mode === 'livraison'; page.scrollTop = 0;
    const h = el('p.heure.chiffre', {}, heure(c.prete));
    page.replaceChildren(entete('Merci !'), el('div.quand', {}, el('p', {}, livre ? 'Livraison prévue à' : `Pizza${pluriel(c.lignes)} à venir chercher à`), h, el('p', {}, livre ? `Pour ${c.nom}, ${c.adresse}` : `Au nom de ${c.nom}`)), lignes(c.lignes, false), somme(c.lignes),
      el('button.bouton.large', { type: 'button', onclick: () => { etat.commande = null; garder(); peindreSac(); fermer(); } }, 'Nouvelle commande'));
    if (arrivee) { page.querySelector('.titre').focus(); if (!reduit) h.animate([{ transform: 'translateY(.5em) scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2, 1.3, .4, 1)' }); }
  }
  function ouvrir() {
    if (!comptoir.hidden) return; retour = document.activeElement; if (compte() || !etat.commande) dessinerPanier(); else dessinerCommande();
    comptoir.hidden = false; page.scrollTop = 0; for (const e of site.children) if (e !== comptoir) e.inert = true;
    if (!reduit) { const large = innerWidth / innerHeight > 1.15; page.animate([{ transform: large ? 'translateX(100%)' : 'translateY(100%)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2, .9, .25, 1)' }); comptoir.firstElementChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 }); }
    page.querySelector('.titre').focus({ preventScroll: true });
  }
  function fermer() { if (comptoir.hidden) return; clearInterval(minuterie); comptoir.hidden = true; vue = null; for (const e of site.children) e.inert = false; if (retour?.isConnected && !retour.hidden) retour.focus({ preventScroll: true }); }
  sac.onclick = ouvrir; comptoir.firstElementChild.onclick = fermer;
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !comptoir.hidden) { e.stopImmediatePropagation(); fermer(); } }, true);
  comptoir.addEventListener('keydown', (e) => { // le clavier reste dans le comptoir
    if (e.key !== 'Tab') return; const t = [...page.querySelectorAll('button:not(:disabled), input')]; const a = t[0], z = t[t.length - 1];
    if (e.shiftKey && (document.activeElement === a || !t.includes(document.activeElement))) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  site.addEventListener('scroll', () => { site.scrollLeft = site.scrollTop = 0; });
  peindreSac();
  return { get ouvert() { return !comptoir.hidden; }, get etat() { return etat; }, get vue() { return vue; }, fermer, suivre(r) { if (r === ici) return; ici = r; peindreRangee(); } };
}
