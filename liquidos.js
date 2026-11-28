// Central Calculations and DOM management for fluids module

function applyConsensus() {
    let birthWeight = parseFloat(el('in-birthweight')?.value) || 1500;
    let ga = parseInt(el('in-ga')?.value) || 32;
    let dol = parseInt(el('in-dol')?.value) || 3;
    let urine = parseFloat(el('in-urine')?.value) || 2.2;
    let humidity = parseInt(el('in-humidity')?.value) || 80;
    let photo = el('in-photo')?.checked;
    let warmer = el('in-warmer')?.checked;
    let risk = el('in-risk')?.value || 'none';

    let suggestedFluid = 80;
    let suggestedVIG = 5.0;
    let suggestedNa = 0;
    let suggestedK = 0;
    let suggestedCa = 100;

    // 1. Sugerencia de Líquidos por Peso de Nacimiento y Día de Vida
    if (birthWeight < 1000) { // ELBW
        if (dol <= 1) suggestedFluid = (humidity >= 80) ? 80 : 100;
        else if (dol === 2) suggestedFluid = (humidity >= 80) ? 100 : 120;
        else suggestedFluid = (humidity >= 80) ? 120 : 140;
    } else if (birthWeight < 1500) { // VLBW
        if (dol <= 1) suggestedFluid = (humidity >= 80) ? 70 : 80;
        else if (dol === 2) suggestedFluid = 90;
        else suggestedFluid = 120;
    } else { // Término
        if (dol <= 1) suggestedFluid = 60;
        else if (dol === 2) suggestedFluid = 80;
        else suggestedFluid = 100;
    }

    // Incrementos ambientales
    if (photo) suggestedFluid += 10;
    if (warmer) suggestedFluid += 15;

    // 2. VIG / GIR sugerida
    if (risk === 'idm' || risk === 'lga' || risk === 'sga') {
        suggestedVIG = 6.0;
    } else if (ga < 30) {
        suggestedVIG = 4.5;
    } else {
        suggestedVIG = 5.0;
    }

    // 3. Electrólitos (Regla de las 48h)
    if (dol <= 2) {
        suggestedNa = 0;
        suggestedK = 0;
        suggestedCa = (ga < 35) ? 100 : 0;
    } else {
        suggestedNa = 2.0;
        if (urine > 1.0) {
            suggestedK = 1.0;
        } else {
            suggestedK = 0;
        }
        suggestedCa = (ga < 37) ? 100 : 0;
    }

    // Set values to inputs
    if (el('in-targetfluid')) el('in-targetfluid').value = suggestedFluid;
    if (el('in-targetgir')) el('in-targetgir').value = suggestedVIG;
    if (el('in-targetna')) el('in-targetna').value = suggestedNa;
    if (el('in-targetk')) el('in-targetk').value = suggestedK;
    if (el('in-targetca')) el('in-targetca').value = suggestedCa;

    calculateAll();
}

