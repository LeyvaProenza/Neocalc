function formatDoseValue(val) {
    if (val % 1 === 0) return val.toFixed(0);
    return parseFloat(val.toFixed(2)).toString();
}

function copyIndicationToClipboard() {
    const textEl = document.getElementById("medicalIndicationText");
    const plainText = textEl ? textEl.dataset.plainText : "";
    if (!plainText) return;

    navigator.clipboard.writeText(plainText).then(() => {
        const btnText = document.getElementById("copyBtnText");
        const btn = document.getElementById("copyIndicationBtn");
        if (btnText) {
            const originalText = btnText.innerText;
            btnText.innerText = "¡Copiado!";
            if (btn) btn.style.color = "var(--success)";
            setTimeout(() => {
                btnText.innerText = originalText;
                if (btn) btn.style.color = "";
            }, 2000);
        }
    }).catch(err => console.error("Error al copiar: ", err));
}

function showToast(message, type = "info") {
    let toast = document.getElementById("toast");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast";
        toast.className = "toast";
        document.body.appendChild(toast);
    }
    toast.classList.remove("toast-error", "toast-warning", "toast-success");
    if (type === "error" || type === "warning" || type === "success") {
        toast.classList.add("toast-" + type);
    }
    toast.innerText = message;
    toast.classList.add("show");
    clearTimeout(toast._hideTimer);
    toast._hideTimer = setTimeout(() => toast.classList.remove("show"), 3200);
}

function getLocalYYYYMMDD(d) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function formatShortDate(date) {
    const months = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear().toString().substr(-2);
    return `${day}-${month}-${year}`;
}

function el(id) { return document.getElementById(id); }

function getSharedWeightG() {
    const shareG = localStorage.getItem("neoCalcShare_weight");
    if (shareG && !isNaN(parseFloat(shareG))) {
        return shareG;
    }
    return null;
}

function setSharedWeightG(gValue) {
    const parsed = parseFloat(gValue);
    if (isNaN(parsed) || parsed <= 0) return;
    const g = Math.round(parsed);
    localStorage.setItem("neoCalcShare_weight", g.toString());
    localStorage.setItem("neoCalcFenton_weight", g.toString());
    localStorage.setItem("neoCalcIntergrowth_weight", g.toString());
    
    localStorage.setItem("neoCalcWeight_nutricion", g.toString());
    localStorage.setItem("neoCalcWeight_medicamentos", g.toString());
    localStorage.setItem("neoCalcWeight_antibioticos", g.toString());
    localStorage.setItem("neoCalcWeight_infusiones", g.toString());
}

function getSharedWeeks() {
    const weeks = localStorage.getItem("neoCalcShare_weeks") || localStorage.getItem("neoCalcFenton_weeks");
    return weeks ? weeks : null;
}

function setSharedWeeks(weeksVal) {
    const val = parseInt(weeksVal);
    if (isNaN(val) || val <= 0) return;
    localStorage.setItem("neoCalcShare_weeks", val.toString());
    localStorage.setItem("neoCalcFenton_weeks", val.toString());
    localStorage.setItem("neoCalcIntergrowth_weeks", val.toString());
}

// --- Sexo del paciente ---
function getSharedSex() {
    return localStorage.getItem("neoCalcShare_sex") || null;
}
function setSharedSex(value) {
    const v = (value || "").toUpperCase();
    if (v === "M" || v === "F") {
        localStorage.setItem("neoCalcShare_sex", v);
        localStorage.setItem("neoCalcFenton_sex", v);
        localStorage.setItem("neoCalcIntergrowth_sex", v);
    }
}

// --- Días de vida (Day of Life) ---
function getSharedDol() {
    const v = localStorage.getItem("neoCalcShare_dol");
    return (v !== null && v !== "") ? v : "0";
}
function setSharedDol(value) {
    const val = parseInt(value);
    if (!isNaN(val) && val >= 0) {
        localStorage.setItem("neoCalcShare_dol", val.toString());
    } else {
        localStorage.setItem("neoCalcShare_dol", "0");
    }
}

