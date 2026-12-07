# Product Manager API – Orion

API REST de gestion d'un catalogue de produits, développée avec Node.js, Express et MySQL.

## Technologies

- Node.js
- Express
- MySQL / MariaDB
- mysql2
- JWT (`jsonwebtoken`)
- bcrypt
- dotenv

## Prérequis

- Node.js et npm installés
- MySQL ou MariaDB démarré (par exemple avec XAMPP)

## Installation

Depuis le dossier du projet :

```bash
npm install
```

## Configuration

Créer un fichier `.env` à la racine du projet. Exemple pour une installation locale :

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=product_manager
DB_PORT=3306
JWT_SECRET=REMPLACER_PAR_UN_SECRET_LONG_ET_ALEATOIRE
JWT_EXPIRES_IN=2h
```

Adapter les paramètres MySQL à votre installation. Ne jamais publier le fichier `.env` ni une vraie clé secrète.

## Création de la base de données

1. Ouvrir phpMyAdmin ou un client MySQL.
2. Ouvrir le fichier `schema.sql`.
3. Avant de l'exécuter, remplacer `REMPLACER_PAR_LE_HASH_BCRYPT` par un hash bcrypt valide pour le mot de passe de démonstration.
4. Pour générer un hash avec bcrypt depuis le dossier du projet :

```bash
node -e 'require("bcrypt").hash("OrionTest2026!", 10).then(console.log)'
```

5. Exécuter le script SQL. Il crée la base `product_manager`, les tables `products` et `users`, puis insère les données de démonstration.

Compte de démonstration :

- Email : `orion47@example.com`
- Mot de passe de test : `OrionTest2026!`

Ce mot de passe est destiné uniquement à la démonstration locale. Ne pas réutiliser ce mot de passe dans un vrai service.

## Lancement du serveur

```bash
npm start
```

Le serveur démarre sur le port `3000` (sauf configuration différente dans le code) et affiche :

```text
Product Manager API - Orion Engine v1.7
```

URL locale : `http://localhost:3000`

## Authentification

La route de connexion renvoie un JWT. Pour les routes protégées, ajouter cet en-tête HTTP :

```text
Authorization: Bearer VOTRE_TOKEN
```

## Routes disponibles

| Méthode | Route | Accès | Description |
|---|---|---|---|
| POST | `/auth/login` | Public | Connexion et génération d'un JWT |
| GET | `/products` | Public | Lister les produits |
| GET | `/products/:id` | Public | Consulter un produit |
| POST | `/products` | JWT requis | Ajouter un produit |
| PUT | `/products/:id` | JWT requis | Modifier un produit |
| DELETE | `/products/:id` | JWT requis | Supprimer un produit |
| GET | `/products?inStock=true` | Public | Lister uniquement les produits dont la quantité est supérieure à zéro (bonus) |

## Exemple de corps JSON pour créer un produit

```json
{
  "name": "Souris Orion M5",
  "description": "Souris sans fil",
  "price": 29.99,
  "quantity": 12
}
```

## Tests

Les routes peuvent être testées avec Postman ou Thunder Client. Vérifier notamment :

- la connexion et la réception d'un JWT ;
- les routes GET accessibles sans token ;
- les routes POST, PUT et DELETE avec un token valide ;
- les réponses d'erreur en cas de token absent ou invalide ;
- les données invalides (HTTP 400) et les produits inexistants (HTTP 404) ;
- le filtre bonus `inStock=true`.

Les captures d'écran des tests sont placées dans le dossier `screenshots/`.

## Sécurité et dépôt Git

- Ne pas versionner `.env`.
- Ne pas versionner `node_modules/`.
- Ne pas publier de vrais mots de passe, clés JWT ou identifiants personnels.
- Conserver `package.json`, `package-lock.json`, `schema.sql` et les captures de tests dans le dépôt.

Le catalogue numérique est prêt pour la mission Orion.
