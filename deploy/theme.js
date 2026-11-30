const FONT_SIZES = [
    { value: "11", label: "Pequeña" },
    { value: "12.5", label: "Mediana" },
    { value: "13.5", label: "Normal" },
    { value: "15", label: "Grande" },
    { value: "17", label: "Extra Grande" }
];

const KEYS = {
    theme: "neoCalcTheme",
    fontSize: "neoCalcFontSize"
};

function getSavedTheme() {
    return localStorage.getItem(KEYS.theme) || "light";
}

function getSavedFontSize() {
    return localStorage.getItem(KEYS.fontSize) || "13.5";
}

function applyTheme(theme) {
    const activeTheme = theme || getSavedTheme();
    
    document.documentElement.setAttribute("data-theme", activeTheme);
    document.documentElement.removeAttribute("data-accessibility");
    localStorage.removeItem("neoCalcAccessibility");
    
    localStorage.setItem(KEYS.theme, activeTheme);
    
    const btn = document.getElementById("themeToggle");
    if (btn) {
        if (activeTheme === "light") {
            btn.innerHTML = "☀️";
            btn.title = "Cambiar a Modo Oscuro";
        } else {
            btn.innerHTML = "🌙";
            btn.title = "Cambiar a Modo Claro";
        }
    }
}

function applyFontSize(size) {
    document.documentElement.style.fontSize = size + "px";
    localStorage.setItem(KEYS.fontSize, size);
}

function initTheme() {
    applyTheme(getSavedTheme());
    applyFontSize(getSavedFontSize());

    const btn = document.getElementById("themeToggle");
    if (btn) {
        btn.addEventListener("click", () => {
            const currentMode = getSavedTheme();
            const nextMode = currentMode === "light" ? "dark" : "light";
            applyTheme(nextMode);
        });
    }
}

document.addEventListener("DOMContentLoaded", initTheme);

if ("serviceWorker" in navigator && (location.protocol === "https:" || location.protocol === "http:")) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
}
