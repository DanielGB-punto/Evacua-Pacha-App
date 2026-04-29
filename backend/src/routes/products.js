const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
  const products = db.prepare('SELECT * FROM products ORDER BY name').all();
  res.json(products);
});

router.get('/:id', (req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!product) return res.status(404).json({ error: 'Producto no encontrado' });
  res.json(product);
});

router.post('/', (req, res) => {
  const { name, category, purchase_price, sale_price, stock, min_stock } = req.body;
  if (!name) return res.status(400).json({ error: 'El nombre es obligatorio' });

  const result = db.prepare(
    `INSERT INTO products (name, category, purchase_price, sale_price, stock, min_stock)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(name, category || '', purchase_price || 0, sale_price || 0, stock || 0, min_stock || 5);

  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(product);
});

router.put('/:id', (req, res) => {
  const { name, category, purchase_price, sale_price, stock, min_stock } = req.body;

  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Producto no encontrado' });

  db.prepare(
    `UPDATE products SET name = ?, category = ?, purchase_price = ?, sale_price = ?,
     stock = ?, min_stock = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(
    name || existing.name,
    category ?? existing.category,
    purchase_price ?? existing.purchase_price,
    sale_price ?? existing.sale_price,
    stock ?? existing.stock,
    min_stock ?? existing.min_stock,
    req.params.id
  );

  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  res.json(product);
});

router.delete('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Producto no encontrado' });

  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.json({ message: 'Producto eliminado' });
});

module.exports = router;
