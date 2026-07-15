// NICU_Calc — Calculadora de Infusión de Insulina Regular
// Manejo de UI e interacción matemática

function updatePatientInfoDisplay() {
    if (!validateGlobalPatientData()) {
        const infoDisplay = el("patientInfoDisplay");
        if (infoDisplay) infoDisplay.innerHTML = `<span style="color:var(--danger)">Datos de paciente incompletos. Regrese a la pantalla principal.</span>`;
        // limpiar UI
        calculateInsulin(0);
        return;
    }

    const rawWeight = getSharedWeightG();
    const weightG = parseFloat(rawWeight);
    const weightKg = weightG / 1000;
    const egWeeks = getSharedWeeks();
    const egDays = localStorage.getItem("neoCalcShare_days") || localStorage.getItem("neoCalcFenton_days") || "0";
    const epnVal = getSharedDol();

    const pesoInput = el("pesoIns");
    if (pesoInput) {
        pesoInput.value = rawWeight;
    }

    const infoDisplay = el("patientInfoDisplay");
    if (infoDisplay) {
        let text = `Peso: <strong>${Math.round(weightG)} g</strong>`;
        text += ` &nbsp;|&nbsp; EG: <strong>${egWeeks} sem + ${egDays} días</strong>`;
        if (epnVal !== null && epnVal !== "") {
            text += ` &nbsp;|&nbsp; Edad Posnatal: <strong>${epnVal}</strong>`;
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

    const hyperDilEl = el("insHyperDilVol");
    if (hyperDilEl) {
        hyperDilEl.innerText = "50 mL SF + 5.4 UI Insulina";
    }
    const hypoDilEl = el("insHypoDilVol");
    if (hypoDilEl) {
        hypoDilEl.innerText = "40 mL Dx10% + 5.4 UI Insulina";
    }

    // 1. Hiperglicemia
    const hyperDoseInput = parseFloat(el("insHyperDose")?.value);
    const targetDoseHyper = isNaN(hyperDoseInput) ? 0.010 : Math.max(0, hyperDoseInput);
    // Concentración Final = 0.108 UI/mL
    const hyperRate = (targetDoseHyper * weight) / 0.108;

    const hyperLabel = el("insHyperResultLabel");
    if (hyperLabel) {
        hyperLabel.innerText = `${hyperRate.toFixed(2)} mL/h`;
    }

    // 2. Hiperpotasemia
    const hypoDoseInput = parseFloat(el("insHypoDose")?.value);
    const targetDoseHypo = isNaN(hypoDoseInput) ? 0.050 : Math.max(0, hypoDoseInput);
    // Concentración Final = 0.135 UI/mL
    const hypoRate = (targetDoseHypo * weight) / 0.135;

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
            if (validateGlobalPatientData()) {
                const weight = parseFloat(getSharedWeightG()) / 1000;
                calculateInsulin(weight);
            }
        });
    }

    const insHypoDose = el("insHypoDose");
    if (insHypoDose) {
        insHypoDose.addEventListener("input", () => {
            if (validateGlobalPatientData()) {
                const weight = parseFloat(getSharedWeightG()) / 1000;
                calculateInsulin(weight);
            }
        });
    }

    // Initialize patient info and sync
    updatePatientInfoDisplay();

    // Listen to share weight changes from other modules
    window.addEventListener("storage", (e) => {
        if (e.key && e.key.startsWith("neoCalcShare_")) {
            updatePatientInfoDisplay();
        }
    });
});