// --- ID / Nombre del paciente (opcional) ---
function getSharedPatientId() {
    return localStorage.getItem("neoCalcShare_id") || "";
}
function setSharedPatientId(value) {
    if (value && value.trim().length > 0) {
        localStorage.setItem("neoCalcShare_id", value.trim());
    } else {
        localStorage.removeItem("neoCalcShare_id");
    }
}

function initWeightInput(inputId, storageKey, defaultValue, callback) {
    const input = el(inputId);
    if (!input) return;
    
    const shared = getSharedWeightG();
    if (shared !== null) {
        input.value = shared;
    } else {
        input.value = "";
    }
    
    input.addEventListener("input", (e) => {
        const val = e.target.value;
        localStorage.setItem(storageKey, val);
        setSharedWeightG(val);
        callback();
    });
}

const ICONS = {
    check: `<svg viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zm3.707 6.707l-4 4a1 1 0 01-1.414 0l-2-2a1 1 0 111.414-1.414L9 10.586l3.293-3.293a1 1 0 111.414 1.414z"/></svg>`,
    warn: `<svg viewBox="0 0 20 20"><path d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 10-2 0 1 1 0 002 0zm-1-8a1 1 0 00-1 1v3a1 1 0 102 0V6a1 1 0 00-1-1z"/></svg>`,
    danger: `<svg viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"/></svg>`,
    x: `<svg viewBox="0 0 20 20"><path d="M18.28 2.22a.75.75 0 00-1.06 0L11 8.44 4.78 2.22a.75.75 0 00-1.06 1.06L9.94 9.5l-6.22 6.22a.75.75 0 101.06 1.06L11 10.56l6.22 6.22a.75.75 0 101.06-1.06L12.06 9.5l6.22-6.22a.75.75 0 000-1.06z"/></svg>`,
    error: `<svg viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zM9 5h2v6H9V5zm0 8h2v2H9v-2z"/></svg>`,
};

function alertHTML(type, message) {
    return `${ICONS[type] || ""} <span>${message}</span>`;
}

function escapeHTML(str) {
    if (!str) return "";
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function sanitizeInnerHTML(el, html) {
    if (!el) return;
    const str = String(html ?? "")
        .replace(/<script\b[\s\S]*?<\/script>/gi, "")
        .replace(/<(iframe|object|embed)\b[\s\S]*?<\/\1>/gi, "")
        .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
        .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1=$2#$2');
    el.innerHTML = str;
}

function clearGlobalPatientData() {
    const keys = [
        "neoCalcShare_sex",
        "neoCalcShare_weight",
        "neoCalcShare_weeks",
        "neoCalcShare_days",
        "neoCalcShare_dol",
        "neoCalcShare_id",
        "neoCalcFenton_sex",
        "neoCalcFenton_weight",
        "neoCalcFenton_weeks",
        "neoCalcFenton_days",
        "neoCalcFenton_length",
        "neoCalcFenton_headCirc",
        "neoCalcIntergrowth_sex",
        "neoCalcIntergrowth_weight",
        "neoCalcIntergrowth_weeks",
        "neoCalcIntergrowth_days",
        "neoCalcIntergrowth_length",
        "neoCalcIntergrowth_headCirc",
        "neoCalcWeight_nutricion",
        "neoCalcWeight_medicamentos",
        "neoCalcWeight_antibioticos",
        "neoCalcWeight_infusiones"
    ];
    keys.forEach(k => localStorage.removeItem(k));
}

function sanitizeInnerText(el, text) {
    if (el) el.innerText = text;
}

function safeWeight(val) {
    const parsed = parseFloat(val);
    return isNaN(parsed) || parsed < 10 ? 0 : parsed / 1000;
}

function validateGlobalPatientData(requireSex = true) {
    const weight = getSharedWeightG();
    const weeks = getSharedWeeks();
    const sex = getSharedSex();
    
    let missing = [];
    if (!weight) missing.push("Peso");
    if (!weeks) missing.push("Edad Gest.");
    if (requireSex) {
        if (!sex) missing.push("Sexo");
    }
    
    if (missing.length > 0) {
        showToast("Error: Faltan datos del paciente (" + missing.join(", ") + ").");
        return false;
    }
    return true;
}
