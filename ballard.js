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

    // --- State ---
    let currentGender = 'male'; // 'male' or 'female'

    const state = {
        postura: 0,
        ventana: 0,
        retroceso: 0,
        popliteo: 0,
        bufanda: 0,
        talon: 0,
        piel: 1,
        lanugo: 1,
        plantar: 0,
        mama: 1,
        ojoOreja: 2,
        genitalesM: 3,
        genitalesF: 2
    };

    // --- Descriptions Database ---
    const descriptions = {
        postura: {
            "0": "0 — Brazos y piernas completamente extendidos",
            "1": "1 — Flexión ligera de rodillas y caderas, brazos extendidos",
            "2": "2 — Flexión y abducción de rodillas/caderas, brazos extendidos o semi-flexionados",
            "3": "3 — Flexión y aducción de caderas y rodillas, brazos flexionados",
            "4": "4 — Flexión completa de brazos y piernas (fuerte tono flexor)"
        },
        ventana: {
            "-1": "-1 — Ángulo mayor a 90°",
            "0": "0 — Ángulo de 90°",
            "1": "1 — Ángulo de 60°",
            "2": "2 — Ángulo de 45°",
            "3": "3 — Ángulo de 30°",
            "4": "4 — Ángulo de 0° (flexión completa)"
        },
        retroceso: {
            "0": "0 — 180° (sin retroceso, brazos completamente extendidos)",
            "1": "1 — 140° a 180° (retroceso mínimo)",
            "2": "2 — 110° a 140° (retroceso moderado)",
            "3": "3 — 90° a 110° (buen retroceso)",
            "4": "4 — Menor a 90° (retroceso completo e instantáneo)"
        },
        popliteo: {
            "-1": "-1 — 180° (pierna se extiende por completo)",
            "0": "0 — 160°",
            "1": "1 — 140°",
            "2": "2 — 120°",
            "3": "3 — 100°",
            "4": "4 — 90°",
            "5": "5 — Menor a 90° (fuerte resistencia a la extensión)"
        },
        bufanda: {
            "-1": "-1 — El codo cruza fácilmente la línea axilar contralateral",
            "0": "0 — El codo alcanza el lado opuesto del cuello",
            "1": "1 — El codo alcanza la línea axilar anterior opuesta",
            "2": "2 — El codo alcanza la línea media del tórax",
            "3": "3 — El codo no alcanza la línea media del tórax",
            "4": "4 — El codo no se desplaza (alcanza línea axilar del mismo lado)"
        },
        talon: {
            "-1": "-1 — El talón alcanza la oreja fácilmente, rodilla extendida",
            "0": "0 — El talón alcanza la oreja con facilidad",
            "1": "1 — Se siente resistencia ligera al acercar el pie",
            "2": "2 — El talón no alcanza la oreja; rodilla flexionada",
            "3": "3 — El talón queda a distancia considerable de la oreja",
            "4": "4 — El talón queda muy lejos de la oreja; rodilla muy flexionada"
        },
        piel: {
            "-1": "-1 — Pegajosa, friable, transparente",
            "0": "0 — Gelatinosa, roja, translúcida",
            "1": "1 — Lisa, rosada, venas visibles",
            "2": "2 — Descamación superficial y/o erupción, pocas venas",
            "3": "3 — Pálida, grietas raras, venas poco visibles",
            "4": "4 — Apergaminada, grietas profundas, no hay venas",
            "5": "5 — Gruesa, agrietada, muy arrugada"
        },
        lanugo: {
            "-1": "-1 — Ausente",
            "0": "0 — Escaso",
            "1": "1 — Abundante",
            "2": "2 — Enrarecimiento (comienza a disminuir)",
            "3": "3 — Áreas calvas (zonas sin vello)",
            "4": "4 — Mayormente sin pelo (casi ausente)"
        },
        plantar: {
            "-2": "-2 — Longitud talón-dedo menor a 40 mm",
            "-1": "-1 — Longitud talón-dedo entre 40 y 50 mm",
            "0": "0 — Longitud mayor a 50 mm, sin pliegues en la planta",
            "1": "1 — Marcas rojas tenues en la mitad anterior de la planta",
            "2": "2 — Surcos transversos anteriores únicamente (1/3 anterior)",
            "3": "3 — Surcos en los 2/3 anteriores de la planta",
            "4": "4 — Surcos y pliegues profundos en toda la planta del pie"
        },
        mama: {
            "-1": "-1 — Tejido mamario imperceptible, no palpable",
            "0": "0 — Areola plana, sin botón mamario palpable",
            "1": "1 — Areola punteada, botón mamario de 1-2 mm",
            "2": "2 — Areola sobreelevada, botón mamario de 3-4 mm",
            "3": "3 — Areola completa, botón mamario de 5-10 mm",
            "4": "4 — Areola sobreelevada, botón mamario mayor a 10 mm"
        },
        ojoOreja: {
            "-2": "-2 — Párpados fusionados flojamente",
            "-1": "-1 — Párpados fusionados estrechamente (fuertemente)",
            "0": "0 — Párpados abiertos; pabellón plano, se queda doblado",
            "1": "1 — Pabellón ligeramente curvado; blando, lento retroceso",
            "2": "2 — Pabellón bien curvado; blando, con fácil retroceso",
            "3": "3 — Pabellón formado y firme; retroceso instantáneo",
            "4": "4 — Cartílago grueso; oreja rígida"
        },
        genitalesM: {
            "-1": "-1 — Escroto plano, liso, vacío",
            "0": "0 — Escroto vacío, pocas arrugas",
            "1": "1 — Testículos en canal superior, pocas arrugas",
            "2": "2 — Testículos descendiendo al escroto, arrugas escasas",
            "3": "3 — Testículos abajo en escroto, buenas rugosidades",
            "4": "4 — Testículos péndulos, arrugas profundas y bien formadas"
        },
        genitalesF: {
            "-1": "-1 — Clítoris prominente, labios planos",
            "0": "0 — Clítoris prominente, labios menores pequeños",
            "1": "1 — Clítoris prominente, labios menores prominentes",
            "2": "2 — Labios mayores y menores igualmente prominentes",
            "3": "3 — Labios mayores grandes, labios menores pequeños",
            "4": "4 — Labios mayores cubren por completo clítoris y labios menores"
        }
    };

    // --- UI Elements ---
    const genderMaleBtn = document.getElementById("genderMale");
    const genderFemaleBtn = document.getElementById("genderFemale");

    const genitalesMContainer = document.getElementById("genitalesMContainer");
    const genitalesFContainer = document.getElementById("genitalesFContainer");

    // Result elements
    const totalScoreVal = document.getElementById("totalScoreVal");
    const maturityBadge = document.getElementById("maturityBadge");
    const gestationalAgeWeeks = document.getElementById("gestationalAgeWeeks");
    const maturityClassification = document.getElementById("maturityClassification");
    const neuromuscularScoreDisplay = document.getElementById("neuromuscularScoreDisplay");
    const physicalScoreDisplay = document.getElementById("physicalScoreDisplay");

    // Toggle gender buttons
    if (genderMaleBtn && genderFemaleBtn) {
        genderMaleBtn.addEventListener("click", () => {
            if (currentGender === 'male') return;
            currentGender = 'male';
            genderMaleBtn.classList.add("active");
            genderFemaleBtn.classList.remove("active");
            
            // Show male, hide female
            if (genitalesMContainer && genitalesFContainer) {
                genitalesMContainer.style.display = "block";
                genitalesFContainer.style.display = "none";
            }
            calculate();
        });

        genderFemaleBtn.addEventListener("click", () => {
            if (currentGender === 'female') return;
            currentGender = 'female';
            genderFemaleBtn.classList.add("active");
            genderMaleBtn.classList.remove("active");
            
            // Show female, hide male
            if (genitalesMContainer && genitalesFContainer) {
                genitalesMContainer.style.display = "none";
                genitalesFContainer.style.display = "block";
            }
            calculate();
        });
    }

    // --- Select option logic ---
    function selectOption(criterion, value) {
        state[criterion] = parseInt(value);

        // Find the grid container and remove .selected from all buttons
        const grid = document.querySelector(`.options-grid[data-criterion="${criterion}"]`);
        if (grid) {
            const buttons = grid.querySelectorAll(".option-btn");
            buttons.forEach(btn => {
                if (parseInt(btn.getAttribute("data-value")) === state[criterion]) {
                    btn.classList.add("selected");
                } else {
                    btn.classList.remove("selected");
                }
            });

            // Add answered status to parent card
            const card = grid.closest(".ballard-criterion-card");
            if (card) {
                card.classList.add("answered");
            }
        }

        // Update the description text box below the options
        const descBox = document.getElementById(`${criterion}Desc`);
        if (descBox && descriptions[criterion]) {
            descBox.textContent = descriptions[criterion][value] || "Opción seleccionada.";
        }

        calculate();
    }

    // Attach click listeners to all option buttons in grids
    const grids = document.querySelectorAll(".options-grid");
    grids.forEach(grid => {
        const criterion = grid.getAttribute("data-criterion");
        if (criterion) {
            const buttons = grid.querySelectorAll(".option-btn");
            buttons.forEach(btn => {
                btn.addEventListener("click", () => {
                    const val = btn.getAttribute("data-value");
                    selectOption(criterion, val);
                });
            });
        }
    });

    // Initialize DOM selections based on default state
    function initSelections() {
        Object.keys(state).forEach(criterion => {
            const val = state[criterion];
            selectOption(criterion, String(val));
        });
    }

    // --- Main Calculation Logic ---
    function calculate() {
        // 1. Calculate Neuromuscular Score
        const neuromuscularScore = 
            (state.postura ?? 0) +
            (state.ventana ?? 0) +
            (state.retroceso ?? 0) +
            (state.popliteo ?? 0) +
            (state.bufanda ?? 0) +
            (state.talon ?? 0);

        // 2. Calculate Physical Score
        let genitalScore = 0;
        if (currentGender === 'male') {
            genitalScore = state.genitalesM ?? 0;
        } else {
            genitalScore = state.genitalesF ?? 0;
        }

        const physicalScore = 
            (state.piel ?? 0) +
            (state.lanugo ?? 0) +
            (state.plantar ?? 0) +
            (state.mama ?? 0) +
            (state.ojoOreja ?? 0) +
            genitalScore;

        // 3. Calculate Total Score
        const totalScore = neuromuscularScore + physicalScore;

        // 4. Map Total Score to Gestational Age (Ballard NBS Formula)
        // EG = 24 + (Puntaje * 0.4) semanas
        const totalWeeksFloat = 24 + (totalScore * 0.4);
        const weeks = Math.floor(totalWeeksFloat);
        const days = Math.round((totalWeeksFloat - weeks) * 7);

        // Adjust for potential overflow (e.g. days = 7)
        let finalWeeks = weeks;
        let finalDays = days;
        if (finalDays === 7) {
            finalWeeks += 1;
            finalDays = 0;
        }

        // Display results
        if (totalScoreVal) {
            totalScoreVal.textContent = totalScore;
        }

        if (neuromuscularScoreDisplay) {
            neuromuscularScoreDisplay.textContent = `${neuromuscularScore} / 24`;
        }

        if (physicalScoreDisplay) {
            physicalScoreDisplay.textContent = `${physicalScore} / 24`;
        }

        if (gestationalAgeWeeks) {
            if (finalDays > 0) {
                gestationalAgeWeeks.textContent = `${finalWeeks} semanas y ${finalDays} día${finalDays > 1 ? 's' : ''}`;
            } else {
                gestationalAgeWeeks.textContent = `${finalWeeks} semanas`;
            }
        }

        // Classification and Badge Styling
        let classificationText = '';
        let badgeClass = 'term';
        let badgeText = 'A Término';

        if (finalWeeks < 28) {
            classificationText = 'Prematuro Extremo (Menor a 28 semanas)';
            badgeClass = 'preterm-ext';
            badgeText = 'Prematuro Extremo';
        } else if (finalWeeks >= 28 && finalWeeks < 32) {
            classificationText = 'Prematuro Muy Precoz (28 a 32 semanas)';
            badgeClass = 'preterm-ext';
            badgeText = 'Prematuro Muy Precoz';
        } else if (finalWeeks >= 32 && finalWeeks < 37) {
            classificationText = 'Prematuro Moderado a Tardío (32 a 37 semanas)';
            badgeClass = 'preterm-mod';
            badgeText = 'Prematuro Moderado/Tardío';
        } else if (finalWeeks >= 37 && finalWeeks <= 42) {
            classificationText = 'Recién Nacido a Término (37 a 42 semanas)';
            badgeClass = 'term';
            badgeText = 'Recién Nacido a Término';
        } else {
            classificationText = 'Recién Nacido Postérmino (Mayor a 42 semanas)';
            badgeClass = 'postterm';
            badgeText = 'Recién Nacido Postérmino';
        }

        if (maturityClassification) {
            maturityClassification.textContent = classificationText;
        }

        if (maturityBadge) {
            maturityBadge.className = 'status-badge-lg ' + badgeClass;
            maturityBadge.textContent = badgeText;
        }

        // Render visual charts
        renderCharts(neuromuscularScore, physicalScore, totalScore, totalWeeksFloat);
    }

    // ─── Visual Chart Rendering ───────────────────────────────────────────────
    function renderCharts(nmScore, physScore, totalScore, weeksFloat) {
        renderScoreBars(nmScore, physScore, totalScore);
        renderGATimeline(weeksFloat);
        renderRadar(nmScore, physScore);
    }

    function renderScoreBars(nmScore, physScore, totalScore) {
        // NM bar: range −6 to 24 (shift by 6, total 30)
        const nmMin = -6, nmMax = 24, nmRange = nmMax - nmMin;
        const physMin = -6, physMax = 24, physRange = physMax - physMin;
        const totalMin = -12, totalMax = 50, totalRange = totalMax - totalMin;

        const nmPct   = Math.max(0, Math.min(100, ((nmScore   - nmMin)   / nmRange)   * 100));
        const physPct = Math.max(0, Math.min(100, ((physScore - physMin) / physRange) * 100));
        const totPct  = Math.max(0, Math.min(100, ((totalScore - totalMin) / totalRange) * 100));

        const nmBar   = document.getElementById('nmBar');
        const physBar = document.getElementById('physBar');
        const totBar  = document.getElementById('totalBar');
        const nmLbl   = document.getElementById('nmBarLabel');
        const physLbl = document.getElementById('physBarLabel');
        const totLbl  = document.getElementById('totalBarLabel');

        if (nmBar)   nmBar.style.width   = nmPct   + '%';
        if (physBar) physBar.style.width  = physPct + '%';
        if (totBar)  totBar.style.width   = totPct  + '%';
        if (nmLbl)   nmLbl.textContent   = nmScore   + ' / 24';
        if (physLbl) physLbl.textContent  = physScore + ' / 24';
        if (totLbl)  totLbl.textContent   = totalScore + ' / 50';
    }

    function renderGATimeline(weeksFloat) {
        // SVG range 20–46 weeks → x range 20–300 (280px wide)
        const svgMin = 20, svgMax = 46;
        const xMin = 20, xMax = 300;
        const clamped = Math.max(svgMin, Math.min(svgMax, weeksFloat));
        const xPos = xMin + ((clamped - svgMin) / (svgMax - svgMin)) * (xMax - xMin);
        const weeksInt = Math.floor(weeksFloat);
        const daysInt  = Math.round((weeksFloat - weeksInt) * 7);

        // Zone color for needle
        let zoneColor = '#6b7280';
        if (weeksFloat < 24)      zoneColor = '#6b7280';
        else if (weeksFloat < 28) zoneColor = '#ef4444';
        else if (weeksFloat < 32) zoneColor = '#f97316';
        else if (weeksFloat < 37) zoneColor = '#ca8a04';
        else if (weeksFloat <= 42) zoneColor = '#16a34a';
        else                      zoneColor = '#7c3aed';

        const line  = document.getElementById('gaNeedleLine');
        const dot   = document.getElementById('gaNeedleDot');
        const label = document.getElementById('gaNeedleLabel');

        if (line) {
            line.setAttribute('x1', xPos);
            line.setAttribute('x2', xPos);
            line.setAttribute('stroke', zoneColor);
        }
        if (dot) {
            dot.setAttribute('cx', xPos);
            dot.setAttribute('fill', zoneColor);
            dot.setAttribute('stroke', 'white');
        }
        if (label) {
            label.setAttribute('x', xPos);
            const labelText = daysInt > 0 ? `${weeksInt}s ${daysInt}d` : `${weeksInt}s`;
            label.textContent = labelText;
            label.setAttribute('fill', zoneColor);
            // Keep label inside SVG bounds
            const anchor = xPos < 40 ? 'start' : xPos > 290 ? 'end' : 'middle';
            label.setAttribute('text-anchor', anchor);
        }
    }

    function renderRadar(nmScore, physScore) {
        // 12 criteria with their [min, max] and current values
        const genScore = currentGender === 'male' ? state.genitalesM : state.genitalesF;
        const criteria = [
            { key: 'postura',   label: 'Postura',    min: 0,  max: 4,  val: state.postura,   group: 'nm' },
            { key: 'ventana',   label: 'Ventana',    min: -1, max: 4,  val: state.ventana,   group: 'nm' },
            { key: 'retroceso', label: 'Retroceso',  min: 0,  max: 4,  val: state.retroceso, group: 'nm' },
            { key: 'popliteo',  label: 'Poplíteo',   min: -1, max: 5,  val: state.popliteo,  group: 'nm' },
            { key: 'bufanda',   label: 'Bufanda',    min: -1, max: 4,  val: state.bufanda,   group: 'nm' },
            { key: 'talon',     label: 'Talón',      min: -1, max: 4,  val: state.talon,     group: 'nm' },
            { key: 'piel',      label: 'Piel',       min: -1, max: 5,  val: state.piel,      group: 'ph' },
            { key: 'lanugo',    label: 'Lanugo',     min: -1, max: 4,  val: state.lanugo,    group: 'ph' },
            { key: 'plantar',   label: 'Plantar',    min: -2, max: 4,  val: state.plantar,   group: 'ph' },
            { key: 'mama',      label: 'Mama',       min: -1, max: 4,  val: state.mama,      group: 'ph' },
            { key: 'ojoOreja',  label: 'Ojo/Oreja',  min: -2, max: 4,  val: state.ojoOreja,  group: 'ph' },
            { key: 'genitales', label: 'Genitales',  min: -1, max: 4,  val: genScore,        group: 'ph' },
        ];

        const n  = criteria.length;
        const cx = 140, cy = 140;
        const maxR = 95;  // max spoke radius
        const labelR = maxR + 16; // label placement radius
        const levels = 5;

        const svgNS = 'http://www.w3.org/2000/svg';

        // Helper: get x,y for a spoke at index i, normalized radius r
        function spokeXY(i, r) {
            const angle = -Math.PI / 2 + (2 * Math.PI * i) / n;
            return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
        }

        // ── 1. Web rings ──────────────────────────────────
        const ringsEl = document.getElementById('radarWebRings');
        if (ringsEl) {
            ringsEl.innerHTML = '';
            for (let l = 1; l <= levels; l++) {
                const r = (l / levels) * maxR;
                const pts = criteria.map((_, i) => {
                    const p = spokeXY(i, r);
                    return `${p.x},${p.y}`;
                }).join(' ');
                const poly = document.createElementNS(svgNS, 'polygon');
                poly.setAttribute('points', pts);
                poly.setAttribute('fill', 'none');
                poly.setAttribute('stroke', 'var(--border-color)');
                poly.setAttribute('stroke-width', '0.8');
                poly.setAttribute('opacity', '0.7');
                ringsEl.appendChild(poly);
            }
        }

        // ── 2. Spokes ─────────────────────────────────────
        const spokesEl = document.getElementById('radarSpokes');
        if (spokesEl) {
            spokesEl.innerHTML = '';
            criteria.forEach((c, i) => {
                const tip = spokeXY(i, maxR);
                const line = document.createElementNS(svgNS, 'line');
                line.setAttribute('x1', cx); line.setAttribute('y1', cy);
                line.setAttribute('x2', tip.x); line.setAttribute('y2', tip.y);
                line.setAttribute('stroke', 'var(--border-color)');
                line.setAttribute('stroke-width', '0.8');
                line.setAttribute('opacity', '0.6');
                spokesEl.appendChild(line);
            });
        }

        // ── 3. Score polygon ──────────────────────────────
        const polygonEl = document.getElementById('radarPolygon');
        if (polygonEl) {
            const pts = criteria.map((c, i) => {
                const norm = Math.max(0, (c.val - c.min) / (c.max - c.min));
                const p = spokeXY(i, norm * maxR);
                return `${p.x},${p.y}`;
            }).join(' ');
            polygonEl.setAttribute('points', pts);
            // Gradient from primary to purple based on mix of nm/ph criteria
            polygonEl.setAttribute('fill', 'var(--primary)');
            polygonEl.setAttribute('fill-opacity', '0.18');
            polygonEl.setAttribute('stroke', 'var(--primary)');
        }

        // ── 4. Dots on each spoke ────────────────────────
        const dotsEl = document.getElementById('radarDots');
        if (dotsEl) {
            dotsEl.innerHTML = '';
            criteria.forEach((c, i) => {
                const norm = Math.max(0, (c.val - c.min) / (c.max - c.min));
                const p = spokeXY(i, norm * maxR);
                const circle = document.createElementNS(svgNS, 'circle');
                circle.setAttribute('cx', p.x);
                circle.setAttribute('cy', p.y);
                circle.setAttribute('r', '3.5');
                circle.setAttribute('fill', c.group === 'nm' ? 'var(--primary)' : '#8b5cf6');
                circle.setAttribute('stroke', 'white');
                circle.setAttribute('stroke-width', '1.5');
                dotsEl.appendChild(circle);
            });
        }

        // ── 5. Labels with score values ────────────────────
        const labelsEl = document.getElementById('radarLabels');
        if (labelsEl) {
            labelsEl.innerHTML = '';
            criteria.forEach((c, i) => {
                const p = spokeXY(i, labelR + 8);
                const col = c.group === 'nm' ? 'var(--primary)' : '#8b5cf6';
                // Label
                const text = document.createElementNS(svgNS, 'text');
                text.setAttribute('x', p.x);
                text.setAttribute('y', p.y - 5);
                text.setAttribute('font-size', '7.5');
                text.setAttribute('font-weight', '600');
                text.setAttribute('fill', col);
                text.setAttribute('dominant-baseline', 'central');
                if (p.x < cx - 5)      text.setAttribute('text-anchor', 'end');
                else if (p.x > cx + 5) text.setAttribute('text-anchor', 'start');
                else                   text.setAttribute('text-anchor', 'middle');
                text.textContent = c.label;
                labelsEl.appendChild(text);
                // Score value
                const valText = document.createElementNS(svgNS, 'text');
                valText.setAttribute('x', p.x);
                valText.setAttribute('y', p.y + 8);
                valText.setAttribute('font-size', '8');
                valText.setAttribute('font-weight', '800');
                valText.setAttribute('fill', col);
                valText.setAttribute('opacity', '0.7');
                valText.setAttribute('dominant-baseline', 'central');
                if (p.x < cx - 5)      valText.setAttribute('text-anchor', 'end');
                else if (p.x > cx + 5) valText.setAttribute('text-anchor', 'start');
                else                   valText.setAttribute('text-anchor', 'middle');
                valText.textContent = c.val;
                labelsEl.appendChild(valText);
            });
        }
    }
    // ─── End Chart Rendering ──────────────────────────────────────────────────

    // Run initial selections setup on load
    initSelections();
});
