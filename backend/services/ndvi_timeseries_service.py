"""
Multi-Year NDVI Time-Series & Anomaly Detection Service
Handles 10-year NDVI historical data, anomaly detection, and phenology extraction
"""

import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from scipy import stats
import random

class NDVITimeSeriesService:
    def __init__(self):
        self.baseline_years = 10  # 2015-2025
        self.current_year = datetime.now().year
        
    def generate_10year_ndvi_data(self, lat, lon, buffer_km=1):
        """
        Simulate 10 years of monthly NDVI data for a location
        In production, this would fetch from Sentinel-2/Landsat 8 APIs
        
        Args:
            lat: Latitude
            lon: Longitude
            buffer_km: Buffer radius in km
            
        Returns:
            DataFrame with columns: year, month, ndvi, rainfall
        """
        data = []
        start_year = self.current_year - self.baseline_years
        
        # Seed for consistent simulation based on location
        random.seed(int(lat * 1000 + lon * 1000))
        
        for year in range(start_year, self.current_year + 1):
            # inject event scenarios
            event_factor = 0
            if year == self.current_year:
                # Force an interesting scenario for the current year based on location hash
                # odd locations get stress, even locations get good years
                seed_val = int(lat*100 + lon*100)
                if seed_val % 3 == 0:
                    event_factor = -0.15  # Drought
                elif seed_val % 3 == 1:
                    event_factor = 0.10   # Good year
                else: 
                    event_factor = -0.05  # Mild stress
            elif year % 4 == 0: # Periodic drought every 4 years
                event_factor = -0.12
            
            for month in range(1, 13):
                # Simulate seasonal NDVI pattern
                # Karnataka: Kharif (Jun-Sep), Rabi (Oct-Feb)
                base_ndvi = self._get_seasonal_ndvi(month)
                
                # Add year-to-year variation
                year_variation = random.gauss(0, 0.05)
                
                # Add random noise
                noise = random.gauss(0, 0.02)
                
                # Apply event factor + variations
                ndvi = np.clip(base_ndvi + year_variation + noise + event_factor, 0.1, 0.95)
                
                # Simulate corresponding rainfall
                rainfall = self._get_seasonal_rainfall(month) * random.uniform(0.8, 1.2) * (1 + event_factor)
                
                data.append({
                    'year': year,
                    'month': month,
                    'ndvi': round(ndvi, 3),
                    'rainfall': round(rainfall, 1),
                    'date': f"{year}-{month:02d}-15"
                })
        
        return pd.DataFrame(data)
    
    def _get_seasonal_ndvi(self, month):
        """Get base NDVI for Karnataka seasonal pattern"""
        # Kharif season (Jun-Sep): High NDVI
        if month in [6, 7, 8, 9]:
            return random.uniform(0.65, 0.85)
        # Rabi season (Oct-Feb): Moderate NDVI
        elif month in [10, 11, 12, 1, 2]:
            return random.uniform(0.50, 0.70)
        # Summer (Mar-May): Low NDVI
        else:
            return random.uniform(0.25, 0.45)
    
    def _get_seasonal_rainfall(self, month):
        """Get base rainfall for Karnataka (mm)"""
        # Monsoon months
        if month in [6, 7, 8, 9]:
            return random.uniform(150, 300)
        # Post-monsoon
        elif month in [10, 11]:
            return random.uniform(50, 150)
        # Dry season
        else:
            return random.uniform(5, 40)
    
    def calculate_long_term_average(self, df):
        """
        Calculate Long-Term Average (LTA) for each month
        
        Returns:
            DataFrame with monthly LTA and standard deviation
        """
        lta = df.groupby('month').agg({
            'ndvi': ['mean', 'std'],
            'rainfall': ['mean', 'std']
        }).reset_index()
        
        lta.columns = ['month', 'ndvi_mean', 'ndvi_std', 'rainfall_mean', 'rainfall_std']
        return lta
    
    def calculate_ndvi_anomaly(self, df, lta):
        """
        Calculate NDVI anomaly as Z-score
        Anomaly = (NDVI_current - NDVI_mean) / σ
        
        Returns:
            DataFrame with anomaly column added
        """
        df_with_anomaly = df.merge(lta[['month', 'ndvi_mean', 'ndvi_std']], on='month')
        df_with_anomaly['ndvi_anomaly'] = (
            (df_with_anomaly['ndvi'] - df_with_anomaly['ndvi_mean']) / 
            df_with_anomaly['ndvi_std']
        )
        df_with_anomaly['ndvi_anomaly'] = df_with_anomaly['ndvi_anomaly'].round(2)
        
        # Classify anomaly
        df_with_anomaly['anomaly_class'] = df_with_anomaly['ndvi_anomaly'].apply(
            lambda x: 'Severe Stress' if x < -2 else
                     'Moderate Stress' if x < -1 else
                     'Normal' if x < 1 else
                     'Above Normal' if x < 2 else
                     'Exceptional Growth'
        )
        
        return df_with_anomaly
    
    def extract_phenology(self, df):
        """
        Extract Start of Season (SOS) and Peak of Growing Season (POS)
        for each year
        
        Returns:
            List of dicts with year, sos_month, pos_month, pos_ndvi
        """
        phenology = []
        
        for year in df['year'].unique():
            year_data = df[df['year'] == year].sort_values('month')
            
            # Find SOS: First month where NDVI crosses 0.4 threshold
            sos_data = year_data[year_data['ndvi'] > 0.4]
            sos_month = sos_data.iloc[0]['month'] if len(sos_data) > 0 else None
            
            # Find POS: Month with maximum NDVI
            pos_idx = year_data['ndvi'].idxmax()
            pos_month = year_data.loc[pos_idx, 'month']
            pos_ndvi = year_data.loc[pos_idx, 'ndvi']
            
            phenology.append({
                'year': year,
                'sos_month': int(sos_month) if sos_month else None,
                'pos_month': int(pos_month),
                'pos_ndvi': round(pos_ndvi, 3)
            })
        
        return phenology
    
    def mann_kendall_trend(self, df):
        """
        Perform Mann-Kendall trend test on annual average NDVI
        
        Returns:
            dict with trend, p_value, slope, interpretation
        """
        # Calculate annual average NDVI
        annual_ndvi = df.groupby('year')['ndvi'].mean().values
        
        # Mann-Kendall test
        n = len(annual_ndvi)
        s = 0
        for i in range(n-1):
            for j in range(i+1, n):
                s += np.sign(annual_ndvi[j] - annual_ndvi[i])
        
        # Variance
        var_s = n * (n - 1) * (2 * n + 5) / 18
        
        # Z-score
        if s > 0:
            z = (s - 1) / np.sqrt(var_s)
        elif s < 0:
            z = (s + 1) / np.sqrt(var_s)
        else:
            z = 0
        
        # P-value (two-tailed)
        p_value = 2 * (1 - stats.norm.cdf(abs(z)))
        
        # Sen's slope
        slopes = []
        for i in range(n-1):
            for j in range(i+1, n):
                slopes.append((annual_ndvi[j] - annual_ndvi[i]) / (j - i))
        sen_slope = np.median(slopes) if slopes else 0
        
        # Interpretation
        if p_value < 0.05:
            if sen_slope > 0:
                trend = 'increasing'
                percent_change = (sen_slope / annual_ndvi.mean()) * 100
                interpretation = f"Your land shows a statistically significant improvement in organic biomass (+{percent_change:.1f}%/year) over the last decade."
            else:
                trend = 'decreasing'
                percent_change = abs((sen_slope / annual_ndvi.mean()) * 100)
                interpretation = f"Your land shows a statistically significant decline in vegetation health (-{percent_change:.1f}%/year) over the last decade."
        else:
            trend = 'no significant trend'
            interpretation = "No statistically significant trend detected in vegetation health over the last decade."
        
        return {
            'trend': trend,
            'p_value': float(p_value),
            'sen_slope': float(sen_slope),
            'z_score': float(z),
            'interpretation': interpretation,
            'significant': bool(p_value < 0.05)
        }
    
    def calculate_resilience_score(self, df, lta):
        """
        Calculate resilience score based on NDVI performance vs rainfall
        High NDVI despite low rainfall = Climate Resilient
        
        Returns:
            dict with resilience_score, classification, explanation
        """
        current_year_data = df[df['year'] == self.current_year]
        
        # Calculate current year average NDVI and rainfall
        current_ndvi = current_year_data['ndvi'].mean()
        current_rainfall = current_year_data['rainfall'].mean()
        
        # Get historical averages
        historical_ndvi = lta['ndvi_mean'].mean()
        historical_rainfall = lta['rainfall_mean'].mean()
        
        # Calculate normalized scores
        ndvi_ratio = current_ndvi / historical_ndvi
        rainfall_ratio = current_rainfall / historical_rainfall
        
        # Resilience score: High NDVI with low rainfall is resilient
        if rainfall_ratio < 0.9:  # Below average rainfall
            if ndvi_ratio > 1.0:  # Above average NDVI
                resilience_score = 90 + (ndvi_ratio - 1) * 50
                classification = "Highly Climate Resilient"
                explanation = f"Despite {(1-rainfall_ratio)*100:.0f}% below-average rainfall, vegetation health remains {(ndvi_ratio-1)*100:.0f}% above normal."
            elif ndvi_ratio > 0.9:
                resilience_score = 70 + (ndvi_ratio - 0.9) * 100
                classification = "Climate Resilient"
                explanation = f"Vegetation maintains near-normal health despite {(1-rainfall_ratio)*100:.0f}% rainfall deficit."
            else:
                resilience_score = 40 + ndvi_ratio * 30
                classification = "Vulnerable"
                explanation = f"Vegetation health declined {(1-ndvi_ratio)*100:.0f}% with {(1-rainfall_ratio)*100:.0f}% rainfall deficit."
        else:
            # Normal or above rainfall
            if ndvi_ratio > 1.1:
                resilience_score = 85
                classification = "Thriving"
                explanation = "Vegetation health is excellent with favorable rainfall conditions."
            elif ndvi_ratio > 0.95:
                resilience_score = 70
                classification = "Stable"
                explanation = "Vegetation health is normal with adequate rainfall."
            else:
                resilience_score = 50
                classification = "Moderate"
                explanation = "Vegetation health is below normal despite adequate rainfall."
        return {
            'resilience_score': float(resilience_score),
            'classification': classification,
            'explanation': explanation,
            'current_ndvi_ratio': float(ndvi_ratio),
            'current_rainfall_ratio': float(rainfall_ratio)
        }

    def calculate_vhi_distribution(self, df):
        """
        Calculate Vegetation Health Index (VHI) distribution
        Classifies all historical data points into health tiers
        """
        # Classify each point
        conditions = [
            (df['ndvi'] < 0.3),
            (df['ndvi'] >= 0.3) & (df['ndvi'] < 0.5),
            (df['ndvi'] >= 0.5) & (df['ndvi'] < 0.7),
            (df['ndvi'] >= 0.7)
        ]
        choices = ['Stress', 'Fair', 'Good', 'Excellent']
        df['vhi_class'] = np.select(conditions, choices, default='Unknown')
        
        # Calculate percentages
        counts = df['vhi_class'].value_counts(normalize=True) * 100
        
        distribution = []
        for label in choices:
            val = counts.get(label, 0)
            distribution.append({
                "name": label,
                "value": round(val, 1)
            })
            
        return distribution

    def calculate_drought_evolution(self, df):
        """
        Calculate the evolution of drought severity over the years.
        Returns % of months in Normal, Mild Drought, and Severe Drought for each year.
        """
        evolution = []
        for year in df['year'].unique():
            year_data = df[df['year'] == year]
            # Since we don't have per-pixel data here, we simulate it based on the monthly anomaly
            # In a real system, this would aggregate pixel counts. 
            # Here we map monthly anomalies to "simulated" area percentages.
            
            # Simple simulation logic:
            # Low average anomaly -> Higher % of area in drought
            avg_anomaly = year_data['ndvi_anomaly'].mean() if 'ndvi_anomaly' in year_data else 0
            
            # Distribute 100% area based on the year's quality
            if avg_anomaly < -1.5:
                severe = random.uniform(30, 60)
                mild = random.uniform(30, 40)
            elif avg_anomaly < -0.5:
                severe = random.uniform(10, 30)
                mild = random.uniform(40, 50)
            else:
                severe = random.uniform(0, 10)
                mild = random.uniform(10, 30)
                
            normal = 100 - severe - mild
            
            evolution.append({
                "year": year,
                "Normal": round(normal, 1),
                "Mild Drought": round(mild, 1),
                "Severe Drought": round(severe, 1)
            })
        return evolution

    def predict_yield_impact(self, df):
        """
        Predict impact on yield based on current year's NDVI anomaly.
        """
        current_data = df[df['year'] == self.current_year]
        if current_data.empty:
            return {"impact_pct": 0, "label": "No Data", "confidence": "Low"}

        # Weighted average of anomalies (recent months matter more)
        # For simplicity, just use mean of the available current year data
        avg_anomaly = current_data['ndvi_anomaly'].mean()
        
        # Heuristic model: 1 unit drop in Z-score ~ 10% yield loss
        impact = avg_anomaly * 10 
        
        # Cap impact
        impact = max(-50, min(20, impact))
        
        label = "Stable"
        if impact < -20: label = "Severe Loss"
        elif impact < -5: label = "Moderate Loss"
        elif impact > 5: label = "Gain"
        
        return {
            "impact_pct": round(impact, 1),
            "label": label,
            "confidence": "Medium" if len(current_data) > 6 else "Low"
        }
    
    def get_time_series_analysis(self, lat, lon):
        """
        Main method to get complete time-series analysis
        
        Returns:
            Complete analysis dict with all components
        """
        # Generate 10-year data
        df = self.generate_10year_ndvi_data(lat, lon)
        
        # Calculate LTA
        lta = self.calculate_long_term_average(df)
        
        # Calculate anomalies
        df_with_anomaly = self.calculate_ndvi_anomaly(df, lta)
        
        # Extract phenology
        phenology = self.extract_phenology(df)
        
        # Mann-Kendall trend test
        trend_analysis = self.mann_kendall_trend(df)
        
        # Resilience score
        resilience = self.calculate_resilience_score(df, lta)
        
        # VHI Distribution
        vhi_dist = self.calculate_vhi_distribution(df)
        
        # New: Advanced Metrics
        drought_evolution = self.calculate_drought_evolution(df_with_anomaly)
        yield_impact = self.predict_yield_impact(df_with_anomaly)
        
        # Prepare data for frontend
        return {
            'time_series_data': df_with_anomaly.to_dict('records'),
            'long_term_average': lta.to_dict('records'),
            'phenology': phenology,
            'trend_analysis': trend_analysis,
            'resilience': resilience,
            'vhi_distribution': vhi_dist,
            'drought_evolution': drought_evolution,
            'yield_impact': yield_impact,
            'metadata': {
                'location': {'lat': lat, 'lon': lon},
                'years_analyzed': self.baseline_years,
                'start_year': self.current_year - self.baseline_years,
                'end_year': self.current_year,
                'total_observations': len(df)
            }
        }

# Initialize service
ndvi_service = NDVITimeSeriesService()
