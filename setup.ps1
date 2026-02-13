# Climate Food Security Dashboard Setup Script
# Run this after installing dependencies

Write-Host "🌾 Climate Food Security Dashboard Setup" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Generate data
Write-Host "📊 Step 1: Generating synthetic data..." -ForegroundColor Cyan
Set-Location -Path "data"
python generate_data.py
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error generating data" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Data generated successfully!" -ForegroundColor Green
Write-Host ""

# Train model
Write-Host "🤖 Step 2: Training ML model..." -ForegroundColor Cyan
Set-Location -Path "..\models"
python train_model.py
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error training model" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Model trained successfully!" -ForegroundColor Green
Write-Host ""

Write-Host "🎉 Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Terminal 1: cd backend && python app.py" -ForegroundColor White
Write-Host "2. Terminal 2: cd frontend && npm start" -ForegroundColor White
Write-Host ""
