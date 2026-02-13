import numpy as np

class RiskAssessmentService:
    def __init__(self):
        # Historical Vulnerability Index for Karnataka Districts (0 to 1)
        self.historical_vulnerability = {
            'Kalaburagi': 0.85, 'Raichur': 0.82, 'Yadgir': 0.80, 'Koppal': 0.78, 'Vijayapura': 0.76,
            'Bagalkote': 0.72, 'Bellary': 0.75, 'Chitradurga': 0.70, 'Kolar': 0.68, 'Chikkaballapura': 0.65,
            'Tumakuru': 0.60, 'Gadag': 0.65, 'Haveri': 0.55, 'Dharwad': 0.50, 'Belagavi': 0.45,
            'Mandya': 0.40, 'Mysuru': 0.35, 'Hassan': 0.30, 'Kodagu': 0.25, 'Dakshina Kannada': 0.20,
            'Udupi': 0.20, 'Uttara Kannada': 0.22, 'Shivamogga': 0.28, 'Chikkamagaluru': 0.30,
            'Bengaluru Urban': 0.15, 'Bengaluru Rural': 0.20, 'Ramanagara': 0.30, 'Chamarajanagar': 0.45,
            'Davangere': 0.50, 'Bidar': 0.65
        }

    def get_vulnerability_index(self, district):
        return self.historical_vulnerability.get(district, 0.5)

    def calculate_cri(self, crop, production_data, climate_data, market_data, financial_data):
        """
        Calculates Composite Risk Index (CRI) based on 4 pillars.
        Weights are determined by crop-specific 'PCA-like' logic.
        """
        
        # Default Weights
        weights = {
            'production': 0.25,
            'climate': 0.25,
            'market': 0.25,
            'financial': 0.25
        }

        # Crop-specific Weight Optimization (Simulated PCA logic)
        crop_lower = crop.lower()
        if 'silk' in crop_lower or 'sericulture' in crop_lower:
            weights = {'production': 0.2, 'climate': 0.1, 'market': 0.5, 'financial': 0.2}
        elif 'ragi' in crop_lower or 'bajra' in crop_lower or 'rainfed' in crop_lower:
            weights = {'production': 0.2, 'climate': 0.5, 'market': 0.1, 'financial': 0.2}
        elif 'rice' in crop_lower or 'paddy' in crop_lower or 'maize' in crop_lower or 'sugar' in crop_lower:
            weights = {'production': 0.4, 'climate': 0.3, 'market': 0.1, 'financial': 0.2}
        elif 'horticulture' in crop_lower or 'fruit' in crop_lower or 'coffee' in crop_lower:
            weights = {'production': 0.3, 'climate': 0.3, 'market': 0.3, 'financial': 0.1}

        # Calculate weighted CRI
        cri = (
            weights['production'] * production_data +
            weights['climate'] * climate_data +
            weights['market'] * market_data +
            weights['financial'] * financial_data
        )

        return {
            'cri': round(float(cri), 3),
            'weights': weights,
            'pillars': {
                'production': production_data,
                'climate': climate_data,
                'market': market_data,
                'financial': financial_data
            }
        }

    def get_risk_matrix_data(self, cri):
        """
        Generates probability vs impact for 5x5 matrix
        """
        # For demo, we derive probability and impact roughly from CRI
        # If CRI is high, both probability and impact move to top right
        base_prob = cri * 4 + 1 # 1 to 5
        base_impact = cri * 3 + 2 # 2 to 5
        
        # Add some jitter for the 30-day outlook
        matrix = [
            {'id': 'heatwave', 'prob': min(5, round(base_prob + 0.5)), 'impact': min(5, round(base_impact + 0.2)), 'label': 'Heatwave'},
            {'id': 'price_drop', 'prob': min(5, round(base_prob * 0.8)), 'impact': min(5, round(base_impact * 1.1)), 'label': 'Price Crash'},
            {'id': 'pest', 'prob': min(5, round(base_prob * 1.2)), 'impact': min(5, round(base_impact * 0.7)), 'label': 'Pest Delay'},
            {'id': 'rainfall', 'prob': max(1, round(base_prob * 0.6)), 'impact': min(5, round(base_impact * 1.2)), 'label': 'Dry Spell'},
            {'id': 'loan', 'prob': 2, 'impact': min(5, round(base_impact * 0.5)), 'label': 'Credit Stress'}
        ]
        return matrix

risk_service = RiskAssessmentService()
