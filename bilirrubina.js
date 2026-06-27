document.addEventListener("DOMContentLoaded", () => {
    // Theme initialization and toggle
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
            drawChart(); // Redraw chart to update axis colors if needed
        });
    }

    // --- NICE CG98 Guideline Curve Data ---

    // Piecewise points for infants >= 38 weeks
    const termPhotoPoints = [
        [0, 100], [6, 125], [12, 150], [18, 175], [24, 200],
        [30, 212], [36, 225], [42, 237], [48, 250], [54, 262],
        [60, 275], [66, 287], [72, 300], [78, 312], [84, 325],
        [90, 337], [96, 350]
    ];

    const termExchangePoints = [
        [0, 100], [6, 150], [12, 200], [18, 250], [24, 300],
        [30, 350], [36, 400], [42, 450], [48, 450], [54, 450],
        [60, 450], [66, 450], [72, 450], [78, 450], [84, 450],
        [90, 450], [96, 450]
    ];

    // --- AAP 2022 Guideline Thresholds (>=35 weeks, in umol/L) ---
    const aapPhotoPoints = [
        [0, 136.8],  [12, 171],   [24, 205.2], [36, 239.4], [48, 256.5],
        [60, 273.6], [72, 290.7], [84, 307.8], [96, 324.9], [120, 324.9],
        [144, 324.9], [168, 324.9]
    ];
    // No neurotoxicity risk factors
    const aapExchangeNoRiskPoints = [
        [0, 188.1],  [12, 222.3], [24, 273.6], [36, 307.8], [48, 324.9],
        [60, 342.0], [72, 359.1], [84, 376.2], [96, 393.3], [120, 410.4],
        [144, 410.4], [168, 410.4]
    ];
    // With neurotoxicity risk factors (2 mg/dL lower = 34.2 umol/L)
    const aapExchangeRiskPoints = [
        [0, 153.9],  [12, 188.1], [24, 239.4], [36, 273.6], [48, 290.7],
        [60, 307.8], [72, 324.9], [84, 342.0], [96, 359.1], [120, 376.2],
        [144, 376.2], [168, 376.2]
    ];

    // Current guideline state
    let currentGuideline = 'nice';

    // Function to calculate bilirubin thresholds (in umol/L)
    function calculateThreshold(eg, hours, type) {
        const h = Math.max(0, Math.min(336, hours));

        if (currentGuideline === 'aap') {
            return calculateAapThresholds(eg, h, type);
        }

        if (eg >= 38) {
            // Term curves
            if (type === 'photo') {
                if (h >= 96) return 350;
                // Interpolate
                return interpolatePiecewise(h, termPhotoPoints);
            } else { // exchange
                if (h >= 96) return 450;
                // Interpolate
                return interpolatePiecewise(h, termExchangePoints);
            }
        } else {
            // Preterm curves (<38 weeks)
            // Phototherapy starts at 40 umol/L, exchange starts at 80 umol/L.
            // Plateau at 72 hours:
            // Photo plateau: eg * 10 - 100
            // Exchange plateau: eg * 10
            const photoPlateau = (eg * 10) - 100;
            const exchangePlateau = eg * 10;

            if (type === 'photo') {
                if (h >= 72) return photoPlateau;
                // Linear rise from 40 to photoPlateau
                return 40 + (h / 72) * (photoPlateau - 40);
            } else { // exchange
                if (h >= 72) return exchangePlateau;
                // Linear rise from 80 to exchangePlateau
                return 80 + (h / 72) * (exchangePlateau - 80);
            }
        }
    }

    // Helper to interpolate points
    function interpolatePiecewise(h, points) {
        for (let i = 0; i < points.length - 1; i++) {
            const p1 = points[i];
            const p2 = points[i+1];
            if (h >= p1[0] && h <= p2[0]) {
                const ratio = (h - p1[0]) / (p2[0] - p1[0]);
                return p1[1] + ratio * (p2[1] - p1[1]);
            }
        }
        return points[points.length - 1][1];
    }

    // AAP 2022 threshold calculation
    function calculateAapThresholds(eg, hrs, type) {
        const h = Math.max(0, Math.min(168, hrs));
        const hasNeuroRisk = riskHemolysis.checked || riskSibling.checked;

        if (type === 'photo') {
            return interpolatePiecewise(h, aapPhotoPoints);
        } else {
            if (hasNeuroRisk) {
                return interpolatePiecewise(h, aapExchangeRiskPoints);
            }
            return interpolatePiecewise(h, aapExchangeNoRiskPoints);
        }
    }

    // --- State and UI Sinks ---
    let currentUnit = 'mg/dL'; // mg/dL or umol/L
    let isDragging = false;

    const egSelect = document.getElementById("egSelect");
    const epnHours = document.getElementById("epnHours");
    const bilirubinVal = document.getElementById("bilirubinVal");
    
    const unitMgDlBtn = document.getElementById("unitMgDl");
    const unitUmolLBtn = document.getElementById("unitUmolL");

    const riskVisible24 = document.getElementById("riskVisible24");
    const riskSibling = document.getElementById("riskSibling");
    const riskFeeding = document.getElementById("riskFeeding");
    const riskHemolysis = document.getElementById("riskHemolysis");

    // Result elements
    const riskLevelBadge = document.getElementById("riskLevelBadge");
    const recommendationText = document.getElementById("recommendationText");
    const recommendationTitle = document.getElementById("recommendationTitle");
    const recommendationDesc = document.getElementById("recommendationDesc");

    const patientBiliDisplay = document.getElementById("patientBiliDisplay");
    const photoThresholdDisplay = document.getElementById("photoThresholdDisplay");
    const exchangeThresholdDisplay = document.getElementById("exchangeThresholdDisplay");
    const nextControlDisplay = document.getElementById("nextControlDisplay");

    const niceChart = document.getElementById("niceChart");
    const chartTooltip = document.getElementById("chartTooltip");
    const legendPatientDotColor = document.getElementById("legendPatientDotColor");

    // Guideline toggle buttons
    const guideNiceBtn = document.getElementById("guideNice");
    const guideAapBtn = document.getElementById("guideAap");
    const riskFactorTitleEl = document.getElementById("riskFactorTitle");
    const riskFactorNoteEl = document.querySelector(".checkbox-group + p");

    if (guideNiceBtn && guideAapBtn) {
        guideNiceBtn.addEventListener("click", () => {
            if (currentGuideline === 'nice') return;
            currentGuideline = 'nice';
            guideNiceBtn.classList.add("active");
            guideAapBtn.classList.remove("active");
            updateGuidelineUI();
            calculate();
        });
        guideAapBtn.addEventListener("click", () => {
            if (currentGuideline === 'aap') return;
            currentGuideline = 'aap';
            guideAapBtn.classList.add("active");
            guideNiceBtn.classList.remove("active");
            updateGuidelineUI();
            calculate();
        });
    }

    function updateGuidelineUI() {
        if (currentGuideline === 'aap') {
            if (riskFactorTitleEl) riskFactorTitleEl.textContent = 'Factores de Riesgo de Neurotoxicidad (AAP 2022)';
            if (riskFactorNoteEl) riskFactorNoteEl.innerHTML = '<strong>AAP 2022:</strong> Los factores de riesgo de neurotoxicidad (isoinmune, G6PD, asfixia, sepsis, acidosis, albúmina <3.0 g/dL) reducen el umbral de exanguinotransfusión en 2 mg/dL.';
        } else {
            if (riskFactorTitleEl) riskFactorTitleEl.textContent = 'Factores de Riesgo Clínico (NICE 1.2.1)';
            if (riskFactorNoteEl) riskFactorNoteEl.innerHTML = '<strong>NICE 1.4.1:</strong> Para decidir intervalo de control (18h vs 24h) cuando la bilirrubina está a &lt;50 µmol/L del umbral, solo se consideran: lactancia materna exclusiva y antecedente hermano con fototerapia.';
        }
    }

    // Datetime Hour Calculator Elements
    const birthDateInput = document.getElementById("birthDate");
    const birthTimeInput = document.getElementById("birthTime");
    const sampleDateInput = document.getElementById("sampleDate");
    const sampleTimeInput = document.getElementById("sampleTime");
    const btnCalculateHours = document.getElementById("btnCalculateHours");

    // Initialize default dates: birth = yesterday, sample = today. Default hours = 06:00
    if (birthDateInput && sampleDateInput) {
        const today = new Date();
        const getLocalYYYYMMDD = (d) => {
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };

        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        birthDateInput.value = getLocalYYYYMMDD(yesterday);
        sampleDateInput.value = getLocalYYYYMMDD(today);
        
        birthTimeInput.value = "06:00";
        sampleTimeInput.value = "06:00";
    }

    // Helper to calculate hours posnatales from date inputs in real-time
    function updateHoursFromDateTime(showAlerts = false) {
        const birthDateVal = birthDateInput.value;
        const birthTimeVal = birthTimeInput.value;
        const sampleDateVal = sampleDateInput.value;
        const sampleTimeVal = sampleTimeInput.value;

        if (!birthDateVal || !birthTimeVal || !sampleDateVal || !sampleTimeVal) {
            return;
        }

        const birthStr = `${birthDateVal}T${birthTimeVal}`;
        const sampleStr = `${sampleDateVal}T${sampleTimeVal}`;

        const birthDate = new Date(birthStr);
        const sampleDate = new Date(sampleStr);
        
        if (isNaN(birthDate.getTime()) || isNaN(sampleDate.getTime())) {
            return; // Incomplete date formats while typing
        }

        const diffMs = sampleDate - birthDate;

        if (diffMs < 0) {
            if (showAlerts) {
                alert("Error: La fecha/hora de la muestra es anterior a la fecha/hora de nacimiento.");
            }
            return;
        }

        const hours = diffMs / (1000 * 60 * 60);
        const roundedHours = Math.round(hours * 10) / 10;

        if (roundedHours > maxHours) {
            if (showAlerts) {
                const hoursLabel = currentGuideline === 'aap' ? '168 horas (7 días)' : '336 horas (14 días)';
                alert("Nota: La edad posnatal calculada es de " + roundedHours + " horas. Las guías " + (currentGuideline === 'aap' ? 'AAP' : 'NICE') + " se aplican hasta las " + hoursLabel + ". Se limitará el valor para los cálculos.");
            }
            epnHours.value = maxHours;
        } else {
            epnHours.value = roundedHours;
        }

        calculate();
    }

    // Helper to calculate sample date/time from hours and birth date/time in real-time
    function updateSampleDateTimeFromHours() {
        const birthDateVal = birthDateInput.value;
        const birthTimeVal = birthTimeInput.value;
        const hours = parseFloat(epnHours.value);

        if (!birthDateVal || !birthTimeVal || isNaN(hours) || hours < 0) {
            return;
        }

        const birthStr = `${birthDateVal}T${birthTimeVal}`;
        const birthDate = new Date(birthStr);
        
        if (isNaN(birthDate.getTime())) {
            return;
        }

        const sampleTimeMs = birthDate.getTime() + (hours * 60 * 60 * 1000);
        const sampleDate = new Date(sampleTimeMs);

        const year = sampleDate.getFullYear();
        const month = String(sampleDate.getMonth() + 1).padStart(2, '0');
        const day = String(sampleDate.getDate()).padStart(2, '0');
        sampleDateInput.value = `${year}-${month}-${day}`;

        const hoursStr = String(sampleDate.getHours()).padStart(2, '0');
        const minutesStr = String(sampleDate.getMinutes()).padStart(2, '0');
        sampleTimeInput.value = `${hoursStr}:${minutesStr}`;
    }

    // Auto-calculate on initial load
    updateHoursFromDateTime(false);

    // Auto-calculate on date/time inputs in real time
    [birthDateInput, birthTimeInput, sampleDateInput, sampleTimeInput].forEach(el => {
        if (el) {
            el.addEventListener("input", () => updateHoursFromDateTime(false));
            el.addEventListener("change", () => updateHoursFromDateTime(false));
        }
    });

    // Manually trigger via button (with alerts)
    if (btnCalculateHours) {
        btnCalculateHours.addEventListener("click", () => {
            updateHoursFromDateTime(true);
        });
    }

    // Toggle unit buttons
    if (unitMgDlBtn && unitUmolLBtn) {
        unitMgDlBtn.addEventListener("click", () => {
            if (currentUnit === 'mg/dL') return;
            currentUnit = 'mg/dL';
            unitMgDlBtn.classList.add("active");
            unitUmolLBtn.classList.remove("active");
            
            // Convert current input value
            const currentVal = parseFloat(bilirubinVal.value);
            if (!isNaN(currentVal)) {
                bilirubinVal.value = (currentVal / 17.1).toFixed(2);
            }
            calculate();
        });

        unitUmolLBtn.addEventListener("click", () => {
            if (currentUnit === 'µmol/L') return;
            currentUnit = 'µmol/L';
            unitUmolLBtn.classList.add("active");
            unitMgDlBtn.classList.remove("active");

            // Convert current input value
            const currentVal = parseFloat(bilirubinVal.value);
            if (!isNaN(currentVal)) {
                bilirubinVal.value = (currentVal * 17.1).toFixed(1);
            }
            calculate();
        });
    }

    // Input change listeners
    [egSelect, bilirubinVal, riskVisible24, riskSibling, riskFeeding, riskHemolysis].forEach(el => {
        if (el) {
            el.addEventListener("input", calculate);
            el.addEventListener("change", calculate);
        }
    });

    if (bilirubinVal) {
        bilirubinVal.addEventListener("blur", () => {
            let val = parseFloat(bilirubinVal.value);
            if (isNaN(val) || val < 0) {
                val = 0;
            }
            const maxVal = currentUnit === 'mg/dL' ? 29.2 : 500;
            if (val > maxVal) {
                val = maxVal;
            }
            bilirubinVal.value = currentUnit === 'mg/dL' ? val.toFixed(1) : Math.round(val);
            calculate();
        });
    }

    if (epnHours) {
        epnHours.addEventListener("input", () => {
            updateSampleDateTimeFromHours();
            calculate();
        });
        epnHours.addEventListener("change", () => {
            updateSampleDateTimeFromHours();
            calculate();
        });
        epnHours.addEventListener("blur", () => {
            let val = parseFloat(epnHours.value);
            const maxH = currentGuideline === 'aap' ? 168 : 336;
            if (isNaN(val) || val < 0) val = 0;
            if (val > maxH) val = maxH;
            epnHours.value = val;
            updateSampleDateTimeFromHours();
            calculate();
        });
    }

    // Auto-check risk factor for premature babies
    egSelect.addEventListener("change", () => {
        const eg = parseInt(egSelect.value);
        if (currentGuideline === 'nice' && eg < 38) {
            riskFeeding.disabled = false;
        }
        if (currentGuideline === 'aap' && eg < 35) {
            riskHemolysis.checked = true;
        }
    });

    // --- Main Calculation Logic ---
    function calculate() {
        const eg = parseInt(egSelect.value);
        let hours = parseFloat(epnHours.value);
        let biliInput = parseFloat(bilirubinVal.value);

        const maxHours = currentGuideline === 'aap' ? 168 : 336;

        if (isNaN(hours) || hours < 0) hours = 0;
        if (hours > maxHours) hours = maxHours;
        if (isNaN(biliInput) || biliInput < 0) biliInput = 0;

        let biliUmol = currentUnit === 'mg/dL' ? biliInput * 17.1 : biliInput;
        if (biliUmol > 500) biliUmol = 500;
        const biliMgDl = currentUnit === 'mg/dL' ? (biliInput > 29.2 ? 29.2 : biliInput) : biliUmol / 17.1;

        const photoThreshold = calculateThreshold(eg, hours, 'photo');
        const exchangeThreshold = calculateThreshold(eg, hours, 'exchange');

        const hasRiskFactors = (eg < (currentGuideline === 'aap' ? 35 : 38)) || 
                               riskVisible24.checked || riskSibling.checked || 
                               riskFeeding.checked || riskHemolysis.checked;
        const hasMonitoringRiskFactors = riskSibling.checked || riskFeeding.checked;

        let status = 'safe';
        let badgeText = 'Normal / Bajo Riesgo';
        let recTitle = 'Evaluación Segura';
        let recDesc = 'El nivel de bilirrubina está en un rango seguro para las horas de vida del neonato. Continuar con el monitoreo clínico habitual.';
        let nextControl = 'Monitoreo clínico normal';
        let kernicterusWarning = '';

        // Kernicterus risk check
        if (currentGuideline === 'aap') {
            if (biliMgDl > 25 || (riskHemolysis.checked && biliMgDl > 20)) {
                kernicterusWarning = 'ALERTA AAP 2022: Bilirrubina elevada — evaluar signos de encefalopatía bilirrubínica aguda. Considerar ratio bilirrubina/albúmina.';
            }
        } else {
            if (eg >= 37 && biliUmol > 340) {
                kernicterusWarning = 'ALERTA: Bilirrubina >340 µmol/L — riesgo elevado de kernicterus. Evaluar signos de encefalopatía bilirrubínica aguda.';
            }
        }

        // Check against thresholds
        if (biliUmol >= exchangeThreshold) {
            status = 'danger';
            badgeText = 'URGENCIA: Exanguinotransfusión';
            recTitle = 'Exanguinotransfusión Indicada';
            if (currentGuideline === 'aap') {
                recDesc = 'Según AAP 2022, la bilirrubina está en o por encima del umbral de exanguinotransfusión. Iniciar fototerapia intensiva inmediata. Si el nivel no responde o hay signos de EBA, realizar exanguinotransfusión urgente. Evaluar ratio B/A.';
            } else {
                recDesc = 'El nivel de bilirrubina sérica está en o por encima del umbral de exanguinotransfusión. Iniciar fototerapia múltiple intensiva de inmediato y preparar el procedimiento de exanguinotransfusión de urgencia en cuidados intensivos neonatales.';
            }
            nextControl = 'Control inmediato y continuo';
        } else if (biliUmol >= photoThreshold) {
            status = 'photo';
            badgeText = 'Fototerapia Indicada';
            recTitle = 'Fototerapia Requerida';
            if (currentGuideline === 'aap') {
                recDesc = 'Según AAP 2022, la bilirrubina excede el umbral de fototerapia. Iniciar fototerapia intensiva. Repetir bilirrubina en 4-6h. Si aumenta pese a fototerapia o está a 2 mg/dL del umbral de exanguinotransfusión, intensificar.';
            } else {
                recDesc = 'El nivel de bilirrubina excede el umbral de tratamiento. Iniciar fototerapia convencional o intensiva según el protocolo local. Asegurar hidratación y exposición máxima.';
            }
            // Criterios de fototerapia intensificada (NICE 1.4.9)
            if (hours >= 72) {
                const distToExchange = exchangeThreshold - biliUmol;
                if (distToExchange <= 50) {
                    recDesc += ' <b>ALERTA:</b> Bilirrubina a ≤50 µmol/L del umbral de exanguinotransfusión (NICE 1.4.9). Considere fototerapia intensificada.';
                }
            }
            nextControl = 'Repetir bilirrubina sérica en 4 - 6 horas para valorar respuesta.';
        } else {
            const diff = photoThreshold - biliUmol;
            if (diff <= 50) {
                status = 'monitor';
                badgeText = 'Monitoreo Estrecho';
                recTitle = 'Cercano al Umbral de Fototerapia';
                if (hasMonitoringRiskFactors) {
                    recDesc = 'El nivel de bilirrubina está a menos de 50 µmol/L del umbral. Según NICE 1.4.1, al contar con factores de riesgo (lactancia materna exclusiva o antecedente hermano con fototerapia), repetir bilirrubina en 18 horas.';
                    nextControl = 'Repetir bilirrubina en un intervalo de 18 horas.';
                } else {
                    recDesc = 'El nivel de bilirrubina está a menos de 50 µmol/L del umbral. Según NICE 1.4.1, sin factores de riesgo específicos, repetir bilirrubina en 24 horas.';
                    nextControl = 'Repetir bilirrubina en un intervalo de 24 horas.';
                }
            } else {
                status = 'safe';
                badgeText = 'Normal / Bajo Riesgo';
                recTitle = 'Bajo el Umbral de Tratamiento';
                recDesc = 'El nivel de bilirrubina se encuentra en rango seguro. No se requiere intervención terapéutica activa.';
                nextControl = 'Monitoreo clínico normal y control de lactancia.';
            }
        }

        // Prepend kernicterus warning to description if applicable
        if (kernicterusWarning) {
            recDesc = kernicterusWarning + '<br><br>' + recDesc;
        }

        // --- Update UI ---
        updateUI(status, badgeText, recTitle, recDesc, biliMgDl, biliUmol, photoThreshold, exchangeThreshold, nextControl);

        // --- Draw SVG Chart ---
        drawChart(eg, hours, biliUmol, photoThreshold, exchangeThreshold, status);
    }

    function updateUI(status, badgeText, recTitle, recDesc, biliMgDl, biliUmol, photoThreshold, exchangeThreshold, nextControl) {
        // Reset classes
        riskLevelBadge.className = 'status-badge-lg ' + status;
        riskLevelBadge.textContent = badgeText;

        recommendationText.className = 'recommendation-box ' + status;
        recommendationTitle.textContent = recTitle;
        recommendationDesc.innerHTML = recDesc;

        patientBiliDisplay.textContent = `${biliMgDl.toFixed(1)} mg/dL (${biliUmol.toFixed(1)} µmol/L)`;
        
        // Threshold display conversions
        const photoMgDl = photoThreshold / 17.1;
        const exchangeMgDl = exchangeThreshold / 17.1;

        photoThresholdDisplay.textContent = `${photoMgDl.toFixed(1)} mg/dL (${photoThreshold.toFixed(1)} µmol/L)`;
        exchangeThresholdDisplay.textContent = `${exchangeMgDl.toFixed(1)} mg/dL (${exchangeThreshold.toFixed(1)} µmol/L)`;
        nextControlDisplay.textContent = nextControl;

        // Sync legend dot color
        if (legendPatientDotColor) {
            let dotColor = 'var(--success)';
            if (status === 'monitor') dotColor = 'var(--warning)';
            if (status === 'photo') dotColor = 'var(--primary)';
            if (status === 'danger') dotColor = 'var(--danger)';
            legendPatientDotColor.style.backgroundColor = dotColor;
        }
    }

    // --- Dynamic SVG Chart Drawing ---
    function drawChart(eg, patientHours, patientBiliUmol, photoThreshold, exchangeThreshold, status) {
        if (!niceChart) return;

        // Chart dimensions mapping viewBox 0 0 600 320 with square cells:
        // Height: 250px (5 divisions of 100 µmol/L = 50px per division)
        // Width: 500px (14 divisions of 24h = 35.7px per division)
        // Total range: 14 days = 336 hours
        const paddingLeft = 65;
        const paddingRight = 35;
        const paddingTop = 25;
        const paddingBottom = 45;

        const width = 500;
        const height = 250;

        // Time Scale (X-axis): Fixed based on guideline
        const maxHours = currentGuideline === 'aap' ? 168 : 336;

        // Fixed Bilirubin Scale (Y-axis): Locked at 500 µmol/L
        const maxBili = 500;

        // Helper to convert data values to SVG coordinates
        function getX(h) {
            return paddingLeft + (h / maxHours) * width;
        }

        function getY(b) {
            return paddingTop + (1 - b / maxBili) * height;
        }

        // Reset SVG HTML
        let svgContent = '';

        // Draw Grid Lines and Axes Labels
        // Y-axis grid lines (every 100 umol/L)
        for (let b = 100; b <= maxBili; b += 100) {
            const y = getY(b);
            svgContent += `<line class="grid-line" x1="${paddingLeft}" y1="${y}" x2="${600 - paddingRight}" y2="${y}"></line>`;
            svgContent += `<text class="axis-label" x="${paddingLeft - 8}" y="${y + 3}" text-anchor="end">${b}</text>`;
        }

        // X-axis grid lines (every 24 hours for 10 days)
        const stepHours = 24;
        for (let h = 0; h <= maxHours; h += stepHours) {
            const x = getX(h);
            svgContent += `<line class="grid-line" x1="${x}" y1="${paddingTop}" x2="${x}" y2="${320 - paddingBottom}"></line>`;
            svgContent += `<text class="axis-label" x="${x}" y="${320 - paddingBottom + 15}" text-anchor="middle">${h}h</text>`;
        }

        // Draw Axes
        svgContent += `<line class="axis-line" x1="${paddingLeft}" y1="${320 - paddingBottom}" x2="${600 - paddingRight}" y2="${320 - paddingBottom}"></line>`; // X axis
        svgContent += `<line class="axis-line" x1="${paddingLeft}" y1="${paddingTop}" x2="${paddingLeft}" y2="${320 - paddingBottom}"></line>`; // Y axis

        // Axes titles
        svgContent += `<text class="axis-label" x="${paddingLeft + width/2}" y="${320 - paddingBottom + 32}" text-anchor="middle" font-weight="bold">Edad Posnatal (Horas)</text>`;
        svgContent += `<text class="axis-label" x="${paddingLeft - 40}" y="${paddingTop - 12}" text-anchor="start" font-weight="bold">Bilirrubina Sérica (µmol/L)</text>`;

        // Generate Path Points for Curves
        let photoPathPoints = [];
        let exchangePathPoints = [];

        // Sample points along the curves to draw smooth lines
        const sampleStep = 1;
        for (let h = 0; h <= maxHours; h += sampleStep) {
            const pt = calculateThreshold(eg, h, 'photo');
            const et = calculateThreshold(eg, h, 'exchange');
            photoPathPoints.push(`${getX(h)},${getY(pt)}`);
            exchangePathPoints.push(`${getX(h)},${getY(et)}`);
        }

        // Ensure we draw the final endpoint accurately
        const ptFinal = calculateThreshold(eg, maxHours, 'photo');
        const etFinal = calculateThreshold(eg, maxHours, 'exchange');
        photoPathPoints.push(`${getX(maxHours)},${getY(ptFinal)}`);
        exchangePathPoints.push(`${getX(maxHours)},${getY(etFinal)}`);

        // Draw Curve Paths
        svgContent += `<path class="curve-photo" d="M ${photoPathPoints.join(' L ')}"></path>`;
        svgContent += `<path class="curve-exchange" d="M ${exchangePathPoints.join(' L ')}"></path>`;

        // Draw Patient's Position Dot if age & bili are within range
        if (patientHours >= 0 && patientBiliUmol >= 0) {
            const patientX = getX(patientHours);
            const patientY = getY(patientBiliUmol);

            let dotColor = 'var(--success)';
            if (status === 'monitor') dotColor = 'var(--warning)';
            if (status === 'photo') dotColor = 'var(--primary)';
            if (status === 'danger') dotColor = 'var(--danger)';

            // Draw pulsing outer circle for warning/danger
            if (status !== 'safe') {
                svgContent += `<circle class="patient-dot-pulse" cx="${patientX}" cy="${patientY}" r="12" fill="${dotColor}" opacity="0.3"></circle>`;
            }

            // Draw outer border dot
            svgContent += `<circle class="patient-dot-outer" cx="${patientX}" cy="${patientY}" r="7" stroke="${dotColor}" fill="none"></circle>`;
            // Draw inner filled dot
            svgContent += `<circle class="patient-dot" cx="${patientX}" cy="${patientY}" r="5" fill="${dotColor}" stroke="white" stroke-width="1.5"></circle>`;
        }

        niceChart.innerHTML = svgContent;
    }

    // --- Draggable Patient Dot Logic (No Tooltips) ---
    niceChart.addEventListener("mousedown", (e) => {
        if (e.target && (e.target.classList.contains("patient-dot") || e.target.classList.contains("patient-dot-pulse") || e.target.classList.contains("patient-dot-outer"))) {
            isDragging = true;
            niceChart.classList.add("dragging");
            e.preventDefault();
        }
    });

    niceChart.addEventListener("touchstart", (e) => {
        if (e.target && (e.target.classList.contains("patient-dot") || e.target.classList.contains("patient-dot-pulse") || e.target.classList.contains("patient-dot-outer"))) {
            isDragging = true;
            niceChart.classList.add("dragging");
            e.preventDefault();
        }
    }, { passive: false });

    window.addEventListener("mousemove", (e) => {
        if (!isDragging) return;
        handleDragMove(e.clientX, e.clientY);
    });

    window.addEventListener("touchmove", (e) => {
        if (!isDragging) return;
        if (e.touches.length > 0) {
            handleDragMove(e.touches[0].clientX, e.touches[0].clientY);
        }
    }, { passive: false });

    window.addEventListener("mouseup", () => {
        if (isDragging) {
            isDragging = false;
            niceChart.classList.remove("dragging");
        }
    });

    window.addEventListener("touchend", () => {
        if (isDragging) {
            isDragging = false;
            niceChart.classList.remove("dragging");
        }
    });

    function handleDragMove(clientX, clientY) {
        const rect = niceChart.getBoundingClientRect();
        
        // Coordinates relative to SVG element
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        
        // Convert to SVG scale (0 to 600, 0 to 320)
        const svgX = (x / rect.width) * 600;
        const svgY = (y / rect.height) * 320;
        
        // Grid geometry parameters
        const paddingLeft = 65;
        const paddingRight = 35;
        const paddingTop = 25;
        const paddingBottom = 45;

        const width = 500;
        const height = 250;

        const maxHours = 336;
        const maxBili = 500;

        // Convert X to hours and bound it
        let hours = ((svgX - paddingLeft) / width) * maxHours;
        hours = Math.max(0, Math.min(maxHours, hours));
        
        // Convert Y to bilirubin in umol/L and bound it
        let calculatedBiliUmol = (1 - (svgY - paddingTop) / height) * maxBili;
        calculatedBiliUmol = Math.max(0, Math.min(maxBili, calculatedBiliUmol));

        // Update inputs: round hours to nearest hour
        epnHours.value = Math.round(hours);
        
        if (currentUnit === 'mg/dL') {
            const valMgDl = calculatedBiliUmol / 17.1;
            bilirubinVal.value = valMgDl.toFixed(1);
        } else {
            bilirubinVal.value = Math.round(calculatedBiliUmol);
        }

        updateSampleDateTimeFromHours();
        calculate();
    }

    // Run initial calculation on load
    calculate();
});
