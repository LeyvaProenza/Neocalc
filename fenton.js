// Database of Fenton (2013) parameters
const FENTON_DATA = {
    "weight": {
        "M": {"22": 480, "24": 630, "26": 860, "28": 1150, "30": 1520, "32": 1900, "34": 2300, "36": 2750, "38": 3200, "40": 3600, "42": 3900, "46": 4900, "50": 6000},
        "F": {"22": 450, "24": 590, "26": 810, "28": 1080, "30": 1440, "32": 1800, "34": 2200, "36": 2650, "38": 3050, "40": 3450, "42": 3750, "46": 4700, "50": 5800}
    },
    "stature": {
        "M": {"22": 27.5, "24": 31.0, "26": 34.0, "28": 37.0, "30": 40.0, "32": 43.0, "34": 45.5, "36": 47.5, "38": 49.5, "40": 51.5, "42": 53.0, "46": 57.0, "50": 60.5},
        "F": {"22": 27.0, "24": 30.5, "26": 33.5, "28": 36.5, "30": 39.0, "32": 42.0, "34": 44.5, "36": 46.5, "38": 48.5, "40": 50.5, "42": 52.0, "46": 56.0, "50": 59.0}
    },
    "head_circumference": {
        "M": {"22": 19.0, "24": 22.0, "26": 24.5, "28": 26.5, "30": 28.5, "32": 30.0, "34": 31.5, "36": 33.0, "38": 34.5, "40": 35.5, "42": 37.0, "46": 40.0, "50": 42.5},
        "F": {"22": 18.5, "24": 21.0, "26": 23.5, "28": 25.5, "30": 27.5, "32": 29.5, "34": 31.0, "36": 32.5, "38": 33.5, "40": 34.5, "42": 36.0, "46": 39.0, "50": 41.5}
    }
};

const L_DEFAULT = 1; // Approx normal distribution
const S_DEFAULT_WEIGHT = 0.15; // Coefficient of Variation (approx 15%)
const S_DEFAULT_LENGTH = 0.05; // Coeff of Variation (approx 5%)
const S_DEFAULT_HC = 0.04;     // Coeff of Variation (approx 4%)

let currentSex = "M";
let activeChartParam = "weight";

function getInterpolatedMedian(param, sex, exactWeeks) {
    const normSex = (sex || 'M').toUpperCase();
    const dataMap = FENTON_DATA[param][normSex];
    const weeksAvailable = Object.keys(dataMap).map(Number).sort((a,b)=>a-b);
    
    if (exactWeeks <= weeksAvailable[0]) return dataMap[weeksAvailable[0]];
    if (exactWeeks >= weeksAvailable[weeksAvailable.length - 1]) return dataMap[weeksAvailable[weeksAvailable.length - 1]];

    let w1, w2;
    for (let i = 0; i < weeksAvailable.length - 1; i++) {
        if (exactWeeks >= weeksAvailable[i] && exactWeeks <= weeksAvailable[i+1]) {
            w1 = weeksAvailable[i];
            w2 = weeksAvailable[i+1];
            break;
        }
    }
    
    const m1 = dataMap[w1];
    const m2 = dataMap[w2];
    const fraction = (exactWeeks - w1) / (w2 - w1);
    return m1 + (m2 - m1) * fraction;
}

function calculateZScore(val, l, m, s) {
    if (Math.abs(l) > 0.01) {
        return (Math.pow(val / m, l) - 1) / (l * s);
    } else {
        return Math.log(val / m) / s;
    }
}

