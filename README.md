# O'lo Store — Boutique en ligne (MVP Vanilla JS)

Boutique e-commerce de produits électroniques et technologiques, convertie depuis
un prototype Figma/React vers une **Single Page Application en JavaScript natif**
(sans framework), conformément au cahier des charges du hackathon et au dossier
de conception O'lo Store.

## Lancer le projet

Aucune installation n'est requise (pas de `npm install`, pas de build). Il suffit
de servir le dossier avec un serveur HTTP statique, car le routing et le chargement
du catalogue (`fetch`) nécessitent le protocole `http://` (ça ne fonctionnera pas
en ouvrant directement le fichier avec `file://`).

```bash
# Avec Python (déjà présent sur la plupart des systèmes)
cd olo-store
python3 -m http.server 8080

# Ou avec Node.js
npx serve .

# Ou avec l'extension "Live Server" de VS Code
```

Puis ouvrir `http://localhost:8080` dans le navigateur.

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
│   │   └── products.json       # Catalogue produit (12 produits, 6 catégories)
│   └── js/
│       ├── core/                # Briques techniques génériques, indépendantes du métier
│       │   ├── router.js        # Mini-router SPA basé sur le hash (#/catalog, #/product/:id...)
│       │   ├── store.js         # State store réactif (pub/sub), remplace React Context
│       │   ├── dom.js           # Helpers de création DOM (h()), formatage prix, debounce
│       │   └── animate.js       # Wrapper GSAP avec dégradation propre si absent
│       ├── services/             # Logique métier et accès aux données
│       │   ├── products.service.js   # Chargement du catalogue (fetch products.json)
│       │   ├── shop.service.js       # Panier, wishlist, comparateur + persistance
│       │   ├── leads.service.js      # Capture de leads & newsletter
│       │   ├── storage.service.js    # Wrapper localStorage sécurisé
│       │   └── toast.service.js      # Notifications (remplace "sonner")
│       ├── ui/                   # Composants visuels réutilisables
│       │   ├── header.js
│       │   ├── footer.js
│       │   ├── product-card.js
│       │   └── lead-popup.js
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

Cette structure correspond à l'architecture modulaire décrite dans le dossier de
conception (`core/ modules/ services/ ui/ vendors/`).

## Choix techniques

- **Aucun framework, aucun build** : JavaScript natif avec modules ES (`<script type="module">`),
  chargé directement par le navigateur. Pas de Webpack/Vite/transpilation nécessaire.
- **Routing** : SPA en hash-routing (`#/catalog`, `#/product/3`, etc.), pour fonctionner
  sur n'importe quel hébergement statique sans configuration serveur particulière.
- **État global** : un store réactif maison (`core/store.js`, pattern pub/sub) remplace
  le `ShopContext` React — toute l'UI qui s'y abonne se met à jour automatiquement.
- **Persistance** : panier, wishlist et comparateur sont sauvegardés dans `localStorage`
  et restaurés au rechargement de la page.
- **Dépendances externes (CDN, versions à jour)** :
  - [Lucide Icons](https://lucide.dev/) (UMD) — remplace `lucide-react`
  - [GSAP 3.12](https://gsap.com/) — anime l'entrée du hero et des catégories
  - [Cleave.js](https://nosir.github.io/cleave.js/) — formatage des champs carte bancaire
  - Aucune dépendance n'est dépréciée ; toutes sont chargées en version stable récente.
- **Notifications** : un petit service de toasts maison (`services/toast.service.js`)
  remplace la librairie React "sonner".

## Fonctionnalités couvertes

Conformément au cahier des charges du hackathon et au dossier de conception :

- Catalogue avec recherche, filtres (catégorie, prix, promotions), tri, pagination
- Fiche produit : galerie d'images, caractéristiques, produits similaires
- Panier : quantités modifiables, calcul du total, seuil de livraison gratuite
- Wishlist et comparateur de produits (jusqu'à 4 produits) — fonctionnalités innovantes
- Tunnel de commande en 3 étapes (informations → livraison → paiement)
- Paiement : Carte bancaire, Airtel Money, Moov Money
- Capture de leads (popup de bienvenue) et inscription newsletter
- Page Contact (prévue dans le dossier de conception)
- Bannière promotionnelle et CTA sur la page d'accueil
- Design responsive (mobile / tablette / desktop)

## Personnalisation du catalogue

Le catalogue est entièrement piloté par `assets/data/products.json`. Pour ajouter,
modifier ou retirer un produit, il suffit d'éditer ce fichier — aucune autre
modification de code n'est nécessaire.
