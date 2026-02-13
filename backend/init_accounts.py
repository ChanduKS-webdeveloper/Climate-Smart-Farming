#!/usr/bin/env python3
"""Initialize database and create test accounts."""

from db import init_db, create_user, get_user_by_email
from werkzeug.security import generate_password_hash

def setup():
    # Initialize database
    print("Initializing database...")
    init_db()
    
    # Create researcher account
    print("Creating researcher account...")
    email = 'researcher@test.com'
    existing = get_user_by_email(email)
    
    if existing:
        print(f"✅ Researcher account already exists: {email}")
    else:
        password_hash = generate_password_hash('password')
        create_user(email, password_hash, 'researcher')
        print(f"✅ Researcher account created: {email}")
    
    # Create farmer account
    print("Creating farmer account...")
    email = 'farmer@test.com'
    existing = get_user_by_email(email)
    
    if existing:
        print(f"✅ Farmer account already exists: {email}")
    else:
        password_hash = generate_password_hash('password')
        create_user(email, password_hash, 'farmer')
        print(f"✅ Farmer account created: {email}")
    
    print("\n" + "="*50)
    print("LOGIN CREDENTIALS:")
    print("="*50)
    print("Researcher: researcher@test.com / password")
    print("Farmer: farmer@test.com / password")
    print("="*50)

if __name__ == '__main__':
    setup()
