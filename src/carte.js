// La carte. `garnitures` = modèles posés sur la pâte ; `ingredients` = ce qui se lit (et se voit). `angle` = repos, en degrés.
export const CARTE = [
  { id: 'margherita', nom: 'Margherita', prix: 11.5, pate: 'margherita', garnitures: ['basil'], angle: 0, ingredients: ['Sauce tomate', 'mozzarella fondue', 'basilic'] },
  { id: 'quattro', nom: 'Quattro Formaggi', prix: 15, pate: 'bianco', garnitures: ['gorgonzola', 'goat_cheese', 'parmesan'], angle: 0, ingredients: ['Crème', 'gorgonzola', 'chèvre', 'parmesan râpé'] },
  { id: 'regina', nom: 'Regina', prix: 14, pate: 'rosso', garnitures: ['ham', 'mushroom', 'olive'], angle: 0, ingredients: ['Mozzarella', 'jambon cuit', 'champignons', 'olives noires'] },
  { id: 'parma', nom: 'Parma', prix: 17.5, pate: 'margherita', garnitures: ['prosciutto', 'cherry_tomato', 'parmesan', 'arugula'], angle: 0, ingredients: ['Mozzarella', 'jambon de Parme', 'roquette', 'tomates cerises', 'copeaux de parmesan'] },
  { id: 'diavola', nom: 'Diavola', prix: 14.5, pate: 'rosso', garnitures: ['salami', 'olive', 'chili', 'basil'], angle: 0, ingredients: ['Mozzarella', 'spianata', 'olives noires', 'piments entiers', 'basilic rôti'] },
];
export const N = CARTE.length;
export const modulo = (k) => ((k % N) + N) % N;
