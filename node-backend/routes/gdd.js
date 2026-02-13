const express = require('express');

const router = express.Router();

const CROP_CONFIG = {
  Rice: { baseTemp: 10, requiredGdd: 1600 },
  Wheat: { baseTemp: 5, requiredGdd: 1400 },
  Maize: { baseTemp: 8, requiredGdd: 1200 },
  Ragi: { baseTemp: 10, requiredGdd: 1100 },
  Tomato: { baseTemp: 10, requiredGdd: 900 },
};

router.post('/calculate', (req, res) => {
  try {
    const { crop, plantingDate, district, gps, farmSize, preferredApmc } = req.body || {};
    if (!crop || !CROP_CONFIG[crop]) {
      return res.status(400).json({ error: 'Unsupported or missing crop.' });
    }
    if (!plantingDate) {
      return res.status(400).json({ error: 'Planting date is required.' });
    }

    const { baseTemp, requiredGdd } = CROP_CONFIG[crop];

    const start = new Date(plantingDate);
    if (Number.isNaN(start.getTime())) {
      return res.status(400).json({ error: 'Invalid planting date.' });
    }

    const today = new Date();
    const days = Math.max(
      0,
      Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
    );

    // Simple synthetic Tmax/Tmin around a mean temperature
    const meanTemp = 26; // °C representative seasonal mean
    const dailyTmax = meanTemp + 4;
    const dailyTmin = meanTemp - 4;
    const dailyGdd = Math.max(0, (dailyTmax + dailyTmin) / 2 - baseTemp);
    const accumulatedGdd = dailyGdd * days;

    const progress = Math.min(100, (accumulatedGdd / requiredGdd) * 100);

    let stage = 'Sowing';
    if (progress >= 20 && progress < 40) stage = 'Vegetative';
    else if (progress >= 40 && progress < 70) stage = 'Flowering';
    else if (progress >= 70 && progress < 90) stage = 'Grain Filling';
    else if (progress >= 90) stage = 'Maturity';

    return res.json({
      crop,
      plantingDate,
      district: district || null,
      gps: gps || null,
      farmSize: farmSize || null,
      preferredApmc: preferredApmc || null,
      daysElapsed: days,
      accumulatedGdd,
      requiredGdd,
      progress: Number(progress.toFixed(1)),
      stage,
      dailyGdd,
      baseTemp,
    });
  } catch (err) {
    console.error('GDD error:', err);
    return res.status(500).json({ error: 'GDD calculation failed.' });
  }
});

module.exports = router;
