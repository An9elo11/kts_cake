// ═══════════════════════════════════════════
//  CATALOGUE : modifier les prix et saveurs ici
//  Photos : déposer le fichier img/produits/<id>.jpg
// ═══════════════════════════════════════════
(function () {
  const garnitures = [
    ['speculoos', 'Spéculoos'],
    ['oreo', 'Oreo'],
    ['nutella', 'Nutella'],
    ['pistache', 'Pistache'],
    ['kinder-bueno', 'Kinder Bueno']
  ];

  window.CATEGORIES = [
    {
      id: 'crepes',
      titre: 'Crêpes',
      texte: 'Vendues par 10. Nature ou avec coulis à 15 $, fourrées à 20 $.',
      produits: [
        { id: 'crepe-nature', nom: 'Crêpes nature', prix: 15, unite: '10 crêpes',
          option: { label: 'Version', choix: ['Nature', 'Sucrée', 'Sans sucre ajouté'] } },
        ...garnitures.map(([id, nom]) => ({ id: 'crepe-' + id, nom: 'Crêpes ' + nom, unite: '10 crêpes',
          formats: [{ nom: 'Fourrées', prix: 20 }, { nom: 'Coulis', prix: 15 }] }))
      ]
    },
    {
      id: 'gaufres',
      titre: 'Gaufres',
      texte: '4 gaufres. Nature à 8 $, les autres saveurs à 10 $.',
      unique: { nom: 'Gaufres', photo: 'gaufre-speculoos' },
      produits: [
        ...['nature', 'nature sucrées', 'nature sans sucre ajouté']
          .map((saveur) => ({ nom: 'Gaufres ' + saveur, prix: 8, unite: '4 gaufres' })),
        ...garnitures
          .map(([, nom]) => ({ nom: 'Gaufres ' + nom, prix: 10, unite: '4 gaufres' }))
      ]
    },
    {
      id: 'crepes-panees',
      titre: 'Crêpes panées',
      texte: '3 crêpes pour 15 $. Mélangez les saveurs comme vous voulez.',
      // boîte à composer : le client choisit `taille` crêpes
      boite: { nom: 'Boîte de crêpes panées', prix: 15, taille: 3, photo: 'panee' },
      produits: [
        ['panee-fromage-jambon', 'Fromage et jambon'],
        ['panee-jambon', 'Jambon'],
        ['panee-fromage', 'Fromage'],
        ['panee-fromage-viande', 'Fromage et viande hachée'],
        ['panee-viande', 'Viande hachée'],
        ['panee-fromage-poulet', 'Fromage et poulet'],
        ['panee-poulet', 'Poulet']
      ].map(([id, nom]) => ({ id, nom }))
    },
    {
      id: 'tiramisus',
      titre: 'Tiramisus',
      texte: 'Petit à 10 $, moyen à 20 $ (mixte 25 $), grand à partir de 40 $.',
      produits: [
        ['tiramisu-classique', 'Classique'],
        ['tiramisu-biscoff', 'Biscoff'],
        ['tiramisu-oreo', 'Oreo'],
        ['tiramisu-bueno', 'Bueno'],
        ['tiramisu-pistache', 'Pistache'],
        ['tiramisu-mixte', 'Mixte']
      ].map(([id, saveur]) => {
        const mixte = id === 'tiramisu-mixte';
        return {
          id,
          nom: 'Tiramisu ' + saveur,
          tailles: [
            // pas de prix donné pour un petit mixte : non offert
            ...(mixte ? [] : [{ nom: 'Petit', prix: 10 }]),
            { nom: 'Moyen', prix: mixte ? 25 : 20 },
            { nom: 'Grand', prix: 40, aPartirDe: true }
          ],
          precision: mixte ? 'Quelles saveurs mélanger ?' : null
        };
      })
    },
    {
      id: 'quatre-quarts',
      titre: 'Quatre-quarts',
      texte: 'Le gâteau moelleux pour le café ou le goûter.',
      // une seule carte : le client choisit la saveur dans une liste
      unique: { nom: 'Quatre-quarts', photo: 'quatre-quarts' },
      produits: [
        { id: 'quatre-quarts-vanille', nom: 'Quatre-quarts vanille', prix: 15 },
        { id: 'quatre-quarts-chocolat', nom: 'Quatre-quarts chocolat', prix: 17 },
        { id: 'quatre-quarts-orange', nom: 'Quatre-quarts orange', prix: 15 },
        { id: 'quatre-quarts-marbre', nom: 'Quatre-quarts marbré', prix: 17 }
      ]
    }
  ];
})();
