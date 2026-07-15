// Lógica clínica y matemática para Tensión Arterial Neonatal (NICU_Calc)

// 1. Base de datos transicional (Zubrow et al., 1995) para <= 14 días de vida
// Tabulada por semanas de Edad Gestacional al nacer (26-28, 29-31, 32-34, 35-37, 38+)
// y grupos de días posnatales (1-3, 4-7, 8-14)
const ZUBROW_DATABASE = {
    "26-28": {
        "1-3":   { sbp50: 45, sbp95: 65, dbp50: 25, dbp95: 40, map50: 32, map95: 48 },
        "4-7":   { sbp50: 50, sbp95: 70, dbp50: 30, dbp95: 45, map50: 37, map95: 53 },
        "8-14":  { sbp50: 55, sbp95: 75, dbp50: 35, dbp95: 50, map50: 42, map95: 58 }
    },
    "29-31": {
        "1-3":   { sbp50: 50, sbp95: 70, dbp50: 30, dbp95: 45, map50: 37, map95: 53 },
        "4-7":   { sbp50: 55, sbp95: 75, dbp50: 35, dbp95: 50, map50: 42, map95: 58 },
        "8-14":  { sbp50: 60, sbp95: 80, dbp50: 40, dbp95: 55, map50: 47, map95: 63 }
    },
    "32-34": {
        "1-3":   { sbp50: 55, sbp95: 75, dbp50: 30, dbp95: 45, map50: 38, map95: 55 },
        "4-7":   { sbp50: 60, sbp95: 80, dbp50: 35, dbp95: 50, map50: 43, map95: 60 },
        "8-14":  { sbp50: 65, sbp95: 85, dbp50: 40, dbp95: 55, map50: 48, map95: 65 }
    },
    "35-37": {
        "1-3":   { sbp50: 60, sbp95: 80, dbp50: 35, dbp95: 50, map50: 43, map95: 60 },
        "4-7":   { sbp50: 65, sbp95: 85, dbp50: 40, dbp95: 55, map50: 48, map95: 65 },
        "8-14":  { sbp50: 70, sbp95: 90, dbp50: 45, dbp95: 60, map50: 53, map95: 70 }
    },
    "38+": {
        "1-3":   { sbp50: 65, sbp95: 85, dbp50: 40, dbp95: 50, map50: 48, map95: 62 },
        "4-7":   { sbp50: 70, sbp95: 90, dbp50: 45, dbp95: 55, map50: 53, map95: 67 },
        "8-14":  { sbp50: 75, sbp95: 95, dbp50: 50, dbp95: 60, map50: 58, map95: 72 }
    }
};

// 2. Base de datos post-transicional (Dionne et al., 2012 / Harriet Lane) para > 14 días
// Tabulado por Edad Postmenstrual (EPM) corregida en semanas
const DIONNE_DATABASE = [
    { pma: 26, sbp50: 55, sbp95: 72, sbp99: 77, dbp50: 30, dbp95: 50, dbp99: 56, map50: 38, map95: 57, map99: 63 },
    { pma: 28, sbp50: 60, sbp95: 75, sbp99: 80, dbp50: 38, dbp95: 50, dbp99: 54, map50: 45, map95: 58, map99: 63 },
    { pma: 30, sbp50: 65, sbp95: 80, sbp99: 85, dbp50: 40, dbp95: 55, dbp99: 60, map50: 48, map95: 63, map99: 68 },
    { pma: 32, sbp50: 68, sbp95: 83, sbp99: 88, dbp50: 40, dbp95: 55, dbp99: 60, map50: 49, map95: 64, map99: 69 },
    { pma: 34, sbp50: 70, sbp95: 85, sbp99: 90, dbp50: 40, dbp95: 55, dbp99: 60, map50: 50, map95: 65, map99: 70 },
    { pma: 36, sbp50: 72, sbp95: 87, sbp99: 92, dbp50: 50, dbp95: 75, dbp99: 80, map50: 57, map95: 72, map99: 77 },
    { pma: 38, sbp50: 77, sbp95: 92, sbp99: 97, dbp50: 50, dbp95: 75, dbp99: 80, map50: 59, map95: 74, map99: 79 },
    { pma: 40, sbp50: 80, sbp95: 95, sbp99: 100, dbp50: 50, dbp95: 75, dbp99: 80, map50: 60, map95: 75, map99: 80 },
    { pma: 42, sbp50: 85, sbp95: 98, sbp99: 102, dbp50: 50, dbp95: 75, dbp99: 80, map50: 62, map95: 76, map99: 81 },
    { pma: 44, sbp50: 88, sbp95: 105, sbp99: 110, dbp50: 50, dbp95: 68, dbp99: 73, map50: 63, map95: 80, map99: 85 }
];

