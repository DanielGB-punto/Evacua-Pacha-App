const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/summary', (req, res) => {
  const { from, to } = req.query;
  let dateFilter = '';
  const params = [];

  if (from) { dateFilter += ' AND date >= ?'; params.push(from); }
  if (to) { dateFilter += ' AND date <= ?'; params.push(to); }

  const totalIncome = db.prepare(
    `SELECT COALESCE(SUM(total), 0) as total FROM sales WHERE 1=1 ${dateFilter}`
  ).get(...params).total;

  const totalCosts = db.prepare(
    `SELECT COALESCE(SUM(amount), 0) as total FROM costs WHERE 1=1 ${dateFilter}`
  ).get(...params).total;

  const totalProductCosts = db.prepare(
    `SELECT COALESCE(SUM(amount), 0) as total FROM costs WHERE category = 'producto' ${dateFilter}`
  ).get(...params).total;

  const totalOperativeCosts = db.prepare(
    `SELECT COALESCE(SUM(amount), 0) as total FROM costs WHERE category = 'operativo' ${dateFilter}`
  ).get(...params).total;

  const totalSalesCount = db.prepare(
    `SELECT COUNT(*) as count FROM sales WHERE 1=1 ${dateFilter}`
  ).get(...params).count;

  const netProfit = totalIncome - totalCosts;

  res.json({
    total_income: totalIncome,
    total_costs: totalCosts,
    total_product_costs: totalProductCosts,
    total_operative_costs: totalOperativeCosts,
    net_profit: netProfit,
    total_sales_count: totalSalesCount,
    profit_margin: totalIncome > 0 ? ((netProfit / totalIncome) * 100).toFixed(1) : 0
  });
});

router.get('/sales-by-period', (req, res) => {
  const { period = 'daily', from, to } = req.query;
  let dateFormat;
  switch (period) {
    case 'monthly': dateFormat = '%Y-%m'; break;
    case 'weekly': dateFormat = '%Y-W%W'; break;
    default: dateFormat = '%Y-%m-%d';
  }

  let dateFilter = '';
  const params = [];
  if (from) { dateFilter += ' AND date >= ?'; params.push(from); }
  if (to) { dateFilter += ' AND date <= ?'; params.push(to); }

  const data = db.prepare(`
    SELECT strftime('${dateFormat}', date) as period,
           SUM(total) as total_sales,
           COUNT(*) as num_sales
    FROM sales WHERE 1=1 ${dateFilter}
    GROUP BY period ORDER BY period
  `).all(...params);

  res.json(data);
});

router.get('/costs-distribution', (req, res) => {
  const { from, to } = req.query;
  let dateFilter = '';
  const params = [];
  if (from) { dateFilter += ' AND date >= ?'; params.push(from); }
  if (to) { dateFilter += ' AND date <= ?'; params.push(to); }

  const data = db.prepare(`
    SELECT category, SUM(amount) as total, COUNT(*) as count
    FROM costs WHERE 1=1 ${dateFilter}
    GROUP BY category ORDER BY total DESC
  `).all(...params);

  res.json(data);
});

router.get('/profit-trend', (req, res) => {
  const { period = 'monthly' } = req.query;
  let dateFormat;
  switch (period) {
    case 'daily': dateFormat = '%Y-%m-%d'; break;
    case 'weekly': dateFormat = '%Y-W%W'; break;
    default: dateFormat = '%Y-%m';
  }

  const salesData = db.prepare(`
    SELECT strftime('${dateFormat}', date) as period, SUM(total) as income
    FROM sales GROUP BY period
  `).all();

  const costsData = db.prepare(`
    SELECT strftime('${dateFormat}', date) as period, SUM(amount) as costs
    FROM costs GROUP BY period
  `).all();

  const costsMap = {};
  costsData.forEach(c => { costsMap[c.period] = c.costs; });

  const periods = new Set([
    ...salesData.map(s => s.period),
    ...costsData.map(c => c.period)
  ]);

  const salesMap = {};
  salesData.forEach(s => { salesMap[s.period] = s.income; });

  const trend = Array.from(periods).sort().map(p => ({
    period: p,
    income: salesMap[p] || 0,
    costs: costsMap[p] || 0,
    profit: (salesMap[p] || 0) - (costsMap[p] || 0)
  }));

  res.json(trend);
});

router.get('/top-products', (req, res) => {
  const { limit = 10, from, to } = req.query;
  let dateFilter = '';
  const params = [];
  if (from) { dateFilter += ' AND s.date >= ?'; params.push(from); }
  if (to) { dateFilter += ' AND s.date <= ?'; params.push(to); }

  const data = db.prepare(`
    SELECT p.name, SUM(s.quantity) as total_quantity, SUM(s.total) as total_revenue
    FROM sales s JOIN products p ON s.product_id = p.id
    WHERE 1=1 ${dateFilter}
    GROUP BY p.id ORDER BY total_revenue DESC LIMIT ?
  `).all(...params, parseInt(limit));

  res.json(data);
});

router.get('/alerts', (req, res) => {
  const alerts = [];

  const lowStock = db.prepare(
    'SELECT id, name, stock, min_stock FROM products WHERE stock <= min_stock AND stock > 0'
  ).all();
  lowStock.forEach(p => {
    alerts.push({
      type: 'warning',
      title: 'Stock bajo',
      message: `${p.name}: quedan ${p.stock} unidades (mínimo: ${p.min_stock})`
    });
  });

  const outOfStock = db.prepare(
    'SELECT id, name FROM products WHERE stock = 0'
  ).all();
  outOfStock.forEach(p => {
    alerts.push({
      type: 'danger',
      title: 'Sin stock',
      message: `${p.name}: sin unidades disponibles`
    });
  });

  const today = new Date().toISOString().split('T')[0];
  const firstDayMonth = today.substring(0, 7) + '-01';
  const monthSummary = db.prepare(`
    SELECT COALESCE(SUM(total), 0) as income FROM sales WHERE date >= ?
  `).get(firstDayMonth);
  const monthCosts = db.prepare(`
    SELECT COALESCE(SUM(amount), 0) as costs FROM costs WHERE date >= ?
  `).get(firstDayMonth);

  if (monthCosts.costs > monthSummary.income && monthSummary.income > 0) {
    alerts.push({
      type: 'danger',
      title: 'Costos superan ingresos',
      message: `Este mes: ingresos $${monthSummary.income.toFixed(2)} vs costos $${monthCosts.costs.toFixed(2)}`
    });
  }

  res.json(alerts);
});

module.exports = router;
