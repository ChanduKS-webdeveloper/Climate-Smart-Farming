from flask import Flask, jsonify, request, send_file, session
from flask_cors import CORS
import pandas as pd
import numpy as np
import joblib
import os
from datetime import datetime, date
from io import BytesIO
import json
import requests # Last Updated: Force Reload

# Optional reportlab import for PDF export; if missing, PDF endpoint will return an error
try:
    from reportlab.lib.pagesizes import letter
    from reportlab.lib import colors
    from reportlab.lib.styles import getSampleStyleSheet
    from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
    from reportlab.lib.units import inch
    REPORTLAB_AVAILABLE = True
except ImportError:
    REPORTLAB_AVAILABLE = False

from werkzeug.security import generate_password_hash, check_password_hash
from functools import wraps

from db import init_db, create_user, get_user_by_email, get_user_by_id

def convert_numpy(obj):
    if isinstance(obj, dict):
        return {k: convert_numpy(v) for k, v in obj.items()}
    if isinstance(obj, (list, tuple)):
        return [convert_numpy(i) for i in obj]
    if hasattr(obj, 'tolist'): 
        return convert_numpy(obj.tolist())
    if hasattr(obj, 'item') and callable(getattr(obj, 'item')): 
        return obj.item()
    if isinstance(obj, (datetime, date)): 
        return obj.isoformat()
    # Fallback for pandas/numpy scalars that might slip through
    type_str = str(type(obj)).lower()
    if 'int' in type_str: return int(obj)
    if 'float' in type_str: return float(obj)
    if 'bool' in type_str: return bool(obj)
    return obj


app = Flask(__name__)
# NOTE: for development we use a default secret key; override via SECRET_KEY env var in production.
app.secret_key = os.environ.get("SECRET_KEY", "dev-secret-change-me")
CORS(app, supports_credentials=True, origins=["http://localhost:3000", "http://localhost:3001"])

# ---- RESEARCH SERVICES ----
from services.ndvi_timeseries_service import ndvi_service
from services.climate_trend_service import climate_service
from services.risk_assessment_service import risk_service

DISTRICTS = [
    'Bagalkote', 'Ballari', 'Belagavi', 'Bengaluru Rural', 'Bengaluru Urban', 'Bidar',
    'Chamarajanagar', 'Chikkaballapura', 'Chikkamagaluru', 'Chitradurga',
    'Dakshina Kannada', 'Davanagere', 'Dharwad', 'Gadag', 'Hassan', 'Haveri',
    'Kalaburagi', 'Kodagu', 'Kolar', 'Koppal', 'Mandya', 'Mysuru', 'Raichur',
    'Ramanagara', 'Shivamogga', 'Tumakuru', 'Udupi', 'Uttara Kannada',
    'Vijayapura', 'Vijayanagara', 'Yadgir'
]

@app.route("/", methods=["GET"])
def api_heartbeat():
    """Server heartbeat."""
    return jsonify({
        "status": "AGRO-EYE BACKEND RUNNING",
        "version": "1.2.3",
        "services": {
            "agroeye": "/api/v1/agroeye/phenology-map",
            "research": ["/api/v1/research/ndvi-timeseries", "/api/v1/research/climate-trends"],
            "risk": "/api/v1/risk/calculate",
            "general": ["/api/districts", "/api/crops"]
        }
    }), 200

@app.route("/api/districts", methods=["GET"])
def api_get_districts():
    """Returns districts list."""
    return jsonify({'districts': DISTRICTS}), 200

# ---- AUTHENTICATION ENDPOINTS ----
@app.route("/api/auth/signup", methods=["POST"])
def api_auth_signup():
    """User signup endpoint."""
    data = request.get_json() or {}
    email = data.get('email', '').strip()
    password = data.get('password', '')
    role = data.get('role', 'farmer')
    
    if not email or not password:
        return jsonify({'error': 'Email and password are required'}), 400
    
    if role not in ['farmer', 'researcher', 'guest']:
        return jsonify({'error': 'Invalid role'}), 400
    
    # Check if user already exists
    existing_user = get_user_by_email(email)
    if existing_user:
        return jsonify({'error': 'User already exists'}), 409
    
    # Create user
    password_hash = generate_password_hash(password)
    try:
        create_user(email, password_hash, role)
        user = get_user_by_email(email)
        session['user_id'] = user['id']
        return jsonify({'id': user['id'], 'email': user['email'], 'role': user['role']}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route("/api/auth/login", methods=["POST"])
def api_auth_login():
    """User login endpoint."""
    data = request.get_json() or {}
    email = data.get('email', '').strip()
    password = data.get('password', '')
    role = data.get('role', '')
    
    if not email or not password:
        return jsonify({'error': 'Email and password are required'}), 400
    
    user = get_user_by_email(email)
    if not user:
        return jsonify({'error': 'Invalid credentials'}), 401
    
    if not check_password_hash(user['password_hash'], password):
        return jsonify({'error': 'Invalid credentials'}), 401
    
    if role and user['role'] != role:
        return jsonify({'error': f'User is not a {role}'}), 403
    
    session['user_id'] = user['id']
    return jsonify({'id': user['id'], 'email': user['email'], 'role': user['role']}), 200

@app.route("/api/auth/logout", methods=["POST"])
def api_auth_logout():
    """User logout endpoint."""
    session.pop('user_id', None)
    return jsonify({'message': 'Logged out successfully'}), 200

@app.route("/api/auth/me", methods=["GET"])
def api_auth_me():
    """Get current user session."""
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'user': None}), 200
    
    user = get_user_by_id(user_id)
    if not user:
        session.pop('user_id', None)
        return jsonify({'user': None}), 200
    
    return jsonify({'user': {'id': user['id'], 'email': user['email'], 'role': user['role']}}), 200

@app.route("/api/irrigation/calculate", methods=["POST"])
def api_irrigation_calculate():
    """Smart irrigation calculation logic."""
    data = request.get_json() or {}
    crop_type = data.get('cropType', 'Rice')
    soil_type = data.get('soilType', 'Red Soil')
    stage = data.get('growthStage', 'Sowing')
    district = data.get('district', 'Mysuru')
    
    # Logic for simulation
    rainfall_mm = get_normal_annual_rainfall_mm(district) or 1000.0
    eto = 4.5 
    kc = 1.1 if crop_type == 'Rice' else 0.8
    etc = eto * kc
    
    # Simulate moisture
    moisture = [
        {"day": "Mon", "value": round(30 + np.random.uniform(-5, 5), 1)},
        {"day": "Tue", "value": round(28 + np.random.uniform(-5, 5), 1)},
        {"day": "Wed", "value": round(25 + np.random.uniform(-5, 5), 1)},
        {"day": "Thu", "value": round(35 + np.random.uniform(-5, 5), 1)},
        {"day": "Fri", "value": round(40 + np.random.uniform(-5, 5), 1)},
    ]
    
    # Dam information based on district
    dam_database = {
        'Mysuru': {'name': 'KRS Dam', 'water_level': 82, 'status': 'good', 'capacity': 49.4, 'last_release': '2026-01-10', 'next_release': '2026-01-20'},
        'Mandya': {'name': 'KRS Dam', 'water_level': 82, 'status': 'good', 'capacity': 49.4, 'last_release': '2026-01-10', 'next_release': '2026-01-20'},
        'Hassan': {'name': 'Hemavathi Reservoir', 'water_level': 75, 'status': 'good', 'capacity': 37.1, 'last_release': '2026-01-05', 'next_release': '2026-01-25'},
        'Bengaluru Rural': {'name': 'Arkavathi Dam', 'water_level': 45, 'status': 'moderate', 'capacity': 10.5, 'last_release': '2025-12-20', 'next_release': 'N/A'},
        'Bengaluru Urban': {'name': 'Arkavathi Dam', 'water_level': 45, 'status': 'moderate', 'capacity': 10.5, 'last_release': '2025-12-20', 'next_release': 'N/A'},
        'Tumakuru': {'name': 'Hemavathi Reservoir', 'water_level': 75, 'status': 'good', 'capacity': 37.1, 'last_release': '2026-01-05', 'next_release': '2026-01-25'},
        'Ramanagara': {'name': 'Arkavathi Dam', 'water_level': 45, 'status': 'moderate', 'capacity': 10.5, 'last_release': '2025-12-20', 'next_release': 'N/A'},
        'Chamarajanagar': {'name': 'Kabini Reservoir', 'water_level': 68, 'status': 'good', 'capacity': 19.5, 'last_release': '2026-01-12', 'next_release': '2026-01-22'},
        'Kodagu': {'name': 'Harangi Reservoir', 'water_level': 72, 'status': 'good', 'capacity': 8.5, 'last_release': '2026-01-08', 'next_release': '2026-01-18'},
    }
    
    nearest_dam = dam_database.get(district, {
        'name': f'{district} Local Reservoir',
        'water_level': 60,
        'status': 'moderate',
        'capacity': 5.0,
        'last_release': '2026-01-01',
        'next_release': '2026-01-15'
    })
    
    return jsonify({
        "crop": crop_type,
        "district": district,
        "water_req": {"etc_mm_day": round(etc, 2)},
        "soil_moisture": moisture,
        "recommendation": "Maintain saturation depth of 2-5cm." if crop_type == "Rice" else "Irrigate when 50% moisture depleted.",
        "source_info": "Derived from FAO CROPWAT simulations.",
        "nearestDam": nearest_dam,
        "currentWeather": {
            "temperature": round(25 + np.random.uniform(-3, 5), 1),
            "humidity": round(65 + np.random.uniform(-10, 15), 1),
            "rainfall_today": round(np.random.uniform(0, 15), 1),
            "solar_radiation": round(18 + np.random.uniform(-3, 5), 1)
        },
        "weeklyRequirement": round(etc * 7, 1),
        "rainfall7Days": round(rainfall_mm / 52, 1),  # Approximate weekly from annual
        "forecast3Days": round(np.random.uniform(5, 25), 1)
    }), 200

