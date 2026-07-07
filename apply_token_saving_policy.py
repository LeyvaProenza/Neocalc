import os
import subprocess
import sys

# Define target paths
HOME_DIR = os.path.expanduser("~")
GLOBAL_GITIGNORE_PATH = os.path.join(HOME_DIR, ".gitignore_global")
WORKSPACE_DIR = os.path.dirname(os.path.abspath(__file__))
LOCAL_GITIGNORE_PATH = os.path.join(WORKSPACE_DIR, ".gitignore")
LOCAL_IGNORE_PATH = os.path.join(WORKSPACE_DIR, ".ignore")

# 1. Global ignore list (Dependencies, builds, OS files, massive binaries)
GLOBAL_IGNORE_PATTERNS = [
    "# Dependencias y entornos de ejecucion",
    "node_modules/",
    "vendor/",
    ".venv/",
    "venv/",
    "env/",
    "__pycache__/",
    ".pytest_cache/",
    ".mypy_cache/",
    ".cache/",
    "",
    "# Builds y salidas de compilacion",
    "dist/",
    "build/",
    "out/",
    ".next/",
    ".nuxt/",
    ".svelte-kit/",
    "coverage/",
    "htmlcov/",
    "",
    "# Git, Editores e IDEs",
    ".idea/",
    ".vscode/",
    ".DS_Store",
    "Thumbs.db",
    "*.suo",
    "*.ntvs*",
    "*.njsproj",
    "*.sln",
    "*.sw?",
    "",
    "# Archivos de bases de datos locales y binarios pesados",
    "*.png",
    "*.jpg",
    "*.jpeg",
    "*.gif",
    "*.mp4",
    "*.zip",
    "*.tar.gz",
    "*.rar",
    "*.parquet",
    "*.feather",
    "*.h5",
    "*.pt",
    "*.pth",
    "*.onnx",
    "*.pkl",
    "*.joblib",
    "*.sqlite",
    "*.db",
    "",
    "# Datos temporales o volcados masivos",
    "tmp/",
    "temp/",
    "logs/",
    "*.log",
    "npm-debug.log*",
    "yarn-debug.log*",
    "yarn-error.log*",
    "pnpm-debug.log*",
    "lerna-debug.log*",
    "",
    "# Checkpoints de Notebooks",
    ".ipynb_checkpoints/",
]

# 2. Local ignore list for Git (.gitignore) - basic project setup
LOCAL_GITIGNORE_PATTERNS = [
    "# Dependencias locales",
    "node_modules/",
    "dist/",
    "dist-ssr/",
    "*.local",
    ".env",
    "__pycache__/",
    "*.pyc",
    "logs/",
    "*.log",
]

# 3. Local ignore list for AI assistants (.ignore) - files to hide from AI search/index but keep in Git
LOCAL_IGNORE_PATTERNS = [
    "# Omitir de indexado y busqueda de IA (pero mantener en Git para deploys/entorno)",
    "package-lock.json",
    "yarn.lock",
    "pnpm-lock.yaml",
    "poetry.lock",
    "docs/pdfs/",
    "data/raw/",
    "data/interim/",
    "exports/",
    "backups/",
    ".env",
    ".env.local",
    ".env.production",
    ".env.development",
    "*.png",
    "*.jpg",
    "*.jpeg",
    "*.gif",
    "*.mp4",
]

def apply_global_gitignore():
    print(">>> Configurando Gitignore Global...")
    content = "\n".join(GLOBAL_IGNORE_PATTERNS) + "\n"
    
    # Save the global gitignore file
    try:
        with open(GLOBAL_GITIGNORE_PATH, "w", encoding="utf-8") as f:
            f.write(content)
        print(f"  [OK] Guardado global gitignore en: {GLOBAL_GITIGNORE_PATH}")
    except Exception as e:
        print(f"  [ERROR] No se pudo guardar el gitignore global: {e}")
        return False
        
    # Configure git to use the global gitignore
    try:
        subprocess.run(["git", "config", "--global", "core.excludesfile", GLOBAL_GITIGNORE_PATH], check=True)
        print("  [OK] Registrada la configuracion global en Git ('core.excludesfile').")
    except Exception as e:
        print(f"  [ERROR] No se pudo establecer la configuracion en Git: {e}")
        return False
    return True