function calculateAll() {
    const birthWeight = parseFloat(el('in-birthweight')?.value) || 0;
    const currentWeight = parseFloat(el('in-currentweight')?.value) || 0;
    const ga = parseInt(el('in-ga')?.value) || 0;
    const dol = parseInt(el('in-dol')?.value) || 1;
    const risk = el('in-risk')?.value || 'none';
    const urine = parseFloat(el('in-urine')?.value) || 0;
    const glucose = parseFloat(el('in-glucose')?.value) || 80;
    const sNa = parseFloat(el('in-na')?.value) || 140;
    const sK = parseFloat(el('in-k')?.value) || 4.0;

    const targetFluid = parseFloat(el('in-targetfluid')?.value) || 0;
    const targetGIR = parseFloat(el('in-targetgir')?.value) || 0;
    const targetNa = parseFloat(el('in-targetna')?.value) || 0;
    const targetK = parseFloat(el('in-targetk')?.value) || 0;
    const targetCa = parseFloat(el('in-targetca')?.value) || 0;
    const caRoute = el('in-calcium-route')?.value || 'in';
    const recipeFormat = el('in-recipe-format')?.value || '100ml';

    let wtKg = currentWeight / 1000;
    if (wtKg <= 0) wtKg = birthWeight / 1000;

    if (wtKg <= 0 || !validateGlobalPatientData()) {
        resetOutputs();
        return;
    }

    // 1. Cálculos de Glucosa y VIG
    const totalVolume24h = wtKg * targetFluid;
    const rateHoraria = totalVolume24h / 24;
    const reqDextrosePct = targetFluid > 0 ? (targetGIR * 144) / targetFluid : 0;
    const glucoseLoadGramsPerKg = targetGIR * 1.44;
    const totalGlucoseGrams = glucoseLoadGramsPerKg * wtKg;

    // 2. Cálculos de Electrólitos
    const absoluteNa = wtKg * targetNa;
    const absoluteK = wtKg * targetK;
    const absoluteCa = wtKg * targetCa;

    // Update main text displays
    updateText('out-vig', targetGIR.toFixed(1));
    updateText('out-glucoseload', glucoseLoadGramsPerKg.toFixed(1));
    updateText('out-totalglucose', totalGlucoseGrams.toFixed(1));
    updateText('out-dextrosepct', reqDextrosePct.toFixed(1));
    updateText('out-rate', rateHoraria.toFixed(1));

    updateText('out-targetna-val', targetNa.toFixed(1));
    updateText('out-targetk-val', targetK.toFixed(1));
    updateText('out-targetca-val', targetCa.toFixed(1));

    updateText('out-totalna', absoluteNa.toFixed(1));
    updateText('out-totalk', absoluteK.toFixed(1));
    updateText('out-totalca', absoluteCa.toFixed(1));

    // Update bottom persistent summary
    updateText('lbl-ga', ga);
    updateText('lbl-weight', wtKg.toFixed(3));
    updateText('lbl-dol', dol);
    updateText('lbl-fluid', targetFluid.toFixed(0));
    updateText('lbl-totalvol', totalVolume24h.toFixed(0));
    updateText('lbl-rate', rateHoraria.toFixed(1));
    updateText('lbl-vig', targetGIR.toFixed(1));
    updateText('lbl-dextrosepct', reqDextrosePct.toFixed(1));
    updateText('lbl-na', targetNa.toFixed(1));
    updateText('lbl-na-total', absoluteNa.toFixed(1));
    updateText('lbl-k', targetK.toFixed(1));
    updateText('lbl-k-total', absoluteK.toFixed(1));
    updateText('lbl-ca', targetCa.toFixed(0));
    updateText('lbl-ca-total', absoluteCa.toFixed(0));
    updateText('lbl-ca-placement', caRoute === 'in' ? 'En Infusión Principal' : 'Aparte (Canalización Independiente)');

    // 3. Receta US-Style
    let usOrderStr = "";
    if (targetFluid > 0) {
        const dextrosePart = `D${reqDextrosePct.toFixed(1)}%`;
        let electrolytesPart = "";
        let calciumPart = "";

        const naConc100ml = (targetNa / targetFluid) * 100;
        const kConc100ml = (targetK / targetFluid) * 100;
        const caConc100ml = (targetCa / targetFluid) * 100;

        const naConcL = (targetNa / targetFluid) * 1000;
        const kConcL = (targetK / targetFluid) * 1000;
        const caConcL = (targetCa / targetFluid) * 1000;

        if (recipeFormat === "100ml") {
            electrolytesPart = ` + NaCl ${naConc100ml.toFixed(1)} mEq/100mL`;
            if (targetK > 0) {
                electrolytesPart += ` + KCl ${kConc100ml.toFixed(1)} mEq/100mL`;
            }
            if (targetCa > 0) {
                if (caRoute === "in") {
                    calciumPart = ` + Ca Gluconate 10% (sal) ${caConc100ml.toFixed(1)} mg/100mL`;
                } else {
                    calciumPart = ` (Ca Gluconate 10% (sal) ${targetCa.toFixed(0)} mg/kg/day scheduled SEPARATELY)`;
                }
            }
        } else {
            electrolytesPart = ` with NaCl ${naConcL.toFixed(1)} mEq/L`;
            if (targetK > 0) {
                electrolytesPart += `, KCl ${kConcL.toFixed(1)} mEq/L`;
            }
            if (targetCa > 0) {
                if (caRoute === "in") {
                    const caGramsL = caConcL / 1000;
                    calciumPart = `, Ca Gluconate 10% (sal) ${caGramsL.toFixed(2)} g/L`;
                } else {
                    calciumPart = ` (Ca Gluconate 10% (sal) ${targetCa.toFixed(0)} mg/kg/day scheduled SEPARATELY)`;
                }
            }
        }
        usOrderStr = `${dextrosePart}${electrolytesPart}${calciumPart} @ ${rateHoraria.toFixed(1)} mL/hr (Provides GIR: ${targetGIR.toFixed(1)} mg/kg/min, Fluid: ${targetFluid.toFixed(0)} mL/kg/day)`;
    }
    const orderTextArea = el('txt-us-order');
    if (orderTextArea) orderTextArea.value = usOrderStr;

    // 4. Seguridad de Acceso Vascular
    const accessBox = el('out-vascular-access');
    if (accessBox) {
        if (reqDextrosePct > 12.5) {
            accessBox.className = "alert-message danger";
            accessBox.innerHTML = `${ICONS.danger}<div><strong>ACCESO VENOSO CENTRAL REQUERIDO:</strong> La concentración final de Dextrosa es <strong>${reqDextrosePct.toFixed(1)}%</strong>. Supera el límite de seguridad periférica (12.5%) según Gomella, con alto riesgo de flebitis química. <strong>Debe infundirse por vía central (Catéter Umbilical, PICC).</strong></div>`;
        } else {
            accessBox.className = "alert-message safe";
            accessBox.innerHTML = `${ICONS.check}<div><strong>Apto para Acceso Periférico:</strong> La concentración de Dextrosa es <strong>${reqDextrosePct.toFixed(1)}%</strong>, manteniéndose en el rango periférico seguro (≤12.5%).</div>`;
        }
    }

    // 5. Alertas de Glucemia
    const glucAlertsBox = el('out-gluc-alerts');
    if (glucAlertsBox) {
        let gHtml = '';
        if (glucose < 45) {
            gHtml += `<div class="alert-message danger" style="margin-bottom:8px;">${ICONS.danger}<div><strong>HIPOGLUCEMIA NEONATAL CRÍTICA (${glucose} mg/dL):</strong> Emergencia médica. Considerar pasar inmediatamente un <strong>bolo de D10% de 2 mL/kg (0.2 g/kg)</strong> en 5-10 minutos, y aumentar la VIG de soporte en 1.5 - 2.0 mg/kg/min.</div></div>`;
        } else if (glucose > 150) {
            gHtml += `<div class="alert-message warning" style="margin-bottom:8px;">${ICONS.warn}<div><strong>HIPERGLUCEMIA NEONATAL INDUCIDA (${glucose} mg/dL):</strong> Frecuente en prematuros de MBPN. Se sugiere reducir la VIG paulatinamente (pasos de 1-2 mg/kg/min) sin bajar del mínimo basal (3-4 mg/kg/min). Monitorear orina y considerar insulina si persiste >200 mg/dL.</div></div>`;
        }

        if (risk === 'idm') {
            gHtml += `<div class="alert-message safe" style="margin-bottom:8px; border-left-color: var(--primary);">${ICONS.check}<div><strong>Hijo de Madre Diabética (HMD):</strong> Riesgo elevado de hipoglucemia severa de rebote. Mantener VIG de mantenimiento alta (6 - 8 mg/kg/min) y monitorear frecuentemente.</div></div>`;
        } else if (risk === 'sga') {
            gHtml += `<div class="alert-message safe" style="margin-bottom:8px; border-left-color: var(--primary);">${ICONS.check}<div><strong>Neonato PEG / RCIU:</strong> Reservas hepáticas bajas de glucógeno. Alto riesgo de hipoglucemia. Requiere VIG vigilante sin descensos bruscos.</div></div>`;
        }

        if (targetGIR > 12.5) {
            gHtml += `<div class="alert-message danger" style="margin-bottom:8px;">${ICONS.x}<div><strong>SOBRECARGA METABÓLICA DE GLUCOSA:</strong> La VIG (${targetGIR} mg/kg/min) excede la capacidad máxima de oxidación de glucosa (12-12.5 mg/kg/min). Promueve lipogénesis, colestasis y sobreproducción de CO2. Reduzca la VIG.</div></div>`;
        }

        if (gHtml === '') {
            gHtml = `<div class="alert-message safe">${ICONS.check}<div><strong>Glucemia Estable:</strong> Valor capilar en rango seguro (70-120 mg/dL) sin alertas metabólicas.</div></div>`;
        }
        glucAlertsBox.innerHTML = gHtml;
    }

    // 6. Alertas de Electrólitos
    const elecAlertsBox = el('out-elec-alerts');
    if (elecAlertsBox) {
        let eHtml = '';
        if (dol <= 2 && (targetNa > 0 || targetK > 0)) {
            eHtml += `<div class="alert-message warning" style="margin-bottom:8px;">${ICONS.warn}<div><strong>WARNING - REGLA DE LAS 48 HORAS:</strong> Neonato en día de vida ${dol}. La guía sugiere no dosificar Sodio ni Potasio en las primeras 48h para permitir pérdida fisiológica de agua. Permisible sólo con ionograma de respaldo.</div></div>`;
        }

        if (urine < 1.0 && targetK > 0) {
            eHtml += `<div class="alert-message danger" style="margin-bottom:8px;">${ICONS.danger}<div><strong>DIURESIS COMPROMETIDA - PELIGRO DE POTASIO:</strong> Gasto urinario es <1 mL/kg/h (${urine} mL/kg/h). Contraindicado iniciar o mantener potasio en fluidos hasta verificar una diuresis adecuada (≥1.0 mL/kg/h) para evitar hiperpotasemia iatrogénica grave.</div></div>`;
        }

        if (sNa > 148) {
            eHtml += `<div class="alert-message warning" style="margin-bottom:8px;">${ICONS.warn}<div><strong>HIPERNATREMIA DESHIDRATACIÓN (${sNa} mEq/L):</strong> Concentración sérica elevada. Suspender aportes de sodio y aportar agua libre (reducir osmolaridad de la solución).</div></div>`;
        } else if (sNa < 130) {
            eHtml += `<div class="alert-message warning" style="margin-bottom:8px;">${ICONS.warn}<div><strong>HIPONATREMIA EN CURSO (${sNa} mEq/L):</strong> Evaluar si es por sobrehidratación (dilución, requiere restricción hídrica) o verdadera deficiencia. Si el peso no ha descendido, prefiera restricción de líquidos antes que sodio.</div></div>`;
        }

        if (sK > 5.5 && targetK > 0) {
            eHtml += `<div class="alert-message danger" style="margin-bottom:8px;">${ICONS.danger}<div><strong>HIPERPOTASEMIA CLÍNICA (${sK} mEq/L):</strong> Suspender de inmediato el aporte de Potasio para evitar arritmia cardiaca grave. Monitorear ECG.</div></div>`;
        }

        if (eHtml === '') {
            eHtml = `<div class="alert-message safe">${ICONS.check}<div><strong>Electrólitos Seguros:</strong> Plan hidroelectrolítico estable y sin alertas críticas analíticas.</div></div>`;
        }
        elecAlertsBox.innerHTML = eHtml;
    }
}

