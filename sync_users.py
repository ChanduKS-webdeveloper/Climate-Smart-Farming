import sqlite3
from werkzeug.security import generate_password_hash
from datetime import datetime
import os

db_path = 'backend/users.db'
if not os.path.exists('backend'):
    os.makedirs('backend')

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

# Ensure table exists
cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('farmer', 'researcher', 'guest')),
        created_at TEXT NOT NULL
    )
""")

email = 'researcher@test.com'
pwd = 'research123'
role = 'researcher'
hashed = generate_password_hash(pwd)

cursor.execute('DELETE FROM users WHERE email=?', (email,))
cursor.execute('INSERT INTO users (email, password_hash, role, created_at) VALUES (?, ?, ?, ?)', 
              (email, hashed, role, datetime.utcnow().isoformat()))

conn.commit()
conn.close()
print(f"Researcher {email} synchronized to {db_path}")
