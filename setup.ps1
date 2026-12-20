# One-step setup for the Pre-Wedding Cinematic Album Website
# Run from C:\Users\MUKESH\OneDrive\Desktop\Wedding in PowerShell:
#   .\setup.ps1

$ErrorActionPreference = "Stop"

Write-Host "`n=== 1/4 Checking Python & Imaging Dependencies ===" -ForegroundColor Cyan
python -c "import PIL, numpy" 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Installing pillow and numpy..." -ForegroundColor Yellow
    python -m pip install --upgrade pip pillow numpy
} else {
    Write-Host "Pillow and NumPy are ready." -ForegroundColor Green
}

Write-Host "`n=== 2/4 Processing 340 Pre-Wedding Photos (Non-Destructive) ===" -ForegroundColor Cyan
python scripts/process_photos.py --skip-existing

Write-Host "`n=== 3/4 Installing Frontend Dependencies ===" -ForegroundColor Cyan
npm install

Write-Host "`n=== 4/4 Building Production Bundle ===" -ForegroundColor Cyan
npm run build

Write-Host "`nAll done! Run 'npm run dev' to launch your luxury pre-wedding album." -ForegroundColor Green
