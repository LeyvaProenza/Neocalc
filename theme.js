const THEMES = {
    light: { label: "Claro", icon: "☀️", desc: "Tema claro predeterminado" },
    dark: { label: "Oscuro", icon: "🌙", desc: "Tema oscuro para baja luminosidad" },
    teal: { label: "Verde Médico", icon: "🌿", desc: "Tonos verdes relajantes, ideal uso clínico prolongado" },
    sunset: { label: "Atardecer", icon: "🌅", desc: "Tonos cálidos, luz azul reducida para turnos nocturnos" },
    highcontrast: { label: "Alto Contraste", icon: "🔲", desc: "Máxima legibilidad, ideal para accesibilidad" }
};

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
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(KEYS.theme, theme);
    const btn = document.getElementById("themeToggle");
    if (btn && THEMES[theme]) {
        btn.innerHTML = THEMES[theme].icon;
        btn.title = THEMES[theme].label;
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
            const current = getSavedTheme();
            const keys = Object.keys(THEMES);
            const idx = keys.indexOf(current);
            const next = keys[(idx + 1) % keys.length];
            applyTheme(next);
        });
    }
}

document.addEventListener("DOMContentLoaded", initTheme);