function resetOutputs() {
    ['out-vig', 'out-glucoseload', 'out-totalglucose', 'out-dextrosepct', 'out-rate',
     'out-targetna-val', 'out-targetk-val', 'out-targetca-val',
     'out-totalna', 'out-totalk', 'out-totalca',
     'lbl-ga', 'lbl-weight', 'lbl-dol', 'lbl-fluid', 'lbl-totalvol', 'lbl-rate',
     'lbl-vig', 'lbl-dextrosepct', 'lbl-na', 'lbl-na-total', 'lbl-k', 'lbl-k-total',
     'lbl-ca', 'lbl-ca-total', 'lbl-ca-placement'].forEach(id => {
        updateText(id, "-");
    });
    const orderTextArea = el('txt-us-order');
    if (orderTextArea) orderTextArea.value = "";
    
    const accessBox = el('out-vascular-access');
    if (accessBox) {
        accessBox.className = "alert-message safe";
        accessBox.innerHTML = `${ICONS.check}<div>Ingrese un peso y volumen válidos para analizar acceso venoso.</div>`;
    }
    const glucAlertsBox = el('out-gluc-alerts');
    if (glucAlertsBox) {
        glucAlertsBox.innerHTML = `<div class="alert-message safe">${ICONS.check}<div>Ingrese datos de peso y glucosa para evaluar alertas.</div></div>`;
    }
    const elecAlertsBox = el('out-elec-alerts');
    if (elecAlertsBox) {
        elecAlertsBox.innerHTML = `<div class="alert-message safe">${ICONS.check}<div>Ingrese datos de diuresis y electrolitos para evaluar alertas.</div></div>`;
    }
}