function normalCDF(z) {
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const d = 0.3989423 * Math.exp(-z * z / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return z > 0 ? 1 - p : p;
}

function getClassification(pct) {
    if (pct < 10) return { code: 'sga', text: 'PEG' };
    if (pct > 90) return { code: 'lga', text: 'GEG' };
    return { code: 'aga', text: 'AEG' };
}

function calculate() {
    const weeks = parseInt(el("egWeeks").value) || 0;
    const days = parseInt(el("egDays").value) || 0;
    const exactWeeks = weeks + days / 7;

    const weightG = parseFloat(el("weightInput").value) || 0;
    const lengthCm = parseFloat(el("lengthInput").value) || 0;
    const headCircCm = parseFloat(el("headCircInput").value) || 0;

    // Sync weight in kg display
    const weightKg = weightG / 1000;
    const weightKgDisplay = el("weightKgDisplay");
    if (weightKgDisplay) {
        weightKgDisplay.innerText = weightKg.toFixed(2);
    }

    // Save state
    localStorage.setItem("neoCalcFenton_sex", currentSex);
    localStorage.setItem("neoCalcFenton_weeks", weeks);
    localStorage.setItem("neoCalcFenton_days", days);
    localStorage.setItem("neoCalcFenton_weight", weightG);
    localStorage.setItem("neoCalcFenton_length", lengthCm);
    localStorage.setItem("neoCalcFenton_headCirc", headCircCm);

    // Validate bounds (Fenton covers 22 to 50 weeks)
    if (exactWeeks < 22 || exactWeeks > 50) {
        clearUI("Edad gestacional fuera de rango para Curvas de Fenton (22 sem a 50 sem)");
        return;
    }

    let results = {
        weight: { val: weightG, type: 'weight', s: S_DEFAULT_WEIGHT },
        stature: { val: lengthCm, type: 'stature', s: S_DEFAULT_LENGTH },
        head_circumference: { val: headCircCm, type: 'head_circumference', s: S_DEFAULT_HC }
    };

    let sgaCount = 0;
    let lgaCount = 0;

    for (const key in results) {
        const item = results[key];
        if (item.val <= 0) {
            item.z = null;
            item.pct = null;
            item.median = null;
            item.cls = null;
            continue;
        }

        const M = getInterpolatedMedian(item.type, currentSex, exactWeeks);
        const L = L_DEFAULT; 
        const S = item.s;

        const z = calculateZScore(item.val, L, M, S);
        const pct = normalCDF(z) * 100;
        const cls = getClassification(pct);

        item.z = z;
        item.pct = pct;
        item.median = M;
        item.cls = cls;

        if (cls.code === 'sga') sgaCount++;
        if (cls.code === 'lga') lgaCount++;
    }

    // Update table
    updateTableRow("tableWeight", results.weight, "g");
    updateTableRow("tableLength", results.stature, "cm");
    updateTableRow("tableHeadCirc", results.head_circumference, "cm");

    // Update Gauges
    updateGauge("Weight", results.weight);
    updateGauge("Length", results.stature);
    updateGauge("HeadCirc", results.head_circumference);

    // Overall classification
    const classificationBox = el("classificationBox");
    const classificationTitle = el("classificationTitle");
    const classificationDesc = el("classificationDesc");

    if (classificationBox && classificationTitle && classificationDesc) {
        if (sgaCount > 0) {
            classificationBox.className = "summary-classification-box sga";
            classificationTitle.innerText = "Pequeño para la Edad Gestacional (PEG)";
            classificationDesc.innerHTML = `El neonato presenta medidas por debajo del percentil 10 en ${sgaCount === 1 ? 'uno' : 'varios'} de los parámetros evaluados según curvas de Fenton. Requiere seguimiento de crecimiento y nutrición.`;
        } else if (lgaCount > 0) {
            classificationBox.className = "summary-classification-box lga";
            classificationTitle.innerText = "Grande para la Edad Gestacional (GEG)";
            classificationDesc.innerHTML = `El neonato presenta medidas por encima del percentil 90 en ${lgaCount === 1 ? 'uno' : 'varios'} de los parámetros evaluados según curvas de Fenton. Controlar niveles de glucemia y evaluar factores de riesgo metabólicos.`;
        } else {
            const hasData = results.weight.val > 0 || results.stature.val > 0 || results.head_circumference.val > 0;
            if (hasData) {
                classificationBox.className = "summary-classification-box aga";
                classificationTitle.innerText = "Adecuado para la Edad Gestacional (AEG)";
                classificationDesc.innerText = "Las medidas del recién nacido se encuentran dentro del rango percentilar normal (percentiles 10 a 90) para las curvas de Fenton.";
            } else {
                classificationBox.className = "summary-classification-box aga";
                classificationTitle.innerText = "Adecuado para la Edad Gestacional (AEG)";
                classificationDesc.innerText = "Ingrese las medidas del paciente para calcular percentiles y Z-scores.";
            }
        }
    }

    // Calcular índice de Rohrer
    const rohrerBox = el("rohrerBox");
    const rohrerVal = el("rohrerVal");
    const rohrerClass = el("rohrerClass");

    if (rohrerBox && rohrerVal && rohrerClass) {
        if (weightG > 0 && lengthCm > 0) {
            const pi = (weightG / Math.pow(lengthCm, 3)) * 100;
            rohrerVal.innerText = pi.toFixed(2);
            
            let piClass = "";
            const isSGA = results.weight.cls && results.weight.cls.code === 'sga';
            
            if (isSGA) {
                if (pi < 2.2) {
                    piClass = "PEG Asimétrico (Desproporcionado - sugerente de afectación tardía/placentaria)";
                } else {
                    piClass = "PEG Simétrico (Proporcionado - sugerente de afectación precoz/genética)";
                }
            } else {
                if (pi < 2.2) {
                    piClass = "Asimétrico / Delgado";
                } else if (pi > 3.0) {
                    piClass = "Robusto / Plétora";
                } else {
                    piClass = "Simétrico / Armónico";
                }
            }
            
            if (exactWeeks < 37) {
                piClass += " (Interpretar con precaución en prematuros <37 sem)";
            }
            
            rohrerClass.innerText = piClass;
            rohrerBox.style.display = "block";
        } else {
            rohrerBox.style.display = "none";
        }
    }

    // Draw SVG Chart
    drawFentonChart(activeChartParam, currentSex, exactWeeks, results[activeChartParam]);
}

function updateTableRow(prefix, item, unit) {
    const valEl = el(prefix + "Val");
    const medEl = el(prefix + "Med");
    const zEl = el(prefix + "Z");
    const pctEl = el(prefix + "Pct");
    const badgeEl = el(prefix + "Badge");

    if (!valEl) return;

    if (item.z === null) {
        valEl.innerText = "-";
        medEl.innerText = "-";
        zEl.innerText = "-";
        pctEl.innerText = "-";
        badgeEl.className = "metric-badge";
        badgeEl.innerText = "-";
        return;
    }

    valEl.innerText = item.val.toFixed(1) + " " + unit;
    medEl.innerText = item.median.toFixed(1) + " " + unit;
    zEl.innerText = item.z > 0 ? `+${item.z.toFixed(2)}` : item.z.toFixed(2);
    pctEl.innerText = item.pct.toFixed(1) + "%";
    
    badgeEl.className = "metric-badge " + item.cls.code;
    badgeEl.innerText = item.cls.text;
}

function updateGauge(suffix, item) {
    const marker = el("marker" + suffix);
    const valDisplay = el("gauge" + suffix + "Val");

    if (!marker || !valDisplay) return;

    if (item.pct === null) {
        marker.style.left = "50%";
        valDisplay.innerText = "-";
        return;
    }

    const pos = Math.max(0, Math.min(100, item.pct));
    marker.style.left = pos.toFixed(1) + "%";
    valDisplay.innerText = `p${item.pct.toFixed(1)} (Z: ${item.z > 0 ? '+' : ''}${item.z.toFixed(2)})`;
}

function clearUI(msg) {
    ["tableWeight", "tableLength", "tableHeadCirc"].forEach(prefix => {
        updateTableRow(prefix, { z: null }, "");
    });
    ["Weight", "Length", "HeadCirc"].forEach(suffix => {
        updateGauge(suffix, { pct: null });
    });
    
    const classificationBox = el("classificationBox");
    if (classificationBox) {
        classificationBox.className = "summary-classification-box sga";
        el("classificationTitle").innerText = "Evaluación Imposible";
        el("classificationDesc").innerText = msg;
    }

    const rohrerBox = el("rohrerBox");
    if (rohrerBox) rohrerBox.style.display = "none";

    drawFentonChart(activeChartParam, currentSex, null, null);
}

// Chart Constants
const paddingLeft = 65;
const paddingRight = 35;
const paddingTop = 25;
const paddingBottom = 45;
const width = 500;
const height = 250;

const yBounds = {
    weight: { min: 0, max: 7000, step: 1000, unit: 'g', label: 'Peso (g)' },
    stature: { min: 20, max: 65, step: 5, unit: 'cm', label: 'Talla (cm)' },
    head_circumference: { min: 15, max: 45, step: 5, unit: 'cm', label: 'PC (cm)' }
};

function getX(w) {
    return paddingLeft + ((w - 22) / (50 - 22)) * width;
}

function getY(val, param) {
    const bounds = yBounds[param];
    return paddingTop + (1 - (val - bounds.min) / (bounds.max - bounds.min)) * height;
}

function drawFentonChart(param, sex, patientWeeks, patientItem) {
    const chartSvg = el("fentonChart");
    if (!chartSvg) return;

    const bounds = yBounds[param];
    let svgContent = '';

    // Draw Y-axis grid and labels
    for (let val = bounds.min; val <= bounds.max; val += bounds.step) {
        const y = getY(val, param);
        svgContent += `<line class="grid-line" x1="${paddingLeft}" y1="${y}" x2="${600 - paddingRight}" y2="${y}"></line>`;
        svgContent += `<text class="axis-label" x="${paddingLeft - 8}" y="${y + 3}" text-anchor="end">${val}</text>`;
    }

    // Draw X-axis grid and labels (every 2 weeks)
    for (let w = 22; w <= 50; w += 2) {
        const x = getX(w);
        svgContent += `<line class="grid-line" x1="${x}" y1="${paddingTop}" x2="${x}" y2="${320 - paddingBottom}"></line>`;
        svgContent += `<text class="axis-label" x="${x}" y="${320 - paddingBottom + 15}" text-anchor="middle">${w}s</text>`;
    }

    // Draw Axes Lines
    svgContent += `<line class="axis-line" x1="${paddingLeft}" y1="${320 - paddingBottom}" x2="${600 - paddingRight}" y2="${320 - paddingBottom}"></line>`; // X
    svgContent += `<line class="axis-line" x1="${paddingLeft}" y1="${paddingTop}" x2="${paddingLeft}" y2="${320 - paddingBottom}"></line>`; // Y

    // Draw Titles
    svgContent += `<text class="axis-label" x="${paddingLeft + width/2}" y="${320 - paddingBottom + 32}" text-anchor="middle" font-weight="bold" fill="var(--text-primary)">Edad Gestacional Corregida (Semanas)</text>`;
    svgContent += `<text class="axis-label" x="${paddingLeft - 40}" y="${paddingTop - 12}" text-anchor="start" font-weight="bold" fill="var(--text-primary)">${bounds.label}</text>`;

    // Generate Path points for Curves
    let p10Points = [];
    let p50Points = [];
    let p90Points = [];

    const S = param === 'weight' ? S_DEFAULT_WEIGHT : (param === 'stature' ? S_DEFAULT_LENGTH : S_DEFAULT_HC);

    for (let w = 22; w <= 50; w += 1) {
        const M = getInterpolatedMedian(param, sex, w);
        const val10 = M * (1 - 1.28155 * S);
        const val50 = M;
        const val90 = M * (1 + 1.28155 * S);
        
        p10Points.push({ x: getX(w), y: getY(val10, param) });
        p50Points.push({ x: getX(w), y: getY(val50, param) });
        p90Points.push({ x: getX(w), y: getY(val90, param) });
    }

    // Shading Area (Fill between p10 and p90)
    let fillPath = `M ${p90Points[0].x},${p90Points[0].y}`;
    for (let i = 1; i < p90Points.length; i++) {
        fillPath += ` L ${p90Points[i].x},${p90Points[i].y}`;
    }
    for (let i = p10Points.length - 1; i >= 0; i--) {
        fillPath += ` L ${p10Points[i].x},${p10Points[i].y}`;
    }
    fillPath += ' Z';

    svgContent += `<path class="curve-shading" d="${fillPath}"></path>`;

    // Draw Curve paths
    let p10D = `M ${p10Points[0].x},${p10Points[0].y}`;
    let p50D = `M ${p50Points[0].x},${p50Points[0].y}`;
    let p90D = `M ${p90Points[0].x},${p90Points[0].y}`;
    for (let i = 1; i < p10Points.length; i++) {
        p10D += ` L ${p10Points[i].x},${p10Points[i].y}`;
        p50D += ` L ${p50Points[i].x},${p50Points[i].y}`;
        p90D += ` L ${p90Points[i].x},${p90Points[i].y}`;
    }

    svgContent += `<path class="curve-p10" d="${p10D}"></path>`;
    svgContent += `<path class="curve-p50" d="${p50D}"></path>`;
    svgContent += `<path class="curve-p90" d="${p90D}"></path>`;

    // Draw Patient Data Point
    if (patientItem && patientItem.val > 0 && patientWeeks >= 22 && patientWeeks <= 50) {
        const patientX = getX(patientWeeks);
        const patientY = getY(patientItem.val, param);

        const isNormal = patientItem.cls && patientItem.cls.code === 'aga';
        let dotColor = 'var(--success)';
        if (patientItem.cls) {
            if (patientItem.cls.code === 'sga') dotColor = 'var(--danger)';
            if (patientItem.cls.code === 'lga') dotColor = 'var(--warning)';
        }

        if (!isNormal) {
            svgContent += `<circle class="patient-dot-pulse" cx="${patientX}" cy="${patientY}" r="12" fill="${dotColor}" opacity="0.3"></circle>`;
        }

        svgContent += `<circle class="patient-dot-outer" cx="${patientX}" cy="${patientY}" r="7" stroke="${dotColor}" fill="none"></circle>`;
        svgContent += `<circle class="patient-dot" cx="${patientX}" cy="${patientY}" r="5" fill="${dotColor}" stroke="white" stroke-width="1.5"></circle>`;
    }

    chartSvg.innerHTML = svgContent;
}

function switchChartTab(param) {
    activeChartParam = param;
    
    ["weight", "stature", "head_circumference"].forEach(p => {
        const btn = el(`tab_${p}`);
        if (btn) {
            if (p === param) {
                btn.classList.add("active");
            } else {
                btn.classList.remove("active");
            }
        }
    });

    calculate();
}

function updatePatientInfoDisplay() {
    const rawSex = localStorage.getItem("neoCalcShare_sex") || localStorage.getItem("neoCalcFenton_sex") || "M";
    const rawWeight = localStorage.getItem("neoCalcShare_weight") || localStorage.getItem("neoCalcFenton_weight") || "1500";
    const weightVal = parseFloat(rawWeight) / 1000;
    const egWeeks = localStorage.getItem("neoCalcShare_weeks") || localStorage.getItem("neoCalcFenton_weeks") || "32";
    const egDays = localStorage.getItem("neoCalcShare_days") || localStorage.getItem("neoCalcFenton_days") || "0";
    const epnVal = localStorage.getItem("neoCalcShare_dol") || "";
    
    currentSex = rawSex.toUpperCase();
    if (el("egWeeks")) el("egWeeks").value = egWeeks;
    if (el("egDays")) el("egDays").value = egDays;
    if (el("weightInput")) el("weightInput").value = parseFloat(rawWeight).toFixed(0);
    
    const infoDisplay = el("patientInfoDisplay");
    if (infoDisplay) {
        let text = `Sexo: <strong>${currentSex === 'M' ? 'Masculino' : 'Femenino'}</strong>`;
        text += ` &nbsp;|&nbsp; Peso: <strong>${Math.round(parseFloat(rawWeight))} g</strong>`;
        text += ` &nbsp;|&nbsp; EG: <strong>${egWeeks} sem + ${egDays} días</strong>`;
        if (epnVal !== "") {
            text += ` &nbsp;|&nbsp; Edad Posnatal: <strong>${epnVal} ${parseInt(epnVal) === 1 ? 'día' : 'días'}</strong>`;
        }
        infoDisplay.innerHTML = text;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const sexM = el("sexM");
    const sexF = el("sexF");

    if (sexM && sexF) {
        sexM.addEventListener("click", () => {
            currentSex = "M";
            sexM.classList.add("active");
            sexF.classList.remove("active");
            calculate();
        });
        sexF.addEventListener("click", () => {
            currentSex = "F";
            sexF.classList.add("active");
            sexM.classList.remove("active");
            calculate();
        });
    }

    updatePatientInfoDisplay();

    // Load non-shared local values
    const savedLength = localStorage.getItem("neoCalcFenton_length");
    if (savedLength) el("lengthInput").value = savedLength;

    const savedHeadCirc = localStorage.getItem("neoCalcFenton_headCirc");
    if (savedHeadCirc) el("headCircInput").value = savedHeadCirc;

    // Listeners for inputs
    ["egWeeks", "egDays", "weightInput", "lengthInput", "headCircInput"].forEach(id => {
        const input = el(id);
        if (input) {
            input.addEventListener("input", calculate);
            input.addEventListener("change", calculate);
        }
    });

    calculate();
});
