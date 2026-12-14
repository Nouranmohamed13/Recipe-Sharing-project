// Recipe Sharing - Express server: serves the front end and the API from one address.
const path = require('path');
const express = require('express');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Middleware ----------
app.use(express.json());

// Logger: prints the method and URL of every request
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()}  ${req.method} ${req.url}`);
  next();
});

// Serve the front-end pages (user side + /admin)
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ---------- Helpers ----------
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// wraps async route handlers so any error becomes a 500 answer
const wrap = fn => (req, res) =>
  fn(req, res).catch(err => {
    console.error(err);
    res.status(500).json({ error: 'Server error: ' + err.message });
  });

const bad = (res, msg) => res.status(400).json({ error: msg });
const notFound = (res, what) => res.status(404).json({ error: what + ' not found' });
const isId = v => /^\d+$/.test(String(v));
const clean = v => (typeof v === 'string' ? v.trim() : v);

// recipe query: one row per recipe with category name and rating of the VISIBLE reviews
const RECIPE_SELECT = `
  SELECT r.id, r.category_id, c.name AS category_name, r.title, r.time_minutes, r.servings, r.image_url,
         ROUND(AVG(CASE WHEN rv.status = 'visible' THEN rv.rating END), 1) AS avg_rating,
         SUM(rv.status = 'visible') AS reviews_count
  FROM recipes r
  JOIN categories c ON c.id = r.category_id
  LEFT JOIN reviews rv ON rv.recipe_id = r.id`;

// ---------- Recipes ----------
// GET /recipes?q=&category=&max_time=&min_rating=&limit=
app.get('/recipes', wrap(async (req, res) => {
  const where = [];
  const params = [];
  if (req.query.q) { where.push('r.title LIKE ?'); params.push('%' + req.query.q + '%'); }
  if (req.query.category) { where.push('r.category_id = ?'); params.push(Number(req.query.category)); }
  if (req.query.max_time) { where.push('r.time_minutes <= ?'); params.push(Number(req.query.max_time)); }
  let sql = RECIPE_SELECT + (where.length ? ' WHERE ' + where.join(' AND ') : '') + ' GROUP BY r.id';
  if (req.query.min_rating) { sql += ' HAVING COALESCE(avg_rating, 0) >= ?'; params.push(Number(req.query.min_rating)); }
  sql += ' ORDER BY r.id DESC';
  if (req.query.limit && isId(req.query.limit)) sql += ' LIMIT ' + Number(req.query.limit);
  const [rows] = await db.query(sql, params);
  res.json(rows);
}));

app.get('/recipes/:id', wrap(async (req, res) => {
  const [rows] = await db.query(RECIPE_SELECT + ' WHERE r.id = ? GROUP BY r.id', [req.params.id]);
  if (!rows.length) return notFound(res, 'Recipe');
  res.json(rows[0]);
}));

// EXTRA: ingredients of one recipe with amounts
app.get('/recipes/:id/ingredients', wrap(async (req, res) => {
  const [rec] = await db.query('SELECT id FROM recipes WHERE id = ?', [req.params.id]);
  if (!rec.length) return notFound(res, 'Recipe');
  const [rows] = await db.query(
    `SELECT i.id AS ingredient_id, i.name, ri.amount
     FROM recipe_ingredients ri JOIN ingredients i ON i.id = ri.ingredient_id
     WHERE ri.recipe_id = ? ORDER BY i.name`, [req.params.id]);
  res.json(rows);
}));

// ===== ATEF: checkRecipe + POST/PUT/DELETE recipes (original lines 78-174) =====

// ---------- Ingredients (list used by the admin "add ingredients" feature) ----------
app.get('/ingredients', wrap(async (req, res) => {
  const [rows] = await db.query('SELECT id, name FROM ingredients ORDER BY name');
  res.json(rows);
}));

app.post('/ingredients', wrap(async (req, res) => {
  const name = clean((req.body || {}).name);
  if (!name) return bad(res, 'Ingredient name is required');
  const [dup] = await db.query('SELECT id FROM ingredients WHERE name = ?', [name]);
  if (dup.length) return bad(res, 'This ingredient already exists');
  const [r] = await db.query('INSERT INTO ingredients (name) VALUES (?)', [name]);
  res.status(201).json({ id: r.insertId, name, message: 'Ingredient added' });
}));

// ===== DEMIANA: reviews, categories, messages (original lines 190-314) =====

// ===== ATEF: stats (original lines 315-334) =====

// ---------- Unknown routes ----------
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler: bad JSON body -> 400 instead of a crash page
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body' });
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

app.listen(PORT, () => {
  console.log(`Recipe Sharing is running on http://localhost:${PORT}`);
});
