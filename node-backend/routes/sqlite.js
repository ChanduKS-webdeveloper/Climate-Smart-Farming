const express = require('express');
const { getDb } = require('../db/sqlite');

const router = express.Router();

function validatePayload(body) {
  const errors = {};
  const name = (body.name || '').trim();
  const crop = (body.crop || '').trim();
  const location = (body.location || '').trim();
  const mobile = (body.mobile || '').trim();
  const notes = typeof body.notes === 'string' ? body.notes.trim() : body.notes || '';

  if (!name || name.length < 3) {
    errors.name = 'Name must be at least 3 characters.';
  }
  if (!crop) {
    errors.crop = 'Crop is required.';
  }
  if (!location) {
    errors.location = 'Location is required.';
  }
  if (!/^\d{10}$/.test(mobile)) {
    errors.mobile = 'Mobile must be exactly 10 digits.';
  }

  return { errors, values: { name, crop, location, mobile, notes } };
}

router.post('/insert', (req, res) => {
  try {
    const { errors, values } = validatePayload(req.body || {});
    if (Object.keys(errors).length) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const db = getDb();
    db.run(
      'INSERT INTO test_form (name, crop, location, mobile, notes) VALUES (?, ?, ?, ?, ?)',
      [values.name, values.crop, values.location, values.mobile, values.notes || null],
      function (err) {
        if (err) {
          console.error('SQLite insert error:', err.message);
          return res
            .status(500)
            .json({ error: 'SQLite error — please check backend.' });
        }
        return res.json({
          id: this.lastID,
          message: 'Details added successfully!',
        });
      }
    );
  } catch (err) {
    console.error('SQLite insert unexpected error:', err.message);
    return res
      .status(500)
      .json({ error: 'SQLite error — please check backend.' });
  }
});

router.get('/get', (_req, res) => {
  try {
    const db = getDb();
    db.all(
      'SELECT id, name, crop, location, mobile, notes FROM test_form ORDER BY id DESC',
      [],
      (err, rows) => {
        if (err) {
          console.error('SQLite fetch error:', err.message);
          return res
            .status(500)
            .json({ error: 'SQLite error — please check backend.' });
        }
        return res.json({ data: rows || [] });
      }
    );
  } catch (err) {
    console.error('SQLite fetch unexpected error:', err.message);
    return res
      .status(500)
      .json({ error: 'SQLite error — please check backend.' });
  }
});

module.exports = router;
