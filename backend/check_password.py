import sqlite3
from werkzeug.security import generate_password_hash, check_password_hash

# Connect to database
conn = sqlite3.connect('users.db')

# Check current researcher account
cur = conn.execute('SELECT id, email, password_hash FROM users WHERE email=?', ('researcher@test.com',))
row = cur.fetchone()

if row:
    print(f"Found researcher account:")
    print(f"  ID: {row[0]}")
    print(f"  Email: {row[1]}")
    
    # Test current password
    current_hash = row[2]
    test_passwords = ['password', 'research123', 'researcher', 'test']
    
    print(f"\nTesting passwords:")
    for pwd in test_passwords:
        result = check_password_hash(current_hash, pwd)
        print(f"  '{pwd}': {'✓ CORRECT' if result else '✗ wrong'}")
    
    # Reset to 'password'
    print(f"\nResetting password to 'password'...")
    new_hash = generate_password_hash('password')
    conn.execute('UPDATE users SET password_hash=? WHERE email=?', (new_hash, 'researcher@test.com'))
    conn.commit()
    
    # Verify
    cur2 = conn.execute('SELECT password_hash FROM users WHERE email=?', ('researcher@test.com',))
    new_row = cur2.fetchone()
    if check_password_hash(new_row[0], 'password'):
        print("✅ Password successfully reset to 'password'")
    else:
        print("❌ Password reset failed")
else:
    print("❌ No researcher account found!")

conn.close()
