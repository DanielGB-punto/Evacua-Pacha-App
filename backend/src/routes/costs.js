const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
  const { from, to, category } = req.query;
  let sql = 'SELECT * FROM costs WHERE 1=1';
  const params = [];

  if (from) { sql += ' AND date >= ?'; params.push(from); }
  if (to) { sql += ' AND date <= ?'; params.push(to); }
  if (category) { sql += ' AND category = ?'; params.push(category); }

  sql += ' ORDER BY date DESC, id DESC';
  const costs = db.prepare(sql).all(...params);
  res.json(costs);
});

router.post('/', (req, res) => {
  const { description, amount, category, date } = req.body;
  if (!description || !amount) {
    return res.status(400).json({ error: 'Descripción y monto son obligatorios' });
  }

  const costDate = date || new Date().toISOString().split('T')[0];
  const result = db.prepare(
    'INSERT INTO costs (description, amount, category, date) VALUES (?, ?, ?, ?)'
  ).run(description, amount, category || 'operativo', costDate);

  const cost = db.prepare('SELECT * FROM costs WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(cost);
});

router.put('/:id', (req, res) => {
  const { description, amount, category, date } = req.body;
  const existing = db.prepare('SELECT * FROM costs WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Costo no encontrado' });

  db.prepare(
    'UPDATE costs SET description = ?, amount = ?, category = ?, date = ? WHERE id = ?'
  ).run(
    description || existing.description,
    amount ?? existing.amount,
    category || existing.category,
    date || existing.date,
    req.params.id
  );

  const cost = db.prepare('SELECT * FROM costs WHERE id = ?').get(req.params.id);
  res.json(cost);
});

router.delete('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM costs WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Costo no encontrado' });

  db.prepare('DELETE FROM costs WHERE id = ?').run(req.params.id);
  res.json({ message: 'Costo eliminado' });
});

module.exports = router;
