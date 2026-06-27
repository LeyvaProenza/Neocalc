let activeMethod = "M1";

const STOCKS = [
    { id: "water", name: "Agua Destilada Estéril (0%)", conc: 0 },
    { id: "dx5", name: "Dextrosa al 5% (DX 5%)", conc: 5 },
    { id: "dx10", name: "Dextrosa al 10% (DX 10%)", conc: 10 },
    { id: "dx50", name: "Dextrosa al 50% (DX 50%)", conc: 50 }
];

let stockPriorities = JSON.parse(localStorage.getItem("neoCalcDextrosePriority")) || ["dx5", "dx10", "dx50", "water"];

let calculatedVolumes = {
    M1: { water: 0, dx5: 0, dx10: 0, dx50: 0, error: false },
    M2: { water: 0, dx5: 0, dx10: 0, dx50: 0, error: false }
};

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

        let badgeHtml = isExcluded
            ? `<span class="excluded-badge">Excluido (≤10%)</span>`
            : `<span class="priority-badge">${index + 1}</span>`;

        item.innerHTML = `
            <div class="flex-align-center-gap-10">
                ${badgeHtml}
                <span>${stock.name}</span>
            </div>
            <div class="flex-gap-6">
                <button class="arrow-btn" onclick="movePriority('${id}', -1)" ${index === 0 ? 'disabled' : ''} aria-label="Subir prioridad">▲</button>
                <button class="arrow-btn" onclick="movePriority('${id}', 1)" ${index === stockPriorities.length - 1 ? 'disabled' : ''} aria-label="Bajar prioridad">▼</button>
            </div>
        `;
        container.appendChild(item);
    });
}

window.movePriority = function(id, direction) {
    const index = stockPriorities.indexOf(id);
    if (index === -1) return;
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= stockPriorities.length) return;

    [stockPriorities[index], stockPriorities[newIndex]] = [stockPriorities[newIndex], stockPriorities[index]];
    localStorage.setItem("neoCalcDextrosePriority", JSON.stringify(stockPriorities));
    renderPrioritiesList();
    calculate();
};

