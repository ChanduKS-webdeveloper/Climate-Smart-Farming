# 🚀 Quick Start Guide

## Prerequisites Check
- ✅ Python 3.8+ installed
- ✅ Node.js 16+ installed
- ✅ npm installed

## 5-Minute Setup

### Step 1: Backend Setup (Terminal 1)

```powershell
# Navigate to project
cd F:\sources\climate-food-security

# Create virtual environment
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt

# Generate data and train model
cd ..
.\setup.ps1

# Start backend
cd backend
python app.py
```

**Backend running at:** `http://localhost:5000`

---

### Step 2: Frontend Setup (Terminal 2)

```powershell
# Navigate to frontend
cd F:\sources\climate-food-security\frontend

# Install dependencies
npm install

# Start React app
npm start
```

**Frontend running at:** `http://localhost:3000` (opens automatically)

---

## ✨ First Use

1. **Open browser** → `http://localhost:3000`
2. **Try Yield Prediction:**
   - Select district: "Bengaluru Urban"
   - Select crop: "Rice"
   - Click "Predict Yield"
   - View results and AI insights
3. **Try Climate Advisory:**
   - Switch to "Climate Advisory" tab
   - Select district: "Raichur"
   - View resilient crop recommendations

---

## 🎯 Key Features to Explore

### Module 1: Yield Prediction
- ✅ Predict crop yields for any district
- ✅ View historical trends (5 years)
- ✅ Compare all crops side-by-side
- ✅ Export PDF reports
- ✅ See AI-generated insights

### Module 2: Climate Advisory
- ✅ Get climate-resilient crop recommendations
- ✅ Understand rainfall zones
- ✅ Explore government schemes
- ✅ Learn adaptation strategies

---

## 🛠️ Troubleshooting

### Backend won't start?
- Check if port 5000 is free
- Verify Python dependencies: `pip list`
- Check if data files exist in `/data` folder

### Frontend won't start?
- Clear npm cache: `npm cache clean --force`
- Delete `node_modules` and reinstall: `rm -r node_modules && npm install`
- Check if port 3000 is free

### Model not found error?
- Run `.\setup.ps1` from project root
- This generates data and trains the model

---

## 📁 Project Structure

```
climate-food-security/
├── backend/          → Flask API
├── frontend/         → React UI
├── models/           → ML model files
├── data/            → CSV data files
└── README.md        → Full documentation
```

---

## 🎓 What's Inside?

- **28 Karnataka Districts** with real climate zones
- **5 Major Crops**: Rice, Ragi, Maize, Sugarcane, Pulses
- **5 Years** of historical data (2019-2023)
- **Random Forest ML Model** trained on 700+ data points
- **Climate-Resilient Crops** from NICRA/NMSA schemes
- **Beautiful UI** with Tailwind CSS & animations

---

## 📊 Sample Predictions

**High Rainfall Zone (Dakshina Kannada):**
- Best crops: Paddy, Sugarcane, Coconut, Arecanut

**Low Rainfall Zone (Raichur):**
- Best crops: Ragi, Jowar, Bajra, Red Gram

**Moderate Zone (Bengaluru Urban):**
- Best crops: Maize, Ragi, Groundnut

---

## 🎉 You're All Set!

Explore the dashboard, try different districts, and see how climate affects food security in Karnataka!

**For detailed documentation:** See `README.md`

**Made with 🌾 for sustainable agriculture**
