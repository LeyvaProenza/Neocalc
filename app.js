document.addEventListener("DOMContentLoaded", () => {

    // Initialize registration date to today's date
    const dateInput = document.getElementById("pacienteFecha");
    if (dateInput && !dateInput.value) {
        dateInput.value = new Date().toISOString().split("T")[0];
    }

    // Initialize global patient weight
    initWeightInput("peso", "neoCalcWeight_nutricion", "1.5", calculate);

    // Attach listeners to all inputs to trigger calculations (except peso, handled by initWeightInput)
    const inputs = document.querySelectorAll(".calc-input");
    inputs.forEach(input => {
        input.addEventListener("input", (e) => { if (e.target.id !== "peso") calculate(); });
        input.addEventListener("change", (e) => { if (e.target.id !== "peso") calculate(); });
    });

    // Copy recipe to clipboard listener
    const copyBtn = document.getElementById("btnCopyRecipe");
    if (copyBtn) {
        copyBtn.addEventListener("click", () => {
            const name = document.getElementById("pacienteNombre").value || "Paciente";
            const date = document.getElementById("pacienteFecha").value || new Date().toISOString().split("T")[0];
            const age = document.getElementById("pacienteEdad").value || "N/A";
            const weight = Math.max(0, parseFloat(document.getElementById("peso").value) || 0);
            
            const rateNpt = document.getElementById("rateNpt").innerText;
            const rateLipids = document.getElementById("rateLipids").innerText;
            const rateTotal = document.getElementById("rateTotal").innerText;
            
            let recipeText = `RECETA DE PREPARACIÓN DE NPT NEONATAL\n`;
            recipeText += `=====================================\n`;
            recipeText += `Paciente: ${name.toUpperCase()}\n`;
            recipeText += `Fecha: ${date} | Edad: ${age} | Peso: ${weight.toFixed(3)} kg\n\n`;
            
            recipeText += `VELOCIDADES DE INFUSIÓN:\n`;
            recipeText += `- NPT Base: ${rateNpt} mL/h\n`;
            recipeText += `- Lípidos: ${rateLipids} mL/h\n`;
            recipeText += `- Total IV: ${rateTotal} mL/h\n\n`;
            
            recipeText += `FORMULACIÓN Y VOLÚMENES EN BOLSA:\n`;
            
            const tableRows = document.querySelectorAll(".recipe-table tbody tr");
            tableRows.forEach(row => {
                const cells = row.querySelectorAll("td");
                if (cells.length >= 2) {
                    const compName = cells[0].innerText;
                    const compVol = cells[1].innerText;
                    const compUnit = cells.length > 2 ? cells[2].innerText : "";
                    recipeText += `- ${compName}: ${compVol} ${compUnit}\n`;
                }
            });
            
            navigator.clipboard.writeText(recipeText).then(() => {
                const origText = copyBtn.innerHTML;
                copyBtn.innerHTML = "✅ ¡Copiado!";
                setTimeout(() => {
                    copyBtn.innerHTML = origText;
                }, 2000);
            }).catch(err => {
                console.error("Error al copiar al portapapeles: ", err);
                alert("No se pudo copiar la receta.");
            });
        });
    }

    // Run initial calculation with default values
    calculate();
});

function el(id) { return document.getElementById(id); }