def apply_local_gitignore():
    print(">>> Verificando .gitignore local del workspace...")
    content_to_add = "\n".join(LOCAL_GITIGNORE_PATTERNS) + "\n"
    
    if not os.path.exists(LOCAL_GITIGNORE_PATH):
        try:
            with open(LOCAL_GITIGNORE_PATH, "w", encoding="utf-8") as f:
                f.write(content_to_add)
            print("  [OK] Creado nuevo archivo .gitignore local.")
        except Exception as e:
            print(f"  [ERROR] No se pudo crear el .gitignore local: {e}")
    else:
        # Check if patterns already exist, or append
        try:
            with open(LOCAL_GITIGNORE_PATH, "r", encoding="utf-8") as f:
                current_content = f.read()
            
            # Check for node_modules as indicator
            if "node_modules/" not in current_content:
                with open(LOCAL_GITIGNORE_PATH, "a", encoding="utf-8") as f:
                    f.write("\n" + content_to_add)
                print("  [OK] Modificado .gitignore local para incluir dependencias basicas.")
            else:
                print("  [OK] El archivo .gitignore local ya contiene reglas basicas.")
        except Exception as e:
            print(f"  [ERROR] Al leer/modificar el .gitignore local: {e}")

def apply_local_ignore():
    print(">>> Configurando archivo .ignore para busquedas de IA...")
    content = "\n".join(LOCAL_IGNORE_PATTERNS) + "\n"
    
    try:
        with open(LOCAL_IGNORE_PATH, "w", encoding="utf-8") as f:
            f.write(content)
        print(f"  [OK] Creado/Actualizado archivo .ignore local en: {LOCAL_IGNORE_PATH}")
    except Exception as e:
        print(f"  [ERROR] No se pudo guardar el archivo .ignore local: {e}")

def check_tracked_exclusions():
    print(">>> Buscando archivos rastreados en Git que coincidan con la politica de exclusion...")
    try:
        # Get list of all tracked files in Git
        result = subprocess.run(["git", "ls-files"], capture_output=True, text=True, check=True)
        tracked_files = result.stdout.splitlines()
    except Exception as e:
        print(f"  [AVISO] No se pudo obtener la lista de archivos de Git (¿este proyecto tiene Git iniciado?): {e}")
        return

    # Check lockfiles or other excluded items that are currently tracked
    matched_files = []
    lockfiles = ["package-lock.json", "yarn.lock", "pnpm-lock.yaml", "poetry.lock"]
    
    for f in tracked_files:
        # Check if it's a lockfile
        basename = os.path.basename(f)
        if basename in lockfiles:
            matched_files.append((f, "Lockfile (normalmente guardado en Git, ignorado de IA via .ignore)"))
        elif f.endswith((".png", ".jpg", ".jpeg", ".mp4", ".zip", ".tar.gz")):
            matched_files.append((f, "Archivo binario / pesado"))
        elif "node_modules" in f or "venv" in f or "dist" in f:
            matched_files.append((f, "Carpeta de dependencias / builds (deberia quitarse de Git)"))

    if matched_files:
        print("\n[REPORTE] Se encontraron los siguientes archivos rastreados en Git:")
        print("-" * 80)
        for f, reason in matched_files:
            print(f"  * {f} -> {reason}")
        print("-" * 80)
        print("\n[SUGERENCIA] Si deseas evitar enviar estos archivos como contexto a la IA sin borrarlos del disco:")
        print("   Ejecuta: git rm --cached <ruta_del_archivo>")
        print("   (Especialmente recomendado para binarios y carpetas de dependencias si se subieron por error).")
    else:
        print("  [OK] Ningun archivo binario pesado o de dependencia esta siendo rastreado por Git.")

def main():
    print("=" * 60)
    print("  POLITICA DE AHORRO DE TOKENS - SETUP")
    print("=" * 60)
    
    g_ok = apply_global_gitignore()
    apply_local_gitignore()
    apply_local_ignore()
    
    if g_ok:
        check_tracked_exclusions()
        print("\n[SUCCESS] Politica de ahorro de tokens configurada exitosamente!")
    else:
        print("\n[WARNING] La configuracion global fallo, pero las locales se crearon.")
        
    print("=" * 60)

if __name__ == "__main__":
    main()
