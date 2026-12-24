// La carte. `pate`, `pose` et `garnitures` = noms dans la banque blender-aliments (voir aliments.json) ; `ingredients` = ce qui se lit (et se voit). `angle` = repos, en degrés. `details` = vue détaillée du catalogue.
export const CARTE = [
  { id: 'margherita', nom: 'Margherita', prix: 11.5, pate: 'margherita', pose: 'margherita_design', garnitures: ['basil'], angle: 0, ingredients: ['Sauce tomate', 'mozzarella fondue', 'basilic'],
    details: { 'Goût': 'Doux et acidulé', 'Base': 'Sauce tomate', 'Cuisson': '90 secondes, four à bois', 'Taille': '32 cm', 'Allergènes': 'Gluten, lait' } },
  { id: 'quattro', nom: 'Quattro Formaggi', prix: 15, pate: 'bianco', pose: 'quattro_design', garnitures: ['gorgonzola', 'goat_cheese', 'parmesan'], angle: 0, ingredients: ['Crème', 'gorgonzola', 'chèvre', 'parmesan râpé'],
    details: { 'Goût': 'Riche et salé', 'Base': 'Crème', 'Cuisson': '90 secondes, four à bois', 'Taille': '32 cm', 'Allergènes': 'Gluten, lait' } },
  { id: 'regina', nom: 'Regina', prix: 14, pate: 'rosso', pose: 'regina_design', garnitures: ['ham', 'mushroom_design', 'olive'], angle: 0, ingredients: ['Mozzarella', 'jambon cuit', 'champignons', 'olives noires'],
    details: { 'Goût': 'Doux', 'Base': 'Sauce tomate', 'Cuisson': '90 secondes, four à bois', 'Taille': '32 cm', 'Allergènes': 'Gluten, lait' } },
  { id: 'parma', nom: 'Parma', prix: 17.5, pate: 'margherita', pose: 'parma_design', garnitures: ['prosciutto', 'cherry_tomato', 'parmesan', 'arugula'], angle: 0, ingredients: ['Mozzarella', 'jambon de Parme', 'roquette', 'tomates cerises', 'copeaux de parmesan'],
    details: { 'Goût': 'Frais et salé', 'Base': 'Sauce tomate', 'Cuisson': 'Garnie en partie à la sortie du four', 'Taille': '32 cm', 'Allergènes': 'Gluten, lait' } },
  { id: 'diavola', nom: 'Diavola', prix: 14.5, pate: 'rosso', pose: 'diavola', garnitures: ['salami', 'olive', 'chili', 'basil'], angle: 0, ingredients: ['Mozzarella', 'spianata', 'olives noires', 'piments entiers', 'basilic rôti'],
    details: { 'Goût': 'Piquant', 'Base': 'Sauce tomate', 'Cuisson': '90 secondes, four à bois', 'Taille': '32 cm', 'Allergènes': 'Gluten, lait' } },
  { id: 'ortolana', nom: 'Ortolana', prix: 14, pate: 'rosso', pose: 'ortolana_design', garnitures: ['eggplant', 'zucchini', 'pepper', 'cherry_tomato'], angle: 0, ingredients: ['Mozzarella', 'aubergines et courgettes grillées', 'poivrons', 'tomates cerises'],
    details: { 'Goût': 'Grillé et doux', 'Base': 'Sauce tomate', 'Cuisson': '90 secondes, four à bois', 'Taille': '32 cm', 'Allergènes': 'Gluten, lait' } },
  { id: 'tartufo', nom: 'Tartufo', prix: 18.5, pate: 'bianco', pose: 'tartufo_design', garnitures: ['mushroom_design', 'truffle', 'parmesan'], angle: 0, ingredients: ['Crème', 'champignons', 'truffe noire', 'copeaux de parmesan'],
    details: { 'Goût': 'Boisé et rond', 'Base': 'Crème', 'Cuisson': 'Truffe râpée à la sortie du four', 'Taille': '32 cm', 'Allergènes': 'Gluten, lait' } },
  { id: 'tonno', nom: 'Tonno', prix: 14.5, pate: 'rosso', pose: 'tonno_design', garnitures: ['tuna', 'red_onion', 'olive', 'caper'], angle: 0, ingredients: ['Mozzarella', 'thon', 'oignon rouge', 'olives noires', 'câpres'],
    details: { 'Goût': 'Salé et iodé', 'Base': 'Sauce tomate', 'Cuisson': '90 secondes, four à bois', 'Taille': '32 cm', 'Allergènes': 'Gluten, lait, poisson' } },
];
export const N = CARTE.length;
export const modulo = (k) => ((k % N) + N) % N;
