// La carte. La recette (nom, pâte, garnitures) vient de la banque blender-aliments, par la clé « recettes » d'aliments.json : ne rien recopier ici.
// Le site n'ajoute que ce qui lui est propre : l'ordre des pizzas, le prix, `angle` (repos, en degrés), `details` (vue détaillée du catalogue)
// et `ecrits`, la façon de lire les ingrédients. Chaque texte y porte l'identifiant de l'ingrédient dans la banque, ou plusieurs s'il les réunit :
// la construction échoue si une garniture n'est pas écrite, ou si un texte parle d'un ingrédient qui n'est plus dans la recette (voir vite.config.js).
import { recettes, supplements as banque } from '../aliments.json';

// Les suppléments : leur nom et leur prix, par identifiant de la banque. Quelle pizza en propose, et où ils se posent, vient de la banque (clé « supplements »).
export const SUPPLEMENTS = { basilic: ['basilic', 1], parmesan: ['parmesan', 1.5], cerise: ['tomates cerises', 1.5], roquette: ['roquette', 1] }; // dans l'ordre où on les propose

export const SITE = [
  { id: 'margherita', prix: 11.5, angle: 0, ecrits: { tomate: 'Sauce tomate', fiordilatte: 'mozzarella fondue', basilic: 'basilic' },
    details: { 'Goût': 'Doux et acidulé', 'Base': 'Sauce tomate', 'Cuisson': '90 secondes, four à bois', 'Taille': '32 cm', 'Allergènes': 'Gluten, lait' } },
  { id: 'quattro', prix: 15, angle: 0, ecrits: { creme: 'Crème', gorgonzola: 'gorgonzola', chevre: 'chèvre', parmesan: 'parmesan râpé' },
    details: { 'Goût': 'Riche et salé', 'Base': 'Crème', 'Cuisson': '90 secondes, four à bois', 'Taille': '32 cm', 'Allergènes': 'Gluten, lait' } },
  { id: 'regina', prix: 14, angle: 0, ecrits: { mozzarella: 'Mozzarella', jambon: 'jambon cuit', champignon: 'champignons', olive: 'olives noires' },
    details: { 'Goût': 'Doux', 'Base': 'Sauce tomate', 'Cuisson': '90 secondes, four à bois', 'Taille': '32 cm', 'Allergènes': 'Gluten, lait' } },
  { id: 'parma', prix: 17.5, angle: 0, ecrits: { mozzarella: 'Mozzarella', prosciutto: 'jambon de Parme', roquette: 'roquette', cerise: 'tomates cerises', parmesan: 'copeaux de parmesan' },
    details: { 'Goût': 'Frais et salé', 'Base': 'Sauce tomate', 'Cuisson': 'Garnie en partie à la sortie du four', 'Taille': '32 cm', 'Allergènes': 'Gluten, lait' } },
  { id: 'diavola', prix: 14.5, angle: 0, ecrits: { mozzarella: 'Mozzarella', spianata: 'spianata', olive: 'olives noires', piment: 'piments entiers', basilic: 'basilic rôti' },
    details: { 'Goût': 'Piquant', 'Base': 'Sauce tomate', 'Cuisson': '90 secondes, four à bois', 'Taille': '32 cm', 'Allergènes': 'Gluten, lait' } },
  { id: 'ortolana', prix: 14, angle: 0, ecrits: { mozzarella: 'Mozzarella', 'aubergine courgette': 'aubergines et courgettes grillées', poivron: 'poivrons', cerise: 'tomates cerises' },
    details: { 'Goût': 'Grillé et doux', 'Base': 'Sauce tomate', 'Cuisson': '90 secondes, four à bois', 'Taille': '32 cm', 'Allergènes': 'Gluten, lait' } },
  { id: 'tartufo', prix: 18.5, angle: 0, ecrits: { creme: 'Crème', champignon: 'champignons', truffe: 'truffe noire', parmesan: 'copeaux de parmesan' },
    details: { 'Goût': 'Boisé et rond', 'Base': 'Crème', 'Cuisson': 'Truffe râpée à la sortie du four', 'Taille': '32 cm', 'Allergènes': 'Gluten, lait' } },
  { id: 'tonno', prix: 14.5, angle: 0, ecrits: { mozzarella: 'Mozzarella', thon: 'thon', oignon: 'oignon rouge', olive: 'olives noires', capre: 'câpres' },
    details: { 'Goût': 'Salé et iodé', 'Base': 'Sauce tomate', 'Cuisson': '90 secondes, four à bois', 'Taille': '32 cm', 'Allergènes': 'Gluten, lait, poisson' } },
];

/** pate, pose et garnitures : les noms des modèles dans public/models. La pose de référence porte le nom de la pizza. */
export const CARTE = SITE.map(({ id, ecrits, ...propre }) => {
  const { name, base, ing } = recettes[id];
  const rang = Object.keys(SUPPLEMENTS), ajouts = [...banque[id] ?? []].sort((a, b) => rang.indexOf(a.id) - rang.indexOf(b.id));
  // à la carte : ce qu'on peut retirer (posé sur la pizza, pas fondu dans la pâte) et ce qu'on peut ajouter
  const retirables = ajouts.length ? ing.filter((i) => i.model).map((i) => ({ id: i.id, nom: ecrits[i.id] })) : [], supplements = ajouts.map((i) => ({ id: i.id, model: i.model, nom: SUPPLEMENTS[i.id][0], prix: SUPPLEMENTS[i.id][1] }));
  return { id, nom: name, retirables, supplements, pate: base, pose: id, garnitures: [...new Set(ing.filter((i) => i.model).map((i) => i.model))], ingredients: Object.values(ecrits), ...propre };
});
export const N = CARTE.length;
export const modulo = (k) => ((k % N) + N) % N;
