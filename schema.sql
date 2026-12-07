-- Product Manager API - Orion
-- Base de donnees et tables

CREATE DATABASE IF NOT EXISTS product_manager
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE product_manager;

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT NULL,
  price DECIMAL(10,2) NOT NULL,
  quantity INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL
);

-- Produit de demonstration demande dans le sujet.
INSERT INTO products (name, description, price, quantity)
SELECT 'Clavier Nebula X47', 'Clavier de demonstration Orion', 47.83, 17
WHERE NOT EXISTS (
  SELECT 1 FROM products WHERE name = 'Clavier Nebula X47'
);

-- IMPORTANT : remplacez le texte REMPLACER_PAR_LE_HASH_BCRYPT par le hash
-- bcrypt genere pour le mot de passe de demonstration avant d'executer ce script.
-- Exemple de commande : node -e 'require("bcrypt").hash("OrionTest2026!", 10).then(console.log)'
INSERT INTO users (username, email, password_hash)
VALUES (
  'catalogue_orion',
  'orion47@example.com',
  '$2b$10$I8kDuzkBuZYkY8mC6QCTVuZ5K9Z.w.fjJNQ/5iNkJ.6qXGcwbeoXe'
)
ON DUPLICATE KEY UPDATE
  email = VALUES(email),
  password_hash = VALUES(password_hash);
