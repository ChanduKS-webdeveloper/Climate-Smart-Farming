import sqlite3
import os

def inspect():
    db_files = {
        'Main App DB': 'backend/farmer_app.db',
        'User Auth DB': 'backend/users.db'
    }
    
    print("\n" + "="*50)
    print("      🔍 AGRO-EYE DATABASE INSPECTOR")
    print("="*50)

    for name, path in db_files.items():
        if not os.path.exists(path):
            print(f"\n❌ {name}: NOT FOUND at {path}")
            continue
            
        print(f"\n📊 {name}: {path}")
        try:
            conn = sqlite3.connect(path)
            cursor = conn.cursor()
            
            # Get tables
            cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
            tables = cursor.fetchall()
            
            for table in tables:
                t_name = table[0]
                if t_name == 'sqlite_sequence': continue
                
                cursor.execute(f"SELECT COUNT(*) FROM {t_name}")
                count = cursor.fetchone()[0]
                print(f"   • Table: {t_name:<15} | Records: {count}")
                
                # Show latest for critical tables
                if t_name in ['researchers', 'users', 'farmers']:
                    cursor.execute(f"SELECT * FROM {t_name} ORDER BY id DESC LIMIT 3")
                    recent = cursor.fetchall()
                    if recent:
                        print(f"     └─ Recent entries:")
                        for r in recent:
                            # Try to mask sensitive-ish stuff but keep it readable for dev
                            masked = list(r)
                            # if it's researchers table: name, email, pwd_hash, inst, etc.
                            # Usually id is 0, name is 1, email is 2
                            # We just print the first few cols
                            print(f"        ID: {r[0]} | Name: {r[1]} | Identity: {r[2]}")
            
            conn.close()
        except Exception as e:
            print(f"   ⚠️ Error reading DB: {e}")

    print("\n" + "="*50)
    print("      DONE")
    print("="*50 + "\n")

if __name__ == "__main__":
    inspect()