function fetchInputs() {
    const aaTargetVal = Math.max(0, parseFloat(el("aaTarget")?.value) || 1.5);
    const inputs = {
        name: el("pacienteNombre").value || "Paciente",
        weight: Math.max(0, parseFloat(el("peso").value) || 0),
        liqTot: Math.max(0, parseFloat(el("liqTot").value) || 0),
        lipidsTarget: Math.max(0, parseFloat(el("lipids").value) || 0),
        otros: Math.max(0, parseFloat(el("otros").value) || 0),
        formula: Math.max(0, parseFloat(el("formula").value) || 0),
        lm: Math.max(0, parseFloat(el("lm").value) || 0),
        formulaCalOz: Math.max(0, parseFloat(el("formulaCalOz").value) || 0),
        aaConc: parseFloat(el("aaConc").value) || 10,
        lipConc: parseFloat(el("lipConc").value) || 20,
        aaTargetVal,
        naTarget: Math.max(0, parseFloat(el("na").value) || 0),
        acNaTarget: Math.max(0, parseFloat(el("acNa").value) || 0),
        kclTarget: Math.max(0, parseFloat(el("kcl").value) || 0),
        kpo4Target: Math.max(0, parseFloat(el("kpo4").value) || 0),
        caTarget: Math.max(0, parseFloat(el("ca").value) || 0),
        mgTarget: Math.max(0, parseFloat(el("mg").value) || 0),
        mvcTarget: Math.max(0, parseFloat(el("mvc").value) || 0),
        mte4Target: Math.max(0, parseFloat(el("mte4").value) || 0),
        surplus: Math.max(0, parseFloat(el("surplus").value) || 0),
    };

    let pctDa = Math.max(0, parseFloat(el("pctDa").value) || 0);
    const activeEl = document.activeElement;

    if (activeEl && activeEl.id === "vig") {
        const vigVal = Math.max(0, parseFloat(el("vig").value) || 0);
        if (inputs.weight > 0) {
            const totalFluids = inputs.weight * inputs.liqTot;
            const lipidsFactor = inputs.lipConc === 20 ? 5 : 10;
            const lipidsVol = inputs.weight * inputs.lipidsTarget * lipidsFactor;
            const totNoNpt = inputs.otros + inputs.formula + inputs.lm + lipidsVol;
            const tempVr = Math.max(0, totalFluids - totNoNpt);
            pctDa = tempVr > 0 ? (vigVal * 144 * inputs.weight) / tempVr : 0;
        }
        el("pctDa").value = pctDa.toFixed(1);
    } else {
        let computedVig = 0;
        if (inputs.weight > 0) {
            const totalFluids = inputs.weight * inputs.liqTot;
            const lipidsFactor = inputs.lipConc === 20 ? 5 : 10;
            const lipidsVol = inputs.weight * inputs.lipidsTarget * lipidsFactor;
            const totNoNpt = inputs.otros + inputs.formula + inputs.lm + lipidsVol;
            const tempVr = Math.max(0, totalFluids - totNoNpt);
            computedVig = tempVr > 0 ? (tempVr * pctDa) / (144 * inputs.weight) : 0;
        }
        const vigInput = el("vig");
        if (vigInput && activeEl !== vigInput) {
            vigInput.value = computedVig.toFixed(2);
        }
    }
    inputs.pctDa = pctDa;

    return inputs;
}

