# O'lo Store — Boutique en ligne (MVP Vanilla JS)

Boutique e-commerce de produits électroniques et technologiques, convertie depuis
un prototype Figma/React vers une **Single Page Application en JavaScript natif**
(sans framework), conformément au cahier des charges du hackathon et au dossier
de conception O'lo Store.

## Lancer le projet

Aucune installation n'est requise (pas de build), juste un serveur HTTP statique, car le routing et le chargement du catalogue (`fetch`) nécessitent le protocole `http://` (pas `file://`).

```bash
# Avec pnpm (recommandé)
cd olo-store
pnpm dlx serve .

# Ou avec npx
npx serve .

# Ou avec Python si disponible
python3 -m http.server 8080
```

Puis ouvrir l'URL affichée (par défaut `http://localhost:3000` avec `serve`) dans le navigateur.

## Arborescence

```
olo-store/
├── index.html                  # Point d'entrée unique (SPA)
├── assets/
│   ├── css/                    # Styles, importés dans l'ordre par main.css
│   │   ├── 01-base.css         # Design tokens (couleurs, typo) + reset
│   │   ├── 02-components.css   # Boutons, badges, cartes, formulaires, toasts
│   │   ├── 03-header-footer.css
│   │   ├── 04-home.css
│   │   ├── 05-product-card.css
│   │   ├── 06-catalog.css
│   │   ├── 07-product-detail.css
│   │   ├── 08-cart-wishlist-compare.css
│   │   ├── 09-checkout.css
│   │   ├── 10-misc.css         # Lead popup, contact, 404
│   │   └── main.css            # Agrège tous les fichiers ci-dessus
│   ├── data/
│   │   ├── products.json              # Catalogue (24 produits, 6 catégories, stock, précommandes)
│   │   └── gabon-shipping-zones.json  # Zones de livraison Gabon (villes + coefficients)
│   ├── img/
│   │   ├── logo.png                   # Logo officiel O'lo Store
│   │   └── payments/                  # Logos des moyens de paiement (placeholders à remplacer)
│   └── js/
│       ├── core/                # Briques techniques génériques, indépendantes du métier
│       │   ├── router.js        # Mini-router SPA basé sur le hash (#/catalog, #/product/:id...)
│       │   ├── store.js         # State store réactif (pub/sub), remplace React Context
│       │   ├── dom.js           # Helpers de création DOM (h()), formatage prix/date, debounce
│       │   └── animate.js       # Wrapper GSAP avec dégradation propre si absent
│       ├── services/             # Logique métier et accès aux données
│       │   ├── products.service.js   # Chargement du catalogue (fetch products.json)
│       │   ├── shop.service.js       # Panier, wishlist, comparateur, précommandes + persistance
│       │   ├── shipping.service.js   # Calcul des frais de livraison par ville (Gabon)
│       │   ├── leads.service.js      # Capture de leads & newsletter
│       │   ├── storage.service.js    # Wrapper localStorage sécurisé
│       │   └── toast.service.js      # Notifications (remplace "sonner")
│       ├── ui/                   # Composants visuels réutilisables
│       │   ├── header.js
│       │   ├── footer.js
│       │   ├── product-card.js
│       │   ├── lead-popup.js
│       │   └── autocomplete.js   # Champ texte avec suggestions à la frappe (ville de livraison)
│       ├── modules/               # Une page = un module (rendu + logique propre à la page)
│       │   ├── home.page.js
│       │   ├── catalog.page.js
│       │   ├── product-detail.page.js
│       │   ├── cart.page.js
│       │   ├── wishlist.page.js
│       │   ├── compare.page.js
│       │   ├── checkout.page.js
│       │   ├── contact.page.js
│       │   └── not-found.page.js
│       ├── vendors/               # Emplacement réservé pour de futurs wrappers tiers
│       └── main.js                # Point d'entrée : déclare les routes et monte l'app
```

## Choix techniques

- **Aucun framework, aucun build** : JavaScript natif avec modules ES (`<script type="module">`),
  chargé directement par le navigateur. Pas de Webpack/Vite/transpilation nécessaire.
