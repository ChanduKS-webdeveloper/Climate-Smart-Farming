import json
import os
from shapely.geometry import shape, Point
from shapely.strtree import STRtree

# Path to GeoJSON
DATA_DIR = os.path.join(os.path.dirname(__file__), '..', '..', 'data')
GEOJSON_PATH = os.path.join(DATA_DIR, 'Karnataka_Districts.geojson')

_geo_index = None
_districts = []

def _load_districts():
    global _geo_index, _districts
    if _districts:
        return

    if not os.path.exists(GEOJSON_PATH):
        print(f"Warning: GeoJSON not found at {GEOJSON_PATH}")
        return

    try:
        with open(GEOJSON_PATH, 'r') as f:
            data = json.load(f)
        
        shapes = []
        for feature in data.get('features', []):
            geom = shape(feature['geometry'])
            props = feature['properties']
            # Store tuple of (geometry, properties)
            _districts.append((geom, props))
            shapes.append(geom)
        
        # Create spatial index for faster querying
        if shapes:
            _geo_index = STRtree(shapes)
            
    except Exception as e:
        print(f"Error loading GeoJSON: {e}")

def get_district_from_lat_lon(lat, lon):
    """
    Identify District and Taluk from Lat/Lon.
    Returns dictionary with properties or None.
    """
    _load_districts()
    
    if not _geo_index:
        return None

    point = Point(lon, lat)
    
    # Query the spatial index for candidates
    # STRtree.query returns indices of geometries that *might* intersect
    candidate_indices = _geo_index.query(point)
    
    for idx in candidate_indices:
        geom, props = _districts[idx]
        if geom.contains(point):
            return {
                'district': props.get('dtname') or props.get('DISTRICT') or 'Unknown',
                'taluk': props.get('thname') or props.get('TALUK') or 'Unknown',
                'properties': props
            }
            
    return None

def get_drought_threshold(zone_id):
    """
    Returns NDVI threshold for drought based on Agro-Climatic Zone ID.
    Lower zones (drier) might have lower expectations for 'healthy' but 
    we generally use standard NDVI thresholds for stress.
    
    However, allow customization:
    Dry Zones (1-4): Stricter check? Actually, dry zones naturally have lower NDVI.
    But 'Agricultural Drought' is deviation from normal.
    
    For this 'Satellite Health Map', we map:
    - Red: < 0.2 (Soil/Stress)
    - Yellow: 0.2 - 0.4 (Low Vigor)
    - Green: > 0.6 (Healthy)
    
    We can return a 'warning_level' specific to the zone.
    """
    # Zone IDs 1-4 are Dry Zones
    if zone_id and zone_id <= 4:
        return 0.25 # Slightly higher tolerance for low vigor? 
                    # Or maybe we flag drought if it drops below 0.25
    return 0.2 # Standard bare soil threshold