function updateText(id, val) {
    const e = el(id);
    if (e) e.innerText = val;
}

function copyToClipboard() {
    const copyText = el("txt-us-order");
    if (!copyText || !copyText.value) return;
    
    copyText.select();
    copyText.setSelectionRange(0, 99999);
    
    navigator.clipboard.writeText(copyText.value).then(() => {
        const statusLbl = el("lbl-copied-status");
        if (statusLbl) {
            statusLbl.hidden = false;
            setTimeout(() => {
                statusLbl.hidden = true;
            }, 3000);
        }
    }).catch(err => {
        console.error("Error al copiar: ", err);
        try {
            document.execCommand("copy");
            const statusLbl = el("lbl-copied-status");
            if (statusLbl) {
                statusLbl.hidden = false;
                setTimeout(() => {
                    statusLbl.hidden = true;
                }, 3000);
            }
        } catch(e) {
            if (typeof showToast === "function") showToast("No se pudo copiar automáticamente. Copie el texto manualmente.", "warning");
        }
    });
}

function saveSharedValues() {
    const birthWeight = parseFloat(el('in-birthweight')?.value) || 0;
    const currentWeight = parseFloat(el('in-currentweight')?.value) || 0;
    const ga = parseInt(el('in-ga')?.value) || 0;
    const dol = parseInt(el('in-dol')?.value) || 1;

    const weightToSave = currentWeight > 0 ? currentWeight : birthWeight;
    if (weightToSave > 0) {
        localStorage.setItem("neoCalcShare_weight", weightToSave);
        localStorage.setItem("neoCalcFenton_weight", weightToSave);
        localStorage.setItem("neoCalcIntergrowth_weight", weightToSave);
        localStorage.setItem("neoCalcWeight_nutricion", (weightToSave / 1000).toFixed(3));
    }
    if (ga > 0) {
        localStorage.setItem("neoCalcShare_weeks", ga);
        localStorage.setItem("neoCalcFenton_weeks", ga);
        localStorage.setItem("neoCalcIntergrowth_weeks", ga);
    }
    if (dol >= 0) {
        localStorage.setItem("neoCalcShare_dol", dol);
    }
}