- **Routing** : SPA en hash-routing (`#/catalog`, `#/product/3`, etc.), pour fonctionner
  sur n'importe quel hébergement statique sans configuration serveur particulière.
- **État global** : un store réactif maison (`core/store.js`, pattern pub/sub) remplace
  le `ShopContext` React — toute l'UI qui s'y abonne se met à jour automatiquement.
- **Persistance** : panier, wishlist et comparateur sont sauvegardés dans `localStorage`
  et restaurés au rechargement de la page.
- **Dépendances externes (CDN)** :
  - [Lucide Icons](https://lucide.dev/) (UMD)
  - [GSAP 3.12](https://gsap.com/) — anime l'entrée du hero et des catégories
  - [Cleave.js](https://nosir.github.io/cleave.js/) — formatage des champs carte bancaire
  - Aucune dépendance n'est dépréciée ; toutes sont chargées en version stable récente.
- **Notifications** : un petit service de toasts maison (`services/toast.service.js`)
  remplace la librairie React "sonner".

## Fonctionnalités couvertes

Conformément au cahier des charges du hackathon, au dossier de conception, et aux évolutions demandées :

- Catalogue de 24 produits avec recherche, filtres (catégorie, prix, promotions, précommandes), tri, pagination
- Fiche produit : galerie d'images, caractéristiques, quantité en stock, produits similaires
- Panier : quantités modifiables (limitées au stock disponible), calcul du total
- Wishlist et comparateur de produits (jusqu'à 4 produits), avec ajout/retrait en un clic — fonctionnalités innovantes
- **Précommandes** pour les produits en rupture de stock annoncés à venir, avec date de disponibilité
- **Livraison 100% Gabon** : la boutique est basée à Libreville (Ancienne SOBRAGA) ; les frais sont calculés dynamiquement selon la ville/commune choisie (voir `assets/data/gabon-shipping-zones.json`)
- Tunnel de commande en 3 étapes (informations → livraison Gabon → paiement)
- Paiement : Carte bancaire, Airtel Money, Moov Money — avec logos dédiés (`assets/img/payments/`, facilement remplaçables) et validation stricte des champs (regex, formatage Cleave.js, vérification des préfixes téléphoniques gabonais)
- Capture de leads (popup de bienvenue) et inscription newsletter
- Page Contact avec les vraies coordonnées de la boutique
- Bannière promotionnelle et CTA sur la page d'accueil
- Logo officiel O'lo Store intégré (header, footer, favicon)
- Design responsive (mobile / tablette / desktop)

## Livraison au Gabon

`assets/data/gabon-shipping-zones.json` contient une base de données locale (pas d'appel API externe, pour rester simple et rapide) de zones de livraison couvrant les 9 provinces du Gabon. Chaque zone a :
- une liste de villes/communes/quartiers
- un coefficient multiplicateur appliqué au tarif de base (`baseShippingFee`, 3 000 FCFA)
- un délai de livraison estimé

Le calcul se fait dans `assets/js/services/shipping.service.js`. La livraison est gratuite à partir de 700 000 FCFA d'achat (`freeShippingThreshold`), modifiable dans le même fichier JSON.

Pour ajuster les zones, villes ou tarifs : éditez simplement `gabon-shipping-zones.json`, aucune autre modification de code n'est nécessaire.

## Logos de paiement

Les fichiers `assets/img/payments/card-logo.svg`, `airtel-money-logo.svg` et `moov-money-logo.svg` sont des placeholders simples, prévus pour être remplacés directement par les vrais logos (au même nom de fichier, ou en mettant à jour les chemins dans `cart.page.js` et `checkout.page.js`).

## Logo de la marque

Le logo officiel se trouve à `assets/img/logo.png` (fond transparent). Il est utilisé dans le header, le footer (sur fond clair pour le contraste) et comme favicon. Pour le remplacer, il suffit de remplacer ce fichier.

## Personnalisation du catalogue

Le catalogue est entièrement piloté par `assets/data/products.json`. Pour ajouter,
modifier ou retirer un produit, il suffit d'éditer ce fichier — aucune autre
modification de code n'est nécessaire.
