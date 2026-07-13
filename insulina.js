// NICU_Calc — Calculadora de Infusión de Insulina Regular
// Manejo de UI e interacción matemática

function updatePatientInfoDisplay() {
    const rawWeight = localStorage.getItem("neoCalcShare_weight") || localStorage.getItem("neoCalcFenton_weight") || "1500";
    const weightG = parseFloat(rawWeight);
    const weightKg = weightG / 1000;
    const egWeeks = localStorage.getItem("neoCalcShare_weeks") || localStorage.getItem("neoCalcFenton_weeks") || "37";
    const egDays = localStorage.getItem("neoCalcShare_days") || localStorage.getItem("neoCalcFenton_days") || "0";
    const epnVal = localStorage.getItem("neoCalcShare_dol") || "";

    const pesoInput = el("pesoIns");
    if (pesoInput) {
        pesoInput.value = rawWeight;
    }

    const infoDisplay = el("patientInfoDisplay");
    if (infoDisplay) {
        let text = `Peso: <strong>${Math.round(weightG)} g</strong>`;
        text += ` &nbsp;|&nbsp; EG: <strong>${egWeeks} sem + ${egDays} días</strong>`;
        if (epnVal !== "") {
            text += ` &nbsp;|&nbsp; Edad Posnatal: <strong>${epnVal} ${parseInt(epnVal) === 1 ? 'día' : 'días'}</strong>`;
        } else {
            text += ` &nbsp;|&nbsp; Edad Posnatal: <strong>--</strong>`;
        }
        infoDisplay.innerHTML = text;
    }

    calculateInsulin(weightKg);
}

function calculateInsulin(weight) {
    if (weight <= 0) {
        const hyperLabel = el("insHyperResultLabel");
        if (hyperLabel) hyperLabel.innerText = "0.00 mL/h";
        const hypoLabel = el("insHypoResultLabel");
        if (hypoLabel) hypoLabel.innerText = "0.00 mL/h";
        return;
    }

    // Update Prep Volumes dynamically based on weight: weight * 0.36 mL
    const prepVol = weight * 0.36;
    const hyperDilEl = el("insHyperDilVol");
    if (hyperDilEl) {
        hyperDilEl.innerText = `${prepVol.toFixed(2)} mL`;
    }
    const hypoDilEl = el("insHypoDilVol");
    if (hypoDilEl) {
        hypoDilEl.innerText = `${prepVol.toFixed(2)} mL`;
    }

    // 1. Hiperglicemia
    const hyperDoseInput = parseFloat(el("insHyperDose")?.value);
    const targetDoseHyper = isNaN(hyperDoseInput) ? 0.010 : Math.max(0, hyperDoseInput);
    // Concentración Final = (prepVol * 10 UI/mL) / 50 mL = weight * 0.072 UI/mL
    const finalConcHyper = weight * 0.072;
    // Velocidad de Bomba (mL/h) = (Dosis Objetivo UI/kg/h * Peso kg) / Concentración Final UI/mL
    // mL/h = (Dosis * weight) / (weight * 0.072) = Dosis / 0.072
    const hyperRate = targetDoseHyper / 0.072;

    const hyperLabel = el("insHyperResultLabel");
    if (hyperLabel) {
        hyperLabel.innerText = `${hyperRate.toFixed(2)} mL/h`;
    }

    // 2. Hiperpotasemia
    const hypoDoseInput = parseFloat(el("insHypoDose")?.value);
    const targetDoseHypo = isNaN(hypoDoseInput) ? 0.050 : Math.max(0, hypoDoseInput);
    // Concentración Final = (prepVol * 10 UI/mL) / 40 mL = weight * 0.090 UI/mL
    // Velocidad de Bomba (mL/h) = (Dosis * weight) / (weight * 0.090) = Dosis / 0.090
    const finalConcHypo = weight * 0.090;
    const hypoRate = targetDoseHypo / 0.090;

    const hypoLabel = el("insHypoResultLabel");
    if (hypoLabel) {
        hypoLabel.innerText = `${hypoRate.toFixed(2)} mL/h`;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    // Listeners for target doses
    const insHyperDose = el("insHyperDose");
    if (insHyperDose) {
        insHyperDose.addEventListener("input", () => {
            const rawWeight = localStorage.getItem("neoCalcShare_weight") || localStorage.getItem("neoCalcFenton_weight") || "1500";
            const weight = parseFloat(rawWeight) / 1000;
            calculateInsulin(weight);
        });
    }

    const insHypoDose = el("insHypoDose");
    if (insHypoDose) {
        insHypoDose.addEventListener("input", () => {
            const rawWeight = localStorage.getItem("neoCalcShare_weight") || localStorage.getItem("neoCalcFenton_weight") || "1500";
            const weight = parseFloat(rawWeight) / 1000;
            calculateInsulin(weight);
        });
    }

    // Initialize patient info and sync
    updatePatientInfoDisplay();

    // Listen to share weight changes from other modules
    window.addEventListener("storage", (e) => {
        if (e.key === "neoCalcShare_weight" || e.key === "neoCalcFenton_weight") {
            updatePatientInfoDisplay();
        }
    });
});