@app.route("/api/crops", methods=["GET"])
@app.route("/api/v1/crops", methods=["GET"])
def api_get_crops():
    """Returns a list of supported crops and their varieties."""
    crops = {
        'Paddy': ['Sona Masuri', 'BPT 5204', 'Jaya', 'IR-64', 'Jyothi', 'KMP-175'],
        'Ragi': ['GPU-28', 'MR-1', 'Indaf-5', 'Indaf-8', 'ML-365', 'GPU-48'],
        'Maize': ['Hybrid-XYZ', 'MH-1234', 'Deccan-103', 'Pioneer-3396', 'CP-818'],
        'Sugarcane': ['Co 86032', 'Co 62175', 'SNK 09293', 'Co 419', 'Co 7805'],
        'Pulses': ['BRG-1', 'BRG-2', 'TTB-7', 'GRG-811', 'LBG-625'],
        'Cotton': ['DCH-32', 'Sahana', 'Bunny', 'Sankar-6'],
        'Groundnut': ['TMV-2', 'JL-24', 'GPBD-4', 'Kadiri-6'],
        'Sunflower': ['KBSH-1', 'KBSH-41', 'DRSH-1'],
        'Arecanut': ['Mangala', 'Sumangala', 'Mohitnagar', 'Thirthahalli Local'],
        'Coconut': ['West Coast Tall', 'Tiptur Tall', 'Dwarf Orange', 'Hybrid-DxT'],
        'Coffee': ['S-795', 'Sln-6', 'Sln-9', 'Sln-10', 'Cauvery'],
        'Jowar': ['M-35-1', 'DSV-4', 'CSV-216R'],
        'Tobacco': ['Bhavya', 'K-326', 'Kanchan']
    }
    return jsonify({
        'crops': sorted(list(crops.keys())),
        'varieties': crops
    }), 200

@app.route("/api/historical/<district>", methods=["GET"])
def api_historical_district(district):
    """
    Legacy endpoint for consolidated historical analytics.
    Simulates climate + yield data using the core climate service.
    """
    try:
        analysis = climate_service.get_climate_analysis(district)
        
        # Legacy Yield Calculation (Restored for compatibility)
        yields = []
        for row in analysis["annual_summary"]: 
            y = int(row["rainfall"] * 0.8 + 200)
            yields.append({"year": row["year"], "yield_kg_per_ha": y})

        # ---- Enhanced Visualization Data Generation ----
        
        # 1. Crop Distribution (Pie Chart)
        # Deterministic but pseudo-random based on district string hash
        seed = sum(ord(c) for c in district)
        np.random.seed(seed)
        
        crops = ['Paddy', 'Maize', 'Ragi', 'Sugarcane', 'Cotton', 'Pulses']
        dist_vals = np.random.dirichlet(np.ones(len(crops)), size=1)[0] * 100
        crop_distribution = [{"name": c, "value": round(v, 1)} for c, v in zip(crops, dist_vals) if v > 5]
        
        # 2. Multi-Crop Yield Trends (Multi-Line Chart)
        # Generate trends relative to rainfall for top 3 crops associated with this district
        multi_crop_yields = []
        target_crops = [d['name'] for d in sorted(crop_distribution, key=lambda x: x['value'], reverse=True)[:3]]
        
        for row in analysis["annual_summary"]:
            year_data = {"year": row["year"], "rainfall": row["rainfall"]}
            for crop in target_crops:
                # Simple logic: Paddy needs high rain, Ragi needs less
                if crop == 'Paddy':
                    base = 4000
                    factor = min(1.2, row["rainfall"] / 1200) # optimal ~1200mm
                elif crop == 'Ragi':
                    base = 2500
                    factor = min(1.1, row["rainfall"] / 800) # optimal ~800mm
                elif crop == 'Sugarcane':
                     base = 80000
                     factor = min(1.3, row["rainfall"] / 1500)
                else: # Maize/Cotton
                    base = 3000
                    factor = min(1.2, row["rainfall"] / 900)
                
                # Add some noise and tech trend
                tech_trend = (row["year"] - 2000) * 0.01 # 1% gain per year
                y = int(base * factor * (1 + tech_trend + np.random.uniform(-0.1, 0.1)))
                year_data[crop] = y
            multi_crop_yields.append(year_data)

        # 3. Monthly Water Needs vs Rainfall (Stacked Bar/Composed)
        # Aggregating monthly normals from the analysis
        monthly_climate = pd.DataFrame(analysis['climate_data'])
        monthly_avg = monthly_climate.groupby('month').agg({'rainfall': 'mean', 'tmax': 'mean'}).reset_index()
        
        monthly_crop_needs = []
        for _, row in monthly_avg.iterrows():
            m = int(row['month'])
            # Mock crop water requirements (mm) for a typical cycle (Jun-Nov Kharif)
            paddy_req = 0
            ragi_req = 0
            if 6 <= m <= 10: # Kharif season
                paddy_req = 200 # high need
                ragi_req = 80   # low need
            
            monthly_crop_needs.append({
                "month_idx": m,
                "month": datetime(2000, m, 1).strftime('%b'),
                "rainfall": round(row['rainfall'], 1),
                "tmax": round(row['tmax'], 1),
                "Paddy_Requirement": paddy_req,
                "Ragi_Requirement": ragi_req,
                "Maize_Requirement": ragi_req * 1.5 if 6 <= m <= 9 else 0
            })

        return jsonify(convert_numpy({
            "district": district,
            "climate": analysis["annual_summary"],
            "monthly": analysis["climate_data"],
            "yields": yields,
            "full_analysis": analysis,
            "crop_insights": {
                "distribution": crop_distribution,
                "multi_crop_yields": multi_crop_yields,
                "monthly_needs": monthly_crop_needs
            }
        })), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Initialize user database (idempotent)
init_db()

