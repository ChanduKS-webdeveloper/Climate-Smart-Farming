const express = require('express');
const bcrypt = require('bcrypt');
const {
  initAuthTables,
  validateFarmerPayload,
  validateResearcherSignup,
  createResearcher,
  getResearcherByEmail,
  createFarmer,
  getFarmerByNameAndAadhaar,
} = require('../db/auth');

const router = express.Router();

// Routes for farmer and researcher authentication

router.post('/farmer/signup', async (req, res) => {
  try {
    const { errors, values } = validateFarmerPayload(req.body || {});
    if (Object.keys(errors).length) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    try {
      const result = await createFarmer(values);
      return res.status(201).json({ id: result.id, name: values.name });
    } catch (err) {
      if (err && err.message && err.message.includes('UNIQUE')) {
        return res.status(400).json({
          error: 'A farmer with the same name and Aadhaar last 4 digits already exists.',
        });
      }
      console.error('Farmer signup error:', err.message);
      return res.status(500).json({ error: 'Farmer signup failed.' });
    }
  } catch (err) {
    console.error('Farmer signup unexpected error:', err.message);
    return res.status(500).json({ error: 'Farmer signup failed.' });
  }
});

router.post('/farmer/login', async (req, res) => {
  try {
    const name = (req.body.name || '').trim();
    const aadhaarLast4 = String(req.body.aadhaar_last4 || req.body.aadhaarLast4 || '').trim();
    const emojiPattern = Array.isArray(req.body.emoji_pattern)
      ? req.body.emoji_pattern
      : req.body.emojiPattern || [];

    if (!name || !/^\d{4}$/.test(aadhaarLast4) || !Array.isArray(emojiPattern) || emojiPattern.length !== 4) {
      return res.status(400).json({ error: 'Invalid credentials.' });
    }

    const farmer = await getFarmerByNameAndAadhaar(name, aadhaarLast4);
    if (!farmer) {
      return res.status(401).json({ error: 'Farmer not found or Aadhaar does not match.' });
    }

    const storedPattern = (() => {
      try {
        return JSON.parse(farmer.emoji_pattern_json || '[]');
      } catch {
        return [];
      }
    })();

    if (JSON.stringify(storedPattern) !== JSON.stringify(emojiPattern)) {
      return res.status(401).json({ error: 'Emoji pattern does not match.' });
    }

    return res.json({
      id: farmer.id,
      name: farmer.name,
      role: 'farmer',
    });
  } catch (err) {
    console.error('Farmer login error:', err.message);
    return res.status(500).json({ error: 'Farmer login failed.' });
  }
});

router.post('/researcher/signup', async (req, res) => {
  try {
    const { errors, values } = validateResearcherSignup(req.body || {});
    if (Object.keys(errors).length) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const existing = await getResearcherByEmail(values.email);
    if (existing) {
      return res.status(400).json({ error: 'Email already registered.' });
    }

    const result = await createResearcher(values);
    return res.status(201).json({ id: result.id, email: values.email, role: 'researcher' });
  } catch (err) {
    console.error('Researcher signup error:', err.message);
    return res.status(500).json({ error: 'Researcher signup failed.' });
  }
});

router.post('/researcher/login', async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const researcher = await getResearcherByEmail(email);
    if (!researcher) {
      return res.status(401).json({ error: 'Researcher with this email does not exist.' });
    }

    const ok = await bcrypt.compare(password, researcher.password_hash);
    if (!ok) {
      return res.status(401).json({ error: 'Incorrect password.' });
    }

    return res.json({
      id: researcher.id,
      name: researcher.name,
      email: researcher.email,
      role: 'researcher',
    });
  } catch (err) {
    console.error('Researcher login error:', err.message);
    return res.status(500).json({ error: 'Researcher login failed.' });
  }
});

module.exports = router;
