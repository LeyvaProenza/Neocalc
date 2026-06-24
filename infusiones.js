// Database for the Ecuador Neodosis Matrix grouped by Clinical Blocks
const MATRIX_DRUGS = [
    // Bloque Cardiovascular
    {
        id: "dopamina",
        category: "Bloque Cardiovascular",
        name: "Dopamina",
        range: "2 - 20 ug/kg/min",
        defaultDose: 5,
        unit: "ug/kg/min",
        prepFormula: (w) => 60 * w, // mg
        prepUnit: "mg",
        diluent: "en Dx 5% o SS 0.9% hasta 50 ml",
        calcRate: (dose, w) => dose / 20,
        calcDrugVol: (prep) => prep / 40, // Dopamina 40 mg/mL
        label: "DPM",
        note: (w) => "Monitoreo de PA. Vigilar extravasación (riesgo de necrosis)."
    },
    {
        id: "dobutamina",
        category: "Bloque Cardiovascular",
        name: "Dobutamina",
        range: "2 - 25 ug/kg/min",
        defaultDose: 10,
        unit: "ug/kg/min",
        prepFormula: (w) => 60 * w, // mg
        prepUnit: "mg",
        diluent: "en Dx 5% o SS 0.9% hasta 50 ml",
        calcRate: (dose, w) => dose / 20,
        calcDrugVol: (prep) => prep / 50, // Dobutamina 50 mg/mL
        label: "DBT",
        note: (w) => "Vigilar taquicardia y arritmias."
    },
    {
        id: "adrenalina",
        category: "Bloque Cardiovascular",
        name: "Adrenalina",
        range: "0.1 - 1(2) ug/kg/min",
        defaultDose: 0.1,
        unit: "ug/kg/min",
        prepFormula: (w) => 1.5 * w, // mg
        prepUnit: "mg",
        diluent: "en Dx 5% o SS 0.9% hasta 25 ml",
        calcRate: (dose, w) => dose / 1,
        calcDrugVol: (prep) => prep / 1, // Adrenalina 1 mg/mL
        label: "ADR",
        note: (w) => "Monitoreo invasivo. Administrar preferiblemente por vía central."
    },
    {
        id: "noradrenalina",
        category: "Bloque Cardiovascular",
        name: "Noradrenalina",
        range: "0.05 - 0.5 ug/kg/min",
        defaultDose: 0.05,
        unit: "ug/kg/min",
        prepFormula: (w) => 0.3 * w, // mg
        prepUnit: "mg",
        diluent: "en Dx 5% o SS 0.9% hasta 50 ml",
        calcRate: (dose, w) => dose / 0.1,
        calcDrugVol: (prep) => prep / 1, // Noradrenalina 1 mg/mL
        label: "NADR",
        note: (w) => "Administrar estrictamente por vía central. Monitoreo invasivo de PA."
    },
    {
        id: "milrinona",
        category: "Bloque Cardiovascular",
        name: "Milrinona",
        range: "0.3 - 0.75 ug/kg/min",
        defaultDose: 0.3,
        unit: "ug/kg/min",
        prepFormula: (w) => 2.25 * w, // mg
        prepUnit: "mg",
        diluent: "en Dx 5% o SS 0.9% hasta 50 ml",
        calcRate: (dose, w) => dose / 0.75,
        calcDrugVol: (prep) => prep / 1, // Milrinona 1 mg/mL
        label: "MLR",
        note: (w) => `Vigilar hipotensión. Dosis carga: 50-75 ug/kg IV en 60 min (Total: ${(50 * w).toFixed(1)}-${(75 * w).toFixed(1)} ug)`
    },
    // Bloque Sedación/Analgesia
    {
        id: "fentanil_sed",
        category: "Bloque Sedación/Analgesia",
        name: "Fentanyl INF",
        range: "1 - 5 ug/kg/hora",
        defaultDose: 2,
        unit: "ug/kg/hora",
        prepFormula: (w) => 500, // ug (fixed)
        prepUnit: "ug",
        diluent: "en Dx 5% o SS 0.9% hasta 50 ml [10 ug/ml]",
        calcRate: (dose, w) => (dose * w) / 10,
        calcDrugVol: (prep) => 10.0, // 500 ug = 10 mL of 50 ug/mL fentanyl
        label: "FNT",
        note: (w) => "Riesgo de tórax rígido en bolos rápidos. Vigilar depresión respiratoria."
    },
    {
        id: "midazolam_sed",
        category: "Bloque Sedación/Analgesia",
        name: "Midazolam INF (Sedación)",
        range: "10 - 60 ug/kg/hora",
        defaultDose: 20,
        unit: "ug/kg/hora",
        prepFormula: (w) => 3 * w, // mg
        prepUnit: "mg",
        diluent: "en Dx 5% o SS 0.9% hasta 50 ml",
        calcRate: (dose, w) => dose / 60,
        calcDrugVol: (prep) => prep / 5, // Midazolam 5 mg/mL
        label: "MDZ",
        note: (w) => "Vigilar hipotensión y depresión respiratoria."
    },
    {
        id: "dexmedetomidina",
        category: "Bloque Sedación/Analgesia",
        name: "Dexmedetomidina",
        range: "0.2 - 0.7 ug/kg/hora",
        defaultDose: 0.2,
        unit: "ug/kg/hora",
        prepFormula: (w) => 25 * w, // ug
        prepUnit: "ug",
        diluent: "en Dx 5% o SS 0.9% hasta 50 ml",
        calcRate: (dose, w) => dose / 0.5,
        calcDrugVol: (prep) => prep / 100, // Dexmedetomidina 100 ug/mL
        label: "DEX",
        note: (w) => "Vigilar bradicardia e hipotensión profunda."
    },
    {
        id: "midazolam_conv",
        category: "Bloque Sedación/Analgesia",
        name: "Midazolam INF (Anticonvulsivante)",
        range: "60 - 400 ug/kg/hora",
        defaultDose: 60,
        unit: "ug/kg/hora",
        prepFormula: (w) => 20 * w, // mg
        prepUnit: "mg",
        diluent: "en Dx 5% o SS 0.9% hasta 50 ml",
        calcRate: (dose, w) => dose / 400,
        calcDrugVol: (prep) => prep / 5, // Midazolam 5 mg/mL
        label: "MDZ",
        note: (w) => "Monitoreo continuo de ventilación."
    },
    // Bloque de Emergencias/Específicos
    {
        id: "prostaglandina",
        category: "Bloque de Emergencias/Específicos",
        name: "Prostaglandina E1",
        range: "0.05 - 0.1 ug/kg/min",
        defaultDose: 0.05,
        unit: "ug/kg/min",
        prepFormula: (w) => 500, // ug (fixed)
        prepUnit: "ug",
        diluent: "en Dx 5% o SS 0.9% hasta 50 ml [10 ug/ml]",
        calcRate: (dose, w) => dose * w * 6,
        calcDrugVol: (prep) => 1.0, // 500 ug = 1 mL of 500 ug/mL prostin
        label: "PGE1",
        note: (w) => "Riesgo de apnea (iniciar aminofilina IV si ocurre), fiebre y vasodilatación."
    }
];

