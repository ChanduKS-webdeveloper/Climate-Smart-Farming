const express = require('express');

const router = express.Router();

router.get('/fetch', (_req, res) => {
  try {
    const days = 15; // last 10–15 days
    const now = new Date();
    const series = [];

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const raw = 0.45 + Math.sin(i / 4) * 0.18;
      const ndvi = Math.max(-1, Math.min(1, Number(raw.toFixed(2))));
      series.push({
        date: d.toISOString().slice(0, 10),
        ndvi,
      });
    }

    const latest = series[series.length - 1].ndvi;

    let health = 'Moderate';
    if (latest > 0.6) health = 'Healthy';
    else if (latest < 0.3) health = 'Stress';

    return res.json({
      series,
      latest,
      health,
    });
  } catch (err) {
    console.error('NDVI error:', err);
    return res.status(500).json({ error: 'NDVI fetch failed.' });
  }
});

module.exports = router;