document.addEventListener("DOMContentLoaded", () => {
    // Theme
    const themeBtn = document.getElementById("themeToggle");
    const savedTheme = localStorage.getItem("neoCalcTheme") || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);
    if (themeBtn) themeBtn.innerHTML = savedTheme === "dark" ? "☀️" : "🌙";

    if (themeBtn) {
        themeBtn.addEventListener("click", () => {
            const current = document.documentElement.getAttribute("data-theme");
            const next = current === "dark" ? "light" : "dark";
            document.documentElement.setAttribute("data-theme", next);
            localStorage.setItem("neoCalcTheme", next);
            themeBtn.innerHTML = next === "dark" ? "☀️" : "🌙";
        });
    }

    // Priorities toggle
    const toggleBtn = document.getElementById("prioritiesToggle");
    const prioritiesContent = document.getElementById("prioritiesContent");
    if (toggleBtn && prioritiesContent) {
        toggleBtn.addEventListener("click", () => {
            const isOpen = toggleBtn.getAttribute("aria-expanded") === "true";
            toggleBtn.setAttribute("aria-expanded", !isOpen);
            if (isOpen) {
                prioritiesContent.classList.add("collapsed");
            } else {
                prioritiesContent.classList.remove("collapsed");
            }
        });
    }

    // Slider sync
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

    volInput.addEventListener("input", calculate);

    // Method tabs
    const cardM1 = document.getElementById("cardM1");
    const cardM2 = document.getElementById("cardM2");
    document.querySelectorAll(".glucose-tab").forEach(tab => {
        tab.addEventListener("click", () => {
            const method = tab.dataset.method;
            activeMethod = method;
            document.querySelectorAll(".glucose-tab").forEach(t => t.classList.remove("active"));
            tab.classList.add("active");
            if (method === "M1") {
                cardM1.style.display = "";
                cardM2.style.display = "none";
            } else {
                cardM1.style.display = "none";
                cardM2.style.display = "";
            }
            updateDiagram();
        });
    });

    // Copy
    document.getElementById("copyBtn").addEventListener("click", copyRecipeToClipboard);

    // Init
    renderPrioritiesList();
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

    document.getElementById("summaryVol").innerText = V_tot;
    document.getElementById("summaryConc").innerText = C.toFixed(1);
    renderPrioritiesList();

    if (V_tot <= 0) {
        calculatedVolumes.M1 = { water: 0, dx5: 0, dx10: 0, dx50: 0, error: false };
        calculatedVolumes.M2 = { water: 0, dx5: 0, dx10: 0, dx50: 0, error: false };
        renderTable("tbodyM1", calculatedVolumes.M1);
        renderTable("tbodyM2", calculatedVolumes.M2);
        return;
    }

    // METHOD 1: Bracketing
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

    // METHOD 2: Priority
    let m2 = { water: 0, dx5: 0, dx10: 0, dx50: 0, error: false };
    if (C < 0 || C > 50) {
        m2.error = true;
    } else {
        let activeStocks = C <= 10 ? STOCKS.filter(s => s.id !== "dx50") : [...STOCKS];
        let feasibleSolutions = [];

        for (let i = 0; i < activeStocks.length; i++) {
            for (let j = i + 1; j < activeStocks.length; j++) {
                const s1 = activeStocks[i];
                const s2 = activeStocks[j];

                if (s1.conc === s2.conc) {
                    if (s1.conc === C) {
                        let sol = { water: 0, dx5: 0, dx10: 0, dx50: 0 };
                        sol[s1.id] = V_tot;
                        sol.min_p = Math.min(stockPriorities.indexOf(s1.id), stockPriorities.indexOf(s2.id));
                        sol.max_p = Math.max(stockPriorities.indexOf(s1.id), stockPriorities.indexOf(s2.id));
                        feasibleSolutions.push(sol);
                    }
                    continue;
                }

                const v1 = V_tot * (C - s2.conc) / (s1.conc - s2.conc);
                const v2 = V_tot - v1;

                if (v1 >= -1e-5 && v2 >= -1e-5) {
                    let sol = { water: 0, dx5: 0, dx10: 0, dx50: 0 };
                    sol[s1.id] = Math.max(0, v1);
                    sol[s2.id] = Math.max(0, v2);
                    sol.min_p = Math.min(stockPriorities.indexOf(s1.id), stockPriorities.indexOf(s2.id));
                    sol.max_p = Math.max(stockPriorities.indexOf(s1.id), stockPriorities.indexOf(s2.id));
                    feasibleSolutions.push(sol);
                }
            }
        }

        if (feasibleSolutions.length === 0) {
            m2.error = true;
        } else {
            feasibleSolutions.sort((a, b) => a.min_p !== b.min_p ? a.min_p - b.min_p : a.max_p - b.max_p);
            const best = feasibleSolutions[0];
            m2.water = best.water;
            m2.dx5 = best.dx5;
            m2.dx10 = best.dx10;
            m2.dx50 = best.dx50;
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
        tr.innerHTML = `<td colspan="2">¡IMPOSIBLE! (>50%)</td>`;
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
        tr.innerHTML = `<td>${labels[c.id]}</td><td class="recipe-volume">${c.vol.toFixed(1)} mL</td>`;
        tbody.appendChild(tr);
    });

    const totalVol = activeComponents.reduce((sum, c) => sum + c.vol, 0);
    const trTotal = document.createElement("tr");
    trTotal.className = "total-row";
    trTotal.innerHTML = `<td>Volumen Preparado</td><td>${totalVol.toFixed(1)} mL</td>`;
    tbody.appendChild(trTotal);
}

function fadeBottle(id, isUsed) {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.opacity = isUsed ? "1" : "0.25";
    el.style.filter = isUsed ? "none" : "grayscale(90%)";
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

function copyRecipeToClipboard() {
    const data = calculatedVolumes[activeMethod];
    if (data.error) {
        alert("No se puede copiar una receta inválida.");
        return;
    }

    let C = parseFloat(document.getElementById("concObjetivoNum").value);
    if (isNaN(C)) C = 0;
    let V_tot = parseFloat(document.getElementById("volObjetivo").value);
    if (isNaN(V_tot) || V_tot < 0) V_tot = 0;

    const methodName = activeMethod === "M1" ? "Método Cercanía" : "Método Prioridad";

    let text = `RECETA DE PREPARACIÓN DE GLUCOSA (${methodName.toUpperCase()})\n`;
    text += `==============================================\n`;
    text += `Volumen Total: ${V_tot.toFixed(1)} mL | Concentración: ${C.toFixed(1)}%\n\nINGREDIENTES:\n`;

    const labels = {
        water: "Agua Destilada Estéril (0%)",
        dx5: "Dextrosa al 5% (DX 5%)",
        dx10: "Dextrosa al 10% (DX 10%)",
        dx50: "Dextrosa al 50% (DX 50%)"
    };

    [{ id: "water", vol: data.water }, { id: "dx5", vol: data.dx5 }, { id: "dx10", vol: data.dx10 }, { id: "dx50", vol: data.dx50 }]
        .filter(c => c.vol > 0)
        .forEach(c => { text += `- ${labels[c.id]}: ${c.vol.toFixed(1)} mL\n`; });

    text += `\nVolumen Final: ${V_tot.toFixed(1)} mL\n==============================================\nGenerado por NeoCalc IESS\n`;

    navigator.clipboard.writeText(text).then(() => {
        showToast("Receta copiada al portapapeles");
    }).catch(err => console.error("Error al copiar:", err));
}

function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.innerText = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2500);
}