// Current matrix state (stores custom dosage targets)
let matrixState = {};

// Initialize matrixState with default target doses
MATRIX_DRUGS.forEach(d => {
    matrixState[d.id] = d.defaultDose;
});

function formatClinicalNumber(val) {
    const rounded = Math.round(val * 1000) / 1000;
    return rounded.toString();
}

// Logic for calculating and rendering the Ecuador Neodosis Matrix based on Excel sheet
function calculateMatrix() {
    const weight = parseFloat(document.getElementById("pesoInf").value) || 0;
    const tbody = document.getElementById("matrixTableBody");
    if (!tbody) return;

    tbody.innerHTML = "";

    if (weight <= 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--danger); font-weight: bold; padding: 20px;">Por favor, ingrese un peso mayor a 0 kg en la parte superior.</td></tr>`;
        return;
    }

    let currentCategory = "";

    MATRIX_DRUGS.forEach(d => {
        // If category changes, insert a category header row
        if (d.category !== currentCategory) {
            currentCategory = d.category;
            const headerTr = document.createElement("tr");
            headerTr.className = "category-row";
            headerTr.style.background = "var(--primary-light)";
            headerTr.style.fontWeight = "bold";
            headerTr.innerHTML = `
                <td colspan="6" style="color: var(--primary); padding: 8px 12px; font-size: 0.85rem; letter-spacing: 0.5px; text-transform: uppercase; border-bottom: 2px solid var(--border-color);">
                    ${currentCategory}
                </td>
            `;
            tbody.appendChild(headerTr);
        }

        const dose = matrixState[d.id];

        // Format dose value for inputs depending on the drug's typical precision
        let formattedDose = dose;
        if (d.id === 'noradrenalina') {
            formattedDose = dose.toFixed(3);
        } else if (d.id === 'dexmedetomidina') {
            formattedDose = dose.toFixed(1);
        } else if (d.id === 'milrinona' || d.id === 'prostaglandina') {
            formattedDose = dose.toFixed(2);
        }
        
        // Calculate drug amount in syringe
        const totalPrep = d.prepFormula(weight);
        
        // Calculate volume of drug to add
        const volDrug = d.calcDrugVol(totalPrep);
        
        // Calculate rate (mL/h)
        const rateMlH = d.calcRate(dose, weight);

        const tr = document.createElement("tr");
        tr.className = "drug-row";
        tr.innerHTML = `
            <td class="cell-drug" style="font-weight: 600; padding: 10px 12px;">
                <span class="cell-value">${d.name}</span>
                ${d.note ? `<div class="drug-note-text" style="font-size: 0.75rem; color: var(--text-muted); font-weight: normal; margin-top: 4px; border-left: 2px solid var(--primary); padding-left: 6px;">${d.note(weight)}</div>` : ''}
            </td>
            <td class="cell-range" style="color: var(--text-secondary); font-size: 0.82rem; padding: 10px 12px;">
                <span class="cell-label-mobile">Rango recomendado</span>
                <span class="cell-value">${d.range}</span>
            </td>
            <td class="cell-vol" style="text-align: center; font-weight: 700; color: var(--primary); padding: 10px 12px;">
                <span class="cell-label-mobile">Fármaco (mL)</span>
                <span class="cell-value">${volDrug.toFixed(2)} mL</span>
            </td>
            <td class="cell-diluent" style="color: var(--text-secondary); font-size: 0.82rem; padding: 10px 12px;">
                <span class="cell-label-mobile">Diluyente</span>
                <span class="cell-value">${d.diluent}</span>
            </td>
            <td class="cell-prep" style="text-align: center; font-weight: 700; padding: 10px 12px;">
                <span class="cell-label-mobile">Dosis Jeringa</span>
                <span class="cell-value">${formatClinicalNumber(totalPrep)} ${d.prepUnit} <span style="font-size: 0.72rem; color: var(--text-muted); font-weight: normal;">(${d.label})</span></span>
            </td>
            <td class="cell-dose" style="text-align: center; vertical-align: middle; padding: 10px 12px;">
                <span class="cell-label-mobile">Dosis & Velocidad</span>
                <div class="cell-value cell-action-container" style="display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 4px;">
                    <div style="display: flex; align-items: center; justify-content: center; gap: 4px;">
                        <input type="number" class="table-input" value="${formattedDose}" step="any" data-drug-id="${d.id}">
                        <span style="font-size: 0.72rem; color: var(--text-muted); font-weight: normal;">${d.unit}</span>
                    </div>
                    <div style="font-weight: 800; color: var(--success); font-size: 0.88rem; margin-top: 2px; padding: 2px 6px; background-color: var(--success-light); border-radius: 4px;">
                        &rArr; ${rateMlH.toFixed(2)} mL/h
                    </div>
                </div>
            </td>
        `;
        
        tbody.appendChild(tr);
    });

    // Add inputs event listeners for inline editing inside matrix table
    tbody.querySelectorAll("input.table-input").forEach(input => {
        input.addEventListener("input", (e) => {
            const drugId = e.target.getAttribute("data-drug-id");
            const newVal = parseFloat(e.target.value) || 0;
            matrixState[drugId] = newVal;

            // Record focus state
            const selectionStart = e.target.selectionStart;
            const selectionEnd = e.target.selectionEnd;

            calculateMatrix();

            // Restore focus state
            const restoredInput = tbody.querySelector(`input[data-drug-id="${drugId}"]`);
            if (restoredInput) {
                restoredInput.focus();
                try {
                    restoredInput.setSelectionRange(selectionStart, selectionEnd);
                } catch (err) {
                    // Ignore for browsers/input-types that do not support selection range (like number inputs)
                }
            }
        });
    });

    // Update Insulin dynamic display calculations
    updateInsulinCalculations(weight);
}

