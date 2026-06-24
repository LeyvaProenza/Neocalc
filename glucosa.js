let activeMethod = "M1"; // Default active method for diagram: 'M1' (Bracketing) or 'M2' (Priority)

// Static definitions of available stock items
const STOCKS = [
    { id: "water", name: "Agua Destilada Estéril (0%)", conc: 0 },
    { id: "dx5", name: "Dextrosa al 5% (DX 5%)", conc: 5 },
    { id: "dx10", name: "Dextrosa al 10% (DX 10%)", conc: 10 },
    { id: "dx50", name: "Dextrosa al 50% (DX 50%)", conc: 50 }
];

// Interactive user priorities list (by stock ID)
let stockPriorities = JSON.parse(localStorage.getItem("neoCalcDextrosePriority")) || ["dx5", "dx10", "dx50", "water"];

let calculatedVolumes = {
    M1: { water: 0, dx5: 0, dx10: 0, dx50: 0, error: false },
    M2: { water: 0, dx5: 0, dx10: 0, dx50: 0, error: false }
};

function updateSubtitleText() {
    let volInput = parseFloat(document.getElementById("volObjetivo").value);
    if (isNaN(volInput) || volInput < 0) volInput = 0;
    let concInput = parseFloat(document.getElementById("concObjetivoNum").value);
    if (isNaN(concInput)) concInput = 0;
    if (concInput < 0) concInput = 0;
    if (concInput > 50) concInput = 50;

    const subtitleEl = document.querySelector("[data-translate='recipeSubtitle']");
    if (subtitleEl) {
        let template = "Dosificación para preparar <strong id='summaryVol'>{vol}</strong> mL a una concentración de <strong id='summaryConc'>{conc}</strong>% de glucosa:";
        template = template.replace("{vol}", volInput).replace("{conc}", concInput.toFixed(1));
        subtitleEl.innerHTML = template;
    }
}

function renderPrioritiesList() {
    const container = document.getElementById("prioritiesContainer");
    if (!container) return;
    container.innerHTML = "";
    
    let C = parseFloat(document.getElementById("concObjetivoNum").value);
    if (isNaN(C)) C = 0;
    if (C < 0) C = 0;
    if (C > 50) C = 50;
    
    stockPriorities.forEach((id, index) => {
        const stock = STOCKS.find(s => s.id === id);
        const isDx50 = id === "dx50";
        const isExcluded = isDx50 && C <= 10;
        
        const item = document.createElement("div");
        item.className = "priority-item" + (isExcluded ? " excluded-style" : "");
        
        const nameText = stock.name;
        
        let badgeHtml = "";
        if (isExcluded) {
            badgeHtml = `<span class="excluded-badge">Excluido (≤10%)</span>`;
        } else {
            badgeHtml = `<span class="priority-badge">${index + 1}</span>`;
        }
        
        item.innerHTML = `
            <div class="flex-align-center-gap-10">
                ${badgeHtml}
                <span>${nameText}</span>
            </div>
            <div class="flex-gap-6">
                <button class="arrow-btn" onclick="movePriority('${id}', -1)" ${index === 0 ? 'disabled' : ''} aria-label="Subir prioridad">▲</button>
                <button class="arrow-btn" onclick="movePriority('${id}', 1)" ${index === stockPriorities.length - 1 ? 'disabled' : ''} aria-label="Bajar prioridad">▼</button>
            </div>
        `;
        container.appendChild(item);
    });
}

// Moves stock priority and triggers updates
window.movePriority = function(id, direction) {
    const index = stockPriorities.indexOf(id);
    if (index === -1) return;
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= stockPriorities.length) return;
    
    // Swap elements
    const temp = stockPriorities[index];
    stockPriorities[index] = stockPriorities[newIndex];
    stockPriorities[newIndex] = temp;
    
    localStorage.setItem("neoCalcDextrosePriority", JSON.stringify(stockPriorities));
    
    renderPrioritiesList();
    calculate();
};

