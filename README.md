# Climate Change Affecting Global Food Security – Karnataka Focus

🌾 **AI-Powered Dashboard for Sustainable Agriculture**

An integrated web application featuring crop yield prediction and climate-resilient crop advisory systems for Karnataka districts. Built with Flask, React, and Machine Learning.

---

## 📋 Project Overview

This dashboard provides two main modules:

### 🎯 MODULE 1: Crop Yield Prediction & Recommendation
- AI-based yield prediction using Random Forest model
- District-wise analysis for 28 Karnataka districts
- Predictions for 5 major crops: Rice, Ragi, Maize, Sugarcane, and Pulses
- Interactive visualizations with historical trends
- Color-coded status indicators: "Stable", "At Risk", or "Declining"
- Exportable PDF reports with predictions

### 🌱 MODULE 2: Climate-Resilient Crop Advisory
- Government-recognized climate-resilient crop recommendations (NICRA/NMSA)
- Rainfall zone-based crop matching:
  - Drought-tolerant crops for low rainfall zones
  - Flood-tolerant crops for high rainfall zones
  - Heat-resistant varieties
- AI-generated explanations for crop suitability
- Government schemes and subsidy information
- Climate adaptation strategies

---

## 🏗️ Project Structure

```
climate-food-security/
├── backend/
│   ├── app.py                    # Flask API server
│   └── requirements.txt          # Python dependencies
├── frontend/
│   ├── public/
│   │   └── index.html           # HTML template
│   ├── src/
│   │   ├── components/
│   │   │   ├── YieldPrediction.js    # Module 1 component
│   │   │   └── CropAdvisory.js       # Module 2 component
│   │   ├── App.js               # Main app component
│   │   ├── App.css              # Tailwind styles
│   │   └── index.js             # React entry point
│   ├── package.json             # Node dependencies
│   ├── tailwind.config.js       # Tailwind configuration
│   └── postcss.config.js        # PostCSS configuration
├── models/
│   ├── train_model.py           # ML model training script
│   ├── yield_prediction_model.pkl    # Trained model (generated)
│   └── encoder_*.pkl            # Label encoders (generated)
├── data/
│   ├── generate_data.py         # Synthetic data generator
│   ├── historical_data.csv      # Historical crop data (generated)
│   └── forecast_data.csv        # Climate forecast data (generated)
└── README.md                    # This file
```

---

## 🚀 Setup Instructions

### Prerequisites

- Python 3.8 or higher
- Node.js 16 or higher
- npm or yarn

### Step 1: Clone or Navigate to Project

```powershell
cd F:\sources\climate-food-security
```

### Step 2: Set Up Backend

1. **Create Python virtual environment:**

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
```

2. **Install Python dependencies:**

```powershell
pip install -r requirements.txt
```

3. **Generate synthetic data:**

```powershell
cd ..\data
python generate_data.py
```

This will create:
- `historical_data.csv` (700 records, 5 years × 28 districts × 5 crops)
- `forecast_data.csv` (28 records, one per district)

4. **Train the ML model:**

```powershell
cd ..\models
python train_model.py
```

This will:
- Train a Random Forest model with 200 trees
- Save the model as `yield_prediction_model.pkl`
- Save label encoders for categorical variables
- Display model performance metrics (MAE, RMSE, R² score)

5. **Start the Flask backend:**

```powershell
cd ..\backend
python app.py
```

Backend will run on `http://localhost:5000`

### Step 3: Set Up Frontend

Open a **new terminal window** and:

1. **Navigate to frontend directory:**

```powershell
cd F:\sources\climate-food-security\frontend
```

2. **Install Node dependencies:**

```powershell
npm install
```

3. **Start the React development server:**

```powershell
npm start
```

Frontend will run on `http://localhost:3000` and automatically open in your browser.

---

## 📊 Features

### Module 1: Yield Prediction

**Key Features:**
- District and crop selection dropdowns
- Real-time yield predictions based on climate forecasts
- Historical yield trends with interactive line charts
- All crops overview with comparative bar charts
- Status indicators with percentage changes
- AI-generated insights explaining predictions
- PDF export functionality for reports

**Example Insights:**
- "Rainfall deficit (forecasted 450mm) may reduce Rice yield by 18% in Raichur. Consider drought-resistant alternatives."
- "Favorable climate conditions in Hassan may boost Sugarcane yield by 12%. Good season expected."

### Module 2: Climate Advisory

**Key Features:**
- Rainfall zone classification (very_low to very_high)
- Climate-resilient crop recommendations by category
- AI explanations for crop suitability
- Government schemes integration (NICRA, NMSA, PMFBY, Soil Health Card)
- Climate adaptation strategies
- Responsive district-based advice

**Crop Categories:**
- Drought Tolerant: Ragi, Jowar, Bajra, Horsegram
- Flood Tolerant: Paddy, Sugarcane, Banana
- Heat Resistant: Red Gram, Sunflower, Cotton
- Plantation: Arecanut, Coconut, Pepper, Cardamom

