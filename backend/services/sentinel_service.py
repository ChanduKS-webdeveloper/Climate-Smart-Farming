import requests
import os
import io
from datetime import datetime, timedelta

# User should set these env vars
CLIENT_ID = os.environ.get('SENTINEL_HUB_CLIENT_ID')
CLIENT_SECRET = os.environ.get('SENTINEL_HUB_CLIENT_SECRET')

TOKEN_URL = "https://services.sentinel-hub.com/oauth/token"
PROCESS_URL = "https://services.sentinel-hub.com/api/v1/process"

_access_token = None
_token_expiry = datetime.min

def _get_token():
    global _access_token, _token_expiry
    
    if not CLIENT_ID or not CLIENT_SECRET:
        # Fallback for dev without creds: return None to trigger mock mode
        return None
        
    if datetime.now() < _token_expiry:
        return _access_token
        
    try:
        data = {
            "grant_type": "client_credentials",
            "client_id": CLIENT_ID,
            "client_secret": CLIENT_SECRET
        }
        resp = requests.post(TOKEN_URL, data=data, timeout=5)
        resp.raise_for_status()
        token_data = resp.json()
        
        _access_token = token_data['access_token']
        expires_in = token_data.get('expires_in', 3600)
        _token_expiry = datetime.now() + timedelta(seconds=expires_in - 60)
        return _access_token
    except Exception as e:
        print(f"Sentinel Auth Failed: {e}")
        return None

def fetch_ndvi_image(lat, lon, start_date, end_date):
    """
    Fetches an NDVI image for the given location and date range.
    Returns: binary image data (PNG) or None if failed.
    """
    token = _get_token()
    
    # Bounding box around the point (approx 2km x 2km window)
    # 0.01 deg is roughly 1.1km. Let's do +/- 0.01 for a small tile.
    bbox = [lon - 0.01, lat - 0.01, lon + 0.01, lat + 0.01]
    
    # Evalscript for NDVI visualization
    evalscript = """
    //VERSION=3
    function setup() {
      return {
        input: ["B04", "B08", "dataMask"],
        output: { bands: 4 }
      };
    }

    function evaluatePixel(sample) {
      let ndvi = (sample.B08 - sample.B04) / (sample.B08 + sample.B04);
      
      // Map NDVI to colors
      // < 0.2: Red (Soil/Stress)
      // 0.2 - 0.4: Yellow (Low Vigor)
      // 0.4 - 0.6: Light Green
      // > 0.6: Dark Green (Healthy)
      
      let r=0, g=0, b=0, a=sample.dataMask;
      
      if (ndvi < 0.2) {
        // Reddish/Brown
        r = 0.6; g = 0.2; b = 0.0;
      } else if (ndvi < 0.4) {
        // Yellow
        r = 0.9; g = 0.9; b = 0.1;
      } else if (ndvi < 0.6) {
        // Light Green
        r = 0.5; g = 0.8; b = 0.2;
      } else {
        // Dark Green
        r = 0.1; g = 0.5; b = 0.1;
      }
      
      return [r, g, b, a];
    }
    """

    payload = {
        "input": {
            "bounds": {
                "bbox": bbox,
                "properties": {"crs": "http://www.opengis.net/def/crs/EPSG/0/4326"}
            },
            "data": [{
                "type": "sentinel-2-l2a",
                "dataFilter": {
                    "timeRange": {
                        "from": f"{start_date}T00:00:00Z",
                        "to": f"{end_date}T23:59:59Z"
                    },
                    "mosaickingOrder": "leastCC" # Least Cloud Cover
                }
            }]
        },
        "output": {
            "width": 512,
            "height": 512,
            "responses": [
                {
                    "identifier": "default",
                    "format": {
                        "type": "image/png"
                    }
                }
            ]
        },
        "evalscript": evalscript
    }
    
    if token:
        # Real Call
        try:
            headers = {
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json"
            }
            resp = requests.post(PROCESS_URL, json=payload, headers=headers, timeout=15)
            resp.raise_for_status()
            return resp.content
        except Exception as e:
            print(f"Sentinel API Error: {e}")
            return None
    else:
        # Mock Response if no token
        print("Using Mock Sentinel Image (No Credentials)")
        return _generate_mock_ndvi_image()

def _generate_mock_ndvi_image():
    """Generates a simple synthetic NDVI-like image using standard libs if possible, 
    or returns 1x1 pixel if no imaging libs available.
    """
    # Requires Pillow or similar, or we can just read a static file if we had one.
    # For now, let's try to return a very simple valid PNG header if we can't gen image.
    try:
        from PIL import Image
        img = Image.new('RGBA', (256, 256), color=(34, 139, 34, 255)) # Forest Green
        buf = io.BytesIO()
        img.save(buf, format='PNG')
        return buf.getvalue()
    except ImportError:
        # Minimal 1x1 Green PNG
        # Hex: 89 50 4E 47 ...
        return b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\x0bIDAT\x08\xd7c`\xa0\x1d\x00\x00\x00\x03\x00\x01\x1e\x8c\xb1\x91\xc4\xb0\x00\x00\x00\x00IEND\xaeB`\x82'
