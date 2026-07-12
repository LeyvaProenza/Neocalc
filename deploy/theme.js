const ADDITIONAL_THEMES = {
    highcontrast: { label: "Alto Contraste", icon: "🔲", desc: "Máxima legibilidad en blanco y negro" },
    protanopia: { label: "Daltonismo (Protanopía)", icon: "👁️", desc: "Optimizado para daltonismo rojo-verde (basado en GitHub)" }
};

const THEMES = {
    light: { label: "Claro", icon: "☀️" },
    dark: { label: "Oscuro", icon: "🌙" },
    additional: { label: "Especial", icon: "🔲" }
};

const KEYS = {
    theme: "neoCalcTheme",
    additionalTheme: "neoCalcAdditionalTheme",
    fontSize: "neoCalcFontSize"
};

function getSavedTheme() {
    return localStorage.getItem(KEYS.theme) || "light";
}

function getSavedAdditionalTheme() {
    return localStorage.getItem(KEYS.additionalTheme) || "highcontrast";
}

function applyTheme(theme) {
    let activeTheme = theme;
    if (theme === "additional") {
        activeTheme = getSavedAdditionalTheme();
    }
    
    document.documentElement.setAttribute("data-theme", activeTheme);
    localStorage.setItem(KEYS.theme, theme);
    
    const btn = document.getElementById("themeToggle");
    if (btn) {
        if (theme === "light") {
            btn.innerHTML = "☀️";
            btn.title = "Tema Claro";
        } else if (theme === "dark") {
            btn.innerHTML = "🌙";
            btn.title = "Tema Oscuro";
        } else {
            const addInfo = ADDITIONAL_THEMES[activeTheme] || ADDITIONAL_THEMES.highcontrast;
            btn.innerHTML = addInfo.icon;
            btn.title = addInfo.label;
        }
    }
}

function applyFontSize(size) {
    document.documentElement.style.fontSize = size + "px";
    localStorage.setItem(KEYS.fontSize, size);
}

function initTheme() {
    applyTheme(getSavedTheme());
    
    // Configurar tamaño de fuente por defecto si no existe
    const savedSize = localStorage.getItem(KEYS.fontSize) || "13.5";
    applyFontSize(savedSize);

    const btn = document.getElementById("themeToggle");
    if (btn) {
        btn.addEventListener("click", () => {
            const current = getSavedTheme();
            let next = "light";
            if (current === "light") {
                next = "dark";
            } else if (current === "dark") {
                next = "additional";
            } else {
                next = "light";
            }
            applyTheme(next);
        });
    }
}

document.addEventListener("DOMContentLoaded", initTheme);
