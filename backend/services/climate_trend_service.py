"""
Climate Trend Analysis & Correlation Service
Handles 30-year climate trends, rainfall anomaly index, and climate-yield correlations
"""

import numpy as np
import pandas as pd
from datetime import datetime
from scipy import stats
import random

class ClimateTrendService:
    def __init__(self):
        self.baseline_years = 30  # 1995-2025
        self.current_year = datetime.now().year
        
    def generate_30year_climate_data(self, district, crop=None):
        """
        Simulate 30 years of climate data for a district
        
        Returns:
            DataFrame with year, month, tmax, tmin, rainfall, rh, soil_moisture, solar_radiation
        """
        data = []
        start_year = self.current_year - self.baseline_years
        
        # Seed based on district for consistency
        random.seed(hash(district) % 10000)
        
        for year in range(start_year, self.current_year + 1):
            for month in range(1, 13):
                # Base climate values for Karnataka
                tmax = self._get_seasonal_tmax(month) + random.gauss(0, 1.5)
                tmin = tmax - random.uniform(8, 12)
                rainfall = self._get_seasonal_rainfall(month) * random.uniform(0.7, 1.3)
                rh = self._get_seasonal_humidity(month) + random.gauss(0, 5)
                soil_moisture = min(100, max(10, rainfall * 0.3 + random.gauss(30, 10)))
                solar_radiation = self._get_seasonal_solar(month) + random.gauss(0, 20)
                
                # Add climate change trend (slight warming)
                year_factor = (year - start_year) / self.baseline_years
                tmax += year_factor * 0.5  # 0.5°C warming over 30 years
                tmin += year_factor * 0.4
                
                data.append({
                    'year': year,
                    'month': month,
                    'tmax': round(tmax, 1),
                    'tmin': round(tmin, 1),
                    'rainfall': round(max(0, rainfall), 1),
                    'rh': round(np.clip(rh, 20, 100), 1),
                    'soil_moisture': round(soil_moisture, 1),
                    'solar_radiation': round(solar_radiation, 1),
                    'date': f"{year}-{month:02d}-15"
                })
        
        return pd.DataFrame(data)
    
    def _get_seasonal_tmax(self, month):
        """Get base Tmax for Karnataka"""
        if month in [3, 4, 5]:  # Summer
            return random.uniform(34, 38)
        elif month in [6, 7, 8, 9]:  # Monsoon
            return random.uniform(28, 32)
        else:  # Winter/Post-monsoon
            return random.uniform(30, 34)
    
    def _get_seasonal_rainfall(self, month):
        """Get base rainfall for Karnataka (mm)"""
        if month in [6, 7, 8, 9]:  # Monsoon
            return random.uniform(150, 300)
        elif month in [10, 11]:  # Post-monsoon
            return random.uniform(50, 150)
        else:  # Dry season
            return random.uniform(5, 40)
    
    def _get_seasonal_humidity(self, month):
        """Get base relative humidity (%)"""
        if month in [6, 7, 8, 9]:  # Monsoon
            return random.uniform(70, 85)
        else:
            return random.uniform(45, 65)
    
    def _get_seasonal_solar(self, month):
        """Get base solar radiation (W/m²)"""
        if month in [3, 4, 5]:  # Summer - high solar
            return random.uniform(220, 260)
        elif month in [6, 7, 8, 9]:  # Monsoon - lower solar
            return random.uniform(160, 200)
        else:
            return random.uniform(190, 230)
    
    def mann_kendall_test(self, data_series):
        """
        Perform Mann-Kendall trend test
        
        Returns:
            dict with trend, p_value, sen_slope
        """
        n = len(data_series)
        s = 0
        
        for i in range(n-1):
            for j in range(i+1, n):
                s += np.sign(data_series[j] - data_series[i])
        
        # Variance
        var_s = n * (n - 1) * (2 * n + 5) / 18
        
        # Z-score
        if s > 0:
            z = (s - 1) / np.sqrt(var_s)
        elif s < 0:
            z = (s + 1) / np.sqrt(var_s)
        else:
            z = 0
        
        # P-value
        p_value = 2 * (1 - stats.norm.cdf(abs(z)))
        
        # Sen's slope
        slopes = []
        for i in range(n-1):
            for j in range(i+1, n):
                slopes.append((data_series[j] - data_series[i]) / (j - i))
        sen_slope = np.median(slopes) if slopes else 0
        
        # Determine trend
        if p_value < 0.05:
            trend = 'increasing' if sen_slope > 0 else 'decreasing'
        else:
            trend = 'no significant trend'
        
        return {
            'trend': trend,
            'p_value': float(p_value),
            'sen_slope': float(sen_slope),
            'z_score': float(z),
            'significant': bool(p_value < 0.05)
        }
    
    def calculate_rainfall_anomaly_index(self, df):
        """
        Calculate Rainfall Anomaly Index (RAI)
        RAI identifies extreme dry/wet periods
        
        Returns:
            DataFrame with RAI column added
        """
        # Calculate annual rainfall
        annual_rainfall = df.groupby('year')['rainfall'].sum().reset_index()
        
        # Calculate mean and std
        mean_rainfall = annual_rainfall['rainfall'].mean()
        std_rainfall = annual_rainfall['rainfall'].std()
        
        # Calculate RAI
        annual_rainfall['rai'] = (annual_rainfall['rainfall'] - mean_rainfall) / std_rainfall
        annual_rainfall['rai'] = annual_rainfall['rai'].round(2)
        
        # Classify
        annual_rainfall['rai_class'] = annual_rainfall['rai'].apply(
            lambda x: 'Extremely Wet' if x > 2 else
                     'Very Wet' if x > 1.5 else
                     'Moderately Wet' if x > 0.5 else
                     'Normal' if x > -0.5 else
                     'Moderately Dry' if x > -1.5 else
                     'Very Dry' if x > -2 else
                     'Extremely Dry'
        )
        
        return annual_rainfall
    
    def analyze_climate_trends(self, df):
        """
        Analyze trends for all climate variables
        
        Returns:
            dict with trends for each variable
        """
        # Annual averages
        annual_data = df.groupby('year').agg({
            'tmax': 'mean',
            'tmin': 'mean',
            'rainfall': 'sum',
            'rh': 'mean',
            'soil_moisture': 'mean',
            'solar_radiation': 'mean'
        }).reset_index()
        
        trends = {}
        variables = ['tmax', 'tmin', 'rainfall', 'rh', 'soil_moisture', 'solar_radiation']
        
        for var in variables:
            trends[var] = self.mann_kendall_test(annual_data[var].values)
        
        return trends
    
    def identify_optimal_windows(self, climate_df, crop):
        """
        Identify optimal climate windows for crop growth
        
        Returns:
            list of optimal condition insights
        """
        insights = []
        
        # Simulate crop-specific optimal conditions
        # In production, this would use actual yield data
        
        if crop and crop.lower() in ['rice', 'paddy']:
            insights.append({
                'factor': 'Temperature',
                'condition': 'Temperatures between 24-28°C during grain-filling stage',
                'impact': '+15% yield increase',
                'months': [9, 10],
                'type': 'growth_factor'
            })
            insights.append({
                'factor': 'Rainfall',
                'condition': 'Adequate rainfall (150-200mm) during vegetative stage',
                'impact': '+12% yield increase',
                'months': [7, 8],
                'type': 'growth_factor'
            })
        elif crop and crop.lower() in ['maize', 'corn']:
            insights.append({
                'factor': 'Temperature',
                'condition': 'Optimal temperatures 22-26°C during flowering',
                'impact': '+18% yield increase',
                'months': [8, 9],
                'type': 'growth_factor'
            })
        else:
            # Generic insights
            insights.append({
                'factor': 'Temperature',
                'condition': 'Moderate temperatures (24-28°C) during growing season',
                'impact': '+10-15% yield increase',
                'months': [7, 8, 9],
                'type': 'growth_factor'
            })
        
        return insights
    
    def identify_stress_triggers(self, climate_df, crop):
        """
        Identify climate stress triggers that cause yield loss
        
        Returns:
            list of stress trigger insights
        """
        triggers = []
        
        # Analyze extreme events
        annual_data = climate_df.groupby('year').agg({
            'tmax': 'max',
            'rainfall': 'sum'
        }).reset_index()
        
        # Heat stress events
        heat_stress_years = annual_data[annual_data['tmax'] > 38]
        if len(heat_stress_years) > 0:
            triggers.append({
                'factor': 'Heat Stress',
                'condition': 'Tmax > 38°C during flowering/grain filling',
                'impact': '-15 to -25% yield loss',
                'frequency': f"{len(heat_stress_years)} years in last 30",
                'type': 'loss_factor'
            })
        
        # Drought stress
        drought_years = annual_data[annual_data['rainfall'] < 800]
        if len(drought_years) > 0:
            triggers.append({
                'factor': 'Drought Stress',
                'condition': 'Annual rainfall < 800mm',
                'impact': '-20 to -40% yield loss',
                'frequency': f"{len(drought_years)} years in last 30",
                'type': 'loss_factor'
            })
        
        # Crop-specific triggers
        if crop and crop.lower() in ['maize', 'corn']:
            triggers.append({
                'factor': 'Heat Stress',
                'condition': 'Tmax > 35°C during flowering',
                'impact': '-20% yield loss',
                'frequency': 'Simulated',
                'type': 'loss_factor'
            })
        
        return triggers
    
    def get_climate_analysis(self, district, crop=None):
        """
        Main method to get complete climate trend analysis
        
        Returns:
            Complete analysis dict
        """
        # Generate 30-year data
        df = self.generate_30year_climate_data(district, crop)
        
        # Analyze trends
        trends = self.analyze_climate_trends(df)
        
        # Calculate RAI
        rai_data = self.calculate_rainfall_anomaly_index(df)
        
        # Identify optimal windows and stress triggers
        optimal_windows = self.identify_optimal_windows(df, crop)
        stress_triggers = self.identify_stress_triggers(df, crop)
        
        # Prepare annual summary
        annual_summary = df.groupby('year').agg({
            'tmax': 'mean',
            'tmin': 'mean',
            'rainfall': 'sum',
            'rh': 'mean',
            'soil_moisture': 'mean',
            'solar_radiation': 'mean'
        }).reset_index()
        annual_summary = annual_summary.round(1)
        
        return {
            'climate_data': df.to_dict('records'),
            'annual_summary': annual_summary.to_dict('records'),
            'trends': trends,
            'rainfall_anomaly_index': rai_data.to_dict('records'),
            'optimal_windows': optimal_windows,
            'stress_triggers': stress_triggers,
            'metadata': {
                'district': district,
                'crop': crop,
                'years_analyzed': self.baseline_years,
                'start_year': self.current_year - self.baseline_years,
                'end_year': self.current_year
            }
        }

# Initialize service
climate_service = ClimateTrendService()