function computeVolumes(inp) {
    const totalFluids = inp.weight * inp.liqTot;
    const lipidsFactor = inp.lipConc === 20 ? 5 : 10;
    const gramsLipids = inp.weight * inp.lipidsTarget;
    const lipidsVol = gramsLipids * lipidsFactor;
    const totNoNpt = inp.otros + inp.formula + inp.lm + lipidsVol;
    let vr = totalFluids - totNoNpt;
    let limitWarning = false;
    if (vr < 0) { vr = 0; limitWarning = true; }

    const nptInfusionRate = vr / 24;
    const lipidsInfusionRate = lipidsVol / 24;
    const totalIvRate = lipidsInfusionRate + nptInfusionRate;
    const constante = vr > 0 ? (vr + inp.surplus) / vr : 0;

    const aaFactor = inp.aaConc === 15 ? 6.6 : 10;
    const c16_gramsAA = inp.weight * inp.aaTargetVal;
    const aaVol = c16_gramsAA * aaFactor * constante;
    const c17_na = inp.weight * inp.naTarget;
    const naVol = (c17_na / 3.5) * constante;
    const c18_acNa = inp.weight * inp.acNaTarget;
    const acNaVol = (c18_acNa / 2) * constante;
    const c20_kpo4 = inp.weight * inp.kpo4Target;
    const kpo4Vol = (c20_kpo4 / 4.4) * constante;
    const netKclTarget = Math.max(0, inp.kclTarget - inp.kpo4Target);
    const c19_kcl = inp.weight * netKclTarget;
    const kclVol = (c19_kcl / 2) * constante;
    const c21_ca = inp.weight * inp.caTarget;
    const caVol = (c21_ca / 100) * constante;
    const c22_mg = inp.weight * inp.mgTarget;
    const mgVol = (c22_mg / 200) * constante;
    const c23_mvc = inp.mvcTarget;
    const mvcVol = (c23_mvc / 3300) * constante;
    const c24_mte4 = inp.weight * inp.mte4Target;
    const mte4Vol = (c24_mte4 / 1000) * constante;

    const d25_sumAddedVols = aaVol + naVol + acNaVol + kclVol + kpo4Vol + caVol + mgVol + mvcVol + mte4Vol;
    const preparedTotalVolume = vr + inp.surplus;

    return {
        totalFluids, lipidsFactor, gramsLipids, lipidsVol, totNoNpt, vr, limitWarning,
        nptInfusionRate, lipidsInfusionRate, totalIvRate, constante,
        aaVol, naVol, acNaVol, kclVol, kpo4Vol, caVol, mgVol, mvcVol, mte4Vol,
        d25_sumAddedVols, preparedTotalVolume,
        c16_gramsAA, c17_na, c18_acNa, c19_kcl, c20_kpo4, c21_ca, c22_mg, c23_mvc, c24_mte4,
    };
}

function computeDextrose(vol, pctDa) {
    const v_remaining = vol.preparedTotalVolume - vol.d25_sumAddedVols;
    const i5 = v_remaining > 0 ? (vol.preparedTotalVolume * pctDa) / v_remaining : 0;

    let daLowLabel = "D/A al 10%";
    let daHighLabel = "D/A al 50%";
    let daLowVol = 0;
    let daHighVol = 0;
    let errorDextrose = false;

    if (v_remaining <= 0 || vol.vr <= 0) {
        errorDextrose = true;
    } else if (i5 < 5) {
        daLowLabel = "Agua Destilada Estéril";
        daHighLabel = "D/A al 10%";
        daLowVol = ((10 - i5) / 10) * v_remaining;
        daHighVol = v_remaining - daLowVol;
    } else if (i5 < 10) {
        daLowLabel = "D/A al 5%";
        daHighLabel = "D/A al 10%";
        daLowVol = ((10 - i5) / 5) * v_remaining;
        daHighVol = v_remaining - daLowVol;
    } else if (i5 <= 50) {
        daLowVol = ((50 - i5) / 40) * v_remaining;
        daHighVol = v_remaining - daLowVol;
    } else {
        daLowLabel = "D/A al 50%";
        daHighLabel = "Exceso Dextrosa";
        daLowVol = v_remaining;
        daHighVol = 0;
        errorDextrose = true;
    }

    return { daLowLabel, daHighLabel, daLowVol, daHighVol, errorDextrose, i5, v_remaining };
}

