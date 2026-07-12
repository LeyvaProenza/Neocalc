const FONT_SIZES = [
    { value: "11", label: "Pequeña" },
    { value: "12.5", label: "Mediana" },
    { value: "13.5", label: "Normal" },
    { value: "15", label: "Grande" },
    { value: "17", label: "Extra Grande" }
];

const KEYS = {
    theme: "neoCalcTheme",
    accessibility: "neoCalcAccessibility",
    fontSize: "neoCalcFontSize"
};

function getSavedTheme() {
    return localStorage.getItem(KEYS.theme) || "light";
}

function getSavedAccessibility() {
    return localStorage.getItem(KEYS.accessibility) || "highcontrast";
}

function getSavedFontSize() {
    return localStorage.getItem(KEYS.fontSize) || "13.5";
}

function applyTheme(theme, accessibility) {
    const activeTheme = theme || getSavedTheme();
    const activeAccess = accessibility || getSavedAccessibility();
    
    if (activeTheme === "special") {
        document.documentElement.setAttribute("data-theme", "light");
        document.documentElement.setAttribute("data-accessibility", activeAccess);
    } else {
        document.documentElement.setAttribute("data-theme", activeTheme);
        document.documentElement.setAttribute("data-accessibility", "none");
    }
    
    localStorage.setItem(KEYS.theme, activeTheme);
    localStorage.setItem(KEYS.accessibility, activeAccess);
    
    const btn = document.getElementById("themeToggle");
    if (btn) {
        if (activeTheme === "light") {
            btn.innerHTML = "☀️";
            btn.title = "Cambiar a Tema Oscuro";
        } else if (activeTheme === "dark") {
            btn.innerHTML = "🌙";
            btn.title = "Cambiar a Tema Especial";
        } else {
            btn.innerHTML = "👁️";
            btn.title = "Cambiar a Tema Claro";
        }
    }
}

function applyFontSize(size) {
    document.documentElement.style.fontSize = size + "px";
    localStorage.setItem(KEYS.fontSize, size);
}

function initTheme() {
    applyTheme(getSavedTheme(), getSavedAccessibility());
    applyFontSize(getSavedFontSize());

    const btn = document.getElementById("themeToggle");
    if (btn) {
        btn.addEventListener("click", () => {
            const currentMode = getSavedTheme();
            let nextMode = "light";
            if (currentMode === "light") {
                nextMode = "dark";
            } else if (currentMode === "dark") {
                nextMode = "special";
            } else {
                nextMode = "light";
            }
            applyTheme(nextMode, getSavedAccessibility());
        });
    }
}

document.addEventListener("DOMContentLoaded", initTheme);