# Load model and encoders
MODEL_DIR = os.path.join(os.path.dirname(__file__), '..', 'models')
DATA_DIR = os.path.join(os.path.dirname(__file__), '..', 'data')

model = joblib.load(os.path.join(MODEL_DIR, 'yield_prediction_model.pkl'))
le_district = joblib.load(os.path.join(MODEL_DIR, 'encoder_district.pkl'))
le_crop = joblib.load(os.path.join(MODEL_DIR, 'encoder_crop.pkl'))
le_soil = joblib.load(os.path.join(MODEL_DIR, 'encoder_soil.pkl'))
le_zone = joblib.load(os.path.join(MODEL_DIR, 'encoder_zone.pkl'))

# Load data
historical_df = pd.read_csv(os.path.join(DATA_DIR, 'historical_data.csv'))
forecast_df = pd.read_csv(os.path.join(DATA_DIR, 'forecast_data.csv'))

# ---- Simple spatial context for Karnataka location resolving (no Shapely) ----
# Rough bounding box for Karnataka (lat_min, lon_min, lat_max, lon_max)
KARNATAKA_BOUNDS = (11.5, 74.0, 18.7, 78.8)


def _is_within_karnataka(lat: float, lon: float) -> bool:
    lat_min, lon_min, lat_max, lon_max = KARNATAKA_BOUNDS
    return lat_min <= lat <= lat_max and lon_min <= lon <= lon_max


def resolve_location_from_point(lat: float, lon: float):
    """Very lightweight resolver that only checks a Karnataka bounding box.

    Returns (location_dict, status) where status is 'inside' or 'outside'.
    """
    if not _is_within_karnataka(lat, lon):
        return None, 'outside'

    # For now, we only confirm the point is somewhere in Karnataka and return
    # a generic marker so the rest of the pipeline (rainfall, yield, SI) works.
    return (
        {
            'district': 'Karnataka',
            'taluk': None,
            'agro_climatic_zone': None,
        },
        'inside',
    )


def get_normal_annual_rainfall_mm(district):
    """Approximate 10-year normal annual rainfall for a district.

    If the district is not present, falls back to a state-wide average.
    """
    if district:
        df = historical_df[historical_df['district'] == district]
    else:
        df = historical_df

    if df.empty:
        return None

    # Consider the last 10 years in the dataset (or fewer if not available)
    max_year = df['year'].max()
    min_year = max_year - 9
    window = df[df['year'].between(min_year, max_year)]
    if window.empty:
        window = df

    by_year = window.groupby('year')['rainfall'].mean()
    return float(by_year.mean()) if not by_year.empty else None


def _compute_gdd_for_location(lat: float, lon: float, base_temp_c: float = 10.0):
    """Fetch daily Tmax/Tmin via Open-Meteo and compute cumulative GDD.

    Returns a dict or None if the external API fails.
    """
    today = date.today()
    start = today.replace(month=1, day=1)

    try:
        resp = requests.get(
            'https://archive-api.open-meteo.com/v1/era5',
            params={
                'latitude': lat,
                'longitude': lon,
                'start_date': start.isoformat(),
                'end_date': today.isoformat(),
                'daily': 'temperature_2m_max,temperature_2m_min',
                'timezone': 'UTC',
            },
            timeout=12,
        )
        resp.raise_for_status()
        payload = resp.json()
        daily = payload.get('daily') or {}
        tmax_list = daily.get('temperature_2m_max') or []
        tmin_list = daily.get('temperature_2m_min') or []

        gdds = []
        for tmax, tmin in zip(tmax_list, tmin_list):
            if tmax is None or tmin is None:
                continue
            g = ((float(tmax) + float(tmin)) / 2.0) - base_temp_c
            gdds.append(max(g, 0.0))

        cumulative = float(sum(gdds))
        return {
            'base_temp_c': base_temp_c,
            'cumulative_gdd': cumulative,
            'start_date': start.isoformat(),
            'end_date': today.isoformat(),
            'days_count': len(gdds),
        }
    except Exception:
        return None


RECOMMENDED_NPK_PER_HA = {
    'Red': {'N': 80.0, 'P': 40.0, 'K': 40.0},
    'Black': {'N': 100.0, 'P': 50.0, 'K': 40.0},
    'Loamy': {'N': 90.0, 'P': 45.0, 'K': 45.0},
    'Sandy': {'N': 60.0, 'P': 30.0, 'K': 30.0},
    'Alluvial': {'N': 90.0, 'P': 40.0, 'K': 40.0},
}


def _land_to_hectares(size: float, unit: str) -> float:
    if unit.lower() in ('acre', 'acres'):
        return size * 0.404685
    return size


def _nutrient_score_and_gap(npk: dict, soil_type: str, area_ha: float):
    soil_key = soil_type.capitalize()
    rec = RECOMMENDED_NPK_PER_HA.get(soil_key)
    if not rec or area_ha <= 0:
        return 0.6, None

    # recommended total over the full area
    recN = rec['N'] * area_ha
    recP = rec['P'] * area_ha
    recK = rec['K'] * area_ha

    n = float(npk.get('n') or 0.0)
    p = float(npk.get('p') or 0.0)
    k = float(npk.get('k') or 0.0)

    def ratio(applied, recommended):
        if recommended <= 0:
            return 1.0
        return max(0.0, min(1.5, applied / recommended))

    rN = ratio(n, recN)
    rP = ratio(p, recP)
    rK = ratio(k, recK)

    # weight N:P:K => 0.4 : 0.3 : 0.3
    score = 0.4 * rN + 0.3 * rP + 0.3 * rK
    score = max(0.0, min(1.5, score)) / 1.5  # normalize to 0..1

    # Build a human-readable gap message based on the largest deficit
    gaps = []
    if recN > 0 and n < recN:
        gaps.append(('Nitrogen (N)', (recN - n) / recN))
    if recP > 0 and p < recP:
        gaps.append(('Phosphorus (P)', (recP - p) / recP))
    if recK > 0 and k < recK:
        gaps.append(('Potassium (K)', (recK - k) / recK))

    gap_msg = None
    if gaps:
        nutrient, frac = max(gaps, key=lambda t: t[1])
        pct = int(round(frac * 100))
        gap_msg = (
            f"Your {nutrient} level is about {pct}% below the optimal recommendation for {soil_key} soil; "
            f"consider top-dressing or adjusting your fertilizer plan."
        )

    return score, gap_msg


def _maturity_score(sowing_date_str: str, variety: str) -> float:
    if not sowing_date_str:
        return 0.5
    try:
        sow = datetime.strptime(sowing_date_str, '%Y-%m-%d').date()
    except ValueError:
        return 0.5

    days_since = (date.today() - sow).days
    if days_since <= 0:
        return 0.2

    v = (variety or '').lower()
    if 'short' in v:
        cycle = 100
    elif 'long' in v:
        cycle = 150
    else:
        cycle = 120

    return max(0.0, min(1.0, days_since / cycle))


def _biomass_signal(crop_name):
    """Proxy for NDVI using historical NDVI for the crop, or state average."""
    df = historical_df
    if crop_name:
        df_crop = df[df['crop'].str.lower() == crop_name.lower()]
        if not df_crop.empty:
            ndvi_mean = float(df_crop['ndvi'].mean())
        else:
            ndvi_mean = float(df['ndvi'].mean())
    else:
        ndvi_mean = float(df['ndvi'].mean())

    # NDVI usually in [-1,1]; map to 0..1 assuming -0.2..0.8 typical range
    return max(0.0, min(1.0, (ndvi_mean + 0.2) / 1.0))