// Insulin calculations
function updateInsulinCalculations(weight) {
    if (weight <= 0) {
        const hyperLabel = document.getElementById("insHyperResultLabel");
        if (hyperLabel) hyperLabel.innerText = "0.00 mL/h";
        const hypoLabel = document.getElementById("insHypoResultLabel");
        if (hypoLabel) hypoLabel.innerText = "0.00 mL/h";
        return;
    }

    // Hyperglicemia
    const hyperDoseInput = parseFloat(document.getElementById("insHyperDose")?.value);
    const targetDoseHyper = isNaN(hyperDoseInput) ? 0.010 : Math.max(0, hyperDoseInput);
    const finalConcHyper = 0.108; // UI/mL (5.4 UI of Insulin / 50 mL total volume)
    const hyperRate = (targetDoseHyper * weight) / finalConcHyper; // mL/h

    const hyperLabel = document.getElementById("insHyperResultLabel");
    if (hyperLabel) {
        hyperLabel.innerText = `${hyperRate.toFixed(2)} mL/h`;
    }

    // Hyperpotasemia
    const hypoDoseInput = parseFloat(document.getElementById("insHypoDose")?.value);
    const targetDoseHypo = isNaN(hypoDoseInput) ? 0.050 : Math.max(0, hypoDoseInput);
    const finalConcHypo = 0.135; // UI/mL (5.4 UI of Insulin / 40 mL total volume)
    const hypoRate = (targetDoseHypo * weight) / finalConcHypo; // mL/h
    
    const hypoLabel = document.getElementById("insHypoResultLabel");
    if (hypoLabel) {
        hypoLabel.innerText = `${hypoRate.toFixed(2)} mL/h`;
    }
}

