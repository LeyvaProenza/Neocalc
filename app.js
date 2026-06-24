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
        });
    }

    // Initialize registration date to today's date
    const dateInput = document.getElementById("pacienteFecha");
    if (dateInput && !dateInput.value) {
        dateInput.value = new Date().toISOString().split("T")[0];
    }

    // Initialize global patient weight
    const pesoInput = document.getElementById("peso");
    if (pesoInput) {
        const savedWeight = localStorage.getItem("neoCalcWeight_nutricion");
        pesoInput.value = savedWeight !== null ? savedWeight : "1.5";
    }

    // Attach listeners to all inputs to trigger calculations
    const inputs = document.querySelectorAll(".calc-input");
    inputs.forEach(input => {
        input.addEventListener("input", (e) => {
            if (e.target.id === "peso") {
                localStorage.setItem("neoCalcWeight_nutricion", e.target.value);
            }
            calculate();
        });
        input.addEventListener("change", (e) => {
            if (e.target.id === "peso") {
                localStorage.setItem("neoCalcWeight_nutricion", e.target.value);
            }
            calculate();
        });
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

function calculate() {
    // 1. Fetch Input Values (with safety bounds)
    const name = document.getElementById("pacienteNombre").value || "Paciente";
    const weight = Math.max(0, parseFloat(document.getElementById("peso").value) || 0);
    const liqTot = Math.max(0, parseFloat(document.getElementById("liqTot").value) || 0);
    const lipidsTarget = Math.max(0, parseFloat(document.getElementById("lipids").value) || 0);
    const otros = Math.max(0, parseFloat(document.getElementById("otros").value) || 0);
    const formula = Math.max(0, parseFloat(document.getElementById("formula").value) || 0);
    const lm = Math.max(0, parseFloat(document.getElementById("lm").value) || 0);
    const formulaCalOz = Math.max(0, parseFloat(document.getElementById("formulaCalOz").value) || 0);
    
    const aaConc = parseFloat(document.getElementById("aaConc").value) || 10;
    const lipConc = parseFloat(document.getElementById("lipConc").value) || 20;

    // Bidirectional Dextrose (% D/A) and VIG (GIR) link
    let pctDa = Math.max(0, parseFloat(document.getElementById("pctDa").value) || 0);
    const activeEl = document.activeElement;

    if (activeEl && activeEl.id === "vig") {
        // User is typing in VIG (GIR), compute the required % Dextrosa
        const vigVal = Math.max(0, parseFloat(document.getElementById("vig").value) || 0);
        let computedPct = 0;
        if (weight > 0) {
            const totalFluids = weight * liqTot;
            const lipidsFactor = lipConc === 20 ? 5 : 10;
            const lipidsVol = weight * lipidsTarget * lipidsFactor;
            const totNoNpt = otros + formula + lm + lipidsVol;
            const tempVr = Math.max(0, totalFluids - totNoNpt);
            computedPct = tempVr > 0 ? (vigVal * 144 * weight) / tempVr : 0;
        }
        // Update the pctDa input field value
        pctDa = computedPct;
        document.getElementById("pctDa").value = computedPct.toFixed(1);
    } else {
        // Otherwise, user is typing in % Dextrosa or changing other inputs.
        // Compute the resulting VIG (GIR) from pctDa and update the vig input.
        let computedVig = 0;
        if (weight > 0) {
            const totalFluids = weight * liqTot;
            const lipidsFactor = lipConc === 20 ? 5 : 10;
            const lipidsVol = weight * lipidsTarget * lipidsFactor;
            const totNoNpt = otros + formula + lm + lipidsVol;
            const tempVr = Math.max(0, totalFluids - totNoNpt);
            computedVig = tempVr > 0 ? (tempVr * pctDa) / (144 * weight) : 0;
        }
        const vigInput = document.getElementById("vig");
        if (vigInput && activeEl !== vigInput) {
            vigInput.value = computedVig.toFixed(2);
        }
    }
    
    const naTarget = Math.max(0, parseFloat(document.getElementById("na").value) || 0);
    const acNaTarget = Math.max(0, parseFloat(document.getElementById("acNa").value) || 0);
    const kclTarget = Math.max(0, parseFloat(document.getElementById("kcl").value) || 0);
    const kpo4Target = Math.max(0, parseFloat(document.getElementById("kpo4").value) || 0);
    const caTarget = Math.max(0, parseFloat(document.getElementById("ca").value) || 0);
    const mgTarget = Math.max(0, parseFloat(document.getElementById("mg").value) || 0);
    const mvcTarget = Math.max(0, parseFloat(document.getElementById("mvc").value) || 0);
    const mte4Target = Math.max(0, parseFloat(document.getElementById("mte4").value) || 0);
    const surplus = Math.max(0, parseFloat(document.getElementById("surplus").value) || 0);

    // Display patient name summary
    document.getElementById("summaryName").innerText = name.toUpperCase();

    if (weight <= 0) {
        // Reset all results UI to default empty state
        document.getElementById("rateNpt").innerText = "0.00";
        document.getElementById("rateLipids").innerText = "0.00";
        document.getElementById("rateTotal").innerText = "0.00";
        
        const printRateNpt = document.getElementById("printRateNpt");
        const printRateLipids = document.getElementById("printRateLipids");
        const printRateTotal = document.getElementById("printRateTotal");
        if (printRateNpt) printRateNpt.innerText = "0.00";
        if (printRateLipids) printRateLipids.innerText = "0.00";
        if (printRateTotal) printRateTotal.innerText = "0.00";

        document.getElementById("valLipids").innerText = "0.00";
        document.getElementById("valDaLow").innerText = "0.00";
        document.getElementById("valDaHigh").innerText = "0.00";
        document.getElementById("valAa").innerText = "0.00";
        document.getElementById("valNa").innerText = "0.00";
        document.getElementById("valAcNa").innerText = "0.00";
        document.getElementById("valKcl").innerText = "0.00";
        document.getElementById("valKpo4").innerText = "0.00";
        document.getElementById("valCa").innerText = "0.00";
        document.getElementById("valMg").innerText = "0.00";
        document.getElementById("valMvc").innerText = "0.00";
        document.getElementById("valMte4").innerText = "0.00";
        document.getElementById("valHeparin").innerText = "0.00";
        document.getElementById("valTotalPrepared").innerText = "0.00";

        document.getElementById("metricTotNoNpt").innerText = "0.00 mL";
        document.getElementById("metricVr").innerText = "0.00 mL";
        document.getElementById("metricConstante").innerText = "0.0000";

        document.getElementById("valTotalCal").innerText = "0.00 kcal/d";
        document.getElementById("valCalKgD").innerText = "0.00 kcal/kg/d";
        document.getElementById("valNpcN").innerText = "N/A";
        
        const badgeNpcN = document.getElementById("badgeNpcN");
        if (badgeNpcN) badgeNpcN.style.display = "none";

        document.getElementById("pctHc").innerText = "0.0%";
        document.getElementById("pctLip").innerText = "0.0%";
        document.getElementById("pctProt").innerText = "0.0%";
        updateDonutChart(0, 0, 0);

        document.getElementById("valOsmolarity").innerText = "0 mOsm/L";
        document.getElementById("osmFill").style.width = "0%";
        document.getElementById("osmFill").className = "progress-fill safe";
        document.getElementById("osmAlert").className = "alert-message safe";
        document.getElementById("osmAlert").innerHTML = `
            <svg viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zm3.707 6.707l-4 4a1 1 0 01-1.414 0l-2-2a1 1 0 111.414-1.414L9 10.586l3.293-3.293a1 1 0 111.414 1.414z"/></svg>
            <div>Ingrese un peso de cálculo válido para estimar la osmolaridad.</div>
        `;

        const valSol = document.getElementById("valSolubility");
        const solFill = document.getElementById("solFill");
        const solAlert = document.getElementById("solAlert");
        if (valSol) valSol.innerText = "0.00";
        if (solFill) {
            solFill.style.width = "0%";
            solFill.className = "progress-fill safe";
        }
        if (solAlert) {
            solAlert.className = "alert-message safe";
            solAlert.innerHTML = `
                <svg viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zm3.707 6.707l-4 4a1 1 0 01-1.414 0l-2-2a1 1 0 111.414-1.414L9 10.586l3.293-3.293a1 1 0 111.414 1.414z"/></svg>
                <div>Ingrese un peso de cálculo válido para evaluar la solubilidad.</div>
            `;
        }

        const printSummaryAA = document.getElementById("printSummaryAA");
        const printSummaryLipids = document.getElementById("printSummaryLipids");
        const printSummaryGIR = document.getElementById("printSummaryGIR");
        const printSummaryCal = document.getElementById("printSummaryCal");
        const printSummaryNpcN = document.getElementById("printSummaryNpcN");
        if (printSummaryAA) printSummaryAA.innerText = "0.00 g/kg/d";
        if (printSummaryLipids) printSummaryLipids.innerText = "0.00 g/kg/d";
        if (printSummaryGIR) printSummaryGIR.innerText = "0.0 mg/kg/min";
        if (printSummaryCal) printSummaryCal.innerText = "0.0 kcal/kg/d";
        if (printSummaryNpcN) printSummaryNpcN.innerText = "N/A";

        const adeqProtEl = document.getElementById("adeqProtein");
        if (adeqProtEl) adeqProtEl.innerHTML = "<span>0.00 g/kg/d</span>";
        const adeqLipEl = document.getElementById("adeqLipid");
        if (adeqLipEl) adeqLipEl.innerHTML = "<span>0.00 g/kg/d</span>";
        const adeqGlucoseEl = document.getElementById("adeqGlucose");
        if (adeqGlucoseEl) adeqGlucoseEl.innerHTML = "<span>0.0 mg/kg/min</span>";
        const adeqEnergyEl = document.getElementById("adeqEnergy");
        if (adeqEnergyEl) adeqEnergyEl.innerHTML = "<span>0.0 kcal/kg/d</span>";
        const adeqNpcNEl = document.getElementById("adeqNpcN");
        if (adeqNpcNEl) adeqNpcNEl.innerHTML = "<span>-</span>";

        let devAlert = document.getElementById("dextroseAlert");
        if (devAlert) devAlert.parentNode.removeChild(devAlert);

        return; // Avoid division by zero and invalid calculations
    }

    // 2. Volume Calculations (matching Excel exactly)
    // F5: Total Fluids = Weight * LiqTot
    const totalFluids = weight * liqTot;

    // Lipids Factor: Lipofundin 20% = 5, Lipofundin 10% = 10
    const lipidsFactor = lipConc === 20 ? 5 : 10;
    // C9: Grams Lipids = weight * lipidsTarget
    const gramsLipids = weight * lipidsTarget;
    // D9: Lipids volume = gramsLipids * lipidsFactor
    const lipidsVol = gramsLipids * lipidsFactor;

    // B14: Tot No NPT = Otros + Formula + LM + Lipids Volume
    const totNoNpt = otros + formula + lm + lipidsVol;

    // D10: VR (Volumen Real NPT) = totalFluids - totNoNpt
    let vr = totalFluids - totNoNpt;
    let limitWarning = false;
    if (vr < 0) {
        vr = 0;
        limitWarning = true;
    }

    // E10: NPT Infusion Rate (mL/h) = VR / 24
    const nptInfusionRate = vr / 24;

    // E9: Lipids Infusion Rate (mL/h) = lipidsVol / 24
    const lipidsInfusionRate = lipidsVol / 24;

    // K42: Total IV rate = Lipids Rate + NPT Rate
    const totalIvRate = lipidsInfusionRate + nptInfusionRate;

    // Update Infusion Rates UI
    document.getElementById("rateNpt").innerText = nptInfusionRate.toFixed(2);
    document.getElementById("rateLipids").innerText = lipidsInfusionRate.toFixed(2);
    document.getElementById("rateTotal").innerText = totalIvRate.toFixed(2);

    // Update Infusion Rates UI (Print section)
    const printRateNpt = document.getElementById("printRateNpt");
    const printRateLipids = document.getElementById("printRateLipids");
    const printRateTotal = document.getElementById("printRateTotal");
    if (printRateNpt) printRateNpt.innerText = nptInfusionRate.toFixed(2);
    if (printRateLipids) printRateLipids.innerText = lipidsInfusionRate.toFixed(2);
    if (printRateTotal) printRateTotal.innerText = totalIvRate.toFixed(2);

    // Constant B15 = (VR + surplus) / VR
    const constante = vr > 0 ? (vr + surplus) / vr : 0;

    // 3. Components Volume Calculations (scaled by Constant)
    // Amino Acids Factor: Aminoplasmal 15% = 6.6, Aminoplasmal 10% = 10
    const aaFactor = aaConc === 15 ? 6.6 : 10;
    const aaTargetVal = Math.max(0, parseFloat(document.getElementById("aaTarget")?.value) || 1.5);
    const c16_gramsAA = weight * aaTargetVal;
    const aaVol = c16_gramsAA * aaFactor * constante;

    // Na: Volume = (Target * Weight / 3.5) * Constante
    const c17_na = weight * naTarget;
    const naVol = (c17_na / 3.5) * constante;

    // Ac Na: Volume = (Target * Weight / 2) * Constante
    const c18_acNa = weight * acNaTarget;
    const acNaVol = (c18_acNa / 2) * constante;

    // KPO4: Volume = (Target * Weight / 4.4) * Constante (calculated first)
    const c20_kpo4 = weight * kpo4Target;
    const kpo4Vol = (c20_kpo4 / 4.4) * constante;

    // KCl: Volume = (Net Target * Weight / 2) * Constante
    // Subtract Potassium already supplied by KPO4 (which is exactly kpo4Target mEq/kg/d)
    const netKclTarget = Math.max(0, kclTarget - kpo4Target);
    const c19_kcl = weight * netKclTarget;
    const kclVol = (c19_kcl / 2) * constante;

    // Ca: Volume = (Target * Weight / 100) * Constante (Ca Gluconate 10% is 100 mg/mL)
    const c21_ca = weight * caTarget;
    const caVol = (c21_ca / 100) * constante;

    // Mg: Volume = (Target * Weight / 200) * Constante
    const c22_mg = weight * mgTarget;
    const mgVol = (c22_mg / 200) * constante;

    // MVC: Volume = (Target / 3300) * Constante
    const c23_mvc = mvcTarget; // target is absolute UI per day, not per kg
    const mvcVol = (c23_mvc / 3300) * constante;

    // MTE4: Volume = (Target * Weight / 1000) * Constante
    const c24_mte4 = weight * mte4Target;
    const mte4Vol = (c24_mte4 / 1000) * constante;

    // D25: Sum of added volumes
    const d25_sumAddedVols = aaVol + naVol + acNaVol + kclVol + kpo4Vol + caVol + mgVol + mvcVol + mte4Vol;

    // Prepared Total Volume (NPT Bag total volume)
    const preparedTotalVolume = vr + surplus;

    // 4. Dextrose Alligation Logic
    // I5 = (preparedTotalVolume * pctDa) / (preparedTotalVolume - d25_sumAddedVols)
    const v_remaining = preparedTotalVolume - d25_sumAddedVols;
    const i5_requiredDextroseConc = v_remaining > 0 ? (preparedTotalVolume * pctDa) / v_remaining : 0;

    let daLowLabel = "D/A al 10%";
    let daHighLabel = "D/A al 50%";
    let daLowVol = 0;
    let daHighVol = 0;
    let e6_upper = 50;
    let g6_lower = 10;
    let errorDextrose = false;

    if (v_remaining <= 0 || vr <= 0) {
        errorDextrose = true;
    } else {
        if (i5_requiredDextroseConc < 5) {
            // Dilute with sterile water (0% dextrose) and 10% dextrose
            daLowLabel = "Agua Destilada Estéril";
            daHighLabel = "D/A al 10%";
            e6_upper = 10;
            g6_lower = 0;
            daLowVol = ((e6_upper - i5_requiredDextroseConc) / (e6_upper - g6_lower)) * v_remaining;
            daHighVol = v_remaining - daLowVol;
        } else if (i5_requiredDextroseConc < 10) {
            // Mix 5% and 10% dextrose
            daLowLabel = "D/A al 5%";
            daHighLabel = "D/A al 10%";
            e6_upper = 10;
            g6_lower = 5;
            daLowVol = ((e6_upper - i5_requiredDextroseConc) / (e6_upper - g6_lower)) * v_remaining;
            daHighVol = v_remaining - daLowVol;
        } else if (i5_requiredDextroseConc <= 50) {
            // Mix 10% and 50% dextrose
            daLowLabel = "D/A al 10%";
            daHighLabel = "D/A al 50%";
            e6_upper = 50;
            g6_lower = 10;
            daLowVol = ((e6_upper - i5_requiredDextroseConc) / (e6_upper - g6_lower)) * v_remaining;
            daHighVol = v_remaining - daLowVol;
        } else {
            // Required dextrose concentration is impossible (>50%)
            daLowLabel = "D/A al 50%";
            daHighLabel = "Exceso Dextrosa";
            daLowVol = v_remaining;
            daHighVol = 0;
            errorDextrose = true;
        }
    }

    // Heparin = VR * 0.5 UI
    const heparinUI = vr * 0.5;

    // Update Preparation Recipe UI Table
    document.getElementById("lblLipids").innerText = `Lipofundin ${lipConc}%`;
    document.getElementById("valLipids").innerText = lipidsVol.toFixed(2);
    document.getElementById("lblDaLow").innerText = daLowLabel;
    document.getElementById("valDaLow").innerText = errorDextrose ? "N/A" : daLowVol.toFixed(2);
    document.getElementById("lblDaHigh").innerText = daHighLabel;
    document.getElementById("valDaHigh").innerText = errorDextrose ? (i5_requiredDextroseConc > 50 ? "¡IMPOSIBLE! (>50%)" : "N/A") : daHighVol.toFixed(2);
    
    document.getElementById("lblAa").innerText = `Aminoplasmal ${aaConc}%`;
    document.getElementById("valAa").innerText = aaVol.toFixed(2);
    
    document.getElementById("valNa").innerText = naVol.toFixed(2);
    document.getElementById("valAcNa").innerText = acNaVol.toFixed(2);
    document.getElementById("valKcl").innerText = kclVol.toFixed(2);
    document.getElementById("valKpo4").innerText = kpo4Vol.toFixed(2);
    document.getElementById("valCa").innerText = caVol.toFixed(2);
    document.getElementById("valMg").innerText = mgVol.toFixed(2);
    document.getElementById("valMvc").innerText = mvcVol.toFixed(2);
    document.getElementById("valMte4").innerText = mte4Vol.toFixed(2);
    document.getElementById("valHeparin").innerText = heparinUI.toFixed(2);

    // Total prepared volume in NPT bag (excluding lipids)
    const nptTotalPreparedVal = errorDextrose ? d25_sumAddedVols + Math.max(0, v_remaining) : (daLowVol + daHighVol + d25_sumAddedVols);
    document.getElementById("valTotalPrepared").innerText = nptTotalPreparedVal.toFixed(2);

    // Update intermediate metrics in UI
    document.getElementById("metricTotNoNpt").innerText = totNoNpt.toFixed(2) + " mL";
    document.getElementById("metricVr").innerText = vr.toFixed(2) + " mL";
    document.getElementById("metricConstante").innerText = constante.toFixed(4);

    // 5. Nutritional & Caloric Calculations
    // NPT Carbohydrates Cal = (((VR * pctDa) / 100) * 4)
    const hcNptCal = ((vr * pctDa) / 100) * 4;
    // NPT Lipids Cal = C9 * 11
    const lipidsNptCal = gramsLipids * 11;
    // NPT Protein Cal = C16 * 4
    const proteinNptCal = c16_gramsAA * 4;

    // Formula Cal = formula * Cal/oz / 30
    const formulaCal = (formula * formulaCalOz) / 30;
    // Breast Milk Cal = lm * 0.6666
    const lmCal = lm * 0.6666;

    // Total Calories = sum of all sources
    const totalCal = hcNptCal + lipidsNptCal + proteinNptCal + formulaCal + lmCal;
    // Calories per kg per day
    const calKgD = totalCal / weight;

    // Update Nutritional UI values
    document.getElementById("valTotalCal").innerText = totalCal.toFixed(2) + " kcal/d";
    document.getElementById("valCalKgD").innerText = calKgD.toFixed(2) + " kcal/kg/d";

    // NPC:N Ratio = NPT Non-Protein Calories / (NPT Protein / 6.25)
    const npc = hcNptCal + lipidsNptCal;
    const nitrogen = c16_gramsAA / 6.25;
    const npcNRatio = nitrogen > 0 ? npc / nitrogen : 0;
    document.getElementById("valNpcN").innerText = npcNRatio > 0 ? npcNRatio.toFixed(2) : "N/A";

    const badgeNpcN = document.getElementById("badgeNpcN");
    if (badgeNpcN) {
        if (npcNRatio > 0) {
            badgeNpcN.style.display = "inline-flex";
            let npcClass = "safe";
            let npcText = "Adecuado";
            if (npcNRatio < 150) {
                npcClass = npcNRatio < 100 ? "danger" : "warning";
                npcText = "Bajo";
            } else if (npcNRatio > 200) {
                npcClass = "danger";
                npcText = "Alto";
            }
            badgeNpcN.className = `status-badge ${npcClass}`;
            badgeNpcN.innerText = npcText;
        } else {
            badgeNpcN.style.display = "none";
        }
    }

    // Breakdown for Percentage Aporte (total carbohydrates, lipids, proteins from all sources)
    // Formula distribution: 42% HC, 47% Lipids, 11% Protein
    const hcFormulaCal = formulaCal * 0.42;
    const lipFormulaCal = formulaCal * 0.47;
    const protFormulaCal = formulaCal * 0.11;

    // Breast milk distribution: 39% HC, 55% Lipids, 6% Protein
    const hcLmCal = lmCal * 0.39;
    const lipLmCal = lmCal * 0.55;
    const protLmCal = lmCal * 0.06;

    const totalHcCal = hcNptCal + hcFormulaCal + hcLmCal;
    const totalLipCal = lipidsNptCal + lipFormulaCal + lipLmCal;
    const totalProtCal = proteinNptCal + protFormulaCal + protLmCal;

    const pctHc = totalCal > 0 ? (totalHcCal * 100) / totalCal : 0;
    const pctLip = totalCal > 0 ? (totalLipCal * 100) / totalCal : 0;
    const pctProt = totalCal > 0 ? (totalProtCal * 100) / totalCal : 0;

    // Update macro percentages in UI
    document.getElementById("pctHc").innerText = pctHc.toFixed(1) + "%";
    document.getElementById("pctLip").innerText = pctLip.toFixed(1) + "%";
    document.getElementById("pctProt").innerText = pctProt.toFixed(1) + "%";

    // Update SVG Donut Chart
    updateDonutChart(pctHc, pctLip, pctProt);

    // 6. Osmolarity Calculation
    // Estimate osmolarity of NPT 2-in-1 bag
    // Dextrose contributes ~50 mOsm/L per 1% final dextrose concentration (pctDa)
    const dextroseOsm = pctDa * 50;
    // AA final % = (gramsAA / VR) * 100. Emulsion contributes ~100 mOsm/L per 1% final AA concentration
    const aaFinalPct = vr > 0 ? (c16_gramsAA / vr) * 100 : 0;
    const aaOsm = aaFinalPct * 100;
    // Sodium: Na+ (and matching Cl-) contributes ~2 mOsm per mEq/L
    const totalNaMeq = c17_na + c18_acNa;
    const naOsm = vr > 0 ? (totalNaMeq / (vr / 1000)) * 2 : 0;
    // Potassium: K+ (and matching Cl-) contributes ~2 mOsm per mEq/L
    const totalKMeq = c19_kcl + c20_kpo4;
    const kOsm = vr > 0 ? (totalKMeq / (vr / 1000)) * 2 : 0;
    // Ca Gluconate 10% has osmolarity ~700 mOsm/L. It's added in caVol.
    const caOsm = preparedTotalVolume > 0 ? (caVol * 700) / preparedTotalVolume : 0;
    // Magnesium Sulfate 20% contributes ~1.62 mOsm per mL (since 20% has 200 mg/mL, which is 1.62 mEq/mL)
    const mgOsm = preparedTotalVolume > 0 ? (mgVol * 1620) / preparedTotalVolume : 0;

    const totalOsmolarity = dextroseOsm + aaOsm + naOsm + kOsm + caOsm + mgOsm;
    
    // Update Osmolarity Progress Bar
    const osmValText = document.getElementById("valOsmolarity");
    const osmFill = document.getElementById("osmFill");
    const osmAlert = document.getElementById("osmAlert");

    osmValText.innerText = Math.round(totalOsmolarity) + " mOsm/L";
    
    // Cap percentage for progress bar fill (max visual 1200 mOsm/L)
    const fillPercent = Math.min((totalOsmolarity / 1200) * 100, 100);
    osmFill.style.width = fillPercent + "%";

    if (totalOsmolarity < 800) {
        osmFill.className = "progress-fill safe";
        osmAlert.className = "alert-message safe";
        osmAlert.innerHTML = `
            <svg viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zm3.707 6.707l-4 4a1 1 0 01-1.414 0l-2-2a1 1 0 111.414-1.414L9 10.586l3.293-3.293a1 1 0 111.414 1.414z"/></svg>
            <div><strong>Vía de infusión segura:</strong> Osmolaridad óptima para infusión por <strong>vía periférica</strong> (<900 mOsm/L).</div>
        `;
    } else if (totalOsmolarity < 900) {
        osmFill.className = "progress-fill warning";
        osmAlert.className = "alert-message warning";
        osmAlert.innerHTML = `
            <svg viewBox="0 0 20 20"><path d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 10-2 0 1 1 0 002 0zm-1-8a1 1 0 00-1 1v3a1 1 0 102 0V6a1 1 0 00-1-1z"/></svg>
            <div><strong>Límite seguro cercano:</strong> Osmolaridad en rango limítrofe para vía periférica. Monitorear estrechamente si no se usa vía central.</div>
        `;
    } else {
        osmFill.className = "progress-fill danger";
        osmAlert.className = "alert-message danger";
        osmAlert.innerHTML = `
            <svg viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"/></svg>
            <div><strong>Vía Central Requerida:</strong> La osmolaridad supera 900 mOsm/L. Requiere obligatoriamente <strong>Vía Venosa Central</strong> (catéter PICC, UVC) para evitar flebitis química.</div>
        `;
    }

    // Dextrose and Fluid Balance error alerts management
    let devAlert = document.getElementById("dextroseAlert");
    if (limitWarning || errorDextrose) {
        if (!devAlert) {
            devAlert = document.createElement("div");
            devAlert.id = "dextroseAlert";
            devAlert.className = "alert-message danger";
            devAlert.style.marginTop = "10px";
            osmAlert.parentNode.appendChild(devAlert);
        }
        
        if (limitWarning) {
            devAlert.innerHTML = `
                <svg viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"/></svg>
                <div><strong>Error de Balance de Líquidos:</strong> Los líquidos enterales y no-NPT superan o igualan el total programado. El volumen de NPT es 0 mL.</div>
            `;
        } else if (v_remaining <= 0) {
            devAlert.innerHTML = `
                <svg viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"/></svg>
                <div><strong>Error de Volumen en Bolsa:</strong> El volumen de aminoácidos y electrólitos agregados supera el total de la bolsa de NPT. Reduzca los requerimientos o aumente los líquidos.</div>
            `;
        } else if (i5_requiredDextroseConc > 50) {
            devAlert.innerHTML = `
                <svg viewBox="0 0 20 20"><path d="M18.28 2.22a.75.75 0 00-1.06 0L11 8.44 4.78 2.22a.75.75 0 00-1.06 1.06L9.94 9.5l-6.22 6.22a.75.75 0 101.06 1.06L11 10.56l6.22 6.22a.75.75 0 101.06-1.06L12.06 9.5l6.22-6.22a.75.75 0 000-1.06z"/></svg>
                <div><strong>Error de Dextrosa:</strong> Se requiere una concentración del <strong>${i5_requiredDextroseConc.toFixed(1)}%</strong>, lo cual supera el stock de D/A 50%. Reduzca el % de D/A o aumente el volumen de NPT.</div>
            `;
        }
    } else {
        if (devAlert) {
            devAlert.parentNode.removeChild(devAlert);
        }
    }

    // 7. Calcium-Phosphorus Solubility Check (Neonatology rule matching Excel)
    const vNptL = (vr + surplus) / 1000;
    const caConcMeqL = vNptL > 0 ? (caVol * 0.465) / vNptL : 0;
    const pConcMmolL = vNptL > 0 ? (kpo4Vol * 3.0) / vNptL : 0;
    const sumSolubility = caConcMeqL + pConcMmolL;

    // Update Solubility UI
    const valSol = document.getElementById("valSolubility");
    const solFill = document.getElementById("solFill");
    const solAlert = document.getElementById("solAlert");

    if (valSol) {
        valSol.innerText = sumSolubility.toFixed(2);
    }
    if (solFill) {
        const solPercent = Math.min((sumSolubility / 40) * 100, 100);
        solFill.style.width = solPercent + "%";
    }

    if (solAlert) {
        if (sumSolubility < 25) {
            if (solFill) solFill.className = "progress-fill safe";
            solAlert.className = "alert-message safe";
            solAlert.innerHTML = `
                <svg viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zm3.707 6.707l-4 4a1 1 0 01-1.414 0l-2-2a1 1 0 111.414-1.414L9 10.586l3.293-3.293a1 1 0 111.414 1.414z"/></svg>
                <div><strong>Mezcla Estable:</strong> Índice de solubilidad (${sumSolubility.toFixed(2)}) en nivel seguro (<25). Sin riesgo de precipitación de Fosfato de Calcio.</div>
            `;
        } else if (sumSolubility <= 35) {
            if (solFill) solFill.className = "progress-fill warning";
            solAlert.className = "alert-message warning";
            solAlert.innerHTML = `
                <svg viewBox="0 0 20 20"><path d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 10-2 0 1 1 0 002 0zm-1-8a1 1 0 00-1 1v3a1 1 0 102 0V6a1 1 0 00-1-1z"/></svg>
                <div><strong>Riesgo Potencial:</strong> Índice de solubilidad (${sumSolubility.toFixed(2)}) en rango de advertencia (25-35). Monitorear la presencia de partículas en la bolsa y usar filtro en línea durante la infusión.</div>
            `;
        } else {
            if (solFill) solFill.className = "progress-fill danger";
            solAlert.className = "alert-message danger";
            solAlert.innerHTML = `
                <svg viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"/></svg>
                <div><strong>¡ALTO RIESGO DE PRECIPITACIÓN!:</strong> Índice de solubilidad (${sumSolubility.toFixed(2)}) excede el límite crítico (>35). Hay alto riesgo de precipitación cristalina de Fosfato de Calcio, lo cual puede obstruir capilares pulmonares. Reduzca la dosis de Calcio o Fósforo.</div>
            `;
        }
    }

    // 8. Nutritional Adequacy Check
    const actualProtein = vr > 0 ? aaTargetVal : 0;
    const actualLipids = lipidsVol > 0 ? lipidsTarget : 0;
    const actualGIR = (vr * pctDa) / (144 * weight);
    const calKgDNpt = (hcNptCal + lipidsNptCal + proteinNptCal) / weight;

    // Update Printed Clinical Summary UI
    const printSummaryAA = document.getElementById("printSummaryAA");
    const printSummaryLipids = document.getElementById("printSummaryLipids");
    const printSummaryGIR = document.getElementById("printSummaryGIR");
    const printSummaryCal = document.getElementById("printSummaryCal");
    const printSummaryNpcN = document.getElementById("printSummaryNpcN");

    if (printSummaryAA) printSummaryAA.innerText = actualProtein.toFixed(2) + " g/kg/d";
    if (printSummaryLipids) printSummaryLipids.innerText = actualLipids.toFixed(2) + " g/kg/d";
    if (printSummaryGIR) printSummaryGIR.innerText = actualGIR.toFixed(1) + " mg/kg/min";
    if (printSummaryCal) printSummaryCal.innerText = calKgDNpt.toFixed(1) + " kcal/kg/d";
    if (printSummaryNpcN) printSummaryNpcN.innerText = npcNRatio > 0 ? npcNRatio.toFixed(1) + ":1" : "N/A";

    // Update Proteins Adequacy UI
    const adeqProtEl = document.getElementById("adeqProtein");
    if (adeqProtEl) {
        let protClass = "safe";
        let protText = "Óptimo";
        if (actualProtein < 1.5) {
            protClass = "warning";
            protText = "Bajo";
        } else if (actualProtein > 4.0) {
            protClass = "danger";
            protText = "Alto";
        }
        adeqProtEl.innerHTML = `<span>${actualProtein.toFixed(2)} g/kg/d</span> <span class="status-badge ${protClass}">${protText}</span>`;
    }

    // Update Lipids Adequacy UI
    const adeqLipEl = document.getElementById("adeqLipid");
    if (adeqLipEl) {
        let lipClass = "safe";
        let lipText = "Óptimo";
        if (actualLipids < 1.0) {
            lipClass = "warning";
            lipText = "Bajo";
        } else if (actualLipids > 3.5) {
            lipClass = "danger";
            lipText = "Alto";
        }
        adeqLipEl.innerHTML = `<span>${actualLipids.toFixed(2)} g/kg/d</span> <span class="status-badge ${lipClass}">${lipText}</span>`;
    }

    // Update GIR Adequacy UI
    const adeqGlucoseEl = document.getElementById("adeqGlucose");
    if (adeqGlucoseEl) {
        let glucoseClass = "safe";
        let glucoseText = "Óptimo";
        if (actualGIR < 4.0) {
            glucoseClass = "warning";
            glucoseText = "Bajo";
        } else if (actualGIR > 12.0) {
            glucoseClass = "danger";
            glucoseText = "Alto";
        }
        adeqGlucoseEl.innerHTML = `<span>${actualGIR.toFixed(1)} mg/kg/min</span> <span class="status-badge ${glucoseClass}">${glucoseText}</span>`;
    }

    // Update Calories Adequacy UI
    const adeqEnergyEl = document.getElementById("adeqEnergy");
    if (adeqEnergyEl) {
        let energyClass = "safe";
        let energyText = "Óptimo";
        if (calKgDNpt < 80.0) {
            energyClass = "warning";
            energyText = "Bajo";
        } else if (calKgDNpt > 120.0) {
            energyClass = "danger";
            energyText = "Alto";
        }
        adeqEnergyEl.innerHTML = `<span>${calKgDNpt.toFixed(1)} kcal/kg/d</span> <span class="status-badge ${energyClass}">${energyText}</span>`;
    }

    // Update NPC:N Adequacy UI
    const adeqNpcNEl = document.getElementById("adeqNpcN");
    if (adeqNpcNEl) {
        if (npcNRatio > 0) {
            let npcClass = "safe";
            let npcText = "Adecuado";
            if (npcNRatio < 150) {
                npcClass = npcNRatio < 100 ? "danger" : "warning";
                npcText = "Bajo";
            } else if (npcNRatio > 200) {
                npcClass = "danger";
                npcText = "Alto";
            }
            adeqNpcNEl.innerHTML = `<span>${npcNRatio.toFixed(1)}:1</span> <span class="status-badge ${npcClass}">${npcText}</span>`;
        } else {
            adeqNpcNEl.innerHTML = `<span>-</span> <span class="status-badge danger">Bajo</span>`;
        }
    }
}

function updateDonutChart(hc, lip, prot) {
    const svgChart = document.getElementById("donutChart");
    if (!svgChart) return;

    // Calculate stroke dashes for SVG circle
    // Circle radius = 40, circumference = 2 * PI * 40 = 251.32
    const circ = 251.32;
    
    const dashHc = (hc / 100) * circ;
    const dashLip = (lip / 100) * circ;
    const dashProt = (prot / 100) * circ;

    const circleHc = document.getElementById("circleHc");
    const circleLip = document.getElementById("circleLip");
    const circleProt = document.getElementById("circleProt");

    if (circleHc && circleLip && circleProt) {
        // Set stroke dash arrays
        circleHc.setAttribute("stroke-dasharray", `${dashHc} ${circ}`);
        circleLip.setAttribute("stroke-dasharray", `${dashLip} ${circ}`);
        circleProt.setAttribute("stroke-dasharray", `${dashProt} ${circ}`);

        // Set offsets to stack slices
        circleHc.setAttribute("stroke-dashoffset", 0);
        circleLip.setAttribute("stroke-dashoffset", -dashHc);
        circleProt.setAttribute("stroke-dashoffset", -(dashHc + dashLip));
    }
}

function printRecipe() {
    window.print();
}