function getZubrowGAKey(ga) {
    if (ga < 26) return "26-28"; // Extrapolación inferior segura
    if (ga <= 28) return "26-28";
    if (ga <= 31) return "29-31";
    if (ga <= 34) return "32-34";
    if (ga <= 37) return "35-37";
    return "38+";
}

function getZubrowDOLKey(dol) {
    if (dol <= 3) return "1-3";
    if (dol <= 7) return "4-7";
    return "8-14";
}

// Interpola linealmente los valores de percentiles de Dionne
function getDionneInterpolated(pma) {
    const db = DIONNE_DATABASE;
    if (pma <= db[0].pma) return db[0];
    if (pma >= db[db.length - 1].pma) return db[db.length - 1];

    for (let i = 0; i < db.length - 1; i++) {
        const c1 = db[i];
        const c2 = db[i + 1];
        if (pma >= c1.pma && pma <= c2.pma) {
            const factor = (pma - c1.pma) / (c2.pma - c1.pma);
            const res = { pma };
            ['sbp50', 'sbp95', 'sbp99', 'dbp50', 'dbp95', 'dbp99', 'map50', 'map95', 'map99'].forEach(key => {
                res[key] = c1[key] + (c2[key] - c1[key]) * factor;
            });
            return res;
        }
    }
}

// Estima los percentiles 10 y 90 a partir de P50 y P95
// Formula Normal: P10 = P50 - 0.78 * (P95 - P50)  y  P90 = P50 + 0.78 * (P95 - P50)
function calculateP10AndP90(p50, p95) {
    const diff = p95 - p50;
    const p10 = Math.round(p50 - 0.778 * diff);
    const p90 = Math.round(p50 + 0.778 * diff);
    return { p10, p50: Math.round(p50), p90, p95: Math.round(p95) };
}