def _predict_yield_tonnage(area_ha, crop_name, variety, npk, soil_type, gdd_info, sowing_date):
    # components in 0..1
    biomass = _biomass_signal(crop_name)
    maturity = _maturity_score(sowing_date, variety)
    nutrient_score, gap_msg = _nutrient_score_and_gap(npk, soil_type, area_ha)

    # basic yield potential per ha (can be tuned by crop)
    base_yield_tha = 3.0
    name = (crop_name or '').lower()
    if 'paddy' in name or 'rice' in name:
        base_yield_tha = 4.0
    elif 'maize' in name or 'corn' in name:
        base_yield_tha = 3.5
    elif 'ragi' in name or 'millet' in name:
        base_yield_tha = 2.5

    # use a weighted index across the three components
    composite = 0.4 * biomass + 0.3 * nutrient_score + 0.3 * maturity
    # map composite 0..1 -> factor 0.6..1.4
    factor = 0.6 + 0.8 * max(0.0, min(1.0, composite))

    yield_per_ha_t = base_yield_tha * factor
    total_tonnage_t = yield_per_ha_t * max(area_ha, 0.0)

    # derive a confidence interval: larger when maturity is low or GDD missing
    base_ci = 10.0
    if maturity < 0.4:
        base_ci += 5.0
    if gdd_info is None:
        base_ci += 5.0

    # per acre
    area_ac = area_ha / 0.404685 if area_ha > 0 else 0.0
    yield_per_acre_t = yield_per_ha_t * 0.404685

    return {
        'total_tonnage_t': total_tonnage_t,
        'yield_per_hectare_t': yield_per_ha_t,
        'yield_per_acre_t': yield_per_acre_t,
        'confidence_interval_pct': base_ci,
        'nutrient_gap_message': gap_msg,
        'biomass_index': biomass,
        'nutrient_index': nutrient_score,
        'maturity_index': maturity,
    }

# Climate-resilient crops mapping
RESILIENT_CROPS = {
    'very_low': {
        'drought_tolerant': [
            {'crop': 'Ragi', 'variety': 'ML-365', 'traits': 'Extreme drought tolerance, 115 days', 'utility': 'Fodder & Grain security'},
            {'crop': 'Jowar', 'variety': 'M-35-1', 'traits': 'Drought hardy, winter adapted', 'utility': 'Staple for arid belts'},
            {'crop': 'Red Gram', 'variety': 'BRG-2', 'traits': 'Wilt resistant, deep rooted', 'utility': 'High protein pulse'}
        ],
        'description': 'Arid zone requiring specialized drought-tolerant varieties'
    },
    'low': {
        'drought_tolerant': [
            {'crop': 'Ragi', 'variety': 'GPU-28', 'traits': 'Early maturity (100 days)', 'utility': 'Suited for late monsoon'},
            {'crop': 'Groundnut', 'variety': 'TMV-2', 'traits': 'Drought resistant, bunch type', 'utility': 'High oil & protein'},
            {'crop': 'Sunflower', 'variety': 'KBSH-41', 'traits': 'Efficient water use, high yield', 'utility': 'Commercial oilseed'}
        ],
        'description': 'Dry zone suited for short-duration resilient varieties'
    },
    'moderate': {
        'balanced': [
            {'crop': 'Red Gram', 'variety': 'BRG-1', 'traits': 'Disease resistant, steady yield', 'utility': 'Intercropping champion'},
            {'crop': 'Maize', 'variety': 'CP-818', 'traits': 'Heat resistant, high biomass', 'utility': 'Poultry feed & silage'},
            {'crop': 'Cotton', 'variety': 'DCH-32', 'traits': 'Fiber quality, pest hardy', 'utility': 'Cash crop stability'}
        ],
        'description': 'Moderate rainfall zone suitable for diverse resilient varieties'
    },
    'high': {
        'flood_tolerant': [
            {'crop': 'Paddy', 'variety': 'MTU-1010', 'traits': 'Water efficient, short duration', 'utility': 'Wetland security'},
            {'crop': 'Sugarcane', 'variety': 'Co-86032', 'traits': 'Water-logging hardy, high sugar', 'utility': 'Industrial standard'},
            {'crop': 'Turmeric', 'variety': 'Pratibha', 'traits': 'Improved curcumin, rot resistant', 'utility': 'High-value export'}
        ],
        'description': 'High rainfall zone ideal for moisture-loving resilient varieties'
    },
    'very_high': {
        'flood_tolerant': [
            {'crop': 'Paddy', 'variety': 'Jaya', 'traits': 'High yielding, fertilizer responsive', 'utility': 'High output wetland'},
            {'crop': 'Banana', 'variety': 'G-9', 'traits': 'Wind resistant, fast fruiting', 'utility': 'Year-round income'}
        ],
        'plantation': [
            {'crop': 'Arecanut', 'variety': 'Mangala', 'traits': 'Early maturity, heavy bearing', 'utility': 'Primary hill economy'},
            {'crop': 'Coffee', 'variety': 'Cauvery', 'traits': 'Leaf rust resistant, high density', 'utility': 'Climate adaptive hill crop'}
        ],
        'description': 'Very high rainfall zone suited for plantation and wetland varieties'
    }
}

GOVT_SCHEMES = [
    {
        'name': 'Krishi Bhagya (Karnataka)',
        'description': 'State scheme supporting farm ponds, micro-irrigation and water harvesting for dryland farmers.',
        'link': 'https://raitamitra.karnataka.gov.in/info-3/Krishi+Bhagya/kn'
    },
    {
        'name': 'Bhoochetana (Karnataka)',
        'description': 'Soil health improvement and balanced nutrient management to enhance crop productivity.',
        'link': 'https://raitamitra.karnataka.gov.in'
    },
    {
        'name': 'Raitha Siri (Karnataka)',
        'description': 'Support for millets and climate-resilient crops to improve farmer income and nutrition.',
        'link': 'https://raitamitra.karnataka.gov.in'
    },
    {
        'name': 'PMKSY (Pradhan Mantri Krishi Sinchayee Yojana)',
        'description': 'Central scheme for irrigation infrastructure, water-use efficiency and more crop per drop.',
        'link': 'https://pmksy.gov.in/'
    },
    {
        'name': 'PMFBY (Pradhan Mantri Fasal Bima Yojana)',
        'description': 'Central crop insurance scheme protecting farmers against weather and yield losses.',
        'link': 'https://pmfby.gov.in'
    },
    {
        'name': 'Soil Health Card Scheme',
        'description': 'Nation-wide soil testing and nutrient management recommendations for farmers.',
        'link': 'https://soilhealth.dac.gov.in'
    }
]


@app.route('/api/recommendations/<district>', methods=['GET'])
def get_recommendations(district):
    """Returns climate-resilient crop recommendations for a district."""
    # Find district's rainfall profile (simulated lookup)
    # In a real app, this would use the climate_service
    rainfall_mm = get_normal_annual_rainfall_mm(district) or 1000.0
    
    if rainfall_mm < 600:
        zone = 'very_low'
        rainfall_zone = 'very_low'
    elif rainfall_mm < 900:
        zone = 'low'
        rainfall_zone = 'low'
    elif rainfall_mm < 1200:
        zone = 'moderate'
        rainfall_zone = 'moderate'
    elif rainfall_mm < 1800:
        zone = 'high'
        rainfall_zone = 'high'
    else:
        zone = 'very_high'
        rainfall_zone = 'very_high'
        
    profile = RESILIENT_CROPS.get(zone, RESILIENT_CROPS['moderate'])
    
    recs = []
    # Mix of drought/flood tolerant based on zone
    crops_list = profile.get('drought_tolerant', []) + profile.get('flood_tolerant', []) + profile.get('heat_resistant', []) + profile.get('balanced', []) + profile.get('moisture_loving', []) + profile.get('plantation', [])
    
    for item in crops_list[:5]: # top 5
        recs.append({
            'crop': item['crop'],
            'variety': item['variety'],
            'traits': item['traits'],
            'utility': item['utility'],
            'category': 'Drought Tolerant' if zone in ('very_low', 'low') else 'Flood Tolerant' if zone in ('high', 'very_high') else 'Resilient',
            'reason': f"Variety {item['variety']} is optimized for {rainfall_zone} rainfall in {district}."
        })
        
    return jsonify({
        'district': district,
        'zone': profile['description'],
        'rainfall_zone': rainfall_zone,
        'forecast': {
            'rainfall': round(rainfall_mm / 12, 1), # Monthly avg
            'temperature': 28.5
        },
        'recommendations': recs,
        'schemes': GOVT_SCHEMES[:3], # Pick first 3 for diversity
        'zone_description': profile['description']
    }), 200