---

## 🎨 Design Features

### Color Scheme
- Primary: Soft green gradients (#22c55e, #16a34a)
- Accents: Blue (#0ea5e9), Orange (#f59e0b), Red (#ef4444)
- Backgrounds: Gradient from green-50 to blue-50 to emerald-50

### UI Components
- Rounded corners with shadows
- Smooth transitions and animations
- Responsive grid layouts
- Color-coded status badges
- Interactive charts with Recharts
- Lucide React icons

### Responsive Design
- Mobile-friendly navigation with hamburger menu
- Adaptive grid layouts
- Touch-friendly controls
- Optimized for all screen sizes

---

## 🔧 API Endpoints

### Backend API (Port 5000)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/districts` | GET | Get all districts |
| `/api/crops` | GET | Get all crops |
| `/api/historical/<district>` | GET | Get historical data for district |
| `/api/predict` | POST | Predict yield for district/crop |
| `/api/predict-all/<district>` | GET | Predict all crops for district |
| `/api/recommendations/<district>` | GET | Get crop recommendations |
| `/api/export-report/<district>` | GET | Export PDF report |

---

## 📈 Model Details

### Random Forest Regressor
- **Estimators:** 200 trees
- **Max Depth:** 20
- **Features:** 9 (year, district, crop, zone, temperature, rainfall, humidity, NDVI, soil type)
- **Target:** Yield (kg/ha)

### Performance Metrics
- **MAE:** ~150-200 kg/ha
- **RMSE:** ~200-300 kg/ha
- **R² Score:** ~0.85-0.92

### Feature Importance (Typical)
1. Rainfall
2. Temperature
3. NDVI (Vegetation Index)
4. Crop Type
5. District/Zone

---

## 🌐 Data Sources

This project uses **synthetic/simulated data** based on:
- Karnataka agricultural zones
- Typical climate patterns
- Historical yield ranges
- Climate change trends (+0.15°C/year, -3% rainfall/year)

**Note:** For production use, integrate real data from:
- India Meteorological Department (IMD)
- Department of Agriculture, Karnataka
- Remote sensing data (NDVI from satellites)
- Soil Health Card database

---

## 🛠️ Technologies Used

### Backend
- Flask 3.0.0 (Python web framework)
- Pandas & NumPy (Data processing)
- Scikit-learn (Machine Learning)
- ReportLab (PDF generation)

### Frontend
- React 18.2.0 (UI framework)
- Tailwind CSS (Styling)
- Recharts (Data visualization)
- Axios (HTTP client)
- Lucide React (Icons)

### Machine Learning
- Random Forest Regressor
- Label Encoding for categorical variables
- Train-test split for validation

---

## 📱 Usage Guide

### For Yield Prediction:
1. Navigate to "Yield Prediction" tab
2. Select a Karnataka district from dropdown
3. Select a crop type
4. Click "Predict Yield"
5. View prediction results, status, and AI insights
6. Scroll down to see all crops overview
7. Click "Export PDF" to download report

### For Crop Advisory:
1. Navigate to "Climate Advisory" tab
2. Select a Karnataka district
3. View rainfall zone and climate forecast
4. Review recommended resilient crops with explanations
5. Check government schemes section
6. Read adaptation strategies

---

## 🎯 Future Enhancements

- [ ] Integration with real-time weather APIs
- [ ] LSTM model for time-series forecasting
- [ ] Mobile app version (React Native)
- [ ] Multi-language support (Kannada, Hindi)
- [ ] Farmer feedback and crowdsourcing
- [ ] Soil moisture sensor integration
- [ ] Market price predictions
- [ ] Interactive Karnataka map visualization
- [ ] User authentication and farm profiles
- [ ] WhatsApp/SMS alert integration

---

## 🤝 Contributing

This is an educational/demonstration project. For improvements:
1. Fork the repository
2. Create a feature branch
3. Implement changes with tests
4. Submit a pull request

---

## 📄 License

This project is for educational purposes. Adapt and use as needed for academic or research work.

---

## 👥 Credits

**Project:** Climate Change Affecting Global Food Security – Karnataka Focus  
**Technologies:** Flask, React, Random Forest ML, Tailwind CSS  
**Data:** Synthetic data based on Karnataka agricultural patterns  
**Government Schemes:** NICRA, NMSA, PMFBY, Soil Health Card  

---

## 📞 Support

For issues or questions:
- Check backend console for API errors
- Check browser console for frontend errors
- Ensure both servers are running
- Verify all dependencies are installed

---

## 🎓 Educational Value

This project demonstrates:
- Full-stack web development (Flask + React)
- Machine Learning in agriculture
- Data visualization and UX design
- API development and integration
- Climate science applications
- Government policy integration
- Responsive web design

Perfect for:
- Computer Science students
- Agriculture Technology projects
- Climate science demonstrations
- Web development portfolios
- Machine Learning showcases

---

**Made with 🌾 for sustainable agriculture and food security**
