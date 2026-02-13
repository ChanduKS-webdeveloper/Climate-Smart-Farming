const express = require('express');
const { getPool } = require('../db/mysql');

const router = express.Router();

router.post('/insert', async (req, res) => {
  try {
    const { name, crop, location, mobile, notes } = req.body || {};

    if (!name || name.trim().length < 3) {
      return res.status(400).json({ error: 'Name must be at least 3 characters.' });
    }
    if (!crop || !crop.trim()) {
      return res.status(400).json({ error: 'Crop is required.' });
    }
    if (!location || !location.trim()) {
      return res.status(400).json({ error: 'Location is required.' });
    }
    if (!/^\d{10}$/.test(mobile || '')) {
      return res.status(400).json({ error: 'Mobile must be 10 digits.' });
    }

    const pool = getPool();
    await pool.query(
      'INSERT INTO test_form (name, crop, location, mobile, notes) VALUES (?, ?, ?, ?, ?)',
      [name.trim(), crop.trim(), location.trim(), mobile.trim(), notes || null]
    );

    return res.json({ success: true, message: 'Details added successfully!' });
  } catch (err) {
    console.error('MySQL insert error:', err.message);
    if (err.code === 'ECONNREFUSED') {
      return res.status(500).json({
        error: 'MySQL connection failed — please start XAMPP MySQL service.',
      });
    }
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

router.get('/get', async (_req, res) => {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      'SELECT id, name, crop, location, mobile, notes FROM test_form ORDER BY id DESC'
    );
    return res.json({ data: rows });
  } catch (err) {
    console.error('MySQL select error:', err.message);
    if (err.code === 'ECONNREFUSED') {
      return res.status(500).json({
        error: 'MySQL connection failed — please start XAMPP MySQL service.',
      });
    }
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

module.exports = router;
