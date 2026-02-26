const fs = require('fs');
const path = require('path');
const express = require('express');
const { mean } = require('../utils/stats');

const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

// Cached stats with file-watcher invalidation
let cachedStats = null;

function invalidateCache() {
  cachedStats = null;
}

// Watch the data file for changes and invalidate cache
fs.watch(DATA_PATH, { persistent: false }, invalidateCache);

function computeStats(items) {
  const prices = items.map(i => i.price);
  return {
    total: items.length,
    averagePrice: mean(prices),
  };
}

// GET /api/stats
router.get('/', async (req, res, next) => {
  try {
    if (cachedStats) {
      return res.json(cachedStats);
    }

    const raw = await fs.promises.readFile(DATA_PATH, 'utf-8');
    const items = JSON.parse(raw);
    cachedStats = computeStats(items);
    res.json(cachedStats);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
