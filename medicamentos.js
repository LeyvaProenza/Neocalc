const DRUGS_DB = {
    cafeina: {
        name: "Cafeína (Citrato)",
        defaultDose: 5,
        unit: "mg/kg/dosis",
        frequency: 24,
        presentations: [
            { name: "Solución IV/ Oral (20 mg/mL)", conc: 20, isDrops: false },
            { name: "Solución Oral (20 mg/mL)", conc: 20, isDrops: false },
        ],
        maxDaily: 10,
        infoEs: "Estimulante respiratorio para apnea del prematuro (AOP). Dosis de carga: 20 mg/kg IV/oral. Mantenimiento: 5-10 mg/kg/dosis cada 24h. Iniciar mantenimiento 24h post-carga. (NeoFax 2026)"
    },
    aminofilina: {
        name: "Aminofilina",
        defaultDose: 2,
        unit: "mg/kg/dosis",
        frequency: 8,
        presentations: [
            { name: "Solución IV (25 mg/mL)", conc: 25, isDrops: false },
        ],
        maxDaily: 6,
        infoEs: "Estimulante respiratorio para apnea del prematuro (AOP), alternativa a cafeína. Dosis de carga: 5-8 mg/kg IV lento. Mantenimiento: 1.5-3 mg/kg/dosis IV c/8-12h. Monitorear niveles séricos (rango: 5-15 mcg/mL). (NeoFax 2026)"
    },
    furosemida: {
        name: "Furosemida",
        defaultDose: 1,
        unit: "mg/kg/dosis",
        frequency: 12,
        presentations: [
            { name: "Solución IV (10 mg/mL)", conc: 10, isDrops: false },
            { name: "Solución Oral (10 mg/mL)", conc: 10, isDrops: true, dropsPerMl: 20 },
        ],
        maxDaily: 6,
        infoEs: "Diurético de asa para sobrecarga de líquidos, EAP, IRA. Dosis neonatal: 1-2 mg/kg/dosis IV/IM c/12-24h. Alcalosis metabólica: 5 mg/kg IV c/6-8h. Monitorear electrolitos (K+, Na+, Cl-) y función renal. (NeoFax 2026)"
    },
    ibuprofeno: {
        name: "Ibuprofeno (PCA)",
        defaultDose: 10,
        unit: "mg/kg/dosis",
        frequency: 24,
        presentations: [
            { name: "Solución IV (NeoProfen 5 mg/mL)", conc: 5, isDrops: false },
            { name: "Suspensión Oral (100 mg/5 mL)", conc: 20, isDrops: false },
        ],
        maxDaily: 10,
        infoEs: "AINE para cierre de ductus arterioso permeable (PCA). Dosis estándar: 10 mg/kg IV/oral, luego 5 mg/kg a las 24 y 48h. Dosis alta: 15-20 mg/kg inicial. Contraindicado en oliguria, trombocitopenia, NEC. (NeoFax 2026)"
    },
    fenobarbital: {
        name: "Fenobarbital",
        defaultDose: 3,
        unit: "mg/kg/dosis",
        frequency: 12,
        presentations: [
            { name: "Solución IV (50 mg/mL)", conc: 50, isDrops: false },
            { name: "Solución Oral (4 mg/mL)", conc: 4, isDrops: false },
            { name: "Elixir (15 mg/5 mL)", conc: 3, isDrops: false },
        ],
        maxDaily: 5,
        infoEs: "Anticonvulsivante de primera línea para convulsiones neonatales. Carga: 20 mg/kg IV (repetir 10-20 mg/kg si persisten). Mantenimiento: 3-5 mg/kg/día IV/VO en 1-2 dosis, iniciar 12h post-carga. Muy prematuros (<1500 g): reducir carga a <15 mg/kg. (NeoFax 2026)"
    },
    fentanilo: {
        name: "Fentanilo",
        defaultDose: 1,
        unit: "mcg/kg/dosis",
        frequency: 4,
        presentations: [
            { name: "Solución IV (50 mcg/mL)", conc: 0.05, isDrops: false },
            { name: "Solución IV (10 mcg/mL)", conc: 0.01, isDrops: false },
        ],
        maxDaily: 12,
        infoEs: "Opioide potente para analgesia neonatal y procedimientos. Dosis de fuga/bolus: 0.5-3 mcg/kg/dosis IV lento c/2-4h PRN. Intubación: 1-4 mcg/kg IV. Riesgo de rigidez torácica con dosis altas rápidas, depresión respiratoria. (NeoFax 2026)"
    },
    morfina: {
        name: "Morfina",
        defaultDose: 0.05,
        unit: "mg/kg/dosis",
        frequency: 4,
        presentations: [
            { name: "Solución IV (1 mg/mL)", conc: 1, isDrops: false },
            { name: "Solución IV (10 mg/mL)", conc: 10, isDrops: false },
        ],
        maxDaily: 0.6,
        infoEs: "Opioide para analgesia neonatal. Dosis intermitente: 0.05-0.1 mg/kg/dosis IV c/4h PRN. Para ventilación mecánica: carga 0.025-0.1 mg/kg seguido de infusión. Monitorear depresión respiratoria e hipotensión. (NeoFax 2026)"
    },
    dexametasona: {
        name: "Dexametasona",
        defaultDose: 0.15,
        unit: "mg/kg/dosis",
        frequency: 12,
        presentations: [
            { name: "Solución IV (4 mg/mL)", conc: 4, isDrops: false },
            { name: "Elixir (0.5 mg/5 mL)", conc: 0.1, isDrops: false },
        ],
        maxDaily: 0.5,
        infoEs: "Corticoesteroide para extubación, edema de vía aérea, enfermedad pulmonar crónica (CLD). Dosis neonatal: 0.15-0.25 mg/kg/dosis IV c/12h con reducción progresiva. USO RESTRINGIDO en CLD según AAP. (NeoFax 2026)"
    },
    hidrocortisona: {
        name: "Hidrocortisona",
        defaultDose: 0.5,
        unit: "mg/kg/dosis",
        frequency: 8,
        presentations: [
            { name: "Polvo IV (50 mg/mL reconstituido)", conc: 50, isDrops: false },
            { name: "Suspensión Oral (10 mg/5 mL)", conc: 2, isDrops: false },
        ],
        maxDaily: 4,
        infoEs: "Corticoesteroide para hipotensión refractaria a vasopresores e insuficiencia suprarrenal. Hipotensión: 1-2 mg/kg IV bolo, luego 0.5-1 mg/kg/dosis IV c/6-12h. Insuficiencia suprarrenal: 8-10 mg/m²/día VO en 3 dosis. (NeoFax 2026)"
    },
    adenosina: {
        name: "Adenosina",
        defaultDose: 0.1,
        unit: "mg/kg/dosis",
        frequency: 0,
        presentations: [
            { name: "Solución IV (3 mg/mL)", conc: 3, isDrops: false },
            { name: "Solución IV (6 mg/2 mL)", conc: 3, isDrops: false },
        ],
        maxDaily: 0.3,
        infoEs: "Antiarítmico para conversión de taquicardia supraventricular paroxística (TSVP). Dosis inicial: 0.05-0.1 mg/kg IV rápido en bolo. Repetir cada 1-2 min incrementando 0.05-0.1 mg/kg si no hay conversión. Máx: 0.3 mg/kg/dosis. (NeoFax 2026)"
    },
    gluconatoCalcio: {
        name: "Gluconato de Calcio",
        defaultDose: 100,
        unit: "mg/kg/dosis",
        frequency: 8,
        presentations: [
            { name: "Solución IV 10% (100 mg/mL)", conc: 100, isDrops: false },
        ],
        maxDaily: 800,
        infoEs: "Para hipocalcemia neonatal. Gluconato de Ca 10%: 100-200 mg/kg/dosis IV lento c/6-8h (2-8 mL/kg/día). Calcio elemental: 20-80 mg/kg/día. Monitorear FC durante adm (bradicardia). Extravasación = necrosis. (NeoFax 2026)"
    },
    bicarbonato: {
        name: "Bicarbonato de Sodio",
        defaultDose: 1,
        unit: "mEq/kg/dosis",
        frequency: 0,
        presentations: [
            { name: "Solución IV 4.2% (0.5 mEq/mL)", conc: 0.5, isDrops: false },
            { name: "Solución IV 8.4% (1 mEq/mL)", conc: 1, isDrops: false },
        ],
        maxDaily: 4,
        infoEs: "Corrector de acidosis metabólica. Dosis: 1 mEq/kg IV lento en 10-15 min (4.2% recomendado en neonatos). Déficit de HCO3 = déficit x (0.3 x peso). Administrar mitad de la dosis calculada y reevaluar. RUTINA NO RECOMENDADA en reanimación. (NeoFax 2026)"
    },
    espironolactona: {
        name: "Espironolactona",
        defaultDose: 1.5,
        unit: "mg/kg/dosis",
        frequency: 12,
        presentations: [
            { name: "Suspensión Oral (5 mg/5 mL)", conc: 1, isDrops: false },
            { name: "Tableta 25 mg (dispersable)", conc: 25, isDrops: false },
        ],
        maxDaily: 4,
        infoEs: "Diurético ahorrador de potasio para CLD (displasia broncopulmonar). Dosis neonatal: 1-2 mg/kg/dosis VO c/12h. Usualmente combinado con clorotiazida. Monitorear K+ sérico. No administrar IV. (NeoFax 2026)"
    },
    fluconazol: {
        name: "Fluconazol",
        defaultDose: 1,
        unit: "mg/kg/dosis",
        frequency: 24,
        presentations: [
            { name: "Solución IV (2 mg/mL)", conc: 2, isDrops: false },
            { name: "Suspensión Oral (10 mg/mL)", conc: 10, isDrops: false },
        ],
        maxDaily: 1.5,
        infoEs: "Antifúngico triazólico para profilaxis y tratamiento de candidiasis invasiva en neonatos. Dosis: 1 mg/kg/dosis IV/VO c/24h. Para candidiasis invasiva (incluyendo SNC): 1 mg/kg/dosis c/24h. Duración: 2 semanas post cultivo negativo. (NeoFax 2026)"
    },
    levetiracetam: {
        name: "Levetiracetam",
        defaultDose: 20,
        unit: "mg/kg/dosis",
        frequency: 8,
        presentations: [
            { name: "Solución IV (100 mg/mL)", conc: 100, isDrops: false },
            { name: "Solución Oral (100 mg/mL)", conc: 100, isDrops: false },
        ],
        maxDaily: 60,
        infoEs: "Anticonvulsivante de segunda línea para crisis neonatales. Dosis de carga: 40 mg/kg IV (repetir 20 mg/kg si persisten). Mantenimiento: 40-60 mg/kg/día IV/VO en 3 dosis. Alternativa a fenobarbital con menor perfil de efectos adversos. (NeoFax 2026)"
    },
    midazolam: {
        name: "Midazolam",
        defaultDose: 0.1,
        unit: "mg/kg/dosis",
        frequency: 0,
        presentations: [
            { name: "Solución IV (5 mg/mL)", conc: 5, isDrops: false },
            { name: "Solución IV (1 mg/mL)", conc: 1, isDrops: false },
        ],
        maxDaily: 0.4,
        infoEs: "Benzodiacepina para sedación y anticonvulsivante. Dosis de fuga/bolus: 0.05-0.2 mg/kg/dosis IV. Intubación: 0.05-0.1 mg/kg IV. Convulsiones refractarias: carga 0.05-0.15 mg/kg IV. PRECAUCIÓN en <1500 g por riesgo de HIV/SWL. (NeoFax 2026)"
    },
    omeprazol: {
        name: "Omeprazol",
        defaultDose: 1,
        unit: "mg/kg/dosis",
        frequency: 24,
        presentations: [
            { name: "Suspensión Oral (2 mg/mL)", conc: 2, isDrops: false },
            { name: "Polvo IV (40 mg/vial)", conc: 40, isDrops: false },
        ],
        maxDaily: 1.5,
        infoEs: "Inhibidor de bomba de protones para reflujo gastroesofágico y úlceras por estrés. Dosis neonatal: 0.5-1.5 mg/kg/dosis VO/IV c/24h. Administrar en ayunas. Los neonatos pueden requerir dosis más altas por metabolismo acelerado. (NeoFax 2026)"
    },
};