function computeCalories(inp, vol) {
    const hcNptCal = ((vol.vr * inp.pctDa) / 100) * 4;
    const lipidsNptCal = vol.gramsLipids * 11;
    const proteinNptCal = vol.c16_gramsAA * 4;
    const formulaCal = (inp.formula * inp.formulaCalOz) / 30;
    const lmCal = inp.lm * 0.6666;
    const totalCal = hcNptCal + lipidsNptCal + proteinNptCal + formulaCal + lmCal;
    const calKgD = totalCal / inp.weight;

    const npc = hcNptCal + lipidsNptCal;
    const nitrogen = vol.c16_gramsAA / 6.25;
    const npcNRatio = nitrogen > 0 ? npc / nitrogen : 0;

    const hcFormulaCal = formulaCal * 0.42;
    const lipFormulaCal = formulaCal * 0.47;
    const protFormulaCal = formulaCal * 0.11;
    const hcLmCal = lmCal * 0.39;
    const lipLmCal = lmCal * 0.55;
    const protLmCal = lmCal * 0.06;

    const totalHcCal = hcNptCal + hcFormulaCal + hcLmCal;
    const totalLipCal = lipidsNptCal + lipFormulaCal + lipLmCal;
    const totalProtCal = proteinNptCal + protFormulaCal + protLmCal;

    const pctHc = totalCal > 0 ? (totalHcCal * 100) / totalCal : 0;
    const pctLip = totalCal > 0 ? (totalLipCal * 100) / totalCal : 0;
    const pctProt = totalCal > 0 ? (totalProtCal * 100) / totalCal : 0;

    const actualProtein = vol.vr > 0 ? inp.aaTargetVal : 0;
    const actualLipids = vol.lipidsVol > 0 ? inp.lipidsTarget : 0;
    const actualGIR = (vol.vr * inp.pctDa) / (144 * inp.weight);
    const calKgDNpt = (hcNptCal + lipidsNptCal + proteinNptCal) / inp.weight;

    return {
        hcNptCal, lipidsNptCal, proteinNptCal, formulaCal, lmCal,
        totalCal, calKgD, npcNRatio, pctHc, pctLip, pctProt,
        actualProtein, actualLipids, actualGIR, calKgDNpt,
    };
}

function computeOsmolarity(inp, vol) {
    const dextroseOsm = inp.pctDa * 50;
    const aaFinalPct = vol.vr > 0 ? (vol.c16_gramsAA / vol.vr) * 100 : 0;
    const aaOsm = aaFinalPct * 100;
    const totalNaMeq = vol.c17_na + vol.c18_acNa;
    const naOsm = vol.vr > 0 ? (totalNaMeq / (vol.vr / 1000)) * 2 : 0;
    const totalKMeq = vol.c19_kcl + vol.c20_kpo4;
    const kOsm = vol.vr > 0 ? (totalKMeq / (vol.vr / 1000)) * 2 : 0;
    const caOsm = vol.preparedTotalVolume > 0 ? (vol.caVol * 700) / vol.preparedTotalVolume : 0;
    const mgOsm = vol.preparedTotalVolume > 0 ? (vol.mgVol * 1620) / vol.preparedTotalVolume : 0;
    return dextroseOsm + aaOsm + naOsm + kOsm + caOsm + mgOsm;
}

function computeSolubility(vol) {
    const vNptL = (vol.vr + vol.surplus) / 1000;
    const caConcMeqL = vNptL > 0 ? (vol.caVol * 0.465) / vNptL : 0;
    const pConcMmolL = vNptL > 0 ? (vol.kpo4Vol * 3.0) / vNptL : 0;
    return caConcMeqL + pConcMmolL;
}

const _alertSVG = {
    info: `<svg viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zm3.707 6.707l-4 4a1 1 0 01-1.414 0l-2-2a1 1 0 111.414-1.414L9 10.586l3.293-3.293a1 1 0 111.414 1.414z"/></svg>`,
    warn: `<svg viewBox="0 0 20 20"><path d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 10-2 0 1 1 0 002 0zm-1-8a1 1 0 00-1 1v3a1 1 0 102 0V6a1 1 0 00-1-1z"/></svg>`,
    danger: `<svg viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"/></svg>`,
    x: `<svg viewBox="0 0 20 20"><path d="M18.28 2.22a.75.75 0 00-1.06 0L11 8.44 4.78 2.22a.75.75 0 00-1.06 1.06L9.94 9.5l-6.22 6.22a.75.75 0 101.06 1.06L11 10.56l6.22 6.22a.75.75 0 101.06-1.06L12.06 9.5l6.22-6.22a.75.75 0 000-1.06z"/></svg>`,
};

