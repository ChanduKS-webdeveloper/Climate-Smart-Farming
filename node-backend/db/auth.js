const bcrypt = require('bcrypt');
const { getDb } = require('./sqlite');

const SALT_ROUNDS = 10;

function initAuthTables() {
  return new Promise((resolve, reject) => {
    const db = getDb();

    db.serialize(() => {
      db.run(
        `CREATE TABLE IF NOT EXISTS farmers (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          district TEXT NOT NULL,
          taluk TEXT NOT NULL,
          village TEXT NOT NULL,
          farm_size REAL,
          primary_crop TEXT,
          irrigation_type TEXT,
          soil_type TEXT,
          aadhaar_last4 TEXT NOT NULL,
          mobile TEXT,
          emoji_pattern_json TEXT NOT NULL,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP,
          updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(name, aadhaar_last4)
        )`,
        (err) => {
          if (err) {
            console.error('Failed to ensure farmers table:', err.message);
            return reject(err);
          }
        }
      );

      db.run(
        `CREATE TABLE IF NOT EXISTS researchers (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT NOT NULL UNIQUE,
          password_hash TEXT NOT NULL,
          institution TEXT NOT NULL,
          designation TEXT NOT NULL,
          research_area TEXT NOT NULL,
          orcid TEXT,
          access_code TEXT,
          mobile TEXT,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP,
          updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )`,
        (err) => {
          if (err) {
            console.error('Failed to ensure researchers table:', err.message);
            return reject(err);
          }
          resolve();
        }
      );
    });
  });
}

function validateFarmerPayload(body) {
  const errors = {};
  const name = (body.name || '').trim();
  const district = (body.district || '').trim();
  const taluk = (body.taluk || '').trim();
  const village = (body.village || '').trim();
  const farmSize = Number(body.farm_size || body.farmSize || 0) || null;
  const primaryCrop = (body.primary_crop || body.primaryCrop || '').trim();
  const irrigationType = (body.irrigation_type || body.irrigationType || '').trim();
  const soilType = (body.soil_type || body.soilType || '').trim();
  const aadhaarLast4 = String(body.aadhaar_last4 || body.aadhaarLast4 || '').trim();
  const mobile = (body.mobile || '').trim();
  const emojiPattern = Array.isArray(body.emoji_pattern) ? body.emoji_pattern : body.emojiPattern || [];
  const confirmEmojiPattern = Array.isArray(body.confirm_emoji_pattern)
    ? body.confirm_emoji_pattern
    : body.confirmEmojiPattern || [];

  if (!name) errors.name = 'Name is required.';
  if (!district) errors.district = 'District is required.';
  if (!taluk) errors.taluk = 'Taluk is required.';
  if (!village) errors.village = 'Village / Hobli is required.';
  if (!primaryCrop) errors.primary_crop = 'Primary crop is required.';
  if (!irrigationType) errors.irrigation_type = 'Irrigation type is required.';
  if (!soilType) errors.soil_type = 'Soil type is required.';

  if (!/^\d{4}$/.test(aadhaarLast4)) {
    errors.aadhaar_last4 = 'Aadhaar last 4 digits must be exactly 4 digits.';
  }

  if (!Array.isArray(emojiPattern) || emojiPattern.length !== 4) {
    errors.emoji_pattern = 'Emoji pattern must contain exactly 4 emojis.';
  }

  if (JSON.stringify(emojiPattern) !== JSON.stringify(confirmEmojiPattern)) {
    errors.confirm_emoji_pattern = 'Emoji patterns do not match.';
  }

  return {
    errors,
    values: {
      name,
      district,
      taluk,
      village,
      farm_size: farmSize,
      primary_crop: primaryCrop,
      irrigation_type: irrigationType,
      soil_type: soilType,
      aadhaar_last4: aadhaarLast4,
      mobile,
      emoji_pattern_json: JSON.stringify(emojiPattern),
    },
  };
}

function validateResearcherSignup(body) {
  const errors = {};
  const name = (body.name || '').trim();
  const email = (body.email || '').trim().toLowerCase();
  const password = body.password || '';
  const confirmPassword = body.confirmPassword || body.confirm_password || '';
  const institution = (body.institution || body.organization || body.organisation || '').trim();
  const designation = (body.designation || '').trim();
  const researchArea = (body.research_area || body.researchArea || '').trim();
  const orcid = (body.orcid || body.researcherId || '').trim();
  const accessCode = (body.access_code || body.accessCode || '').trim();
  const mobile = (body.mobile || '').trim();

  if (!name) errors.name = 'Name is required.';
  if (!email || !email.includes('@')) errors.email = 'Valid email is required.';

  if (!password || password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
    errors.password = 'Password must be at least 8 characters and include upper, lower, and a digit.';
  }

  if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (!institution) errors.institution = 'Institution / Organization is required.';
  if (!designation) errors.designation = 'Designation is required.';
  if (!researchArea) errors.research_area = 'Research area is required.';

  return {
    errors,
    values: {
      name,
      email,
      password,
      institution,
      designation,
      research_area: researchArea,
      orcid,
      access_code: accessCode,
      mobile,
    },
  };
}

async function createResearcher(values) {
  const db = getDb();
  const passwordHash = await bcrypt.hash(values.password, SALT_ROUNDS);

  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO researchers (
        name, email, password_hash, institution, designation, research_area, orcid, access_code, mobile
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        values.name,
        values.email,
        passwordHash,
        values.institution,
        values.designation,
        values.research_area,
        values.orcid || null,
        values.access_code || null,
        values.mobile || null,
      ],
      function (err) {
        if (err) return reject(err);
        resolve({ id: this.lastID });
      }
    );
  });
}

function getResearcherByEmail(email) {
  const db = getDb();
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM researchers WHERE email = ?', [email], (err, row) => {
      if (err) return reject(err);
      resolve(row || null);
    });
  });
}

function createFarmer(values) {
  const db = getDb();
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO farmers (
        name, district, taluk, village, farm_size, primary_crop, irrigation_type, soil_type,
        aadhaar_last4, mobile, emoji_pattern_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        values.name,
        values.district,
        values.taluk,
        values.village,
        values.farm_size,
        values.primary_crop,
        values.irrigation_type,
        values.soil_type,
        values.aadhaar_last4,
        values.mobile || null,
        values.emoji_pattern_json,
      ],
      function (err) {
        if (err) return reject(err);
        resolve({ id: this.lastID });
      }
    );
  });
}

function getFarmerByNameAndAadhaar(name, aadhaarLast4) {
  const db = getDb();
  return new Promise((resolve, reject) => {
    db.get(
      'SELECT * FROM farmers WHERE name = ? AND aadhaar_last4 = ?',
      [name.trim(), String(aadhaarLast4).trim()],
      (err, row) => {
        if (err) return reject(err);
        resolve(row || null);
      }
    );
  });
}

module.exports = {
  initAuthTables,
  validateFarmerPayload,
  validateResearcherSignup,
  createResearcher,
  getResearcherByEmail,
  createFarmer,
  getFarmerByNameAndAadhaar,
};