function populateMedications() {
    const medSelect = document.getElementById("medSelect");
    medSelect.innerHTML = "";
    for (const key in DRUGS_DB) {
        const opt = document.createElement("option");
        opt.value = key;
        opt.textContent = DRUGS_DB[key].name;
        medSelect.appendChild(opt);
    }
    medSelect.selectedIndex = 0;
}

function updateDrugDetails() {
    const medSelect = document.getElementById("medSelect");
    const drugKey = medSelect.value;
    const drug = DRUGS_DB[drugKey];
    if (!drug) return;

    const infoBox = document.getElementById("clinicalInfoBox");
    infoBox.innerHTML = drug.infoEs;

    document.getElementById("doseUnitDisplay").innerText = drug.unit;

    const presSelect = document.getElementById("presentacionSelect");
    presSelect.innerHTML = "";
    drug.presentations.forEach((p, idx) => {
        const opt = document.createElement("option");
        opt.value = idx;
        opt.textContent = p.name;
        presSelect.appendChild(opt);
    });

    calculateDose();
}

function useSuggestedDose() {
    const medSelect = document.getElementById("medSelect");
    const drugKey = medSelect.value;
    const drug = DRUGS_DB[drugKey];
    if (!drug) return;

    document.getElementById("dosisMeds").value = drug.defaultDose;
    calculateDose();
}

