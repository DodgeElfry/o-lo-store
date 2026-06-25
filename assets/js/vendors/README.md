# vendors/

Ce dossier est prévu par l'architecture modulaire du projet pour héberger
d'éventuels wrappers autour de librairies tierces.

Dans cette version du MVP, les librairies externes (Lucide Icons, GSAP, Cleave.js)
sont chargées directement depuis un CDN dans `index.html` et utilisées telles
quelles (`window.lucide`, `window.gsap`, `window.Cleave`) depuis les modules
`ui/` et `modules/` — aucun wrapper supplémentaire n'était nécessaire pour le MVP.

Si une librairie tierce nécessite une configuration ou une initialisation
spécifique à l'avenir, son wrapper peut être ajouté ici, par exemple :
`vendors/gsap.init.js`, `vendors/charts.wrapper.js`, etc.