function updatePatientInfoDisplay() {
    const rawWeight = el("in-currentweight")?.value || el("in-birthweight")?.value || "";
    const weightVal = rawWeight !== "" ? (parseFloat(rawWeight) / 1000) : 0;
    const egWeeks = localStorage.getItem("neoCalcShare_weeks") || localStorage.getItem("neoCalcFenton_weeks") || "";
    const egDays = localStorage.getItem("neoCalcShare_days") || localStorage.getItem("neoCalcFenton_days") || "";
    const epnVal = el("in-dol")?.value || "";
    
    const infoDisplay = el("patientInfoDisplay");
    if (infoDisplay) {
        let text = "";
        if (rawWeight !== "" && parseFloat(rawWeight) > 0) {
            text += `Peso: <strong>${Math.round(parseFloat(rawWeight))} g</strong>`;
        } else {
            text += `Peso: <strong>—</strong>`;
        }
        
        if (egWeeks !== "") {
            text += ` &nbsp;|&nbsp; EG: <strong>${egWeeks} sem${egDays !== "" ? ' + ' + egDays + ' días' : ''}</strong>`;
        } else {
            text += ` &nbsp;|&nbsp; EG: <strong>—</strong>`;
        }

        if (epnVal !== "") {
            text += ` &nbsp;|&nbsp; Edad Posnatal: <strong>${epnVal} ${parseInt(epnVal) === 1 ? 'día' : 'días'}</strong>`;
        } else {
            text += ` &nbsp;|&nbsp; Edad Posnatal: <strong>—</strong>`;
        }
        infoDisplay.innerHTML = text;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    // Load shared values from localStorage
    const savedWeight = localStorage.getItem("neoCalcShare_weight") || localStorage.getItem("neoCalcFenton_weight") || "";
    const savedWeeks = localStorage.getItem("neoCalcShare_weeks") || localStorage.getItem("neoCalcFenton_weeks") || "";
    const savedDol = localStorage.getItem("neoCalcShare_dol") || "";

    if (el('in-birthweight')) el('in-birthweight').value = savedWeight;
    if (el('in-currentweight')) el('in-currentweight').value = savedWeight;
    if (el('in-ga')) el('in-ga').value = savedWeeks;
    if (el('in-dol')) el('in-dol').value = savedDol;

    updatePatientInfoDisplay();

    // Attach event listeners to all inputs to trigger calculations and save to localStorage
    const inputs = document.querySelectorAll(".calc-input");
    inputs.forEach(input => {
        input.addEventListener("input", () => {
            saveSharedValues();
            calculateAll();
        });
        input.addEventListener("change", () => {
            saveSharedValues();
            calculateAll();
        });
    });

    const consensusBtn = el("btn-apply-consensus");
    if (consensusBtn) {
        consensusBtn.addEventListener("click", () => {
            applyConsensus();
            saveSharedValues();
        });
    }

    const copyBtn = el("btn-copy-order");
    if (copyBtn) {
        copyBtn.addEventListener("click", copyToClipboard);
    }

    // Init
    calculateAll();
});
