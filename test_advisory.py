import requests
import json

base_url = "http://localhost:5000"
districts = ["Raichur", "Mysuru", "Hassan", "Shimoga", "Udupi"]

for district in districts:
    try:
        print(f"\n--- Testing recommendations for {district} ---")
        resp = requests.get(f"{base_url}/api/recommendations/{district}")
        if resp.status_code == 200:
            data = resp.json()
            print(f"District: {data['district']}")
            print(f"Rainfall Zone: {data['rainfall_zone']}")
            print(f"Description: {data['zone_description']}")
            print("Recommendations:")
            for rec in data['recommendations']:
                print(f"- Crop: {rec.get('crop')}")
                print(f"  Variety: {rec.get('variety')}")
                print(f"  Traits: {rec.get('traits')}")
                print(f"  Utility: {rec.get('utility')}")
                # Ensure fields are not None or empty
                if not rec.get('variety') or not rec.get('utility'):
                    print(f"  !!! WARNING: Missing variety or utility for {rec.get('crop')} !!!")
        else:
            print(f"Error: {resp.status_code}")
            print(resp.text)
    except Exception as e:
        print(f"Failed to connect for {district}: {e}")