function calculateDose() {
    const weight = parseFloat(document.getElementById("pesoMeds").value) || 0;
    const medSelect = document.getElementById("medSelect");
    const drugKey = medSelect.value;
    const drug = DRUGS_DB[drugKey];
    const doseInput = parseFloat(document.getElementById("dosisMeds").value) || 0;
    const presIdx = parseInt(document.getElementById("presentacionSelect").value) || 0;

    if (!drug) return;
    const pres = drug.presentations[presIdx];
    if (!pres) return;

    const safetyAlert = document.getElementById("safetyAlertDisplay");

    if (weight <= 0) {
        document.getElementById("calculatedMgDisplay").innerText = "0.00 mg";
        document.getElementById("calculatedVolumeDisplay").innerText = "0.00";
        document.getElementById("dailyTotalDoseDisplay").innerText = "0.00 mg/día";
        document.getElementById("intervalDisplay").innerText = "-";
        document.getElementById("mathFormulaDisplay").innerHTML = "";

        safetyAlert.className = "alert-message danger";
        safetyAlert.innerHTML = `<svg viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zM9 5h2v6H9V5zm0 8h2v2H9v-2z"/></svg> <span>Ingrese un peso de paciente mayor a 0 kg.</span>`;
        return;
    }

    const isMcg = drug.unit.includes("mcg");
    const absoluteDose = weight * doseInput;
    const effectiveConc = isMcg ? pres.conc * 1000 : pres.conc;
    const volume = absoluteDose / effectiveConc;
    const freq = drug.frequency;

    let dailyTotal = 0;
    let intervalText = "";
    if (freq > 0) {
        const dosesPerDay = 24 / freq;
        dailyTotal = absoluteDose * dosesPerDay;
        intervalText = `Cada ${freq} horas`;
    } else {
        intervalText = "Dosis única / PRN";
        dailyTotal = absoluteDose;
    }

    const unitLabel = drug.unit.includes("mEq") ? "mEq" : drug.unit.includes("mcg") ? "mcg" : "mg";

    document.getElementById("calculatedMgDisplay").innerText = `${absoluteDose.toFixed(2)} ${unitLabel}`;
    document.getElementById("calculatedVolumeDisplay").innerText = volume.toFixed(2);
    document.getElementById("dailyTotalDoseDisplay").innerText = `${dailyTotal.toFixed(2)} ${unitLabel}/día`;
    document.getElementById("intervalDisplay").innerText = intervalText;

    let mathHtml = `
        <strong>Paso 1 (Dosis Absoluta):</strong><br>
        Peso (${weight.toFixed(2)} kg) × Dosis (${doseInput.toFixed(2)} ${drug.unit}) = <strong>${absoluteDose.toFixed(2)} ${unitLabel}</strong><br><br>
        <strong>Paso 2 (Volumen):</strong><br>
        ${absoluteDose.toFixed(2)} ${unitLabel} / ${isMcg ? (pres.conc * 1000).toFixed(0) : pres.conc.toFixed(2)} (${isMcg ? "mcg" : drug.unit.includes("mEq") ? "mEq" : "mg"}/mL) = <strong>${volume.toFixed(2)} mL</strong>
    `;
    if (pres.isDrops) {
        const drops = volume * pres.dropsPerMl;
        mathHtml += `<br><br><strong>Equivalencia en Gotas:</strong><br>
        ${volume.toFixed(2)} mL × ${pres.dropsPerMl} gotas/mL = <strong>${Math.round(drops)} gotas</strong>`;
    }
    document.getElementById("mathFormulaDisplay").innerHTML = mathHtml;

    const maxDailyLimit = weight * drug.maxDaily;
    if (freq > 0 && dailyTotal > maxDailyLimit) {
        safetyAlert.className = "alert-message danger";
        safetyAlert.innerHTML = `<svg viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zM9 5h2v6H9V5zm0 8h2v2H9v-2z"/></svg> <div>⚠️ ¡ADVERTENCIA! La dosis total diaria (${dailyTotal.toFixed(1)} ${unitLabel}/día) supera el máximo recomendado (${maxDailyLimit.toFixed(1)} ${unitLabel}/día) según NeoFax. Verifique la dosis e intervalo.</div>`;
    } else {
        safetyAlert.className = "alert-message safe";
        safetyAlert.innerHTML = `<svg viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zm3.707 6.707l-4 4a1 1 0 01-1.414 0l-2-2a1 1 0 111.414-1.414L9 10.586l3.293-3.293a1 1 0 111.414 1.414z"/></svg> <span>Dosis dentro del rango terapéutico seguro según NeoFax/Micromedex 2026.</span>`;
    }
}

document.addEventListener("DOMContentLoaded", () => {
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

    populateMedications();

    document.getElementById("medSelect").addEventListener("change", () => {
        const drug = DRUGS_DB[document.getElementById("medSelect").value];
        if (drug) {
            document.getElementById("dosisMeds").value = drug.defaultDose;
        }
        updateDrugDetails();
    });

    document.getElementById("presentacionSelect").addEventListener("change", calculateDose);
    const pesoMeds = document.getElementById("pesoMeds");
    if (pesoMeds) {
        const savedWeight = localStorage.getItem("neoCalcWeight_medicamentos");
        if (savedWeight !== null) pesoMeds.value = savedWeight;
        pesoMeds.addEventListener("input", (e) => {
            localStorage.setItem("neoCalcWeight_medicamentos", e.target.value);
            calculateDose();
        });
    }
    document.getElementById("dosisMeds").addEventListener("input", calculateDose);
    document.getElementById("btnResetDose").addEventListener("click", useSuggestedDose);

    updateDrugDetails();
    useSuggestedDose();
});
