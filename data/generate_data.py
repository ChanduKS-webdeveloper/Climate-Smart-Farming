import pandas as pd
import numpy as np
from datetime import datetime, timedelta

# Karnataka districts with climate zones
DISTRICTS = [
    {'name': 'Bengaluru Urban', 'zone': 'Central Dry', 'rainfall_zone': 'moderate'},
    {'name': 'Mysuru', 'zone': 'Southern Dry', 'rainfall_zone': 'moderate'},
    {'name': 'Mandya', 'zone': 'Southern Dry', 'rainfall_zone': 'high'},
    {'name': 'Hassan', 'zone': 'Hill', 'rainfall_zone': 'high'},
    {'name': 'Tumakuru', 'zone': 'Central Dry', 'rainfall_zone': 'moderate'},
    {'name': 'Chikkamagaluru', 'zone': 'Hill', 'rainfall_zone': 'very_high'},
    {'name': 'Dakshina Kannada', 'zone': 'Coastal', 'rainfall_zone': 'very_high'},
    {'name': 'Udupi', 'zone': 'Coastal', 'rainfall_zone': 'very_high'},
    {'name': 'Shivamogga', 'zone': 'Hill', 'rainfall_zone': 'high'},
    {'name': 'Chitradurga', 'zone': 'Central Dry', 'rainfall_zone': 'low'},
    {'name': 'Davanagere', 'zone': 'Central Dry', 'rainfall_zone': 'moderate'},
    {'name': 'Haveri', 'zone': 'Northern Dry', 'rainfall_zone': 'low'},
    {'name': 'Dharwad', 'zone': 'Northern Transition', 'rainfall_zone': 'moderate'},
    {'name': 'Gadag', 'zone': 'Northern Dry', 'rainfall_zone': 'low'},
    {'name': 'Uttara Kannada', 'zone': 'Coastal', 'rainfall_zone': 'very_high'},
    {'name': 'Belagavi', 'zone': 'Northern Transition', 'rainfall_zone': 'moderate'},
    {'name': 'Vijayapura', 'zone': 'Northern Dry', 'rainfall_zone': 'low'},
    {'name': 'Bagalkot', 'zone': 'Northern Dry', 'rainfall_zone': 'low'},
    {'name': 'Ballari', 'zone': 'North Eastern Dry', 'rainfall_zone': 'very_low'},
    {'name': 'Raichur', 'zone': 'North Eastern Dry', 'rainfall_zone': 'very_low'},
    {'name': 'Koppal', 'zone': 'Northern Dry', 'rainfall_zone': 'very_low'},
    {'name': 'Kalaburagi', 'zone': 'North Eastern Dry', 'rainfall_zone': 'low'},
    {'name': 'Yadgir', 'zone': 'North Eastern Dry', 'rainfall_zone': 'very_low'},
    {'name': 'Bidar', 'zone': 'North Eastern Transition', 'rainfall_zone': 'moderate'},
    {'name': 'Ramanagara', 'zone': 'Southern Dry', 'rainfall_zone': 'moderate'},
    {'name': 'Kolar', 'zone': 'Eastern Dry', 'rainfall_zone': 'low'},
    {'name': 'Chikkaballapura', 'zone': 'Eastern Dry', 'rainfall_zone': 'low'},
    {'name': 'Chamarajanagar', 'zone': 'Southern Dry', 'rainfall_zone': 'moderate'},
]

CROPS = ['Rice', 'Ragi', 'Maize', 'Sugarcane', 'Pulses']

SOIL_TYPES = ['Red Soil', 'Black Soil', 'Laterite', 'Alluvial', 'Coastal Alluvial']

