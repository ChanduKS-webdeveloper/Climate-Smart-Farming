"""
Database Demonstration Script for VTU Viva
Shows all databases with formatted output
"""

import sqlite3
from tabulate import tabulate
import os

def show_farmers_db():
    """Display farmer database contents"""
    print("\n" + "="*80)
    print("FARMER DATABASE (farmer_app.db)")
    print("="*80)
    
    db_path = 'backend/farmer_app.db'
    if not os.path.exists(db_path):
        print(f"❌ Database not found: {db_path}")
        return
    
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Show tables
    print("\n📋 TABLES:")
    tables = cursor.execute(
        "SELECT name FROM sqlite_master WHERE type='table'"
    ).fetchall()
    for table in tables:
        print(f"  - {table[0]}")
    
    # Show farmers table
    print("\n👨‍🌾 FARMERS TABLE (Sample Data):")
    cursor.execute("SELECT id, name, district, taluk, primary_crop, farm_size FROM farmers LIMIT 5")
    farmers = cursor.fetchall()
    
    if farmers:
        columns = ['ID', 'Name', 'District', 'Taluk', 'Primary Crop', 'Farm Size']
        print(tabulate(farmers, headers=columns, tablefmt='grid'))
    else:
        print("  No data found. Run init_accounts.py to create sample data.")
    
    # Statistics
    print("\n📊 STATISTICS:")
    total = cursor.execute("SELECT COUNT(*) FROM farmers").fetchone()[0]
    print(f"  Total Farmers: {total}")
    
    if total > 0:
        # By district
        print("\n  Farmers by District:")
        districts = cursor.execute(
            "SELECT district, COUNT(*) as count FROM farmers GROUP BY district ORDER BY count DESC LIMIT 5"
        ).fetchall()
        for district, count in districts:
            print(f"    {district}: {count}")
        
        # By crop
        print("\n  Farmers by Primary Crop:")
        crops = cursor.execute(
            "SELECT primary_crop, COUNT(*) as count FROM farmers GROUP BY primary_crop ORDER BY count DESC"
        ).fetchall()
        for crop, count in crops:
            print(f"    {crop}: {count}")
    
    conn.close()

def show_researchers_db():
    """Display researcher database contents"""
    print("\n" + "="*80)
    print("RESEARCHER DATABASE (climate.db)")
    print("="*80)
    
    db_path = 'node-backend/db/climate.db'
    if not os.path.exists(db_path):
        print(f"❌ Database not found: {db_path}")
        return
    
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Show tables
    print("\n📋 TABLES:")
    tables = cursor.execute(
        "SELECT name FROM sqlite_master WHERE type='table'"
    ).fetchall()
    for table in tables:
        print(f"  - {table[0]}")
    
    # Show researchers table
    print("\n👨‍🔬 RESEARCHERS TABLE (Sample Data):")
    cursor.execute("SELECT id, name, email, institution, designation FROM researchers LIMIT 5")
    researchers = cursor.fetchall()
    
    if researchers:
        columns = ['ID', 'Name', 'Email', 'Institution', 'Designation']
        print(tabulate(researchers, headers=columns, tablefmt='grid'))
    else:
        print("  No data found.")
    
    # Statistics
    total = cursor.execute("SELECT COUNT(*) FROM researchers").fetchone()[0]
    print(f"\n📊 Total Researchers: {total}")
    
    if total > 0:
        # By designation
        print("\n  Researchers by Designation:")
        designations = cursor.execute(
            "SELECT designation, COUNT(*) as count FROM researchers GROUP BY designation"
        ).fetchall()
        for designation, count in designations:
            print(f"    {designation}: {count}")
    
    conn.close()

def show_database_schema():
    """Show database schemas"""
    print("\n" + "="*80)
    print("DATABASE SCHEMAS")
    print("="*80)
    
    # Farmers table schema
    print("\n🗂️ FARMERS TABLE SCHEMA:")
    print("""
    CREATE TABLE farmers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        aadhaar_last4 TEXT NOT NULL,
        district TEXT NOT NULL,
        taluk TEXT,
        primary_crop TEXT,
        farm_size REAL,
        emoji_pattern TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)
    
    # Researchers table schema
    print("\n🗂️ RESEARCHERS TABLE SCHEMA:")
    print("""
    CREATE TABLE researchers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        institution TEXT,
        designation TEXT,
        research_area TEXT,
        orcid TEXT,
        mobile TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

def show_sample_queries():
    """Show useful SQL queries"""
    print("\n" + "="*80)
    print("USEFUL SQL QUERIES FOR DEMONSTRATION")
    print("="*80)
    
    queries = [
        ("Count all farmers", "SELECT COUNT(*) FROM farmers;"),
        ("Farmers by district", "SELECT district, COUNT(*) FROM farmers GROUP BY district;"),
        ("Recent signups", "SELECT name, district, created_at FROM farmers ORDER BY created_at DESC LIMIT 5;"),
        ("Farmers growing Paddy", "SELECT name, district FROM farmers WHERE primary_crop = 'Paddy';"),
        ("Average farm size", "SELECT AVG(farm_size) FROM farmers;"),
        ("All researchers", "SELECT name, email, institution FROM researchers;"),
    ]
    
    print("\n")
    for i, (description, query) in enumerate(queries, 1):
        print(f"{i}. {description}:")
        print(f"   {query}\n")

if __name__ == '__main__':
    print("\n🌾 AKSHAYA KRISHI - DATABASE DEMONSTRATION")
    print("=" * 80)
    
    try:
        # Show all databases
        show_farmers_db()
        show_researchers_db()
        show_database_schema()
        show_sample_queries()
        
        print("\n" + "="*80)
        print("✅ Database demonstration complete!")
        print("="*80 + "\n")
        
    except Exception as e:
        print(f"\n❌ Error: {e}")
        print("\nTroubleshooting:")
        print("1. Make sure you're in the project root directory")
        print("2. Check if databases exist:")
        print("   - backend/farmer_app.db")
        print("   - node-backend/db/climate.db")
        print("3. Run: pip install tabulate")
