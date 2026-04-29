const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
  const { from, to, product_id, client_id } = req.query;
  let sql = `
    SELECT s.*, p.name as product_name, c.name as client_name
    FROM sales s
    JOIN products p ON s.product_id = p.id
    LEFT JOIN clients c ON s.client_id = c.id
    WHERE 1=1
  `;
  const params = [];

  if (from) { sql += ' AND s.date >= ?'; params.push(from); }
  if (to) { sql += ' AND s.date <= ?'; params.push(to); }
  if (product_id) { sql += ' AND s.product_id = ?'; params.push(product_id); }
  if (client_id) { sql += ' AND s.client_id = ?'; params.push(client_id); }

  sql += ' ORDER BY s.date DESC, s.id DESC';
  const sales = db.prepare(sql).all(...params);
  res.json(sales);
});

router.post('/', (req, res) => {
  const { product_id, client_id, quantity, unit_price, date } = req.body;
  if (!product_id || !quantity) {
    return res.status(400).json({ error: 'Producto y cantidad son obligatorios' });
  }

  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(product_id);
  if (!product) return res.status(404).json({ error: 'Producto no encontrado' });
  if (product.stock < quantity) {
    return res.status(400).json({ error: `Stock insuficiente. Disponible: ${product.stock}` });
  }

  const price = unit_price || product.sale_price;
  const total = price * quantity;
  const saleDate = date || new Date().toISOString().split('T')[0];

  const insertSale = db.transaction(() => {
    const result = db.prepare(
      `INSERT INTO sales (product_id, client_id, quantity, unit_price, total, date)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(product_id, client_id || null, quantity, price, total, saleDate);

    db.prepare('UPDATE products SET stock = stock - ?, updated_at = datetime(\'now\') WHERE id = ?')
      .run(quantity, product_id);

    return result;
  });

  const result = insertSale();
  const sale = db.prepare(`
    SELECT s.*, p.name as product_name, c.name as client_name
    FROM sales s
    JOIN products p ON s.product_id = p.id
    LEFT JOIN clients c ON s.client_id = c.id
    WHERE s.id = ?
  `).get(result.lastInsertRowid);

  res.status(201).json(sale);
});

router.delete('/:id', (req, res) => {
  const sale = db.prepare('SELECT * FROM sales WHERE id = ?').get(req.params.id);
  if (!sale) return res.status(404).json({ error: 'Venta no encontrada' });

  const deleteSale = db.transaction(() => {
    db.prepare('UPDATE products SET stock = stock + ?, updated_at = datetime(\'now\') WHERE id = ?')
      .run(sale.quantity, sale.product_id);
    db.prepare('DELETE FROM sales WHERE id = ?').run(req.params.id);
  });

  deleteSale();
  res.json({ message: 'Venta eliminada y stock restaurado' });
});

module.exports = router;