@app.route('/api/v1/water/intelligence', methods=['POST'])
def api_water_intelligence():
    """Smart water management insights."""
    data = request.json or {}
    crop_type = data.get('crop_type', 'Paddy')
    soil_type = data.get('soil_type', 'Red')
    district = data.get('district', 'Mysuru')
    
    # Simple simulated intelligence
    eto = 4.5 # Reference Evapotranspiration
    kc = 1.1 if crop_type == 'Paddy' else 0.8 # Crop coefficient
    etc = eto * kc
    
    # Simulated soil moisture
    soil_moisture = [
        {'date': (date.today()).isoformat(), 'level': 65, 'status': 'Optimal'},
        {'date': (date.today()).isoformat(), 'level': 62, 'status': 'Optimal'},
    ]
    
    # Simulated recommendation
    recommendation = {
        'next_irrigation': '2 days from now',
        'amount_mm': round(etc * 3, 1),
        'advice': f"Current evaporation is high. Ensure {crop_type} has standing water of 2-3cm if possible."
    }
    
    # Nearby dam (simulated)
    # In a real app, this would use a spatial lookup against a dam database
    dams = {
        'Mysuru': {'name': 'KRS Dam', 'water_level': 82, 'status': 'good', 'capacity': 49.4},
        'Mandya': {'name': 'KRS Dam', 'water_level': 82, 'status': 'good', 'capacity': 49.4},
        'Hassan': {'name': 'Hemavathi Reservoir', 'water_level': 75, 'status': 'good', 'capacity': 37.1},
        'Bangalore': {'name': 'Arkavathi Dam', 'water_level': 45, 'status': 'moderate', 'capacity': 10.5},
    }
    
    source_info = dams.get(district, {'name': f'{district} Local Catchment', 'water_level': 60, 'status': 'moderate', 'capacity': 5.0})
    
    if data.get('irrigation_type') == 'Borewell':
        source_info = {
            'stress_level': 'High',
            'depth_trend': 'Dropping 0.5m/year',
            'advice': 'Consider installing a recharge well or moving to drip irrigation.'
        }

    return jsonify({
        'crop': crop_type,
        'water_req': {'eto': eto, 'kc': kc, 'etc_mm_day': round(etc, 2)},
        'soil_moisture': soil_moisture,
        'recommendation': recommendation,
        'source_info': source_info
    }), 200

@app.route('/api/ndim/district-analysis/<district>', methods=['GET'])
def api_ndim_district_analysis(district):
    """District-level sustainability analysis for NDIM (Nutrition & Diversity Insight Module)."""
    # Sample logic: simulate metrics based on district rainfall
    rainfall_mm = get_normal_annual_rainfall_mm(district) or 1000.0
    
    # Simple deterministic simulation
    score_base = 75 if rainfall_mm > 800 else 60
    
    analysis_data = {
        'district_name': district,
        'avg_nutrition_metrics': {
            'nutrition_score': score_base,
            'cdi': 68, # Crop Diversity Index
            'cif': 72  # Climate Impact Factor
        },
        'risk_distribution': {
            'Low': 45,
            'Medium': 30,
            'High': 15,
            'Critical': 10
        },
        'crop_distribution': {
            'Paddy': 40 if rainfall_mm > 1000 else 20,
            'Ragi': 30 if rainfall_mm < 1000 else 10,
            'Maize': 20,
            'Sugarcane': 10
        },
        'recommendations_summary': {
            'irrigation_improvement': 65 # Potential for water saving
        },
        'nutrition_trends': [
            {'month': 'Jan', 'score': 65},
            {'month': 'Mar', 'score': 72},
            {'month': 'May', 'score': 68},
            {'month': 'Jul', 'score': 80}
        ]
    }
    
    return jsonify({
        'status': 'success',
        'data': analysis_data
    }), 200

def login_required(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Authentication required'}), 401
        return f(*args, **kwargs)
    return wrapper


def role_required(*roles):
    def decorator(f):
        @wraps(f)
        def wrapper(*args, **kwargs):
            if 'user_id' not in session:
                return jsonify({'error': 'Authentication required'}), 401
            if session.get('role') not in roles:
                return jsonify({'error': 'Forbidden', 'detail': 'Insufficient role'}), 403
            return f(*args, **kwargs)
        return wrapper
    return decorator


@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'timestamp': datetime.now().isoformat()})

from shapely.geometry import Point, Polygon, shape

# 10 Agri-Climatic Zones of Karnataka (Approximate Polygons)
# Coordinates are approximate bounding boxes or polygons for demonstration.
KARNATAKA_ZONES = [
    {
        'id': 1,
        'name': 'North Eastern Transition Zone',
        'crops': ['Jowar', 'Bajra', 'Pulses', 'Oilseeds', 'Cotton'],
        'polygon': Polygon([(76.8, 17.5), (77.7, 17.5), (77.7, 18.5), (76.8, 18.5)]) # Bidar area
    },
    {
        'id': 2,
        'name': 'North Eastern Dry Zone',
        'crops': ['Paddy', 'Jowar', 'Bajra', 'Pulses', 'Sunflower'],
        'polygon': Polygon([(76.0, 16.0), (77.5, 16.0), (77.5, 17.5), (76.0, 17.5)]) # Gulbarga/Raichur
    },
    {
        'id': 3,
        'name': 'Northern Dry Zone',
        'crops': ['Jowar', 'Maize', 'Bajra', 'Groundnut', 'Cotton', 'Wheat'],
        'polygon': Polygon([(75.0, 15.0), (76.5, 15.0), (76.5, 17.0), (75.0, 17.0)]) # Bijapur/Bagalkot
    },
    {
        'id': 4,
        'name': 'Central Dry Zone',
        'crops': ['Ragi', 'Jowar', 'Maize', 'Groundnut', 'Sunflower', 'Coconut'],
        'polygon': Polygon([(75.5, 13.0), (77.0, 13.0), (77.0, 15.0), (75.5, 15.0)]) # Chitradurga
    },
    {
        'id': 5,
        'name': 'Eastern Dry Zone',
        'crops': ['Ragi', 'Maize', 'Pulses', 'Groundnut', 'Red Gram', 'Mango'],
        'polygon': Polygon([(77.0, 12.5), (78.5, 12.5), (78.5, 14.5), (77.0, 14.5)]) # Kolar/Bangalore
    },
    {
        'id': 6,
        'name': 'Southern Dry Zone',
        'crops': ['Ragi', 'Paddy', 'Pulses', 'Coconut', 'Sugarcane'],
        'polygon': Polygon([(76.0, 11.5), (77.5, 11.5), (77.5, 13.0), (76.0, 13.0)]) # Mysore/Mandya
    },
    {
        'id': 7,
        'name': 'Southern Transition Zone',
        'crops': ['Paddy', 'Ragi', 'Ginger', 'Coffee', 'Pepper'],
        'polygon': Polygon([(75.5, 11.5), (76.5, 11.5), (76.5, 12.5), (75.5, 12.5)]) # Hassan
    },
    {
        'id': 8,
        'name': 'Northern Transition Zone',
        'crops': ['Paddy', 'Jowar', 'Groundnut', 'Cotton', 'Chilli', 'Soybean'],
        'polygon': Polygon([(74.5, 14.5), (75.5, 14.5), (75.5, 16.0), (74.5, 16.0)]) # Dharwad/Haveri
    },
    {
        'id': 9,
        'name': 'Hilly Zone (Malnad)',
        'crops': ['Paddy', 'Coffee', 'Arecanut', 'Pepper', 'Cardamom', 'Ginger'],
        'polygon': Polygon([(74.5, 11.5), (75.5, 11.5), (75.5, 15.0), (74.5, 15.0)]) # Kodagu/Chikmagalur
    },
    {
        'id': 10,
        'name': 'Coastal Zone',
        'crops': ['Paddy', 'Coconut', 'Arecanut', 'Cashew', 'Mango'],
        'polygon': Polygon([(74.0, 12.5), (75.0, 12.5), (75.0, 15.0), (74.0, 15.0)]) # Udupi/Dakshina Kannada
    }
]


