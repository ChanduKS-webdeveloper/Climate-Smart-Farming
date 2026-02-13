const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// Database lives inside the Python backend directory as required
const DB_PATH = path.resolve(__dirname, '../../backend/farmer_app.db');

let db;

function initSqlite() {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        console.error('Failed to open SQLite DB:', err.message);
        return reject(err);
      }

      db.run(
        `CREATE TABLE IF NOT EXISTS test_form (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          crop TEXT NOT NULL,
          location TEXT NOT NULL,
          mobile TEXT NOT NULL,
          notes TEXT
        )`,
        (tableErr) => {
          if (tableErr) {
            console.error('Failed to ensure test_form table:', tableErr.message);
            return reject(tableErr);
          }
          console.log('SQLite initialized at', DB_PATH, 'with test_form table');
          resolve();
        }
      );
    });
  });
}

function getDb() {
  if (!db) {
    throw new Error('SQLite DB not initialized. Call initSqlite() first.');
  }
  return db;
}

module.exports = { initSqlite, getDb, DB_PATH };
