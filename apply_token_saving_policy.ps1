# Setup de Ahorro de Tokens y Gitignore Global

$HomeDir = [System.Environment]::GetFolderPath('UserProfile')
$GlobalGitignore = Join-Path $HomeDir ".gitignore_global"
$WorkspaceDir = $PSScriptRoot
$LocalGitignore = Join-Path $WorkspaceDir ".gitignore"
$LocalIgnore = Join-Path $WorkspaceDir ".ignore"

Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  CONFIGURACIÓN DE AHORRO DE TOKENS (POWERSHELL)" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan

# 1. Crear Gitignore Global
$GlobalPatterns = @"
# Dependencias y entornos de ejecución
node_modules/
vendor/
.venv/
venv/
env/
__pycache__/
.pytest_cache/
.mypy_cache/
.cache/

# Builds y salidas de compilación
dist/
build/
out/
.next/
.nuxt/
.svelte-kit/
coverage/
htmlcov/

# Git, Editores e IDEs
.idea/
.vscode/
.DS_Store
Thumbs.db
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?

# Archivos de bases de datos locales y binarios pesados
*.png
*.jpg
*.jpeg
*.gif
*.mp4
*.zip
*.tar.gz
*.rar
*.parquet
*.feather
*.h5
*.pt
*.pth
*.onnx
*.pkl
*.joblib
*.sqlite
*.db

# Datos temporales o volcados masivos
tmp/
temp/
logs/
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*

# Checkpoints de Notebooks
.ipynb_checkpoints/
"@

try {
    $GlobalPatterns | Out-File -FilePath $GlobalGitignore -Encoding utf8 -Force
    Write-Host "  [OK] Guardado archivo gitignore global en: $GlobalGitignore" -ForegroundColor Green
} catch {
    Write-Host "  [ERROR] No se pudo guardar el archivo gitignore global: $_" -ForegroundColor Red
}

# Configurar Git Global
try {
    git config --global core.excludesfile $GlobalGitignore
    Write-Host "  [OK] Registrada configuración global en Git (core.excludesfile)." -ForegroundColor Green
} catch {
    Write-Host "  [ERROR] No se pudo establecer la configuración en Git: $_" -ForegroundColor Red
}

# 2. Configurar .gitignore local
$LocalGitignorePatterns = @"
# Dependencias locales
node_modules/
dist/
dist-ssr/
*.local
.env
__pycache__/
*.pyc
logs/
*.log
"@

if (-not (Test-Path $LocalGitignore)) {
    try {
        $LocalGitignorePatterns | Out-File -FilePath $LocalGitignore -Encoding utf8 -Force
        Write-Host "  [OK] Creado nuevo archivo .gitignore local." -ForegroundColor Green
    } catch {
        Write-Host "  [ERROR] No se pudo crear el .gitignore local: $_" -ForegroundColor Red
    }
} else {
    $current = Get-Content $LocalGitignore -Raw
    if ($current -notlike "*node_modules/*") {
        try {
            Add-Content -Path $LocalGitignore -Value "`n$LocalGitignorePatterns" -Encoding utf8
            Write-Host "  [OK] Modificado .gitignore local para incluir dependencias básicas." -ForegroundColor Green
        } catch {
            Write-Host "  [ERROR] Al modificar el .gitignore local: $_" -ForegroundColor Red
        }
    } else {
        Write-Host "  [OK] El archivo .gitignore local ya contiene reglas básicas." -ForegroundColor Green
    }
}

# 3. Configurar .ignore local para IA
$LocalIgnorePatterns = @"
# Omitir de indexado y búsqueda de IA (pero mantener en Git para deploys/entorno)
package-lock.json
yarn.lock
pnpm-lock.yaml
poetry.lock
docs/pdfs/
data/raw/
data/interim/
exports/
backups/
.env
.env.local
.env.production
.env.development
*.png
*.jpg
*.jpeg
*.gif
*.mp4
"@

try {
    $LocalIgnorePatterns | Out-File -FilePath $LocalIgnore -Encoding utf8 -Force
    Write-Host "  [OK] Creado/Actualizado archivo .ignore local en: $LocalIgnore" -ForegroundColor Green
} catch {
    Write-Host "  [ERROR] No se pudo crear el archivo .ignore local: $_" -ForegroundColor Red
}

Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  ¡Política de ahorro de tokens configurada exitosamente!" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Cyan
