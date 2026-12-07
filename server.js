const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('./db');
require('dotenv').config();

const app = express();
const PORT = 3000;

app.use(express.json());

const PRODUCT_API_SIGNATURE = "PM-2026-ORION-47";

// Fonction demandée dans le sujet
function calculateOrionStock(quantity) {
    return quantity * 17;
}

// Vérification des données d'un produit
function validateProduct(data) {
    const { name, price, quantity } = data;

    if (typeof name !== 'string' || name.trim() === '') {
        return 'Le nom doit être une chaîne non vide.';
    }

    if (
        typeof price !== 'number' ||
        !Number.isFinite(price) ||
        price <= 0
    ) {
        return 'Le prix doit être un nombre strictement positif.';
    }

    if (
        quantity !== undefined &&
        (!Number.isInteger(quantity) || quantity < 0)
    ) {
        return 'La quantité doit être un entier positif ou nul.';
    }

    return null;
}

// Middleware d'authentification JWT
function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            message: 'Authentification requise.'
        });
    }

    jwt.verify(token, process.env.JWT_SECRET, (error, user) => {
        if (error) {
            return res.status(403).json({
                message: 'Token invalide ou expiré.'
            });
        }

        req.user = user;
        next();
    });
}

// Connexion utilisateur
app.post('/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: 'Email et mot de passe obligatoires.'
            });
        }

        const [users] = await db.query(
            'SELECT * FROM users WHERE email = ?',
            [email.trim()]
        );

        if (users.length === 0) {
            return res.status(401).json({
                message: 'Identifiants incorrects.'
            });
        }

        const user = users[0];

        const passwordValid = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordValid) {
            return res.status(401).json({
                message: 'Identifiants incorrects.'
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                username: user.username
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || '2h'
            }
        );

        res.status(200).json({
            message: 'Connexion réussie.',
            token
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// GET : afficher tous les produits
// Bonus : filtre des produits en stock
app.get('/products', async (req, res) => {
    try {
        let sql = 'SELECT * FROM products';
        const params = [];

        if (req.query.inStock === 'true') {
            sql += ' WHERE quantity > ?';
            params.push(0);
        }

        const [products] = await db.query(sql, params);

        res.status(200).json(products);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// GET : afficher un produit par son ID
app.get('/products/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Identifiant invalide.'
            });
        }

        const [products] = await db.query(
            'SELECT * FROM products WHERE id = ?',
            [id]
        );

        if (products.length === 0) {
            return res.status(404).json({
                message: 'Produit introuvable.'
            });
        }

        res.status(200).json(products[0]);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// POST : ajouter un produit (protégé)
app.post('/products', authenticateToken, async (req, res) => {
    try {
        const validationError = validateProduct(req.body);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const { name, description, price, quantity = 0 } = req.body;

        const [result] = await db.query(
            `INSERT INTO products (name, description, price, quantity)
             VALUES (?, ?, ?, ?)`,
            [name.trim(), description ?? null, price, quantity]
        );

        res.status(201).json({
            message: 'Produit créé.',
            id: result.insertId,
            name: name.trim(),
            description: description ?? null,
            price,
            quantity
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// PUT : modifier un produit (protégé)
app.put('/products/:id', authenticateToken, async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Identifiant invalide.'
            });
        }

        const validationError = validateProduct(req.body);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const { name, description, price, quantity = 0 } = req.body;

        const [result] = await db.query(
            `UPDATE products
             SET name = ?, description = ?, price = ?, quantity = ?
             WHERE id = ?`,
            [name.trim(), description ?? null, price, quantity, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Produit introuvable.'
            });
        }

        res.status(200).json({
            message: 'Produit modifié.'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// DELETE : supprimer un produit (protégé)
app.delete('/products/:id', authenticateToken, async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Identifiant invalide.'
            });
        }

        const [result] = await db.query(
            'DELETE FROM products WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Produit introuvable.'
            });
        }

        res.status(200).json({
            message: 'Produit supprimé.'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// Route inconnue
app.use((req, res) => {
    res.status(404).json({
        message: 'Route introuvable.'
    });
});

app.listen(PORT, () => {
    console.log('Product Manager API - Orion Engine v1.7');
});