def _resolve_agro_zone(lat, lon):
    if not _is_within_karnataka(lat, lon):
        return None
    
    point = Point(lon, lat)
    for z in KARNATAKA_ZONES:
        if z['polygon'].contains(point):
            return {
                'id': z['id'],
                'name': z['name'],
                'crops': z['crops']
            }
            
    # Fallback to nearest zone or generic if point is within bounds but not in specific polys (gaps)
    # For now, simplistic fallback to nearest centroid could be added, but returning generic is safer.
    return {
        'id': 0,
        'name': 'Karnataka (Generic Zone)',
        'crops': ['Paddy', 'Maize', 'Ragi', 'Jowar']
    }


@app.route('/api/v1/location/resolve', methods=['POST'])
def api_resolve_location():
    """Resolve GPS coordinates to district/taluk/agro-climatic zone for Karnataka.

    Returns 400 with 'Location outside service area' if point is outside Karnataka bounds.
    """
    data = request.get_json(force=True, silent=True) or {}
    lat = data.get('lat')
    lon = data.get('lng') or data.get('lon')

    try:
        lat = float(lat)
        lon = float(lon)
    except (TypeError, ValueError):
        return jsonify({'error': 'lat and lng are required as numeric values'}), 400

    location, status = resolve_location_from_point(lat, lon)
    if status == 'outside_karnataka':
        return jsonify({'error': 'Location outside service area (Karnataka only)'}), 400
    elif status == 'outside':
        return jsonify({'error': 'Location outside service area'}), 400

    zone = _resolve_agro_zone(lat, lon)

    return jsonify({
        **location,
        'agro_climatic_zone_id': zone['id'] if zone else None,
        'agro_climatic_zone_name': zone['name'] if zone else None,
    }), 200


@app.route('/api/v1/water/resolve-location', methods=['POST'])
def api_water_resolve_location():
    """Resolve GPS to district/taluk for water intelligence module."""
    data = request.get_json(force=True, silent=True) or {}
    lat = data.get('lat')
    lon = data.get('lng') or data.get('lon')

    try:
        lat = float(lat)
        lon = float(lon)
    except (TypeError, ValueError):
        return jsonify({'error': 'lat and lng are required'}), 400

    location, status = resolve_location_from_point(lat, lon)
    if status == 'outside':
        return jsonify({'error': 'Location outside service area'}), 400

    # Simulate basin info
    basin = 'Cauvery Basin' if lat < 13.5 else 'Krishna Basin'
    
    # Try to get real district from geo service if possible
    info = get_district_from_lat_lon(lat, lon)
    if info:
        location['district'] = info['district']
        location['taluk'] = info['taluk']

    return jsonify({
        **location,
        'basin': basin
    }), 200


@app.route('/api/v1/geo/resolve', methods=['POST'])
def api_geo_resolve():
    """Resolve GPS to district/taluk + agro-climatic zone and dominant crops."""
    data = request.get_json(force=True, silent=True) or {}
    lat = data.get('lat')
    lon = data.get('lng') or data.get('lon')

    try:
        lat = float(lat)
        lon = float(lon)
    except (TypeError, ValueError):
        return jsonify({'error': 'lat and lng are required as numeric values'}), 400

    location, status = resolve_location_from_point(lat, lon)
    if status == 'outside':
        return jsonify({'error': 'Region not supported', 'outside': True}), 400

    zone = _resolve_agro_zone(lat, lon)
    crops = zone['crops'] if zone else []

    return jsonify({
        'district': location.get('district'),
        'taluk': location.get('taluk'),
        'agro_climatic_zone_id': zone['id'] if zone else None,
        'agro_climatic_zone_name': zone['name'] if zone else None,
        'dominant_crops': crops,
    }), 200


@app.route('/api/v1/rainfall/annual', methods=['POST'])
def api_annual_rainfall():
    """Return cumulative annual rainfall and deviation vs 10-year normal for the GPS point.

    Uses the Open-Meteo ERA5 archive API to aggregate rainfall from January 1 of the
    current year up to today, and compares it against a climatological normal derived
    from the historical CSV for the resolved district.
    """
    data = request.get_json(force=True, silent=True) or {}
    lat = data.get('lat')
    lon = data.get('lng') or data.get('lon')

    try:
        lat = float(lat)
        lon = float(lon)
    except (TypeError, ValueError):
        return jsonify({'error': 'lat and lng are required as numeric values'}), 400

    location, status = resolve_location_from_point(lat, lon)
    if status == 'outside':
        return jsonify({'error': 'Location outside service area'}), 400

    today = date.today()
    start = today.replace(month=1, day=1)

    try:
        resp = requests.get(
            'https://archive-api.open-meteo.com/v1/era5',
            params={
                'latitude': lat,
                'longitude': lon,
                'start_date': start.isoformat(),
                'end_date': today.isoformat(),
                'daily': 'precipitation_sum',
                'timezone': 'UTC',
            },
            timeout=10,
        )
        resp.raise_for_status()
        payload = resp.json()
        daily = payload.get('daily') or {}
        series = daily.get('precipitation_sum') or []
        cumulative = float(sum(v for v in series if v is not None))
    except Exception as exc:  # pragma: no cover - network issues
        return jsonify({'error': f'Unable to fetch rainfall data: {exc}'}), 502

    normal = get_normal_annual_rainfall_mm(location.get('district'))
    deviation_pct = None
    if normal and normal > 0:
        deviation_pct = (cumulative - normal) / normal * 100.0

    return (
        jsonify(
            {
                'location': location,
                'cumulative_mm': round(cumulative, 1),
                'normal_mm': round(normal, 1) if normal is not None else None,
                'deviation_pct': round(deviation_pct, 1) if deviation_pct is not None else None,
                'from_date': start.isoformat(),
                'to_date': today.isoformat(),
            }
        ),
        200,
    )


CROP_GDD_BASE = {
    'paddy': 15.0,
    'rice': 15.0,
    'maize': 10.0,
    'corn': 10.0,
    'ragi': 8.0,
    'wheat': 5.0,
    'jowar': 8.0,
    'sunflower': 8.0,
}

CROP_GDD_THRESHOLD = {
    'paddy': 1500.0,
    'rice': 1500.0,
    'maize': 1200.0,
    'corn': 1200.0,
    'ragi': 1100.0,
    'wheat': 1000.0,
    'jowar': 1100.0,
    'sunflower': 1050.0,
}


def _crop_tbase(crop_name):
    n = (crop_name or '').lower()
    for key, tbase in CROP_GDD_BASE.items():
        if key in n:
            return tbase
    return 10.0


def _crop_threshold(crop_name):
    n = (crop_name or '').lower()
    for key, thr in CROP_GDD_THRESHOLD.items():
        if key in n:
            return thr
    return 1000.0


