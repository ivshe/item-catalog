const path = require('path');
const fs = require('fs/promises');
const express = require('express');

const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

// Utility to read data (async)
async function readData() {
  const raw = await fs.readFile(DATA_PATH, 'utf-8');
  return JSON.parse(raw);
}

// GET /api/items
router.get('/', async (req, res, next) => {
  try {
    const data = await readData();
    const { q, page = 1, limit = 20 } = req.query;
    let results = data;

    if (q) {
      const query = q.toLowerCase();
      results = results.filter(item => item.name.toLowerCase().includes(query));
    }

    const total = results.length;
    const pageNum = Math.max(1, parseInt(page));
    const pageSize = Math.max(1, Math.min(100, parseInt(limit)));
    const totalPages = Math.ceil(total / pageSize);
    const start = (pageNum - 1) * pageSize;
    const paginatedResults = results.slice(start, start + pageSize);

    res.json({
      data: paginatedResults,
      page: pageNum,
      limit: pageSize,
      total,
      totalPages,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/items/:id
router.get('/:id', async (req, res, next) => {
  try {
    const data = await readData();
    const item = data.find(i => i.id === parseInt(req.params.id));
    if (!item) {
      const err = new Error('Item not found');
      err.status = 404;
      throw err;
    }
    res.json(item);
  } catch (err) {
    next(err);
  }
});

// POST /api/items
router.post('/', async (req, res, next) => {
  try {
    const { name, category, price, image } = req.body;

    // Validate required fields
    const errors = [];
    if (!name || typeof name !== 'string' || !name.trim()) {
      errors.push('name is required and must be a non-empty string');
    }
    if (!category || typeof category !== 'string' || !category.trim()) {
      errors.push('category is required and must be a non-empty string');
    }
    if (price == null || typeof price !== 'number' || price < 0) {
      errors.push('price is required and must be a non-negative number');
    }
    if (errors.length) {
      return res.status(400).json({ errors });
    }

    const item = { name: name.trim(), category: category.trim(), price };
    if (image) item.image = image;

    const data = await readData();
    item.id = Date.now();
    data.push(item);
    await fs.writeFile(DATA_PATH, JSON.stringify(data, null, 2));
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
