import datetime
from apscheduler.schedulers.background import BackgroundScheduler
import random

# District -> Region -> Crop Mapping
# District -> Region -> Crop Mapping (Comprehensive List for Karnataka)
DISTRICT_CROP_MAP = {
    # North Karnataka
    'Belagavi': {'region': 'North', 'crops': ['Sugarcane', 'Maize', 'Cotton', 'Soyabean', 'Jowar']},
    'Bagalkote': {'region': 'North', 'crops': ['Sugarcane', 'Maize', 'Sunflower', 'Jowar', 'Cotton']},
    'Vijayapura': {'region': 'North', 'crops': ['Jowar', 'Bajra', 'Maize', 'Tur', 'Grapes', 'Pomegranate', 'Sunflower']},
    'Kalaburagi': {'region': 'North', 'crops': ['Tur', 'Jowar', 'Bajra', 'Chickpea', 'Soyabean']},
    'Bidar': {'region': 'North', 'crops': ['Soyabean', 'Black Gram', 'Green Gram', 'Jowar', 'Sugarcane']},
    'Raichur': {'region': 'North', 'crops': ['Paddy', 'Cotton', 'Chilli', 'Groundnut', 'Sunflower']},
    'Koppal': {'region': 'North', 'crops': ['Paddy', 'Maize', 'Bajra', 'Jowar', 'Bengal Gram']},
    'Gadag': {'region': 'North', 'crops': ['Jowar', 'Maize', 'Groundnut', 'Sunflower', 'Chilli', 'Onion']},
    'Dharwad': {'region': 'North', 'crops': ['Soyabean', 'Cotton', 'Groundnut', 'Maize', 'Chilli', 'Jowar']},
    'Haveri': {'region': 'North', 'crops': ['Maize', 'Cotton', 'Chilli', 'Groundnut', 'Jowar']},
    'Ballari': {'region': 'North', 'crops': ['Paddy', 'Maize', 'Cotton', 'Chilli', 'Sunflower', 'Jowar']},
    'Yadgir': {'region': 'North', 'crops': ['Jowar', 'Paddy', 'Cotton', 'Tur', 'Groundnut']},

    # Central Karnataka
    'Chitradurga': {'region': 'Central', 'crops': ['Ragi', 'Maize', 'Groundnut', 'Sunflower', 'Onion', 'Arecanut']},
    'Davanagere': {'region': 'Central', 'crops': ['Paddy', 'Maize', 'Arecanut', 'Coconut', 'Ragi']},
    'Shivamogga': {'region': 'Central', 'crops': ['Paddy', 'Arecanut', 'Maize', 'Ginger', 'Rubber']},
    'Tumakuru': {'region': 'Central', 'crops': ['Ragi', 'Groundnut', 'Coconut', 'Arecanut', 'Maize']},

    # South Karnataka
    'Chikkaballapura': {'region': 'South', 'crops': ['Ragi', 'Maize', 'Grapes', 'Mango', 'Silk (Mulberry)']},
    'Kolar': {'region': 'South', 'crops': ['Ragi', 'Tomato', 'Mango', 'Silk (Mulberry)', 'Groundnut']},
    'Bangalore Urban': {'region': 'South', 'crops': ['Ragi', 'Vegetables', 'Flowers', 'Grapes']},
    'Bangalore Rural': {'region': 'South', 'crops': ['Ragi', 'Maize', 'Vegetables', 'Grapes', 'Mango']},
    'Ramanagara': {'region': 'South', 'crops': ['Ragi', 'Mango', 'Coconut', 'Silk (Mulberry)', 'Paddy']},
    'Mandya': {'region': 'South', 'crops': ['Paddy', 'Sugarcane', 'Ragi', 'Coconut', 'Mulberry']},
    'Mysuru': {'region': 'South', 'crops': ['Paddy', 'Ragi', 'Cotton', 'Tobacco', 'Maize', 'Sugarcane']},
    'Chamarajanagara': {'region': 'South', 'crops': ['Jowar', 'Ragi', 'Turmeric', 'Sugarcane', 'Maize']},
    'Hassan': {'region': 'South', 'crops': ['Potato', 'Maize', 'Coffee', 'Coconut', 'Ragi', 'Paddy']},
    'Kodagu': {'region': 'South', 'crops': ['Coffee', 'Pepper', 'Paddy', 'Cardamom', 'Orange']},

    # Coastal Karnataka
    'Dakshina Kannada': {'region': 'Coastal', 'crops': ['Paddy', 'Arecanut', 'Coconut', 'Cashew', 'Rubber']},
    'Udupi': {'region': 'Coastal', 'crops': ['Paddy', 'Arecanut', 'Coconut', 'Cashew']},
    'Uttara Kannada': {'region': 'Coastal', 'crops': ['Paddy', 'Arecanut', 'Spices', 'Cashew', 'Cotton']},
    'Chikkamagaluru': {'region': 'Central', 'crops': ['Coffee', 'Arecanut', 'Pepper', 'Paddy', 'Ragi']} 
}