document.addEventListener("DOMContentLoaded", () => {
    // Theme setup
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
    
    // Sliders synchronization
    const concSlider = document.getElementById("concObjetivoSlider");
    const concNum = document.getElementById("concObjetivoNum");
    const volInput = document.getElementById("volObjetivo");
    const sliderValDisplay = document.getElementById("sliderValDisplay");

    concSlider.addEventListener("input", (e) => {
        const val = parseFloat(e.target.value);
        concNum.value = val;
        sliderValDisplay.innerText = val.toFixed(1) + "%";
        calculate();
    });

    concNum.addEventListener("input", (e) => {
        let val = parseFloat(e.target.value) || 0;
        if (val < 0) val = 0;
        if (val > 50) val = 50;
        concSlider.value = val;
        sliderValDisplay.innerText = val.toFixed(1) + "%";
        calculate();
    });

    volInput.addEventListener("input", () => {
        calculate();
    });

    // Method selection cards
    const cardM1 = document.getElementById("cardM1");
    const cardM2 = document.getElementById("cardM2");

    cardM1.addEventListener("click", () => {
        activeMethod = "M1";
        cardM1.classList.add("active");
        cardM2.classList.remove("active");
        updateDiagram();
    });

    cardM2.addEventListener("click", () => {
        activeMethod = "M2";
        cardM2.classList.add("active");
        cardM1.classList.remove("active");
        updateDiagram();
    });

    // Copy rapid recipe button
    const copyBtn = document.getElementById("copyBtn");
    copyBtn.addEventListener("click", () => {
        copyRecipeToClipboard();
    });

    // Initial setup calls
    renderPrioritiesList();
    cardM1.classList.add("active");
    calculate();
});

function calculate() {
    let C = parseFloat(document.getElementById("concObjetivoNum").value);
    if (isNaN(C)) C = 0;
    if (C < 0) C = 0;
    if (C > 50) C = 50;

    let V_tot = parseFloat(document.getElementById("volObjetivo").value);
    if (isNaN(V_tot)) V_tot = 0;
    if (V_tot < 0) V_tot = 0;

    // Summary texts
    document.getElementById("summaryVol").innerText = V_tot;
    document.getElementById("summaryConc").innerText = C.toFixed(1);
    updateSubtitleText();
    renderPrioritiesList(); // Re-render to show conditional exclusion badges

    if (V_tot <= 0) {
        calculatedVolumes.M1 = { water: 0, dx5: 0, dx10: 0, dx50: 0, error: false };
        calculatedVolumes.M2 = { water: 0, dx5: 0, dx10: 0, dx50: 0, error: false };
        renderTable("tbodyM1", calculatedVolumes.M1);
        renderTable("tbodyM2", calculatedVolumes.M2);
        updateDiagram();
        return;
    }

    // --- METHOD 1: Bracketing / Clinically Closest Stocks ---
    let m1 = { water: 0, dx5: 0, dx10: 0, dx50: 0, error: false };
    if (C < 0) {
        m1.error = true;
    } else if (C <= 5) {
        m1.water = ((5 - C) / 5) * V_tot;
        m1.dx5 = V_tot - m1.water;
    } else if (C <= 10) {
        m1.dx5 = ((10 - C) / 5) * V_tot;
        m1.dx10 = V_tot - m1.dx5;
    } else if (C <= 50) {
        m1.dx10 = ((50 - C) / 40) * V_tot;
        m1.dx50 = V_tot - m1.dx10;
    } else {
        m1.error = true;
        m1.dx50 = V_tot;
    }

    // --- METHOD 2: Dynamic Priority Mixtures Optimization ---
    let m2 = { water: 0, dx5: 0, dx10: 0, dx50: 0, error: false };
    if (C < 0 || C > 50) {
        m2.error = true;
    } else {
        // Filter stocks based on target concentration <= 10% (excluding dx50)
        let activeStocks = [...STOCKS];
        if (C <= 10) {
            activeStocks = activeStocks.filter(s => s.id !== "dx50");
        }
        
        let feasibleSolutions = [];
        
        for (let i = 0; i < activeStocks.length; i++) {
            for (let j = i + 1; j < activeStocks.length; j++) {
                const s1 = activeStocks[i];
                const s2 = activeStocks[j];
                
                const c1 = s1.conc;
                const c2 = s2.conc;
                
                if (c1 === c2) {
                    if (c1 === C) {
                        let sol = { water: 0, dx5: 0, dx10: 0, dx50: 0 };
                        sol[s1.id] = V_tot;
                        
                        const p1 = stockPriorities.indexOf(s1.id);
                        const p2 = stockPriorities.indexOf(s2.id);
                        sol.min_p = Math.min(p1, p2);
                        sol.max_p = Math.max(p1, p2);
                        feasibleSolutions.push(sol);
                    }
                    continue;
                }
                
                // Solve dilution linear system:
                const v1 = V_tot * (C - c2) / (c1 - c2);
                const v2 = V_tot - v1;
                
                if (v1 >= -1e-5 && v2 >= -1e-5) {
                    let sol = { water: 0, dx5: 0, dx10: 0, dx50: 0 };
                    sol[s1.id] = Math.max(0, v1);
                    sol[s2.id] = Math.max(0, v2);
                    
                    const p1 = stockPriorities.indexOf(s1.id);
                    const p2 = stockPriorities.indexOf(s2.id);
                    sol.min_p = Math.min(p1, p2);
                    sol.max_p = Math.max(p1, p2);
                    feasibleSolutions.push(sol);
                }
            }
        }
        
        if (feasibleSolutions.length === 0) {
            m2.error = true;
        } else {
            // Sort solutions: min_p asc, max_p asc
            feasibleSolutions.sort((a, b) => {
                if (a.min_p !== b.min_p) return a.min_p - b.min_p;
                return a.max_p - b.max_p;
            });
            
            const bestSol = feasibleSolutions[0];
            m2.water = bestSol.water;
            m2.dx5 = bestSol.dx5;
            m2.dx10 = bestSol.dx10;
            m2.dx50 = bestSol.dx50;
        }
    }

    calculatedVolumes.M1 = m1;
    calculatedVolumes.M2 = m2;

    renderTable("tbodyM1", m1);
    renderTable("tbodyM2", m2);

    updateDiagram();
}

