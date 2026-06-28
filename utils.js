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

function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.innerText = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2500);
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

function initWeightInput(inputId, storageKey, defaultValue, callback) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const saved = localStorage.getItem(storageKey);
    input.value = saved !== null ? saved : defaultValue;
    input.addEventListener("input", (e) => {
        localStorage.setItem(storageKey, e.target.value);
        callback();
    });
}
