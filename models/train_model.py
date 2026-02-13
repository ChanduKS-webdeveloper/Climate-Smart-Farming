import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import mean_absolute_error, r2_score, mean_squared_error
import joblib
import os

def train_yield_prediction_model():
    """Train Random Forest model for crop yield prediction"""
    
    # Load historical data
    data_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'historical_data.csv')
    df = pd.read_csv(data_path)
    
    print(f"Loaded {len(df)} records")
    print(f"Crops: {df['crop'].unique()}")
    print(f"Districts: {len(df['district'].unique())}")
    
    # Encode categorical variables
    le_district = LabelEncoder()
    le_crop = LabelEncoder()
    le_soil = LabelEncoder()
    le_zone = LabelEncoder()
    
    df['district_encoded'] = le_district.fit_transform(df['district'])
    df['crop_encoded'] = le_crop.fit_transform(df['crop'])
    df['soil_encoded'] = le_soil.fit_transform(df['soil_type'])
    df['zone_encoded'] = le_zone.fit_transform(df['zone'])
    
    # Features for prediction
    feature_columns = [
        'year', 'district_encoded', 'crop_encoded', 'zone_encoded',
        'temperature', 'rainfall', 'humidity', 'ndvi', 'soil_encoded'
    ]
    
    X = df[feature_columns]
    y = df['yield_kg_per_ha']
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # Train Random Forest model
    print("\nTraining Random Forest model...")
    model = RandomForestRegressor(
        n_estimators=200,
        max_depth=20,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1
    )
    
    model.fit(X_train, y_train)
    
    # Evaluate
    y_pred = model.predict(X_test)
    mae = mean_absolute_error(y_test, y_pred)
    rmse = np.sqrt(mean_squared_error(y_test, y_pred))
    r2 = r2_score(y_test, y_pred)
    
    print(f"\nModel Performance:")
    print(f"MAE: {mae:.2f} kg/ha")
    print(f"RMSE: {rmse:.2f} kg/ha")
    print(f"R² Score: {r2:.4f}")
    
    # Feature importance
    feature_importance = pd.DataFrame({
        'feature': feature_columns,
        'importance': model.feature_importances_
    }).sort_values('importance', ascending=False)
    
    print("\nFeature Importance:")
    print(feature_importance)
    
    # Save model and encoders
    model_dir = os.path.dirname(__file__)
    joblib.dump(model, os.path.join(model_dir, 'yield_prediction_model.pkl'))
    joblib.dump(le_district, os.path.join(model_dir, 'encoder_district.pkl'))
    joblib.dump(le_crop, os.path.join(model_dir, 'encoder_crop.pkl'))
    joblib.dump(le_soil, os.path.join(model_dir, 'encoder_soil.pkl'))
    joblib.dump(le_zone, os.path.join(model_dir, 'encoder_zone.pkl'))
    
    print("\nModel and encoders saved successfully!")
    
    return model, le_district, le_crop, le_soil, le_zone

if __name__ == '__main__':
    train_yield_prediction_model()