// Initializing date
function initDate() {
    const dateSpan = document.getElementById("fechaActual");
    if (!dateSpan) return;

    const date = new Date();
    const months = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear().toString().substr(-2);

    dateSpan.innerText = `${day}-${month}-${year}`;
}

document.addEventListener("DOMContentLoaded", () => {
    // Theme init
    const themeBtn = document.getElementById("themeToggle");
    const savedTheme = localStorage.getItem("neoCalcTheme") || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);
    if (themeBtn) {
        themeBtn.innerHTML = savedTheme === "dark" ? "☀️" : "🌙";
    }
    
    if (themeBtn) {
        themeBtn.addEventListener("click", () => {
            const currentTheme = document.documentElement.getAttribute("data-theme");
            const newTheme = currentTheme === "dark" ? "light" : "dark";
            document.documentElement.setAttribute("data-theme", newTheme);
            localStorage.setItem("neoCalcTheme", newTheme);
            themeBtn.innerHTML = newTheme === "dark" ? "☀️" : "🌙";
        });
    }

    initDate();

    // Initialize global patient weight
    const pesoInf = document.getElementById("pesoInf");
    if (pesoInf) {
        const savedWeight = localStorage.getItem("neoCalcWeight_infusiones");
        pesoInf.value = savedWeight !== null ? savedWeight : "1.5";
        
        pesoInf.addEventListener("input", (e) => {
            localStorage.setItem("neoCalcWeight_infusiones", e.target.value);
            calculateMatrix();
        });
    }

    const insHyperDose = document.getElementById("insHyperDose");
    if (insHyperDose) {
        insHyperDose.addEventListener("input", () => {
            const weight = parseFloat(document.getElementById("pesoInf").value) || 0;
            updateInsulinCalculations(weight);
        });
    }

    const insHypoDose = document.getElementById("insHypoDose");
    if (insHypoDose) {
        insHypoDose.addEventListener("input", () => {
            const weight = parseFloat(document.getElementById("pesoInf").value) || 0;
            updateInsulinCalculations(weight);
        });
    }

    calculateMatrix();
});