function resetAllUI() {
    const ids = [
        "rateNpt","rateLipids","rateTotal",
        "valLipids","valDaLow","valDaHigh","valAa","valNa","valAcNa",
        "valKcl","valKpo4","valCa","valMg","valMvc","valMte4","valHeparin","valTotalPrepared",
    ];
    ids.forEach(id => { const e = el(id); if (e) e.innerText = "0.00"; });

    ["printRateNpt","printRateLipids","printRateTotal"].forEach(id => {
        const e = el(id); if (e) e.innerText = "0.00";
    });

    el("metricTotNoNpt").innerText = "0.00 mL";
    el("metricVr").innerText = "0.00 mL";
    el("metricConstante").innerText = "0.0000";

    el("valTotalCal").innerText = "0.00 kcal/d";
    el("valCalKgD").innerText = "0.00 kcal/kg/d";
    el("valNpcN").innerText = "N/A";

    const badgeNpcN = el("badgeNpcN");
    if (badgeNpcN) badgeNpcN.style.display = "none";

    el("pctHc").innerText = "0.0%";
    el("pctLip").innerText = "0.0%";
    el("pctProt").innerText = "0.0%";
    updateDonutChart(0, 0, 0);

    el("valOsmolarity").innerText = "0 mOsm/L";
    el("osmFill").style.width = "0%";
    el("osmFill").className = "progress-fill safe";
    el("osmAlert").className = "alert-message safe";
    el("osmAlert").innerHTML = `${_alertSVG.info}<div>Ingrese un peso de cálculo válido para estimar la osmolaridad.</div>`;

    const valSol = el("valSolubility");
    const solFill = el("solFill");
    const solAlert = el("solAlert");
    if (valSol) valSol.innerText = "0.00";
    if (solFill) { solFill.style.width = "0%"; solFill.className = "progress-fill safe"; }
    if (solAlert) {
        solAlert.className = "alert-message safe";
        solAlert.innerHTML = `${_alertSVG.info}<div>Ingrese un peso de cálculo válido para evaluar la solubilidad.</div>`;
    }

    ["printSummaryAA","printSummaryLipids","printSummaryGIR","printSummaryCal","printSummaryNpcN"].forEach(id => {
        const e = el(id); if (e) e.innerText = id === "printSummaryNpcN" ? "N/A" : "0.0";
    });

    el("adeqProtein").innerHTML = "<span>0.00 g/kg/d</span>";
    el("adeqLipid").innerHTML = "<span>0.00 g/kg/d</span>";
    el("adeqGlucose").innerHTML = "<span>0.0 mg/kg/min</span>";
    el("adeqEnergy").innerHTML = "<span>0.0 kcal/kg/d</span>";
    el("adeqNpcN").innerHTML = "<span>-</span>";

    const devAlert = el("dextroseAlert");
    if (devAlert) devAlert.parentNode.removeChild(devAlert);
}

function updateRecipeUI(inp, vol, dex) {
    el("lblLipids").innerText = `Lipofundin ${inp.lipConc}%`;
    el("valLipids").innerText = vol.lipidsVol.toFixed(2);
    el("lblDaLow").innerText = dex.daLowLabel;
    el("valDaLow").innerText = dex.errorDextrose ? "N/A" : dex.daLowVol.toFixed(2);
    el("lblDaHigh").innerText = dex.daHighLabel;
    el("valDaHigh").innerText = dex.errorDextrose ? (dex.i5 > 50 ? "¡IMPOSIBLE! (>50%)" : "N/A") : dex.daHighVol.toFixed(2);

    el("lblAa").innerText = `Aminoplasmal ${inp.aaConc}%`;
    el("valAa").innerText = vol.aaVol.toFixed(2);

    el("valNa").innerText = vol.naVol.toFixed(2);
    el("valAcNa").innerText = vol.acNaVol.toFixed(2);
    el("valKcl").innerText = vol.kclVol.toFixed(2);
    el("valKpo4").innerText = vol.kpo4Vol.toFixed(2);
    el("valCa").innerText = vol.caVol.toFixed(2);
    el("valMg").innerText = vol.mgVol.toFixed(2);
    el("valMvc").innerText = vol.mvcVol.toFixed(2);
    el("valMte4").innerText = vol.mte4Vol.toFixed(2);

    const heparinUI = vol.vr * 0.5;
    el("valHeparin").innerText = heparinUI.toFixed(2);

    const nptTotalPreparedVal = dex.errorDextrose ? vol.d25_sumAddedVols + Math.max(0, dex.v_remaining) : (dex.daLowVol + dex.daHighVol + vol.d25_sumAddedVols);
    el("valTotalPrepared").innerText = nptTotalPreparedVal.toFixed(2);

    el("metricTotNoNpt").innerText = vol.totNoNpt.toFixed(2) + " mL";
    el("metricVr").innerText = vol.vr.toFixed(2) + " mL";
    el("metricConstante").innerText = vol.constante.toFixed(4);
}