def generate_historical_data(years=5):
    """Generate historical crop yield data for Karnataka districts"""
    data = []
    
    for year in range(2019, 2019 + years):
        for district_info in DISTRICTS:
            district = district_info['name']
            zone = district_info['zone']
            rainfall_zone = district_info['rainfall_zone']
            
            # Base climate parameters based on zone
            if rainfall_zone == 'very_high':
                base_rainfall = np.random.uniform(2500, 3500)
                base_temp = np.random.uniform(22, 28)
            elif rainfall_zone == 'high':
                base_rainfall = np.random.uniform(1500, 2500)
                base_temp = np.random.uniform(24, 30)
            elif rainfall_zone == 'moderate':
                base_rainfall = np.random.uniform(800, 1500)
                base_temp = np.random.uniform(25, 32)
            elif rainfall_zone == 'low':
                base_rainfall = np.random.uniform(500, 800)
                base_temp = np.random.uniform(27, 35)
            else:  # very_low
                base_rainfall = np.random.uniform(400, 600)
                base_temp = np.random.uniform(28, 38)
            
            # Add year-over-year variation (climate change trend)
            temp_increase = (year - 2019) * 0.15  # Temperature rising
            rainfall_decrease = (year - 2019) * 0.03  # Rainfall declining
            
            temperature = base_temp + temp_increase + np.random.uniform(-1, 1)
            rainfall = base_rainfall * (1 - rainfall_decrease) + np.random.uniform(-100, 100)
            humidity = np.random.uniform(50, 85) if rainfall_zone in ['very_high', 'high'] else np.random.uniform(40, 70)
            
            # NDVI (vegetation health)
            ndvi = np.random.uniform(0.3, 0.8) if rainfall > 800 else np.random.uniform(0.2, 0.5)
            
            # Soil type
            if 'Coastal' in zone:
                soil = 'Coastal Alluvial'
            elif 'Hill' in zone:
                soil = 'Laterite'
            elif 'Dry' in zone:
                if np.random.random() > 0.5:
                    soil = 'Red Soil'
                else:
                    soil = 'Black Soil'
            else:
                soil = np.random.choice(SOIL_TYPES)
            
            for crop in CROPS:
                # Base yield depends on crop and climate suitability
                if crop == 'Rice':
                    base_yield = 3000 if rainfall > 1200 else 2000
                    climate_factor = (rainfall / 2000) * (1 - abs(temperature - 26) / 20)
                elif crop == 'Ragi':
                    base_yield = 2500
                    climate_factor = (1 if rainfall < 1000 else 0.8) * (1 - abs(temperature - 28) / 15)
                elif crop == 'Maize':
                    base_yield = 2800
                    climate_factor = (rainfall / 1500) * (1 - abs(temperature - 27) / 18)
                elif crop == 'Sugarcane':
                    base_yield = 45000 if rainfall > 1500 else 30000
                    climate_factor = (rainfall / 2500) * (1 - abs(temperature - 28) / 20)
                else:  # Pulses
                    base_yield = 1200
                    climate_factor = (0.8 if rainfall < 900 else 1) * (1 - abs(temperature - 29) / 16)
                
                yield_value = base_yield * climate_factor * np.random.uniform(0.85, 1.15)
                yield_value = max(yield_value, base_yield * 0.5)  # Minimum threshold
                
                data.append({
                    'year': year,
                    'district': district,
                    'zone': zone,
                    'rainfall_zone': rainfall_zone,
                    'crop': crop,
                    'temperature': round(temperature, 2),
                    'rainfall': round(rainfall, 2),
                    'humidity': round(humidity, 2),
                    'ndvi': round(ndvi, 3),
                    'soil_type': soil,
                    'yield_kg_per_ha': round(yield_value, 2)
                })
    
    return pd.DataFrame(data)

def generate_forecast_data():
    """Generate climate forecast for next year"""
    data = []
    
    for district_info in DISTRICTS:
        district = district_info['name']
        zone = district_info['zone']
        rainfall_zone = district_info['rainfall_zone']
        
        # Forecast with climate change trends
        if rainfall_zone == 'very_high':
            forecast_rainfall = np.random.uniform(2400, 3300)
            forecast_temp = np.random.uniform(23, 29)
        elif rainfall_zone == 'high':
            forecast_rainfall = np.random.uniform(1400, 2400)
            forecast_temp = np.random.uniform(25, 31)
        elif rainfall_zone == 'moderate':
            forecast_rainfall = np.random.uniform(750, 1400)
            forecast_temp = np.random.uniform(26, 33)
        elif rainfall_zone == 'low':
            forecast_rainfall = np.random.uniform(450, 750)
            forecast_temp = np.random.uniform(28, 36)
        else:  # very_low
            forecast_rainfall = np.random.uniform(350, 550)
            forecast_temp = np.random.uniform(29, 39)
        
        humidity = np.random.uniform(48, 82) if rainfall_zone in ['very_high', 'high'] else np.random.uniform(38, 65)
        
        data.append({
            'district': district,
            'zone': zone,
            'rainfall_zone': rainfall_zone,
            'forecast_temperature': round(forecast_temp, 2),
            'forecast_rainfall': round(forecast_rainfall, 2),
            'forecast_humidity': round(humidity, 2)
        })
    
    return pd.DataFrame(data)

if __name__ == '__main__':
    # Generate historical data
    historical_df = generate_historical_data(years=5)
    historical_df.to_csv('historical_data.csv', index=False)
    print(f"Generated {len(historical_df)} historical records")
    
    # Generate forecast data
    forecast_df = generate_forecast_data()
    forecast_df.to_csv('forecast_data.csv', index=False)
    print(f"Generated {len(forecast_df)} forecast records")
    
    print("\nSample Historical Data:")
    print(historical_df.head(10))
    print("\nSample Forecast Data:")
    print(forecast_df.head(5))