@app.route('/api/v1/gdd/track', methods=['POST'])
def api_gdd_track():
    """GPS-driven GDD tracker for a selected crop.

    Expects JSON: { lat, lng, crop_name }
    """
    data = request.get_json(force=True, silent=True) or {}
    lat = data.get('lat')
    lon = data.get('lng') or data.get('lon')
    crop_name = (data.get('crop_name') or '').strip()

    try:
        lat = float(lat)
        lon = float(lon)
    except (TypeError, ValueError):
        return jsonify({'error': 'lat and lng are required as numeric values'}), 400

    location, status = resolve_location_from_point(lat, lon)
    if status == 'outside':
        # Global fallback: compute GDD but no district/taluk
        tbase = _crop_tbase(crop_name)
        gdd = _compute_gdd_for_location(lat, lon, base_temp_c=tbase)
        if not gdd:
            return jsonify({'error': 'Unable to compute GDD for this location'}), 502
        thr = _crop_threshold(crop_name)
        frac = min(1.0, gdd['cumulative_gdd'] / thr) if thr > 0 else 0.0
        return jsonify({
            'outside': True,
            'location': None,
            'crop': {
                'name': crop_name,
                'tbase_c': tbase,
                'gdd_threshold': thr,
            },
            'gdd': gdd,
            'progress': {
                'fraction': frac,
                'percent': frac * 100.0,
            },
            'message': 'Region not supported for local district mapping; using global GDD only.',
        }), 200

    tbase = _crop_tbase(crop_name)
    gdd = _compute_gdd_for_location(lat, lon, base_temp_c=tbase)
    if not gdd:
        return jsonify({'error': 'Unable to compute GDD for this location'}), 502

    thr = _crop_threshold(crop_name)
    frac = min(1.0, gdd['cumulative_gdd'] / thr) if thr > 0 else 0.0

    return jsonify({
        'outside': False,
        'location': location,
        'crop': {
            'name': crop_name,
            'tbase_c': tbase,
            'gdd_threshold': thr,
        },
        'gdd': gdd,
        'progress': {
            'fraction': frac,
            'percent': frac * 100.0,
        },
    }), 200


@app.route('/api/v1/yield/predict', methods=['POST'])
def api_yield_predict():
    """GPS-aware yield prediction using GDD, NPK, and growth stage.

    Request JSON schema (all lower_snake_case):
    {
      "lat": <float|null>,
      "lng": <float|null>,
      "crop_name": "Paddy",
      "variety": "Sona Masuri",
      "sowing_date": "YYYY-MM-DD",
      "npk": {"n": <float>, "p": <float>, "k": <float>},
      "land_size": <float>,
      "land_unit": "acre" | "hectare",
      "soil_type": "Red" | "Black" | ...
    }
    """
    data = request.get_json(force=True, silent=True) or {}

    lat = data.get('lat')
    lon = data.get('lng') or data.get('lon')
    crop_name = (data.get('crop_name') or '').strip()
    variety = (data.get('variety') or '').strip()
    sowing_date = data.get('sowing_date') or ''
    npk = data.get('npk') or {}
    land_size = data.get('land_size') or 0
    land_unit = (data.get('land_unit') or 'acre').lower()
    soil_type = (data.get('soil_type') or 'Red').capitalize()

    try:
      land_size_f = float(land_size)
    except (TypeError, ValueError):
      return jsonify({'error': 'land_size must be numeric'}), 400

    if land_size_f <= 0:
      return jsonify({'error': 'land_size must be greater than zero'}), 400

    gdd_info = None
    if lat is not None and lon is not None:
      try:
        lat_f = float(lat)
        lon_f = float(lon)
        # only compute GDD if within Karnataka bounds
        loc, status = resolve_location_from_point(lat_f, lon_f)
        if status == 'inside':
          gdd_info = _compute_gdd_for_location(lat_f, lon_f)
      except (TypeError, ValueError):
        pass

    area_ha = _land_to_hectares(land_size_f, land_unit)
    prediction = _predict_yield_tonnage(
      area_ha=area_ha,
      crop_name=crop_name,
      variety=variety,
      npk=npk,
      soil_type=soil_type,
      gdd_info=gdd_info,
      sowing_date=sowing_date,
    )

    return jsonify({'gdd': gdd_info, 'prediction': prediction}), 200


@app.route('/api/auth/signup', methods=['POST'])
def signup():
    data = request.json or {}
    email = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''
    role = (data.get('role') or '').strip().lower()

    if not email or '@' not in email:
        return jsonify({'error': 'Invalid email address'}), 400
    if not password or len(password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters'}), 400
    if role not in ('farmer', 'researcher', 'guest'):
        return jsonify({'error': 'Role must be farmer, researcher, or guest'}), 400

    existing = get_user_by_email(email)
    if existing:
        return jsonify({'error': 'Email already registered'}), 400

    password_hash = generate_password_hash(password)
    create_user(email, password_hash, role)
    user = get_user_by_email(email)

    session['user_id'] = user['id']
    session['role'] = user['role']
    session['email'] = user['email']

    return jsonify({'id': user['id'], 'email': user['email'], 'role': user['role']}), 201


@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.json or {}
    email = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''

    user = get_user_by_email(email)
    if not user or not check_password_hash(user['password_hash'], password):
        return jsonify({'error': 'Invalid email or password'}), 401

    # Optional: enforce that user role matches requested role if provided.
    requested_role = (data.get('role') or '').strip().lower()
    if requested_role and requested_role != user['role']:
        return jsonify({'error': 'This account is not registered with the requested role', 'role': user['role']}), 403

    session['user_id'] = user['id']
    session['role'] = user['role']
    session['email'] = user['email']

    return jsonify({'id': user['id'], 'email': user['email'], 'role': user['role']}), 200


@app.route('/api/auth/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({'status': 'logged_out'}), 200


@app.route('/api/auth/me', methods=['GET'])
def me():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'user': None}), 200
    user = get_user_by_id(user_id)
    if not user:
        session.clear()
        return jsonify({'user': None}), 200
    return jsonify({'user': {'id': user['id'], 'email': user['email'], 'role': user['role']}}), 200


# ---- SATELLITE & GEO SERVICES ----
from services.geo_service import get_district_from_lat_lon, get_drought_threshold
from services.sentinel_service import fetch_ndvi_image

@app.route('/api/v1/geo/district', methods=['POST'])
def api_geo_district():
    """Identify District/Taluk from GPS coordinates using local GeoJSON."""
    data = request.get_json(force=True, silent=True) or {}
    lat = data.get('lat')
    lon = data.get('lng') or data.get('lon')

    try:
        lat = float(lat)
        lon = float(lon)
    except (TypeError, ValueError):
        return jsonify({'error': 'lat and lng must be numeric'}), 400

    info = get_district_from_lat_lon(lat, lon)
    if not info:
        return jsonify({'found': False, 'message': 'Location not found in Karnataka districts'}), 404

    # Resolve Zone ID for threshold info
    # Re-using existing app logic for zone if possible, or simple lookup
    zone = _resolve_agro_zone(lat, lon)
    zone_id = zone['id'] if zone else None
    
    threshold = get_drought_threshold(zone_id)
    
    return jsonify({
        'found': True,
        'district': info['district'],
        'taluk': info['taluk'],
        'zone_id': zone_id,
        'drought_ndvi_threshold': threshold,
        'properties': info.get('properties', {})
    }), 200

@app.route('/api/v1/satellite/ndvi', methods=['POST'])
def api_satellite_ndvi():
    """Fetch NDVI Image for a location and date range."""
    data = request.get_json(force=True, silent=True) or {}
    lat = data.get('lat')
    lon = data.get('lng') or data.get('lon')
    start_date = data.get('start_date') # YYYY-MM-DD
    end_date = data.get('end_date')     # YYYY-MM-DD
    compare_year_ago = data.get('compare_history', False)

    try:
        lat = float(lat)
        lon = float(lon)
    except (TypeError, ValueError):
        return jsonify({'error': 'lat and lng must be numeric'}), 400

    if not start_date or not end_date:
        # Default to last 30 days
        today = date.today()
        end_date = today.isoformat()
        start_date = (today - timedelta(days=30)).isoformat()
    
    # Logic for Historical Comparison
    if compare_year_ago:
        # Shift dates back 1 year
        try:
            sd = datetime.strptime(start_date, '%Y-%m-%d')
            ed = datetime.strptime(end_date, '%Y-%m-%d')
            start_date = (sd - timedelta(days=365)).strftime('%Y-%m-%d')
            end_date = (ed - timedelta(days=365)).strftime('%Y-%m-%d')
        except ValueError:
            return jsonify({'error': 'Invalid date format'}), 400

    image_data = fetch_ndvi_image(lat, lon, start_date, end_date)
    
    if image_data:
        return send_file(
            BytesIO(image_data),
            mimetype='image/png',
            as_attachment=False,
            download_name='ndvi_map.png'
        )
    else:
        return jsonify({'error': 'Failed to fetch satellite imagery'}), 502