# Colors
COLOR_SEEDING = "#D2B48C" # Tan
COLOR_PEAK = "#006400"    # DarkGreen
COLOR_HARVEST_READY = "#FFD700" # Gold
COLOR_HARVESTED = "#808080" # Grey
COLOR_UNKNOWN = "#F5F5F5"

class AgroEyeModule:
    def __init__(self):
        self.scheduler = BackgroundScheduler()
        # Local cache for "Real-Time" status
        self.status_cache = {} 
        self.last_updated = None

    def start_scheduler(self):
        # Schedule "CRON" job every 24 hours
        self.scheduler.add_job(self.fetch_latest_data, 'interval', hours=24)
        self.scheduler.start()
        print("AgroEye Scheduler Started: Daily sync scheduled.")
        
        # Initial fetch
        self.fetch_latest_data()

    def fetch_latest_data(self):
        """
        Simulates fetching 'Real-Time' cloud-free pixels (Last 7 days) from NASA API.
        Since we don't have API keys, we simulate this update.
        """
        print("AgroEye: Fetching latest satellite data (SIMULATION)...")
        self.last_updated = datetime.datetime.now()
        
        # In a real app, successful API calls would update the cache.
        # Here we just mark timestamp.
        pass

    def get_phenology_status(self, ndvi_current, ndvi_prev_14, sowing_month_match):
        """
        Rules:
        1. Seeding: NDVI < 0.25 AND (Current Date is within Sowing Month).
        2. Peak Growth: NDVI > 0.65.
        3. Harvest Ready: NDVI_t is 20% lower than NDVI_t-14 AND NDVI > 0.4.
        4. Harvested/Empty: NDVI < 0.25 AND NDVI_t-14 was > 0.5.
        
        Returns: (Status Limit, Color)
        """
        if not ndvi_current:
            return "Unknown", COLOR_UNKNOWN
            
        # 1. Seeding
        if ndvi_current < 0.25 and sowing_month_match:
            return "Seeding", COLOR_SEEDING
            
        # 2. Peak Growth
        if ndvi_current > 0.65:
            return "Peak Growth", COLOR_PEAK
            
        # 3. Harvest Ready
        # Drop check: (prev - curr) / prev > 0.2  => curr < 0.8 * prev
        if ndvi_prev_14 and ndvi_prev_14 > 0:
            drop_pct = (ndvi_prev_14 - ndvi_current) / ndvi_prev_14
            if drop_pct > 0.2 and ndvi_current > 0.4:
                return "Harvest Ready", COLOR_HARVEST_READY
                
        # 4. Harvested/Empty
        if ndvi_current < 0.25 and (ndvi_prev_14 and ndvi_prev_14 > 0.5):
            return "Harvested", COLOR_HARVESTED
            
        # Fallback based on simple NDVI
        if ndvi_current < 0.3: return "Bare Soil", COLOR_SEEDING
        if ndvi_current < 0.6: return "Vegetative Growth", "#32CD32" # LimeGreen
        return "Maturing", "#228B22"

    def get_map_data(self, real_time=False):
        """
        Generates properties for the GeoJSON map.
        Simulates NDVI values for each district if not present in cache.
        """
        results = {}
        today = datetime.date.today()
        
        for district, info in DISTRICT_CROP_MAP.items():
            # SIMULATE DATA for demo purposes
            # We assign random logical states to show colors
            
            # Deterministic simulation based on district name hash to keep it stable-ish during same day
            seed = hash(district + str(today)) 
            random.seed(seed)
            
            # Simulate Sowing Match (e.g., if we are in June/July for Kharif)
            # For demo, let's randomize it
            is_sowing_month = random.choice([True, False])
            
            # Simulate NDVI
            # Scenario 1: Seeding
            if random.random() < 0.2: 
                ndvi = 0.15; ndvi_prev = 0.1
                is_sowing_month = True
            # Scenario 2: Peak
            elif random.random() < 0.5:
                ndvi = 0.75; ndvi_prev = 0.70
            # Scenario 3: Harvest Ready
            elif random.random() < 0.7:
                ndvi_prev = 0.75
                ndvi = 0.55 # Dropped > 20%
            # Scenario 4: Harvested
            else:
                ndvi = 0.1
                ndvi_prev = 0.55

            if real_time:
                # Add some noise if "Real Time" requested
                ndvi += random.uniform(-0.05, 0.05)
            
            status, color = self.get_phenology_status(ndvi, ndvi_prev, is_sowing_month)
            
            results[district] = {
                'status': status,
                'color': color,
                'ndvi': round(ndvi, 2),
                'crops': info['crops']
            }
            
        return results

# Singleton instance
agro_eye = AgroEyeModule()