function updateOsmolarityUI(osm) {
    el("valOsmolarity").innerText = Math.round(osm) + " mOsm/L";
    const fillPercent = Math.min((osm / 1200) * 100, 100);
    el("osmFill").style.width = fillPercent + "%";

    if (osm < 800) {
        el("osmFill").className = "progress-fill safe";
        el("osmAlert").className = "alert-message safe";
        el("osmAlert").innerHTML = `${_alertSVG.info}<div><strong>Vía de infusión segura:</strong> Osmolaridad óptima para infusión por <strong>vía periférica</strong> (<900 mOsm/L).</div>`;
    } else if (osm < 900) {
        el("osmFill").className = "progress-fill warning";
        el("osmAlert").className = "alert-message warning";
        el("osmAlert").innerHTML = `${_alertSVG.warn}<div><strong>Límite seguro cercano:</strong> Osmolaridad en rango limítrofe para vía periférica. Monitorear estrechamente si no se usa vía central.</div>`;
    } else {
        el("osmFill").className = "progress-fill danger";
        el("osmAlert").className = "alert-message danger";
        el("osmAlert").innerHTML = `${_alertSVG.danger}<div><strong>Vía Central Requerida:</strong> La osmolaridad supera 900 mOsm/L. Requiere obligatoriamente <strong>Vía Venosa Central</strong> (catéter PICC, UVC) para evitar flebitis química.</div>`;
    }
}

function updateDextroseAlerts(vol, dex) {
    let devAlert = el("dextroseAlert");
    if (dex.limitWarning || dex.errorDextrose) {
        if (!devAlert) {
            devAlert = document.createElement("div");
            devAlert.id = "dextroseAlert";
            devAlert.className = "alert-message danger";
            devAlert.style.marginTop = "10px";
            el("osmAlert").parentNode.appendChild(devAlert);
        }
        if (dex.limitWarning) {
            devAlert.innerHTML = `${_alertSVG.danger}<div><strong>Error de Balance de Líquidos:</strong> Los líquidos enterales y no-NPT superan o igualan el total programado. El volumen de NPT es 0 mL.</div>`;
        } else if (dex.v_remaining <= 0) {
            devAlert.innerHTML = `${_alertSVG.danger}<div><strong>Error de Volumen en Bolsa:</strong> El volumen de aminoácidos y electrólitos agregados supera el total de la bolsa de NPT. Reduzca los requerimientos o aumente los líquidos.</div>`;
        } else if (dex.i5 > 50) {
            devAlert.innerHTML = `${_alertSVG.x}<div><strong>Error de Dextrosa:</strong> Se requiere una concentración del <strong>${dex.i5.toFixed(1)}%</strong>, lo cual supera el stock de D/A 50%. Reduzca el % de D/A o aumente el volumen de NPT.</div>`;
        }
    } else if (devAlert) {
        devAlert.parentNode.removeChild(devAlert);
    }
}