function renderTable(tbodyId, data) {
    const tbody = document.getElementById(tbodyId);
    if (!tbody) return;
    tbody.innerHTML = "";

    if (data.error) {
        const tr = document.createElement("tr");
        tr.className = "error-row";
        tr.innerHTML = `
            <td colspan="2">
                ¡IMPOSIBLE! (>50%)
            </td>
        `;
        tbody.appendChild(tr);
        return;
    }

    const labels = {
        water: "Agua Destilada Estéril (0%)",
        dx5: "Dextrosa al 5% (DX 5%)",
        dx10: "Dextrosa al 10% (DX 10%)",
        dx50: "Dextrosa al 50% (DX 50%)"
    };

    let activeComponents = [
        { id: "water", vol: data.water },
        { id: "dx5", vol: data.dx5 },
        { id: "dx10", vol: data.dx10 },
        { id: "dx50", vol: data.dx50 }
    ].filter(c => c.vol > 0);

    activeComponents.forEach(c => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${labels[c.id]}</td>
            <td class="recipe-volume">${c.vol.toFixed(1)} mL</td>
        `;
        tbody.appendChild(tr);
    });

    const totalVol = activeComponents.reduce((sum, c) => sum + c.vol, 0);
    const trTotal = document.createElement("tr");
    trTotal.className = "total-row";
    trTotal.innerHTML = `
        <td>Volumen Preparado</td>
        <td>${totalVol.toFixed(1)} mL</td>
    `;
    tbody.appendChild(trTotal);
}

function updateDiagram() {
    const data = calculatedVolumes[activeMethod];
    if (!data) return;

    let V_tot = parseFloat(document.getElementById("volObjetivo").value);
    if (isNaN(V_tot) || V_tot < 0) V_tot = 0;

    const wVol = data.error ? 0 : data.water;
    const dx5Vol = data.error ? 0 : data.dx5;
    const dx10Vol = data.error ? 0 : data.dx10;
    const dx50Vol = data.error ? 0 : data.dx50;

    const pctW = V_tot > 0 ? (wVol / V_tot) * 100 : 0;
    const pctDx5 = V_tot > 0 ? (dx5Vol / V_tot) * 100 : 0;
    const pctDx10 = V_tot > 0 ? (dx10Vol / V_tot) * 100 : 0;
    const pctDx50 = V_tot > 0 ? (dx50Vol / V_tot) * 100 : 0;

    document.getElementById("fillWater").style.height = pctW + "%";
    document.getElementById("fillDx5").style.height = pctDx5 + "%";
    document.getElementById("fillDx10").style.height = pctDx10 + "%";
    document.getElementById("fillDx50").style.height = pctDx50 + "%";

    document.getElementById("valDiagWater").innerText = wVol.toFixed(1) + " mL";
    document.getElementById("valDiagDx5").innerText = dx5Vol.toFixed(1) + " mL";
    document.getElementById("valDiagDx10").innerText = dx10Vol.toFixed(1) + " mL";
    document.getElementById("valDiagDx50").innerText = dx50Vol.toFixed(1) + " mL";

    fadeBottle("diagWater", wVol > 0);
    fadeBottle("diagDx5", dx5Vol > 0);
    fadeBottle("diagDx10", dx10Vol > 0);
    fadeBottle("diagDx50", dx50Vol > 0);
}

function fadeBottle(id, isUsed) {
    const el = document.getElementById(id);
    if (!el) return;
    if (isUsed) {
        el.style.opacity = "1";
        el.style.filter = "none";
    } else {
        el.style.opacity = "0.2";
        el.style.filter = "grayscale(90%)";
    }
}

function copyRecipeToClipboard() {
    const data = calculatedVolumes[activeMethod];
    if (data.error) {
        alert("No se puede copiar una receta inválida.");
        return;
    }

    let C = parseFloat(document.getElementById("concObjetivoNum").value);
    if (isNaN(C)) C = 0;
    if (C < 0) C = 0;
    if (C > 50) C = 50;

    let V_tot = parseFloat(document.getElementById("volObjetivo").value);
    if (isNaN(V_tot) || V_tot < 0) V_tot = 0;

    const methodName = activeMethod === "M1" ? "Método Cercanía" : "Método Prioridad";

    let text = `RECETA DE PREPARACIÓN DE GLUCOSA (${methodName.toUpperCase()})\n`;
    text += `==============================================\n`;
    text += `Volumen Total: ${V_tot.toFixed(1)} mL | Concentración: ${C.toFixed(1)}%\n\n`;
    text += `INGREDIENTES REQUERIDOS:\n`;

    const labels = {
        water: "Agua Destilada Estéril (0%)",
        dx5: "Dextrosa al 5% (DX 5%)",
        dx10: "Dextrosa al 10% (DX 10%)",
        dx50: "Dextrosa al 50% (DX 50%)"
    };

    let activeComponents = [
        { id: "water", vol: data.water },
        { id: "dx5", vol: data.dx5 },
        { id: "dx10", vol: data.dx10 },
        { id: "dx50", vol: data.dx50 }
    ].filter(c => c.vol > 0);

    activeComponents.forEach(c => {
        text += `- ${labels[c.id]}: ${c.vol.toFixed(1)} mL\n`;
    });

    text += `\nVolumen Final Preparado: ${V_tot.toFixed(1)} mL\n`;
    text += `==============================================\n`;
    text += `Generado por NeoCalc IESS\n`;

    navigator.clipboard.writeText(text).then(() => {
        showToast("Receta copiada al portapapeles");
    }).catch(err => {
        console.error("Error al copiar al portapapeles:", err);
    });
}

function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.innerText = message;
    toast.classList.add("show");
    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}
