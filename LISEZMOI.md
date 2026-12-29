# Kelly Pâtisserie

Ouvrir `index.html` pour voir le site. `npm install && npm run build` génère `dist/`.

## Avant la mise en ligne
1. `js/config.js` : courriel, adresse Interac, réseaux sociaux, clés EmailJS.
   Sans courriel ni EmailJS, aucune commande ne peut être envoyée.
2. Gabarit EmailJS : variables `{{sujet}}`, `{{nom}}`, `{{email}}`, `{{message}}`
   (les destinataires se règlent dans le gabarit).
3. Photos : voir `img/produits/LISEZMOI.txt`.

## À confirmer avec la cliente
- La suite de la liste après « marbré 17 $ » (coupée sur la capture)
- Crêpes nature : versions Nature / Sucrée / Sans sucre ajouté, toutes à 15 $
- Gaufres : 4 pour 8 $, peu importe la saveur
- Tiramisu : « Classique » offert comme saveur ; pas de petit mixte
- Frais de livraison, délai minimum de commande

## Prix et produits
Tout est dans `js/produits.js`.