function updateSolubilityUI(sol) {
    const valSol = el("valSolubility");
    const solFill = el("solFill");
    const solAlert = el("solAlert");

    if (valSol) valSol.innerText = sol.toFixed(2);
    if (solFill) solFill.style.width = Math.min((sol / 40) * 100, 100) + "%";

    if (solAlert) {
        if (sol < 25) {
            if (solFill) solFill.className = "progress-fill safe";
            solAlert.className = "alert-message safe";
            solAlert.innerHTML = `${_alertSVG.info}<div><strong>Mezcla Estable:</strong> Índice de solubilidad (${sol.toFixed(2)}) en nivel seguro (<25). Sin riesgo de precipitación de Fosfato de Calcio.</div>`;
        } else if (sol <= 35) {
            if (solFill) solFill.className = "progress-fill warning";
            solAlert.className = "alert-message warning";
            solAlert.innerHTML = `${_alertSVG.warn}<div><strong>Riesgo Potencial:</strong> Índice de solubilidad (${sol.toFixed(2)}) en rango de advertencia (25-35). Monitorear la presencia de partículas en la bolsa y usar filtro en línea durante la infusión.</div>`;
        } else {
            if (solFill) solFill.className = "progress-fill danger";
            solAlert.className = "alert-message danger";
            solAlert.innerHTML = `${_alertSVG.danger}<div><strong>¡ALTO RIESGO DE PRECIPITACIÓN!:</strong> Índice de solubilidad (${sol.toFixed(2)}) excede el límite crítico (>35). Hay alto riesgo de precipitación cristalina de Fosfato de Calcio, lo cual puede obstruir capilares pulmonares. Reduzca la dosis de Calcio o Fósforo.</div>`;
        }
    }
}

function updateAdequacyUI(cal, npcNRatio) {
    el("valTotalCal").innerText = cal.totalCal.toFixed(2) + " kcal/d";
    el("valCalKgD").innerText = cal.calKgD.toFixed(2) + " kcal/kg/d";
    el("valNpcN").innerText = cal.npcNRatio > 0 ? cal.npcNRatio.toFixed(2) : "N/A";

    const badgeNpcN = el("badgeNpcN");
    if (badgeNpcN) {
        if (cal.npcNRatio > 0) {
            badgeNpcN.style.display = "inline-flex";
            const cls = cal.npcNRatio < 100 ? "danger" : cal.npcNRatio < 150 ? "warning" : cal.npcNRatio > 200 ? "danger" : "safe";
            const txt = cal.npcNRatio < 150 ? "Bajo" : cal.npcNRatio > 200 ? "Alto" : "Adecuado";
            badgeNpcN.className = `status-badge ${cls}`;
            badgeNpcN.innerText = txt;
        } else {
            badgeNpcN.style.display = "none";
        }
    }

    el("pctHc").innerText = cal.pctHc.toFixed(1) + "%";
    el("pctLip").innerText = cal.pctLip.toFixed(1) + "%";
    el("pctProt").innerText = cal.pctProt.toFixed(1) + "%";
    updateDonutChart(cal.pctHc, cal.pctLip, cal.pctProt);

    const printSummaryAA = el("printSummaryAA");
    const printSummaryLipids = el("printSummaryLipids");
    const printSummaryGIR = el("printSummaryGIR");
    const printSummaryCal = el("printSummaryCal");
    const printSummaryNpcN = el("printSummaryNpcN");
    if (printSummaryAA) printSummaryAA.innerText = cal.actualProtein.toFixed(2) + " g/kg/d";
    if (printSummaryLipids) printSummaryLipids.innerText = cal.actualLipids.toFixed(2) + " g/kg/d";
    if (printSummaryGIR) printSummaryGIR.innerText = cal.actualGIR.toFixed(1) + " mg/kg/min";
    if (printSummaryCal) printSummaryCal.innerText = cal.calKgDNpt.toFixed(1) + " kcal/kg/d";
    if (printSummaryNpcN) printSummaryNpcN.innerText = cal.npcNRatio > 0 ? cal.npcNRatio.toFixed(1) + ":1" : "N/A";

    function setBadge(id, val, fmt, low, high, unit) {
        const e = el(id);
        if (!e) return;
        let cls = "safe", txt = "Óptimo";
        if (val < low) { cls = "warning"; txt = "Bajo"; }
        else if (val > high) { cls = "danger"; txt = "Alto"; }
        e.innerHTML = `<span>${fmt} ${unit}</span> <span class="status-badge ${cls}">${txt}</span>`;
    }
    setBadge("adeqProtein", cal.actualProtein, cal.actualProtein.toFixed(2), 1.5, 4.0, "g/kg/d");
    setBadge("adeqLipid", cal.actualLipids, cal.actualLipids.toFixed(2), 1.0, 3.5, "g/kg/d");
    setBadge("adeqGlucose", cal.actualGIR, cal.actualGIR.toFixed(1), 4.0, 12.0, "mg/kg/min");
    setBadge("adeqEnergy", cal.calKgDNpt, cal.calKgDNpt.toFixed(1), 80.0, 120.0, "kcal/kg/d");

    const adeqNpcN = el("adeqNpcN");
    if (adeqNpcN) {
        if (cal.npcNRatio > 0) {
            const cls = cal.npcNRatio < 100 ? "danger" : cal.npcNRatio < 150 ? "warning" : cal.npcNRatio > 200 ? "danger" : "safe";
            const txt = cal.npcNRatio < 150 ? "Bajo" : cal.npcNRatio > 200 ? "Alto" : "Adecuado";
            adeqNpcN.innerHTML = `<span>${cal.npcNRatio.toFixed(1)}:1</span> <span class="status-badge ${cls}">${txt}</span>`;
        } else {
            adeqNpcN.innerHTML = `<span>-</span> <span class="status-badge danger">Bajo</span>`;
        }
    }
}