function calculateAll() {
    const ga = parseInt(el('in-ga')?.value) || 0;
    const dol = parseInt(el('in-dol')?.value) || 0;
    const sys = parseFloat(el('in-sys')?.value) || 0;
    const dia = parseFloat(el('in-dia')?.value) || 0;
    let mapInput = parseFloat(el('in-map')?.value) || 0;

    if (ga <= 0 || el('in-dol')?.value === "" || dol < 0) {
        resetOutputs();
        return;
    }

    // Calcular PAM automática si no se ingresa y están presentes SYS y DIA
    const mapInputEl = el('in-map');
    if (sys > 0 && dia > 0 && mapInput === 0) {
        const computedMap = Math.round(dia + (sys - dia) / 3);
        if (mapInputEl) {
            mapInputEl.placeholder = `Ej. ${computedMap} (Auto)`;
        }
        mapInput = computedMap;
    } else if (mapInputEl && (sys === 0 || dia === 0)) {
        mapInputEl.placeholder = "Ej. 50";
    }

    const isTransitional = dol <= 14;
    const lblCohort = el('out-cohort');
    if (lblCohort) {
        lblCohort.innerText = isTransitional ? "Período Transicional (Zubrow et al., <= 14 días)" : "Período Post-transicional (Dionne / Harriet Lane, > 14 días)";
    }

    let sbpLimits, dbpLimits, mapLimits;
    let limit99Available = false;
    let rawLimits = {};

    if (isTransitional) {
        const gaKey = getZubrowGAKey(ga);
        const dolKey = getZubrowDOLKey(dol);
        rawLimits = ZUBROW_DATABASE[gaKey][dolKey];
        
        sbpLimits = calculateP10AndP90(rawLimits.sbp50, rawLimits.sbp95);
        dbpLimits = calculateP10AndP90(rawLimits.dbp50, rawLimits.dbp95);
        mapLimits = calculateP10AndP90(rawLimits.map50, rawLimits.map95);
    } else {
        const pma = ga + dol / 7;
        rawLimits = getDionneInterpolated(pma);
        limit99Available = true;

        sbpLimits = calculateP10AndP90(rawLimits.sbp50, rawLimits.sbp95);
        dbpLimits = calculateP10AndP90(rawLimits.dbp50, rawLimits.dbp95);
        mapLimits = calculateP10AndP90(rawLimits.map50, rawLimits.map95);
    }

    // Renderizar tabla de percentiles 10 y 90 (y 50 para guía interna)
    updateText('ref-sys-10', sbpLimits.p10);
    updateText('ref-sys-90', sbpLimits.p90);
    updateText('ref-dia-10', dbpLimits.p10);
    updateText('ref-dia-90', dbpLimits.p90);
    updateText('ref-map-10', mapLimits.p10);
    updateText('ref-map-90', mapLimits.p90);

    // Si el clínico no ingresó mediciones, paramos aquí tras mostrar la referencia
    if (sys === 0 && dia === 0 && mapInput === 0) {
        updateEvaluation("-", "normal", "Ingrese la presión medida del paciente para evaluar.");
        return;
    }

    // Evaluación diagnóstica
    let resultText = "";
    let resultClass = "normal";
    let isHypotension = false;
    let isHypertension = false;
    let isSevereHypertension = false;

    // 1. Evaluar Hipotensión
    // Regla de transición <= 14 días: PAM < Edad Gestacional
    if (isTransitional && mapInput > 0 && mapInput < ga) {
        isHypotension = true;
    }
    // Criterio de percentiles: por debajo de P10
    if ((sys > 0 && sys < sbpLimits.p10) || (dia > 0 && dia < dbpLimits.p10) || (mapInput > 0 && mapInput < mapLimits.p10)) {
        isHypotension = true;
    }

    // 2. Evaluar Hipertensión
    if (limit99Available) {
        if ((sys > 0 && sys >= rawLimits.sbp99) || (dia > 0 && dia >= rawLimits.dbp99) || (mapInput > 0 && mapInput >= rawLimits.map99)) {
            isSevereHypertension = true;
        }
    }
    if ((sys > 0 && sys >= sbpLimits.p90) || (dia > 0 && dia >= dbpLimits.p90) || (mapInput > 0 && mapInput >= mapLimits.p90)) {
        isHypertension = true;
    }

    if (isSevereHypertension) {
        resultClass = "danger";
        resultText = "HIPERTENSIÓN NEONATAL SEVERA (≥ P99)";
    } else if (isHypertension) {
        resultClass = "warning";
        resultText = "HIPERTENSIÓN NEONATAL LÍMITE (≥ P90/P95)";
    } else if (isHypotension) {
        resultClass = "info";
        resultText = "HIPOTENSIÓN / PRESIÓN BAJA (< P10)";
    } else {
        resultClass = "normal";
        resultText = "PRESIÓN ARTERIAL NORMAL";
    }

    // Recomendación y análisis clínico detallado
    let detailText = "";
    if (isSevereHypertension) {
        detailText = `Presión arterial muy elevada de forma persistente. Requiere evaluación diagnóstica urgente (descartar causas renales, coartación de aorta, sobrecarga de volumen o dolor) y considerar monitorización continua.`;
    } else if (isHypertension) {
        detailText = `Presión en límites superiores de la normalidad o hipertensión transitoria. Confirmar la correcta calibración y tamaño del manguito. Controlar en reposo y repetir en 3 ocasiones antes de confirmar diagnóstico.`;
    } else if (isHypotension) {
        if (isTransitional && mapInput < ga) {
            detailText = `Hipotensión transicional crítica por PAM (${mapInput} mmHg) menor que la Edad Gestacional (${ga} semanas). Riesgo de perfusión cerebral comprometida. Evaluar signos clínicos de shock (llenado capilar, lactato, diuresis) y considerar soporte inotrópico o expansión si hay clínica concomitante.`;
        } else {
            detailText = `Valores tensionales bajos, por debajo del percentil 10. Correlacionar clínicamente con el estado de hidratación, uso de sedantes o patologías de base del neonato.`;
        }
    } else {
        detailText = `La presión arterial se encuentra en rangos fisiológicos seguros para la edad postmenstrual actual.`;
    }

    updateEvaluation(resultText, resultClass, detailText);
}

