#!/usr/bin/env python3
"""Create researcher account with correct credentials."""

import sqlite3
from werkzeug.security import generate_password_hash
from datetime import datetime

def create_researcher():
    conn = sqlite3.connect('users.db')
    
    # Delete existing researcher account
    conn.execute('DELETE FROM users WHERE email = ?', ('researcher@test.com',))
    
    # Create new researcher account
    password_hash = generate_password_hash('password')
    conn.execute(
        'INSERT INTO users (email, password_hash, role, created_at) VALUES (?, ?, ?, ?)',
        ('researcher@test.com', password_hash, 'researcher', datetime.utcnow().isoformat())
    )
    
    conn.commit()
    
    # Verify
    cur = conn.execute('SELECT email, role FROM users WHERE email = ?', ('researcher@test.com',))
    row = cur.fetchone()
    
    if row:
        print('✅ Researcher account created successfully!')
        print(f'   Email: {row[0]}')
        print(f'   Role: {row[1]}')
        print(f'   Password: password')
    else:
        print('❌ Failed to create researcher account')
    
    conn.close()

if __name__ == '__main__':
    create_researcher()
