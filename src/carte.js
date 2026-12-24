// La carte. `garnitures` = modèles posés sur la pâte ; `ingredients` = ce qui se lit (et se voit). `angle` = repos, en degrés. `details` = vue détaillée du catalogue.
export const CARTE = [
  { id: 'margherita', nom: 'Margherita', prix: 11.5, pate: 'margherita', garnitures: ['basil'], angle: 0, ingredients: ['Sauce tomate', 'mozzarella fondue', 'basilic'],
    details: { 'Goût': 'Doux et acidulé', 'Base': 'Sauce tomate', 'Cuisson': '90 secondes, four à bois', 'Taille': '32 cm', 'Allergènes': 'Gluten, lait' } },
  { id: 'quattro', nom: 'Quattro Formaggi', prix: 15, pate: 'bianco', garnitures: ['gorgonzola', 'goat_cheese', 'parmesan'], angle: 0, ingredients: ['Crème', 'gorgonzola', 'chèvre', 'parmesan râpé'],
    details: { 'Goût': 'Riche et salé', 'Base': 'Crème', 'Cuisson': '90 secondes, four à bois', 'Taille': '32 cm', 'Allergènes': 'Gluten, lait' } },
  { id: 'regina', nom: 'Regina', prix: 14, pate: 'rosso', garnitures: ['ham', 'mushroom', 'olive'], angle: 0, ingredients: ['Mozzarella', 'jambon cuit', 'champignons', 'olives noires'],
    details: { 'Goût': 'Doux', 'Base': 'Sauce tomate', 'Cuisson': '90 secondes, four à bois', 'Taille': '32 cm', 'Allergènes': 'Gluten, lait' } },
  { id: 'parma', nom: 'Parma', prix: 17.5, pate: 'margherita', garnitures: ['prosciutto', 'cherry_tomato', 'parmesan', 'arugula'], angle: 0, ingredients: ['Mozzarella', 'jambon de Parme', 'roquette', 'tomates cerises', 'copeaux de parmesan'],
    details: { 'Goût': 'Frais et salé', 'Base': 'Sauce tomate', 'Cuisson': 'Garnie en partie à la sortie du four', 'Taille': '32 cm', 'Allergènes': 'Gluten, lait' } },
  { id: 'diavola', nom: 'Diavola', prix: 14.5, pate: 'rosso', garnitures: ['salami', 'olive', 'chili', 'basil'], angle: 0, ingredients: ['Mozzarella', 'spianata', 'olives noires', 'piments entiers', 'basilic rôti'],
    details: { 'Goût': 'Piquant', 'Base': 'Sauce tomate', 'Cuisson': '90 secondes, four à bois', 'Taille': '32 cm', 'Allergènes': 'Gluten, lait' } },
];
export const N = CARTE.length;
export const modulo = (k) => ((k % N) + N) % N;