function updateEvaluation(title, cssClass, description) {
    const outBox = el('out-evaluation');
    if (outBox) {
        outBox.className = `alert-message ${cssClass}`;
        outBox.innerHTML = `
            <div>
                <strong>${title}</strong>
                <p style="margin: 4px 0 0; font-size: 0.8rem; line-height: 1.35;">${description}</p>
            </div>
        `;
    }
}

function resetOutputs() {
    ['ref-sys-10', 'ref-sys-90', 'ref-dia-10', 'ref-dia-90', 'ref-map-10', 'ref-map-90'].forEach(id => {
        updateText(id, "-");
    });
    const lblCohort = el('out-cohort');
    if (lblCohort) lblCohort.innerText = "-";

    updateEvaluation("Ingrese Datos", "normal", "Ingrese la edad gestacional y el día de vida para calcular los percentiles.");
}

function updateText(id, val) {
    const e = el(id);
    if (e) e.innerText = val;
}

function copyPercentilesToClipboard() {
    const ga = el('in-ga')?.value || "";
    const dol = el('in-dol')?.value || "";
    const cohort = el('out-cohort')?.innerText || "";
    
    const sys10 = el('ref-sys-10')?.innerText || "-";
    const sys90 = el('ref-sys-90')?.innerText || "-";
    const dia10 = el('ref-dia-10')?.innerText || "-";
    const dia90 = el('ref-dia-90')?.innerText || "-";
    const map10 = el('ref-map-10')?.innerText || "-";
    const map90 = el('ref-map-90')?.innerText || "-";

    if (ga === "" || dol === "") {
        showToast("Ingrese los datos del neonato primero");
        return;
    }

    const textToCopy = `NICU_Calc — Percentiles de Tensión Arterial
Paciente: EG ${ga} sem, ${dol} días de vida
Cohorte: ${cohort}

Percentiles de Referencia (P10 - P90):
- Sistólica (TAS): ${sys10} - ${sys90} mmHg
- Diastólica (TAD): ${dia10} - ${dia90} mmHg
- Media (PAM): ${map10} - ${map90} mmHg`;

    navigator.clipboard.writeText(textToCopy).then(() => {
        showToast("¡Copiado al portapapeles!");
    }).catch(err => {
        console.error("Error al copiar: ", err);
    });
}

function saveSharedValues() {
    const ga = parseInt(el('in-ga')?.value) || 0;
    const dol = parseInt(el('in-dol')?.value) || 0;

    if (ga > 0) {
        localStorage.setItem("neoCalcShare_weeks", ga);
        localStorage.setItem("neoCalcFenton_weeks", ga);
        localStorage.setItem("neoCalcIntergrowth_weeks", ga);
    }
    if (dol > 0) {
        localStorage.setItem("neoCalcShare_dol", dol);
    }
}

function updatePatientInfoDisplay() {
    if (typeof validateGlobalPatientData === "function" && !validateGlobalPatientData()) {
        const infoDisplay = el("patientInfoDisplay");
        if (infoDisplay) infoDisplay.innerHTML = `<span style="color:var(--danger)">Datos de paciente incompletos. Regrese a la pantalla principal.</span>`;
        return;
    }

    const rawWeight = getSharedWeightG() || "";
    const egWeeks = getSharedWeeks() || "";
    const egDays = localStorage.getItem("neoCalcShare_days") || localStorage.getItem("neoCalcFenton_days") || "";
    const epnVal = getSharedDol() || "";
    
    if (el("in-ga")) el("in-ga").value = egWeeks;
    if (el("in-dol")) el("in-dol").value = epnVal;
    
    const infoDisplay = el("patientInfoDisplay");
    if (infoDisplay) {
        let text = `Peso: <strong>${Math.round(parseFloat(rawWeight))} g</strong>`;
        text += ` &nbsp;|&nbsp; EG: <strong>${egWeeks} sem + ${egDays} días</strong>`;
        if (epnVal !== "") {
            text += ` &nbsp;|&nbsp; Edad Posnatal: <strong>${epnVal} ${parseInt(epnVal) === 1 ? 'día' : 'días'}</strong>`;
        }
        infoDisplay.innerHTML = text;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    updatePatientInfoDisplay();

    // Listeners
    const inputs = document.querySelectorAll(".calc-input");
    inputs.forEach(input => {
        input.addEventListener("input", () => {
            calculateAll();
        });
        input.addEventListener("change", () => {
            calculateAll();
        });
    });

    calculateAll();
});