function calculate() {
    const inp = fetchInputs();
    el("summaryName").innerText = inp.name.toUpperCase();

    if (inp.weight <= 0) {
        resetAllUI();
        return;
    }

    const vol = computeVolumes(inp);
    const dex = computeDextrose(vol, inp.pctDa);

    el("rateNpt").innerText = vol.nptInfusionRate.toFixed(2);
    el("rateLipids").innerText = vol.lipidsInfusionRate.toFixed(2);
    el("rateTotal").innerText = vol.totalIvRate.toFixed(2);
    const printRateNpt = el("printRateNpt");
    const printRateLipids = el("printRateLipids");
    const printRateTotal = el("printRateTotal");
    if (printRateNpt) printRateNpt.innerText = vol.nptInfusionRate.toFixed(2);
    if (printRateLipids) printRateLipids.innerText = vol.lipidsInfusionRate.toFixed(2);
    if (printRateTotal) printRateTotal.innerText = vol.totalIvRate.toFixed(2);

    updateRecipeUI(inp, vol, dex);

    const cal = computeCalories(inp, vol);
    updateAdequacyUI(cal);

    const osm = computeOsmolarity(vol);
    updateOsmolarityUI(osm);
    updateDextroseAlerts(vol, dex);

    const sol = computeSolubility(vol);
    updateSolubilityUI(sol);
}

function updateDonutChart(hc, lip, prot) {
    const svgChart = document.getElementById("donutChart");
    if (!svgChart) return;

    const circ = 251.32;
    const dashHc = (hc / 100) * circ;
    const dashLip = (lip / 100) * circ;
    const dashProt = (prot / 100) * circ;

    const circleHc = document.getElementById("circleHc");
    const circleLip = document.getElementById("circleLip");
    const circleProt = document.getElementById("circleProt");

    if (circleHc && circleLip && circleProt) {
        circleHc.setAttribute("stroke-dasharray", `${dashHc} ${circ}`);
        circleLip.setAttribute("stroke-dasharray", `${dashLip} ${circ}`);
        circleProt.setAttribute("stroke-dasharray", `${dashProt} ${circ}`);

        circleHc.setAttribute("stroke-dashoffset", 0);
        circleLip.setAttribute("stroke-dashoffset", -dashHc);
        circleProt.setAttribute("stroke-dashoffset", -(dashHc + dashLip));
    }
}

function printRecipe() {
    window.print();
}
