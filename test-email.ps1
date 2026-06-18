# Script PowerShell pour tester l'envoi d'email
# Usage: .\test-email.ps1 votre-email@gmail.com

param(
    [Parameter(Mandatory=$true)]
    [string]$Email
)

Write-Host "🔍 Test de configuration SMTP..." -ForegroundColor Cyan
Write-Host ""

# Vérifier que node est installé
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js détecté: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js n'est pas installé ou pas dans le PATH" -ForegroundColor Red
    exit 1
}

# Vérifier que le fichier test existe
if (-not (Test-Path "test-email.js")) {
    Write-Host "❌ Le fichier test-email.js n'existe pas" -ForegroundColor Red
    Write-Host "   Assurez-vous d'être dans le dossier backend/" -ForegroundColor Yellow
    exit 1
}

# Vérifier que .env existe
if (-not (Test-Path ".env")) {
    Write-Host "❌ Le fichier .env n'existe pas" -ForegroundColor Red
    Write-Host "   Copiez .env.example vers .env et configurez-le" -ForegroundColor Yellow
    exit 1
}

Write-Host "📧 Envoi d'un email de test à: $Email" -ForegroundColor Cyan
Write-Host ""

# Exécuter le script de test
node test-email.js $Email

Write-Host ""
Write-Host "💡 Conseil: Vérifiez aussi votre dossier spam/indésirables" -ForegroundColor Yellow