# ---- AGRO-EYE SERVICE ----
from services.agro_eye_service import agro_eye

# Start Scheduler (Avoid double run with reloader)
if os.environ.get('WERKZEUG_RUN_MAIN') == 'true' or not app.debug:
    agro_eye.start_scheduler()

@app.route('/api/v1/agroeye/phenology-map', methods=['GET'])
def api_agroeye_map():
    """Returns phenology status for all districts."""
    real_time = request.args.get('real_time') == 'true'
    data = agro_eye.get_map_data(real_time=real_time)
    return jsonify({
        'timestamp': datetime.now().isoformat(),
        'districts': data
    }), 200


# ---- RESEARCH ANALYTICS SERVICE ----
from services.ndvi_timeseries_service import ndvi_service
from services.climate_trend_service import climate_service

@app.route('/api/v1/research/ndvi-timeseries', methods=['GET'])
def api_ndvi_timeseries():
    """
    Get 10-year NDVI time-series analysis with anomaly detection
    Query params: lat, lon
    """
    try:
        lat = float(request.args.get('lat', 0))
        lon = float(request.args.get('lon', 0))
        
        if lat == 0 or lon == 0:
            return jsonify({'error': 'Valid lat and lon required'}), 400
        
        analysis = ndvi_service.get_time_series_analysis(lat, lon)
        return jsonify(convert_numpy(analysis)), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/v1/research/climate-trends', methods=['GET'])
def api_climate_trends():
    """
    Get 30-year climate trend analysis with Mann-Kendall tests
    Query params: district, crop (optional)
    """
    try:
        district = request.args.get('district', 'Bengaluru')
        crop = request.args.get('crop', None)
        
        analysis = climate_service.get_climate_analysis(district, crop)
        return jsonify(convert_numpy(analysis)), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/v1/research/export-data', methods=['POST'])
def api_export_research_data():
    """
    Export research data as CSV
    POST body: { data: [...], filename: 'export.csv' }
    """
    try:
        data = request.json.get('data', [])
        filename = request.json.get('filename', 'research_export.csv')
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # Convert to DataFrame
        df = pd.DataFrame(data)
        
        # Create CSV in memory
        output = BytesIO()
        df.to_csv(output, index=False)
        output.seek(0)
        
        return send_file(
            output,
            mimetype='text/csv',
            as_attachment=True,
            download_name=filename
        )
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/v1/research/vulnerability-map', methods=['GET'])
def api_vulnerability_map():
    """
    Get district vulnerability scores based on climate exposure and adaptive capacity
    """
    try:
        # Simulated vulnerability scores for Karnataka districts
        vulnerability_data = {
            'Bagalkote': {'exposure': 75, 'adaptive_capacity': 55, 'vulnerability': 65},
            'Belagavi': {'exposure': 60, 'adaptive_capacity': 70, 'vulnerability': 45},
            'Bengaluru Rural': {'exposure': 50, 'adaptive_capacity': 80, 'vulnerability': 35},
            'Bengaluru Urban': {'exposure': 45, 'adaptive_capacity': 90, 'vulnerability': 25},
            'Bidar': {'exposure': 70, 'adaptive_capacity': 50, 'vulnerability': 60},
            'Chamarajanagar': {'exposure': 65, 'adaptive_capacity': 55, 'vulnerability': 55},
            'Chikkaballapura': {'exposure': 60, 'adaptive_capacity': 60, 'vulnerability': 50},
            'Chikkamagaluru': {'exposure': 55, 'adaptive_capacity': 65, 'vulnerability': 45},
            'Chitradurga': {'exposure': 75, 'adaptive_capacity': 50, 'vulnerability': 65},
            'Dakshina Kannada': {'exposure': 50, 'adaptive_capacity': 75, 'vulnerability': 40},
            'Davanagere': {'exposure': 65, 'adaptive_capacity': 60, 'vulnerability': 52},
            'Dharwad': {'exposure': 60, 'adaptive_capacity': 70, 'vulnerability': 45},
            'Gadag': {'exposure': 70, 'adaptive_capacity': 55, 'vulnerability': 60},
            'Hassan': {'exposure': 55, 'adaptive_capacity': 65, 'vulnerability': 45},
            'Haveri': {'exposure': 65, 'adaptive_capacity': 58, 'vulnerability': 54},
            'Kalaburagi': {'exposure': 80, 'adaptive_capacity': 45, 'vulnerability': 70},
            'Kodagu': {'exposure': 50, 'adaptive_capacity': 70, 'vulnerability': 40},
            'Kolar': {'exposure': 70, 'adaptive_capacity': 55, 'vulnerability': 60},
            'Koppal': {'exposure': 75, 'adaptive_capacity': 50, 'vulnerability': 65},
            'Mandya': {'exposure': 60, 'adaptive_capacity': 65, 'vulnerability': 48},
            'Mysuru': {'exposure': 55, 'adaptive_capacity': 75, 'vulnerability': 40},
            'Raichur': {'exposure': 80, 'adaptive_capacity': 45, 'vulnerability': 70},
            'Ramanagara': {'exposure': 60, 'adaptive_capacity': 60, 'vulnerability': 50},
            'Shivamogga': {'exposure': 55, 'adaptive_capacity': 65, 'vulnerability': 45},
            'Tumakuru': {'exposure': 65, 'adaptive_capacity': 60, 'vulnerability': 52},
            'Udupi': {'exposure': 50, 'adaptive_capacity': 70, 'vulnerability': 42},
            'Uttara Kannada': {'exposure': 55, 'adaptive_capacity': 65, 'vulnerability': 45},
            'Vijayapura': {'exposure': 75, 'adaptive_capacity': 50, 'vulnerability': 65},
            'Yadgir': {'exposure': 80, 'adaptive_capacity': 45, 'vulnerability': 72}
        }
        
        return jsonify({
            'districts': vulnerability_data,
            'metadata': {
                'exposure_range': [0, 100],
                'adaptive_capacity_range': [0, 100],
                'vulnerability_range': [0, 100],
                'classification': {
                    'low': [0, 40],
                    'moderate': [40, 60],
                    'high': [60, 80],
                    'very_high': [80, 100]
                }
            }
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ---- RISK ASSESSMENT SERVICE ----
from services.risk_assessment_service import risk_service

@app.route('/api/v1/risk/context', methods=['GET'])
def api_risk_context():
    """
    Returns historical vulnerability index for a district.
    """
    district = request.args.get('district')
    if not district:
        return jsonify({'error': 'District is required'}), 400
    
    v_index = risk_service.get_vulnerability_index(district)
    return jsonify({
        'district': district,
        'vulnerability_index': v_index
    }), 200

@app.route('/api/v1/risk/calculate', methods=['POST'])
def api_risk_calculate():
    """
    Calculates CRI and matrix data based on user inputs.
    """
    try:
        data = request.json
        crop = data.get('crop', 'General')
        prod = float(data.get('production', 0.5))
        clim = float(data.get('climate', 0.5))
        mark = float(data.get('market', 0.5))
        fin = float(data.get('financial', 0.5))
        
        cri_result = risk_service.calculate_cri(crop, prod, clim, mark, fin)
        matrix = risk_service.get_risk_matrix_data(cri_result['cri'])
        
        return jsonify({
            'cri_result': cri_result,
            'matrix': matrix,
            'timestamp': datetime.now().isoformat()
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True, port=5000)
